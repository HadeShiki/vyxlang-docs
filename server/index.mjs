import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const VYX_BIN = process.env.VYX_BIN || 'vyx';
const RUN_TIMEOUT_MS = Math.min(Number(process.env.RUN_TIMEOUT_MS || 10000), 60000);
const MAX_CODE_BYTES = Number(process.env.MAX_CODE_BYTES || 65536);
const MAX_OUTPUT_BYTES = Number(process.env.MAX_OUTPUT_BYTES || 131072);
const MAX_CONCURRENT = Number(process.env.MAX_CONCURRENT || 2);

// Per-run resource limits, applied with ulimit before the compiler starts (POSIX only).
const MAX_MEMORY_KB = Number(process.env.MAX_MEMORY_KB || 262144); // 256 MB address space
const MAX_CPU_SECONDS = Number(process.env.MAX_CPU_SECONDS || 5);
const MAX_PROCESSES = Number(process.env.MAX_PROCESSES || 128);
const MAX_FILE_KB = Number(process.env.MAX_FILE_KB || 1024);
const MAX_OPEN_FILES = Number(process.env.MAX_OPEN_FILES || 64);

// Vyx can load native libraries (`extern lib`), read/write files and import other
// files. Those features are disabled for the public playground. The container's Vyx
// compiler is also patched to refuse them at runtime; this check gives a clear error.
const FORBIDDEN_INPUT = [
  { pattern: /\bextern\b/, feature: 'extern lib (native/FFI calls)' },
  { pattern: /\bimport\b/, feature: 'import (reading other files)' },
  {
    pattern:
      /\b(?:readFile|writeFile|fs_read_file|fs_write_file|fs_exists|fs_list_dir|fs_remove|pack_standalone|gfx_save_bmp)\b/,
    feature: 'file access',
  },
];

function findForbiddenFeature(code) {
  for (const rule of FORBIDDEN_INPUT) {
    if (rule.pattern.test(code)) return rule.feature;
  }
  return null;
}

const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS ||
  'https://hadeshiki.github.io,http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

let active = 0;

function isAllowedOrigin(origin) {
  if (ALLOWED_ORIGINS.includes('*')) return true;
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
  } catch {}
  return false;
}

function corsHeaders(origin) {
  const allowAll = ALLOWED_ORIGINS.includes('*');
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (isAllowedOrigin(origin)) headers['Access-Control-Allow-Origin'] = allowAll ? '*' : origin;
  return headers;
}

function sendJson(res, status, data, origin) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...corsHeaders(origin),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_CODE_BYTES + 4096) {
        reject(Object.assign(new Error('Request body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function killTree(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch {}
    try {
      child.kill('SIGKILL');
    } catch {}
  }
}

// Runs the compiler through /bin/bash so ulimit (including -u) applies to the process tree.
// The process group is killed on timeout or output overflow.
function spawnVyx(file, dir) {
  if (process.platform === 'win32') {
    return spawn(VYX_BIN, ['run', file], {
      cwd: dir,
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
  }
  const limits = [
    `ulimit -v ${MAX_MEMORY_KB}`,
    `ulimit -t ${MAX_CPU_SECONDS}`,
    `ulimit -u ${MAX_PROCESSES}`,
    `ulimit -f ${MAX_FILE_KB}`,
    `ulimit -n ${MAX_OPEN_FILES}`,
    'ulimit -c 0',
  ].join(' || exit 126; ');
  return spawn('/bin/bash', ['-c', `${limits} || exit 126; exec "$0" run "$1"`, VYX_BIN, file], {
    cwd: dir,
    // Minimal environment: do not expose server secrets to user code.
    env: {
      PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
      HOME: dir,
      TMPDIR: dir,
      LANG: 'C.UTF-8',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  });
}

async function runVyx(code) {
  let dir;
  try {
    dir = await mkdtemp(path.join(tmpdir(), 'vyx-play-'));
    const file = path.join(dir, 'main.vyx');
    await writeFile(file, code, 'utf8');

    const child = spawnVyx(file, dir);

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let outputLimitHit = false;
    let finished = false;
    let timer;

    const append = (current, chunk) => {
      if (current.length >= MAX_OUTPUT_BYTES) return current;
      return (current + chunk.toString('utf8')).slice(0, MAX_OUTPUT_BYTES);
    };

    const cleanup = async () => {
      if (timer) clearTimeout(timer);
      try {
        await rm(dir, { recursive: true, force: true });
      } catch {}
    };

    return await new Promise((resolve) => {
      const finish = async (result) => {
        if (finished) return;
        finished = true;
        await cleanup();
        resolve(result);
      };

      child.stdout.on('data', (chunk) => {
        stdout = append(stdout, chunk);
        if (stdout.length >= MAX_OUTPUT_BYTES && !outputLimitHit) {
          outputLimitHit = true;
          killTree(child);
        }
      });
      child.stderr.on('data', (chunk) => {
        stderr = append(stderr, chunk);
        if (stderr.length >= MAX_OUTPUT_BYTES && !outputLimitHit) {
          outputLimitHit = true;
          killTree(child);
        }
      });

      timer = setTimeout(() => {
        timedOut = true;
        killTree(child);
      }, RUN_TIMEOUT_MS);

      child.on('error', (err) => {
        finish({
          stdout: '',
          stderr: `Failed to start Vyx compiler (${VYX_BIN}): ${err.message}`,
          exitCode: 1,
        });
      });

      child.on('close', (code, signal) => {
        let exitCode = code ?? (signal ? 1 : 0);
        const notes = [];
        if (timedOut) {
          notes.push(`Execution timed out after ${RUN_TIMEOUT_MS / 1000}s.`);
          exitCode = 124;
        }
        if (outputLimitHit) {
          notes.push(`Output limit exceeded (${MAX_OUTPUT_BYTES} bytes).`);
          if (exitCode === 0) exitCode = 1;
        }
        if (signal === 'SIGXCPU') {
          notes.push(`CPU time limit exceeded (${MAX_CPU_SECONDS}s).`);
          if (exitCode === 0) exitCode = 1;
        }
        if (signal === 'SIGXFSZ') {
          notes.push(`File size limit exceeded (${MAX_FILE_KB} KB).`);
          if (exitCode === 0) exitCode = 1;
        }
        if (notes.length) stderr += (stderr ? '\n' : '') + notes.join('\n');
        finish({ stdout, stderr, exitCode });
      });
    });
  } catch (err) {
    if (dir) {
      try {
        await rm(dir, { recursive: true, force: true });
      } catch {}
    }
    return { stdout: '', stderr: 'Runner error: ' + err.message, exitCode: 1 };
  }
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const url = new URL(req.url || '/', 'http://localhost');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(origin));
    res.end();
    return;
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(
      res,
      200,
      {
        ok: true,
        service: 'vyx-playground-backend',
        timeoutMs: RUN_TIMEOUT_MS,
        limits: {
          maxCodeBytes: MAX_CODE_BYTES,
          maxOutputBytes: MAX_OUTPUT_BYTES,
          maxConcurrent: MAX_CONCURRENT,
          maxMemoryKb: MAX_MEMORY_KB,
          maxCpuSeconds: MAX_CPU_SECONDS,
          maxProcesses: MAX_PROCESSES,
        },
      },
      origin
    );
    return;
  }

  if (url.pathname !== '/api/run') {
    sendJson(res, 404, { error: 'Not found. Use POST /api/run.' }, origin);
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' }, origin);
    return;
  }

  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    sendJson(res, err.status || 400, { error: err.message }, origin);
    return;
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    sendJson(res, 400, { error: 'Body must be valid JSON: {"code": "..."}' }, origin);
    return;
  }

  const code = payload && payload.code;
  if (typeof code !== 'string' || code.trim() === '') {
    sendJson(res, 400, { error: 'Field "code" must be a non-empty string.' }, origin);
    return;
  }
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    sendJson(res, 413, { error: `Code is too large. Limit is ${MAX_CODE_BYTES} bytes.` }, origin);
    return;
  }
  if (code.includes('\0')) {
    sendJson(res, 400, { error: 'Code must not contain NUL bytes.' }, origin);
    return;
  }

  const forbidden = findForbiddenFeature(code);
  if (forbidden) {
    sendJson(res, 400, { error: `Disabled in the public playground: ${forbidden}.` }, origin);
    return;
  }

  if (active >= MAX_CONCURRENT) {
    sendJson(res, 429, { error: 'Too many runs in progress. Try again shortly.' }, origin);
    return;
  }

  active += 1;
  try {
    const result = await runVyx(code);
    sendJson(res, 200, result, origin);
  } finally {
    active -= 1;
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Vyx playground backend listening on http://${HOST}:${PORT}`);
  console.log(`POST /api/run using compiler: ${VYX_BIN}`);
});
