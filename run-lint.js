const { execSync } = require('child_process');

try {
  const output = execSync('pnpm lint', { encoding: 'utf8' });
  console.log(output);
} catch (e) {
  console.error(e.stdout);
  process.exit(e.status);
}

