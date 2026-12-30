// Genera el service worker con la lista exacta de archivos, para jugar sin conexión
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const d = 'docs', files = []; const walk = p => fs.readdirSync(p, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(p, e.name)) : files.push(path.relative(d, path.join(p, e.name)).split(path.sep).join('/'))); fs.rmSync(d + '/sw.js', { force: true }); walk(d); files.sort();
const h = createHash('sha256'); files.forEach(f => h.update(f).update(fs.readFileSync(path.join(d, f)))); const v = h.digest('hex').slice(0, 12);
fs.writeFileSync(d + '/sw.js', `const C='pasito-${v}',F=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request('./'+f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pasito-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));});
`); console.log('sw.js', v, files.length, 'archivos', (files.reduce((a, f) => a + fs.statSync(path.join(d, f)).size, 0) / 1e6).toFixed(1), 'MB');
