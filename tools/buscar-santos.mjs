// Busca na Wikimedia Commons pinturas, ícones e imagens para os santos sem imagem.
// Uso: node tools/buscar-santos.mjs  (depois: node tools/montar.mjs)
// Só entram santos mortos antes de 1839 (antes da fotografia, a imagem é sempre obra de arte)
// e títulos de Nossa Senhora e anjos. Só licenças livres; autor e origem ficam registrados.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const saida=path.join(root,'assets/santos-img.js'),pasta=path.join(root,'assets/img/santos');
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'};
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const lotes=(a,n=40)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));

const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8'),ctx);
const {SAN,SIMG}=ctx.window.DATA;
const feito={};
if(fs.existsSync(saida)){const m=fs.readFileSync(saida,'utf8').match(/const I=(\{.*\});$/m);if(m)Object.assign(feito,JSON.parse(m[1]))}

async function pega(url){
  for(let t=1;t<=5;t++){
    const r=await fetch(url,{headers:UA});
    if(r.ok)return r;
    if(r.status!==429&&r.status<500)throw new Error(r.status+' '+url);
    await pausa(2000*t);
  }
  throw new Error('Sem resposta: '+url);
}
async function api(base,p){await pausa(200);return (await pega(base+'?'+new URLSearchParams({format:'json',formatversion:'2',...p}))).json()}
// Segue normalizações e redirecionamentos para voltar ao título pedido.
function resolve(q,titulo){for(const k of ['normalized','redirects']){const x=(q[k]||[]).find(e=>e.from===titulo);if(x)titulo=x.to}return q.pages.find(p=>p.title===titulo)}

const mariano=n=>/^(Nossa Senhora|Virgem Maria|São Miguel Arcanjo|São Gabriel Arcanjo|São Rafael Arcanjo)/.test(n);
const ano=d=>{const m=d?.time?.match(/^([+-])(\d+)/);return m?(m[1]==='-'?-1:1)*Number(m[2]):null};

const alvo=SAN.filter(s=>!(s[9]&&SIMG[s[9]])&&!feito[s[0]]&&/pt\.wikipedia\.org\/wiki\//.test(s[11]||''))
  .map(s=>({nome:s[0],titulo:decodeURIComponent(s[11].split('/wiki/')[1]).replace(/_/g,' ').split('#')[0]}));
console.log('Santos sem imagem:',alvo.length);

// 1. Wikipédia: imagem principal e item do Wikidata
for(const l of lotes(alvo)){
  const {query}=await api('https://pt.wikipedia.org/w/api.php',{action:'query',redirects:'1',titles:l.map(a=>a.titulo).join('|'),prop:'pageimages|pageprops',piprop:'name',pilimit:'50',pilicense:'free',ppprop:'wikibase_item'});
  for(const a of l){const p=resolve(query,a.titulo);a.arq=p?.pageimage;a.q=p?.pageprops?.wikibase_item}
}
// 2. Wikidata: data da morte e imagem alternativa
for(const l of lotes(alvo.filter(a=>a.q))){
  const {entities}=await api('https://www.wikidata.org/w/api.php',{action:'wbgetentities',ids:l.map(a=>a.q).join('|'),props:'claims'});
  for(const a of l){
    const c=entities[a.q]?.claims||{},val=p=>c[p]?.[0]?.mainsnak?.datavalue?.value;
    a.morte=ano(val('P570'));a.arq=val('P18')||a.arq;
  }
}
// Sem data de morte conhecida, fica de fora.
const antigos=alvo.filter(a=>a.arq&&(mariano(a.nome)||(a.morte!==null&&a.morte!==undefined&&a.morte<1839)))
  .filter(a=>/\.(jpe?g|png|tiff?)$/i.test(a.arq)&&!/bras[aã]o|coat.of.arms|wappen|stemma|map|mapa|assinatura|signature/i.test(a.arq));
console.log('Candidatos com obra de arte:',antigos.length);

// 3. Commons: licença, autor e miniatura
fs.mkdirSync(pasta,{recursive:true});
const usados=new Set(Object.values(feito).map(v=>v.src));
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const limpo=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,120);
const livre=l=>/^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(l);
const nomeArq=a=>'File:'+a.arq.replace(/_/g,' ');
let novos=0,falhas=0;
for(const l of lotes(antigos,30)){
  const {query}=await api('https://commons.wikimedia.org/w/api.php',{action:'query',titles:l.map(nomeArq).join('|'),prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'500'});
  for(const a of l){
    const i=resolve(query,nomeArq(a))?.imageinfo?.[0];if(!i?.thumburl)continue;
    const m=i.extmetadata||{},lic=limpo(m.LicenseShortName?.value);if(!livre(lic))continue;
    try{
      const buf=Buffer.from(await (await pega(i.thumburl)).arrayBuffer());
      const ext=/\.png(\?|$)/i.test(i.thumburl)?'png':'jpg';
      let src=`/assets/img/santos/${slug(a.nome)}.${ext}`;for(let n=2;usados.has(src);n++)src=`/assets/img/santos/${slug(a.nome)}-${n}.${ext}`;
      fs.writeFileSync(path.join(root,src),buf);usados.add(src);
      feito[a.nome]={src,autor:limpo(m.Artist?.value)||'autor desconhecido',lic,url:i.descriptionurl};novos++;
      await pausa(300);
    }catch(e){falhas++;console.warn(a.nome,e.message)}
  }
}
fs.writeFileSync(saida,`// Gerado por tools/buscar-santos.mjs. Imagens da Wikimedia Commons.
(()=>{const D=window.DATA;
const I=${JSON.stringify(feito)};
D.SCRED=I;D.SAN.forEach(s=>{const x=I[s[0]];if(x&&!(s[9]&&D.SIMG[s[9]])){s[9]='wm:'+s[0];D.SIMG[s[9]]=x.src}})})();
`);
console.log(`Imagens novas: ${novos} · total: ${Object.keys(feito).length} · falhas: ${falhas}`);
