import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
rmSync(path.join(root, 'node_modules', '.vite'), { recursive: true, force: true });
console.log('Cleared node_modules/.vite');