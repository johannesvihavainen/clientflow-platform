import { execSync } from 'child_process';

try {
  console.log('Starting Next.js build...');
  execSync('npx --yes next-build', { cwd: process.cwd(), stdio: 'inherit' });
  console.log('\nBuild succeeded!');
  process.exit(0);
} catch (error) {
  console.error(`\nBuild failed:`);
  console.error(error.message);
  process.exit(1);
}
