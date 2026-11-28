const { spawn } = require('child_process');
const path = require('path');

const includeChain = process.argv.includes('--chain');

const services = [
  ...(includeChain
    ? [
        {
          name: 'CHAIN',
          cmd: 'npm',
          args: ['run', 'node:blockchain'],
          cwd: __dirname,
          color: '\x1b[33m', // Yellow
        },
      ]
    : []),
  {
    name: 'API',
    cmd: 'npm',
    args: ['run', 'dev'],
    cwd: path.join(__dirname, 'backend'),
    color: '\x1b[34m', // Blue
  },
  {
    name: 'WEB',
    cmd: 'npm',
    args: ['run', 'dev'],
    cwd: path.join(__dirname, 'frontend'),
    color: '\x1b[32m', // Green
  },
];

console.log('\x1b[36m%s\x1b[0m', '=======================================================');
console.log('\x1b[36m%s\x1b[0m', '🚀 Launching Blockchain Land Registry Platform');
console.log('\x1b[36m%s\x1b[0m', '   - Backend API: http://localhost:5000');
console.log('\x1b[36m%s\x1b[0m', '   - Frontend Web: http://localhost:5173');
if (includeChain) {
  console.log('\x1b[36m%s\x1b[0m', '   - Local Blockchain: http://127.0.0.1:8545');
}
console.log('\x1b[36m%s\x1b[0m', '=======================================================\n');

const isWin = process.platform === 'win32';

services.forEach((srv) => {
  const cmd = isWin ? `${srv.cmd}.cmd` : srv.cmd;
  const child = spawn(cmd, srv.args, {
    cwd: srv.cwd,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: isWin,
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach((line) => {
      if (line.trim().length > 0) {
        process.stdout.write(`${srv.color}[${srv.name}]\x1b[0m ${line}\n`);
      }
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach((line) => {
      if (line.trim().length > 0) {
        process.stderr.write(`${srv.color}[${srv.name} ERR]\x1b[0m ${line}\n`);
      }
    });
  });

  child.on('close', (code) => {
    console.log(`${srv.color}[${srv.name}]\x1b[0m Process exited with code ${code}`);
  });
});

process.on('SIGINT', () => {
  console.log('\nStopping all services...');
  process.exit();
});
