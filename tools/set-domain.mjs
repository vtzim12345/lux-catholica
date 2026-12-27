// Troca o endereço de exemplo pelo seu domínio em todos os arquivos.
// Uso: node tools/set-domain.mjs https://meusite.com.br
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const novo=(process.argv[2]||'').replace(/\/+$/,'');
if(!/^https?:\/\/[^/]+$/.test(novo)){console.error('Uso: node tools/set-domain.mjs https://meusite.com.br');process.exit(1)}
const velho='https://lux-catholica-y94o.vercel.app';let n=0;
for(const f of fs.readdirSync(root)){if(!/\.(html|xml|txt|js|webmanifest)$/.test(f))continue;const p=path.join(root,f);const t=fs.readFileSync(p,'utf8');if(t.includes(velho)){fs.writeFileSync(p,t.split(velho).join(novo));n++}}
console.log('Domínio atualizado em',n,'arquivo(s):',novo);
