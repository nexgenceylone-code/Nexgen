import fs from 'fs';
import path from 'path';

function getAllFiles(dir: string, ext: string[]): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist') {
        results = results.concat(getAllFiles(fullPath, ext));
      }
    } else {
      if (ext.some(e => file.endsWith(e))) {
        results.push(fullPath);
      }
    }
  });
  return results;
}

const clientFiles = getAllFiles('./src', ['.ts', '.tsx', '.js', '.jsx']);
const serverContent = fs.readFileSync('./server.ts', 'utf-8');

const apiFetchRegex = /fetch\(\s*['"`](\/api\/[^'"`?]+)(?:\?[^'"`]*)?['"`]/g;
const templateFetchRegex = /fetch\(\s*`(\/api\/[^`]+)`/g;

const clientEndpoints = new Set<string>();

clientFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf-8');
  let match;
  while ((match = apiFetchRegex.exec(content)) !== null) {
    clientEndpoints.add(match[1]);
  }
  while ((match = templateFetchRegex.exec(content)) !== null) {
    const raw = match[1].split('?')[0].replace(/\$\{[^}]+\}/g, ':param');
    clientEndpoints.add(raw);
  }
});

console.log("Found client endpoints:", Array.from(clientEndpoints));

const missing: string[] = [];
clientEndpoints.forEach(endpoint => {
  // Convert endpoint like /api/deals/:param/accept to a search regex
  const parts = endpoint.split('/');
  const baseRegex = parts.map(p => p.startsWith(':') ? '[^/]+' : p).join('\\/');
  const searchPattern = new RegExp(`app\\.(get|post|put|delete|all|use)\\s*\\(\\s*['"\`]${baseRegex}['"\`]`, 'i');
  
  // also check simple string inclusion of static parts
  const staticPrefix = endpoint.split('/:')[0];
  if (!serverContent.includes(staticPrefix) && !searchPattern.test(serverContent)) {
    missing.push(endpoint);
  }
});

console.log("\nPotential missing endpoints in server.ts:", missing);
