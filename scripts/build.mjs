import { cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(projectRoot, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const item of ['index.html', 'src', 'public']) {
  const source = path.join(projectRoot, item);
  try { await stat(source); } catch { throw new Error(`Missing build input: ${item}`); }
  if (item === 'public') await cp(source, output, { recursive: true });
  else await cp(source, path.join(output, item), { recursive: true });
}
console.log(`BoardVerse build ready: ${output}`);
