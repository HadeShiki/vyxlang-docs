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
  if (child.exitCode !== null || child.killed) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    child.kill('SIGKILL');
  }
}

async function runVyx(code) {
  let dir;
  try {
    dir = await mkdtemp(path.join(tmpdir(), 'vyx-play-'));
    const file = path.join(dir, 'main.vyx');
    await writeFile(file, code, 'utf8');

    const child = spawn(VYX_BIN, ['run', file], {
      cwd: dir,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;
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
      });
      child.stderr.on('data', (chunk) => {
        stderr = append(stderr, chunk);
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
        if (timedOut) {
          stderr += (stderr ? '\n' : '') + `Execution timed out after ${RUN_TIMEOUT_MS / 1000}s.`;
        }
        finish({
          stdout,
          stderr,
          exitCode: timedOut ? 124 : (code ?? (signal ? 1 : 0)),
        });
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
    sendJson(res, 200, { ok: true, service: 'vyx-playground-backend', timeoutMs: RUN_TIMEOUT_MS }, origin);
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
