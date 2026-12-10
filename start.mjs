// One command to run the whole demo: node start.mjs
// Installs dependencies if missing, then starts the API (port 3000) and the client (port 5173).
import { spawn, spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = dirname(fileURLToPath(import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const parts = [
    { name: 'api', dir: join(root, 'api'), args: ['run', 'dev'] },
    { name: 'client', dir: join(root, 'client'), args: ['run', 'dev'] },
];

for (const { name, dir } of parts) {
    if (!existsSync(join(dir, 'node_modules'))) {
        console.log(`[${name}] installing dependencies...`);
        const r = spawnSync(npm, ['install'], { cwd: dir, stdio: 'inherit', shell: true });
        if (r.status !== 0) process.exit(r.status ?? 1);
    }
}

const children = parts.map(({ name, dir, args }) => {
    const child = spawn(npm, args, { cwd: dir, shell: true });
    const log = (d) => d.toString().split('\n').filter(Boolean).forEach((l) => console.log(`[${name}] ${l}`));
    child.stdout.on('data', log);
    child.stderr.on('data', log);
    child.on('exit', (code) => {
        console.log(`[${name}] exited (${code})`);
        stop();
    });
    return child;
});

function stop() {
    children.forEach((c) => {
        if (process.platform === 'win32') spawnSync('taskkill', ['/pid', c.pid, '/T', '/F']);
        else c.kill();
    });
    process.exit();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

console.log('\nApna Aangan demo -> http://localhost:5173  (API: http://localhost:3000)\nCtrl+C to stop.\n');
