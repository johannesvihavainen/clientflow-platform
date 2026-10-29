import { execSync } from 'child_process';

try {
  execSync('npm.cmd run lint', { cwd: process.cwd(), env: process.env, stdio: 'inherit' });
} catch (e) {
  console.error(e.toString());
}