import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
const API_HEALTH = process.env.API_HEALTH_URL ?? 'http://localhost:3002/api/health';
const TIMEOUT_MS = Number(process.env.API_WAIT_TIMEOUT_MS ?? 180_000);

async function apiReady() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(API_HEALTH, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForApi() {
  const deadline = Date.now() + TIMEOUT_MS;
  process.stdout.write(`Waiting for backend API at ${API_HEALTH} ...\n`);
  while (Date.now() < deadline) {
    if (await apiReady()) {
      process.stdout.write('Backend API ready. Starting Next.js client.\n');
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  process.stderr.write(
    `Backend API was not ready within ${TIMEOUT_MS / 1000}s. Run the backend first, or start the full stack with start-farhan-mcq.ps1.\n`,
  );
  process.exit(1);
}

await waitForApi();

const child = spawn(process.execPath, [nextBin, 'dev'], {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
