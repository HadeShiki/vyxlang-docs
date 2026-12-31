import {readFile} from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const hit = args.find((arg) => arg.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const prodBase = option('prod', 'http://127.0.0.1:4322/vyxlang-docs').replace(/\/$/, '');
const devBase = option('dev', 'http://127.0.0.1:4321/vyxlang-docs').replace(/\/$/, '');
const missingPath = '/__vyx_missing_page__';

const markers = ['ERROR.', '404', 'page.exe is not responding', 'RETRY NOW'];
const oldMarker = 'We could not find what you were looking for.';

let failed = false;

function report(name, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` - ${detail}` : ''}`);
  if (!ok) {
    failed = true;
  }
}

function hasAll(text, list) {
  return list.every((marker) => text.includes(marker));
}

async function checkStaticFile() {
  try {
    const file = path.resolve('build/404.html');
    const html = await readFile(file, 'utf8');
    report('static build/404.html', hasAll(html, markers) && !html.includes(oldMarker), file);
  } catch (error) {
    report('static build/404.html', false, error.message);
  }
}

async function checkProd() {
  try {
    const response = await fetch(`${prodBase}${missingPath}`, {cache: 'no-store'});
    const html = await response.text();
    const ok = response.status === 404 && hasAll(html, markers) && !html.includes(oldMarker);
    report('production wrong URL', ok, `status=${response.status}`);
  } catch (error) {
    report('production wrong URL', false, `cannot reach ${prodBase} (${error.message})`);
  }
}

async function checkDev() {
  try {
    const response = await fetch(`${devBase}${missingPath}`, {cache: 'no-store'});
    const html = await response.text();
    if (response.status !== 200 || !html.includes('id="__docusaurus"')) {
      report('dev wrong URL shell', false, `status=${response.status}`);
      return;
    }
    const main = await (await fetch(`${devBase}/main.js`, {cache: 'no-store'})).text();
    const hasSwizzle = main.includes('NotFound/index.tsx');
    report(
      'dev wrong URL shell',
      hasSwizzle,
      hasSwizzle
        ? 'status=200, client bundle uses custom NotFound'
        : 'dev bundle does not reference custom NotFound',
    );
  } catch (error) {
    report('dev wrong URL shell', false, `cannot reach ${devBase} (${error.message})`);
  }
}

await checkStaticFile();
await checkProd();
await checkDev();

if (failed) {
  console.error('404 check failed');
  process.exit(1);
}

console.log('404 check passed');
