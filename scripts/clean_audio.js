import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { audioMap } from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const audioDir = path.join(rootDir, 'public', 'assets', 'audio');

if (!fs.existsSync(audioDir)) {
  console.log('No audio directory found.');
  process.exit(0);
}

const validFiles = new Set(Object.values(audioMap).map(p => path.basename(p)));
const files = fs.readdirSync(audioDir);

let removed = 0;
for (const file of files) {
  if (file.endsWith('.mp3') && !validFiles.has(file)) {
    fs.unlinkSync(path.join(audioDir, file));
    console.log(`Deleted orphaned audio: ${file}`);
    removed++;
  }
}

console.log(`Cleanup complete. Removed ${removed} orphaned file(s).`);
