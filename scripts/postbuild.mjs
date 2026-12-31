// Pasa la compilación (dist) a docs y genera el service worker.
// En docs/assets se conservan los archivos de versiones anteriores: así un dispositivo con la portada antigua siempre encuentra su juego.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { execFileSync } from 'child_process';
const d = 'dist', files = []; const walk = p => fs.readdirSync(p, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(p, e.name)) : files.push(path.relative(d, path.join(p, e.name)).split(path.sep).join('/'))); fs.rmSync(d + '/sw.js', { force: true }); walk(d); files.sort();
const F = Object.fromEntries(files.filter(f => !f.startsWith('.')).map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(d, f))).digest('hex')])), v = createHash('sha256').update(JSON.stringify(F)).digest('hex').slice(0, 12);
// Cada publicación lleva su número: si el juego ha cambiado respecto a lo último guardado en git, la versión de package.json también tiene que cambiar
const old = f => { try { return execFileSync('git', ['show', 'HEAD:' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } }, now = JSON.parse(fs.readFileSync('package.json')).version;
if (old('docs/sw.js') && !old('docs/sw.js').includes(`'pasito-${v}'`) && JSON.parse(old('package.json') || '{}').version === now) { console.error(`El juego ha cambiado pero sigue siendo la versión ${now}: sube el número en package.json`); process.exit(1); }
fs.writeFileSync(d + '/sw.js', `// Una versión solo se instala si TODOS sus archivos son exactamente los suyos; si no, sigue la anterior y se reintenta otro día
const C='pasito-${v}',F=${JSON.stringify(F)};
const get=async(c,f)=>{const r=await fetch('./'+f+'?v='+F[f].slice(0,12),{cache:'reload'});if(!r.ok)throw Error(f);const b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==F[f])throw Error('versión mezclada: '+f);await c.put('./'+f,new Response(b,{headers:{'content-type':r.headers.get('content-type')||''}}));};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(Object.keys(F).map(f=>get(c,f)))).catch(async x=>{await caches.delete(C);throw x;})));
self.addEventListener('message',e=>{if(e.data==='activar')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pasito-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));});
`); fs.cpSync(d, 'docs', { recursive: true }); console.log('sw.js', v, Object.keys(F).length, 'archivos');
