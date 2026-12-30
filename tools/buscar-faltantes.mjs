// Completa imagens de santos, papas e fundadores (tools/faltantes.json) com obras de arte livres da Wikimedia Commons.
// Antes de 1839 vale qualquer obra; para pessoas mais recentes, só obras de arte (estátua, mosaico, pintura, vitral…), nunca fotografia da pessoa.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const pasta='assets/img/faltantes',saida='tools/faltantes-achados.json';
fs.mkdirSync(path.join(root,pasta),{recursive:true});
const G=fs.existsSync(path.join(root,saida))?rd(saida):{};
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'};
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function pega(url){for(let t=1;t<=6;t++){const r=await fetch(url,{headers:UA});if(r.ok)return r;if(r.status!==429&&r.status<500)throw new Error(r.status+' '+url);await pausa(4000*t)}throw new Error('Sem resposta: '+url)}
async function api(base,p){await pausa(200);return (await pega(base+'?'+new URLSearchParams({format:'json',formatversion:'2',...p}))).json()}
const PT='https://pt.wikipedia.org/w/api.php',CM='https://commons.wikimedia.org/w/api.php',WD='https://www.wikidata.org/w/api.php';
const limpo=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const livre=l=>/^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(l);
const RUIM=/coat of arms|brasao|wappen|stemma|blason|escudo|\bmaps?\b|\bmapa|signature|assinatura|autograph|stamp|\bselo|\bcoins?\b|moeda|\btomb|tumulo|grave|sepul|sarcoph|reliqu|skull|plaque|placa|inscription|birthplace|house|casa |church of|igreja|chiesa|iglesia|school|escola|hospital|street|rua |logo|flag|bandeira/;
const ARTE=/statue|statua|estatua|mosaic|paint|pintura|dipinto|peinture|gemalde|\bicon|ikona|vitral|vetrata|vitrail|stained.glass|glass window|fresco|affresco|mural|\bbust|busto|relief|sculpt|scultura|escultura|engraving|gravura|drawing|desenho|santino|holy card|altarpiece|retablo|medallion|monument/;
const STOP=new Set('santo santa sao saint san papa pope beato beata de da do das dos del della di von van the and los las ibn frei irma dom'.split(' '));
const tokens=s=>norm(s).replace(/\([^)]*\)/g,'').split(/[^a-z]+/).filter(t=>t.length>2&&!STOP.has(t));
const casa=(texto,nomes)=>nomes.some(n=>{const t=tokens(n);if(!t.length)return false;const achou=t.filter(x=>texto.includes(x)).length;return achou>=Math.min(2,t.length)});
async function info(params){const j=await api(CM,{action:'query',prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:'500',...params});return (j.query?.pages||[]).sort((a,b)=>(a.index||0)-(b.index||0))}
function serve(p,{nomes,arte,exigirNome}){const i=p?.imageinfo?.[0];if(!i?.thumburl)return null;const m=i.extmetadata||{},v=k=>limpo(m[k]?.value);const lic=v('LicenseShortName'),nome=p.title.replace(/^File:/,'');
  const n=norm(nome),tudo=norm([nome,v('Categories'),v('ObjectName'),v('ImageDescription')].join(' '));
  if(!livre(lic)||!/^image\/(jpeg|png|tiff)$/.test(i.mime)||i.width<200||RUIM.test(n))return null;
  if(exigirNome&&!casa(tudo,nomes))return null;if(arte&&!ARTE.test(norm(nome+' '+v('Categories'))))return null;
  return{i,lic,autor:v('Artist').slice(0,120)||'autor desconhecido',nome}}
const porNome=async(nome,o)=>{if(!nome)return null;const [p]=await info({titles:'File:'+nome.replace(/_/g,' ')});return serve(p,o)};
async function busca(q,o){const l=await info({generator:'search',gsrnamespace:'6',gsrsearch:q+' filetype:bitmap',gsrlimit:'15'});for(const p of l){const r=serve(p,o);if(r)return r}return null}
async function guarda(r,nome){const url=r.i.thumburl,ext=/\.png(\?|$)/i.test(url)?'png':'jpg',src=`/${pasta}/${nome}.${ext}`;
  fs.writeFileSync(path.join(root,src),Buffer.from(await (await pega(url)).arrayBuffer()));await pausa(300);return{src,autor:r.autor,lic:r.lic,url:r.i.descriptionurl,arquivo:r.nome}}
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function verbete(a){const t=a.link?decodeURIComponent(a.link.split('/wiki/')[1]||'').replace(/_/g,' '):'';
  const um=async titulo=>{const j=await api(PT,{action:'query',redirects:'1',titles:titulo,prop:'pageimages|pageprops',piprop:'name',pilicense:'free',ppprop:'wikibase_item'});const p=j.query?.pages?.[0];return p&&!p.missing?{img:p.pageimage,q:p.pageprops?.wikibase_item}:null};
  return await um(t||a.nome)||{}}
async function dados(q){if(!q)return{};const {entities}=await api(WD,{action:'wbgetentities',ids:q,props:'claims|labels',languages:'pt|en|it|es|fr'});const e=entities[q]||{},c=e.claims||{};
  const ano=p=>{const m=c[p]?.[0]?.mainsnak?.datavalue?.value?.time?.match(/^([+-])(\d+)/);return m?(m[1]==='-'?-1:1)*+m[2]:null};
  return{nasc:ano('P569'),morte:ano('P570'),p18:c.P18?.[0]?.mainsnak?.datavalue?.value,nomes:Object.values(e.labels||{}).map(x=>x.value)}}
const salva=()=>fs.writeFileSync(path.join(root,saida),JSON.stringify(G));
const falhas=[];let n=0;
const RECUSADOS=new Set(rd('tools/faltantes-recusados.json'));
const FOTO=/photo|foto|portrait of .* \(19|20\d\d\)/i;
async function outras(q,o){if(!q)return null;const {entities}=await api(WD,{action:'wbgetentities',ids:q,props:'claims|sitelinks'});const e=entities[q]||{};
  const tenta=async nome=>{if(!nome||RECUSADOS.has(nome.replace(/_/g,' ')))return null;const r=await porNome(nome,o);return r&&!RECUSADOS.has(r.nome)?r:null};
  for(const l of ['it','en','es','fr','de','pl','la','nl','ru']){const t=e.sitelinks?.[l+'wiki']?.title;if(!t)continue;
    const j=await api(`https://${l}.wikipedia.org/w/api.php`,{action:'query',titles:t,prop:'pageimages',piprop:'name',pilicense:'free'});const r=await tenta(j.query?.pages?.[0]?.pageimage);if(r)return r}
  const lista=[];const cat=e.claims?.P373?.[0]?.mainsnak?.datavalue?.value;
  if(cat)lista.push(...await info({generator:'categorymembers',gcmtitle:'Category:'+cat,gcmtype:'file',gcmlimit:'30'}));
  lista.push(...await info({generator:'search',gsrnamespace:'6',gsrsearch:'haswbstatement:P180='+q,gsrlimit:'15'}));
  for(const p of lista){const r=serve(p,o);if(r&&!RECUSADOS.has(r.nome))return r}return null}
for(const a of rd('tools/faltantes.json')){const chave=a.grupo+':'+a.id;if(G[chave])continue;
  try{const v=await verbete(a),d=await dados(v.q);const nomes=[...new Set([a.nome.replace(/^(São|Santo|Santa|Beato) /,''),...(d.nomes||[])])];
    const anos=(a.datas.match(/\b1[0-9]{3}\b/g)||[]).map(Number);
    const moderno=(d.morte??0)>=1839||(d.nasc??0)>=1780||anos.some(x=>x>=1839)||(a.grupo!=='santos'&&d.morte==null);
    const r=await outras(v.q,{nomes,arte:moderno,exigirNome:false});
    if(r)G[chave]={...(await guarda(r,slug(a.grupo+'-'+a.id))),moderno};else falhas.push(chave+(moderno?' (moderno)':''))
  }catch(e){falhas.push(chave+': '+e.message)}
  if(++n%20===0){salva();console.log(n,'processados')}}
salva();console.log('Achados:',Object.keys(G).length,'Falhas:',falhas.length);falhas.forEach(f=>console.log(' -',f));
