import { spawn } from 'node:child_process';
import http from 'node:http';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';

const children = [];

try {
  await run(npmCmd, ['run', 'demo:build']);

  const demo = start(npxCmd, ['vite', 'preview', '--config', 'apps/demo/vite.config.ts']);
  const examples = start(npxCmd, ['vite', '--host', '127.0.0.1', '--port', '4174']);
  children.push(demo, examples);

  await Promise.all([
    waitForUrl('http://127.0.0.1:4173/'),
    waitForUrl('http://127.0.0.1:4174/examples/basic/index.html'),
  ]);

  await run(npxCmd, ['playwright', 'test', '--config', 'playwright.config.ts']);
} finally {
  await Promise.all(children.map(stop));
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const spawnCommand = isWindows ? `${command} ${args.join(' ')}` : command;
    const spawnArgs = isWindows ? [] : args;
    const child = spawn(spawnCommand, spawnArgs, {
      cwd: process.cwd(),
      stdio: 'inherit',
      shell: isWindows,
      env: { ...process.env, CI: process.env.CI ?? 'true' },
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} ${args.join(' ')} exited with ${code}`));
      }
    });
  });
}

function start(command, args) {
  const spawnCommand = isWindows ? `${command} ${args.join(' ')}` : command;
  const spawnArgs = isWindows ? [] : args;
  return spawn(spawnCommand, spawnArgs, {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: isWindows,
    windowsHide: true,
    env: { ...process.env, CI: process.env.CI ?? 'true' },
  });
}

function waitForUrl(url, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const tick = () => {
      const request = http.get(url, (response) => {
        response.resume();
        if ((response.statusCode ?? 500) < 500) {
          resolve();
          return;
        }
        retry();
      });
      request.on('error', retry);
      request.setTimeout(1_000, () => {
        request.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() > deadline) {
        reject(new Error(`Timed out waiting for ${url}`));
        return;
      }
      setTimeout(tick, 250);
    };

    tick();
  });
}

function stop(child) {
  return new Promise((resolve) => {
    if (!child || child.killed || child.exitCode !== null) {
      resolve();
      return;
    }

    child.once('exit', () => resolve());
    child.kill();
    setTimeout(() => {
      if (!child.killed) {
        child.kill('SIGKILL');
      }
      resolve();
    }, 2_000).unref();
  });
}
