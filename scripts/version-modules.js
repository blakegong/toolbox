// Update local import URLs from the leaves up. A dependency change also
// invalidates its parents, including the entry points in the HTML.
import { tools } from '../docs/catalog.js';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const imports = /((?:from |src=|href=)["'])(\.{1,2}\/[^"'?]+\.(?:js|css))(?:\?v=[0-9a-f]+)?(?=["'])/g;

export function versionModules(write = false) {
  const hashes = new Map();
  const changed = [];
  function visit(file) {
    if (hashes.has(file)) return hashes.get(file);
    const source = readFileSync(file, 'utf8');
    const result = source.replace(imports, (_, prefix, path) => {
      const hash = visit(resolve(dirname(file), path));
      return prefix + path + '?v=' + hash;
    });
    if (source !== result) {
      changed.push(relative(root, file));
      if (write) writeFileSync(file, result);
    }
    const hash = createHash('sha256').update(result).digest('hex').slice(0, 12);
    hashes.set(file, hash);
    return hash;
  }
  visit(resolve(root, 'index.html'));
  for (const { slug } of tools) visit(resolve(root, slug, 'index.html'));
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Updated modules:', versionModules(true));
}
