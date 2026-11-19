const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const outputDir = path.join(rootDir, 'dist', 'fav_yt_songs');

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(packageJson.version)) {
  throw new Error(`Invalid application SemVer: ${packageJson.version}`);
}

const metadata = `${JSON.stringify({ version: packageJson.version }, null, 2)}\n`;

fs.writeFileSync(path.join(rootDir, 'src', 'app-version.json'), metadata, 'utf8');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, 'app-version.json'), metadata, 'utf8');

console.log(`Generated app-version.json for ${packageJson.version}`);
