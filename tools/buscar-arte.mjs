// Busca na Wikimedia Commons imagens de papas, fundadores, obras e artistas, e o começo do verbete de cada papa.
// Roda no GitHub Actions (.github/workflows/imagens-arte.yml). Uso: node tools/buscar-arte.mjs
// Retratos de pessoas só quando a morte é anterior a 1839 (antes da fotografia a imagem é sempre obra de arte).
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const saida='assets/dados/galeria.json',pasta='assets/img/arte';
fs.mkdirSync(path.join(root,pasta),{recursive:true});
const G=fs.existsSync(path.join(root,saida))?rd(saida):{};
for(const k of ['papas','fundadores','artistas','obras'])G[k]||={};
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'};
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function pega(url){for(let t=1;t<=6;t++){const r=await fetch(url,{headers:UA});if(r.ok)return r;if(r.status!==429&&r.status<500)throw new Error(r.status+' '+url);await pausa(3000*t)}throw new Error('Sem resposta: '+url)}
async function api(base,p){await pausa(250);return (await pega(base+'?'+new URLSearchParams({format:'json',formatversion:'2',...p}))).json()}
const WP=l=>`https://${l}.wikipedia.org/w/api.php`,CM='https://commons.wikimedia.org/w/api.php';
const limpo=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
const livre=l=>/^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(l);
const RUIM=/coat[ _]of[ _]arms|bras[aã]o|wappen|stemma|blason|escudo|\bmaps?\b|\bmapa|signature|assinatura|autograph|stamp|selo|\bcoins?\b|moeda|\btomb|t[uú]mulo|grave|sepul|sarcophag|reliqu|skull|plaque|placa|inscription|\.svg$/i;

async function artigo(lingua,titulo,extrato){
  const j=await api(WP(lingua),{action:'query',redirects:'1',titles:titulo,prop:'pageimages|pageprops'+(extrato?'|extracts':''),piprop:'name',pilicense:'free',ppprop:'wikibase_item',exintro:'1',explaintext:'1'});
  const p=j.query?.pages?.[0];return p&&!p.missing?{titulo:p.title,img:p.pageimage,q:p.pageprops?.wikibase_item,texto:p.extract||''}:null}
async function wikidata(q){const {entities}=await api('https://www.wikidata.org/w/api.php',{action:'wbgetentities',ids:q,props:'claims'});const c=entities[q]?.claims||{};
  const m=c.P570?.[0]?.mainsnak?.datavalue?.value?.time?.match(/^([+-])(\d+)/);
  return{morte:m?(m[1]==='-'?-1:1)*+m[2]:null,p18:c.P18?.[0]?.mainsnak?.datavalue?.value,cargos:(c.P39||[]).map(x=>x.mainsnak?.datavalue?.value?.id)}}
async function info(params){const j=await api(CM,{action:'query',prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:'500',...params});return (j.query?.pages||[]).sort((a,b)=>(a.index||0)-(b.index||0))}
function serve(p,min){const i=p?.imageinfo?.[0];if(!i?.thumburl)return null;const m=i.extmetadata||{},v=k=>limpo(m[k]?.value);const lic=v('LicenseShortName'),nome=p.title.replace(/^File:/,'');
  if(!livre(lic)||!/^image\/(jpeg|png|tiff)$/.test(i.mime)||i.width<min||RUIM.test(nome))return null;return{i,lic,autor:v('Artist').slice(0,120)||'autor desconhecido',nome}}
async function arquivo(nomes,min){for(const n of nomes.filter(Boolean)){const [p]=await info({titles:'File:'+n.replace(/_/g,' ')});const r=serve(p,min);if(r)return r}return null}
async function busca(txt,min){const l=await info({generator:'search',gsrnamespace:'6',gsrsearch:txt,gsrlimit:'12'});for(const p of l){const r=serve(p,min);if(r)return r}return null}
async function guarda(r,nome){const url=r.i.thumburl;const ext=/\.png(\?|$)/i.test(url)?'png':'jpg';const src=`/${pasta}/${nome}.${ext}`;
  fs.writeFileSync(path.join(root,src),Buffer.from(await (await pega(url)).arrayBuffer()));await pausa(400);
  return{src,autor:r.autor,lic:r.lic,url:r.i.descriptionurl,arquivo:r.nome}}
for(const v of Object.values(G.papas))v.texto=v.texto.replace(/\s*;\s*\([^()]*(\([^()]*\))?[^()]*\)/,'');
const salva=()=>fs.writeFileSync(path.join(root,saida),JSON.stringify(G));
const falhas=[];const tenta=async(n,f)=>{try{await f()}catch(e){falhas.push(n+': '+e.message)}};

const acervo=rd('assets/dados/imagens.json').ligas;

/* Papas */
const PAPA='Q19546';
for(const p of rd('assets/dados/papas.json').pontifices){if(G.papas[p.id])continue;await tenta('papa '+p.id,async()=>{
  const OUTRO={'milciades':'Papa Melquíades','adeodato-i':'Papa Deusdedit'}[p.id];
  const tit=p.id==='pedro'?['São Pedro']:[...(OUTRO?[OUTRO]:[]),'Papa '+p.name,p.name,'Antipapa '+p.name,'São '+p.name,'Santo '+p.name];
  const ach=await api(WP('pt'),{action:'query',list:'search',srsearch:'Papa '+p.name,srlimit:'8'});const num=s=>(s.match(/\b[IVXL]+\b/)||[''])[0];
  tit.push(...(ach.query?.search||[]).map(x=>x.title).filter(x=>num(x)===num(p.name)&&x.includes(p.name.split(' ')[0].slice(0,4))));
  for(const t of tit){const a=await artigo('pt',t,true);if(!a?.q)continue;const d=await wikidata(a.q);if(!d.cargos.includes(PAPA))continue;
    const frases=a.texto.split('\n').filter(x=>x.trim().length>40).join(' ').replace(/\s*\([^()]*(\([^()]*\))?[^()]*\)/,'').split(/(?<=[a-zà-ú0-9\)”"]{3}\.)\s+(?=[A-ZÀ-Ú])/);
    let texto='';for(const f of frases){if(texto&&(texto+f).length>600)break;texto+=(texto?' ':'')+f}
    const reg={texto,wiki:'https://pt.wikipedia.org/wiki/'+encodeURIComponent(a.titulo.replace(/ /g,'_'))};
    if(!acervo['papa:'+p.id]&&d.morte!==null&&d.morte<1839){const r=await arquivo([d.p18,a.img],150);if(r)reg.img=await guarda(r,'papa-'+p.id)}
    G.papas[p.id]=reg;return}
  falhas.push('papa '+p.id+': verbete não encontrado')});salva()}

/* Fundadores (só os anteriores à fotografia) */
const FUND={'bento-de-nursia':'Bento de Núrsia','francisco-de-assis':'Francisco de Assis','clara-de-assis':'Clara de Assis','inacio-de-loyola':'Inácio de Loyola','francisco-xavier':'Francisco Xavier','teresa-de-avila':'Teresa de Ávila','joao-da-cruz':'João da Cruz','agostinho-de-hipona':'Agostinho de Hipona','joao-pedro-medaille':'Jean-Pierre Médaille'};
for(const [id,t] of Object.entries(FUND)){if(G.fundadores[id])continue;await tenta('fundador '+id,async()=>{const a=await artigo('pt',t)||await artigo('fr',t);if(!a)throw new Error('sem verbete');const d=a.q?await wikidata(a.q):{};
  if(d.morte===null||d.morte===undefined||d.morte>=1839)return;const r=await arquivo([d.p18,a.img],250);if(r)G.fundadores[id]={img:await guarda(r,'fundador-'+id)}});salva()}

/* Obras e artistas */
const {obras,artistas}=rd('assets/dados/arte.json');
for(const o of obras){if(G.obras[o.id])continue;await tenta('obra '+o.id,async()=>{let r=null;if(o.wiki){const [,l,n]=o.wiki.match(/^(?:(\w\w):)?(.+)$/);const a=await artigo(l||(/Santuário/.test(n)?'pt':'en'),n);if(a?.img)r=await arquivo([a.img],300)}
  r||=await busca(o.busca,300);if(!r)throw new Error('sem imagem livre');G.obras[o.id]={img:await guarda(r,'obra-'+o.id)}});salva()}
const SEM_RETRATO=['latour','ataide','aleijadinho']; /* não há retrato autêntico */
for(const x of artistas){if(G.artistas[x.id]||SEM_RETRATO.includes(x.id))continue;await tenta('artista '+x.id,async()=>{const a=await artigo('en',x.wiki);if(!a?.q)throw new Error('sem verbete');const d=await wikidata(a.q);
  if(d.morte===null||d.morte>=1839)return;const r=await arquivo([d.p18,a.img],200);if(r)G.artistas[x.id]={img:await guarda(r,'artista-'+x.id)}});salva()}

salva();
console.log(Object.entries(G).map(([k,v])=>k+': '+Object.keys(v).length+' ('+Object.values(v).filter(x=>x.img).length+' com imagem)').join(' · '));
console.log('Falhas:',falhas.length);falhas.forEach(f=>console.log(' -',f));
