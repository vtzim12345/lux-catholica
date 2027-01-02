// Gera todas as páginas HTML a partir de index.html e atualiza versões de cache, sw.js e sitemap.
// Uso: node tools/montar.mjs
import {gerarDevocionais} from './montar-devocionais.mjs';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rd=f=>fs.readFileSync(path.join(root,f),'utf8'),wr=(f,t)=>fs.writeFileSync(path.join(root,f),t);
const h=b=>crypto.createHash('sha1').update(b).digest('hex').slice(0,8);
const PAGINAS=JSON.parse(rd('tools/paginas.json'));

const dados=fs.readdirSync(path.join(root,'assets/dados')).sort();
const dv=h(dados.map(f=>rd('assets/dados/'+f)).join(''));
wr('assets/versao.js',`window.DV='${dv}';\n`);
gerarDevocionais(root);
const ASSETS=['devocionais-fotos.js','style.css','movimento.css','tema.js','map.js','extra.js','data.js','santos-img.js','santos-mais.js','vaticano.js','narrador.js','biblioteca.js','versao.js','videos.js','latim-uso.js','luxai.js','firebase-config.js','conta.js','config-pagina.js','mural.js','leitura-dia.js','app.js','conteudo.js','biblia-leitor.js'];
const ver=Object.fromEntries(ASSETS.map(f=>[f,h(rd('assets/'+f))]));

let base=rd('index.html');
for(const f of ASSETS)base=base.replace(new RegExp(`/assets/${f.replace('.','\\.')}(\\?v=[\\w-]+)?"`,'g'),`/assets/${f}?v=${ver[f]}"`);
wr('index.html',base);
const site=base.match(/<link rel="canonical" href="([^"]+?)\/?">/)[1];
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
for(const [k,[titulo,desc]] of Object.entries(PAGINAS)){
  const t=esc(titulo+' — Lux Catholica'),d=esc(desc),u=`${site}/${k}`;
  const html=base.replace(/<title>.*?<\/title>/,`<title>${t}</title>`)
    .replace(/(name="description" content=")[^"]*/,`$1${d}`).replace(/(property="og:title" content=")[^"]*/,`$1${t}`)
    .replace(/(property="og:description" content=")[^"]*/,`$1${d}`).replace(/(rel="canonical" href=")[^"]*/,`$1${u}`).replace(/(property="og:url" content=")[^"]*/,`$1${u}`);
  wr(k+'.html',html);
}
const shell=['/',...ASSETS.map(f=>`/assets/${f}?v=${ver[f]}`),...dados.map(f=>`/assets/dados/${f}?v=${dv}`)];
const config=base.match(/\/config\.js\?v=\w+/);if(config)shell.push(config[0]);
let sw=rd('sw.js').replace(/const VERSION='[^']*';const SHELL=\[[^\]]*\];/,`const VERSION='lux-${h(shell.join()+base)}';const SHELL=${JSON.stringify(shell)};`);
wr('sw.js',sw);
const hoje=new Date().toISOString().slice(0,10);
wr('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['',...Object.keys(PAGINAS)].map(k=>`<url><loc>${site}/${k}</loc><lastmod>${hoje}</lastmod><priority>${k?'0.7':'1.0'}</priority></url>`).join('\n')+'\n</urlset>\n');
console.log(Object.keys(PAGINAS).length+1,'páginas · dados',dv);
