const { spawn } = require('child_process');

const pnpmPath = 'node_modules/.bin/pnpm.cjs';
const args = ['lint'];
const child = spawn(process.execPath, [pnpmPath as string, ...args], {
  cwd: process.cwd(),
  shell: true
});

child.on('message', (data) => console.log(data || ''));
child.stdout.on('data', (data) => process.stdout.write(data));
child.stderr.on('data', (data) => process.stderr.write(data));

child.on('close', (code, signal) => {
  if (signal === 'SIGTERM') return;
  console.log(`Process exited with code ${code}\nFull output:\n` + data.toString());
});


