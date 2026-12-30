// Acrescenta santos que faltavam no catálogo (resumo da Wikipédia, CC BY-SA) e imagens de papas com obras de arte livres da Wikimedia Commons.
// Antes de 1839 vale qualquer obra; para pessoas mais recentes, só obras de arte (estátua, mosaico, pintura, vitral…), nunca fotografia da pessoa.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const pasta='assets/img/faltantes',saida='tools/novos-achados.json';
fs.mkdirSync(path.join(root,pasta),{recursive:true});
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
const RECUSADOS=new Set(['Pius XI, by Nicola Perscheid (retouched).jpg']);
const FOTO=/photo|foto|portrait of .* \(19|20\d\d\)/i;
async function outras(q,o){if(!q)return null;const {entities}=await api(WD,{action:'wbgetentities',ids:q,props:'claims|sitelinks'});const e=entities[q]||{};
  const tenta=async nome=>{if(!nome||RECUSADOS.has(nome.replace(/_/g,' ')))return null;const r=await porNome(nome,o);return r&&!RECUSADOS.has(r.nome)?r:null};
  for(const l of ['it','en','es','fr','de','pl','la','nl','ru']){const t=e.sitelinks?.[l+'wiki']?.title;if(!t)continue;
    const j=await api(`https://${l}.wikipedia.org/w/api.php`,{action:'query',titles:t,prop:'pageimages',piprop:'name',pilicense:'free'});const r=await tenta(j.query?.pages?.[0]?.pageimage);if(r)return r}
  const lista=[];const cat=e.claims?.P373?.[0]?.mainsnak?.datavalue?.value;
  if(cat)lista.push(...await info({generator:'categorymembers',gcmtitle:'Category:'+cat,gcmtype:'file',gcmlimit:'30'}));
  lista.push(...await info({generator:'search',gsrnamespace:'6',gsrsearch:'haswbstatement:P180='+q,gsrlimit:'15'}));
  for(const p of lista){const r=serve(p,o);if(r&&!RECUSADOS.has(r.nome))return r}return null}

const SANTOS=[['Santa Luzia','Santa Mártir','13 de dezembro','Luzia de Siracusa'],['Santa Ana','Santa','26 de julho','Santa Ana'],['São Marcos Evangelista','Evangelista','25 de abril','Marcos, o Evangelista'],['São Lázaro de Betânia','Santo','29 de julho','Lázaro de Betânia'],['Santa Bárbara','Santa Mártir','4 de dezembro','Santa Bárbara'],['Santa Escolástica','Santa','10 de fevereiro','Escolástica'],['São Valentim','Santo Mártir','14 de fevereiro','São Valentim'],['São Patrício','Santo Bispo','17 de março','São Patrício'],['Santa Apolônia','Santa Mártir','9 de fevereiro','Santa Apolónia'],['São Dimas','Santo','25 de março','São Dimas'],['São Peregrino Laziosi','Santo','4 de maio','Peregrino Laziosi'],['São Luís Gonzaga','Santo','21 de junho','Luís Gonzaga'],['São Domingos Sávio','Santo','6 de maio','Domingos Sávio'],['Santa Maria Goretti','Santa Mártir','6 de julho','Maria Goretti'],['Santa Bernadette Soubirous','Santa','16 de abril','Bernadette Soubirous'],['Santa Gema Galgani','Santa','11 de abril','Gema Galgani'],['Santa Josefina Bakhita','Santa','8 de fevereiro','Josefina Bakhita'],['São Luís e Santa Zélia Martin','Santos','12 de julho','Luís Martin'],['São Gabriel de Nossa Senhora das Dores','Santo','27 de fevereiro','Gabriel de Nossa Senhora das Dores'],['Santa Rafqa','Santa','23 de março','Rafqa'],['Santo Onofre','Santo Eremita','12 de junho','Santo Onofre'],['São Barnabé','Apostolo','11 de junho','Barnabé'],['São Policarpo de Esmirna','Santo Bispo e Mártir','23 de fevereiro','Policarpo de Esmirna'],['São Metódio','Santo Missionário','14 de fevereiro','São Metódio'],['Santa Isabel de Portugal','Santa','4 de julho','Isabel de Aragão, Rainha de Portugal'],['Santa Catarina Tekakwitha','Santa','17 de abril','Catarina Tekakwitha'],['Beata Chiara Luce Badano','Beato','29 de outubro','Chiara Badano'],['Beata Albertina Berkenbrock','Beato','15 de junho','Albertina Berkenbrock'],['Beata Lindalva Justo de Oliveira','Beato','7 de janeiro','Lindalva Justo de Oliveira'],['Beata Benigna Cardoso da Silva','Beato','24 de outubro','Benigna Cardoso da Silva']];
const PAPAS=[['adeodato-i','Adeodato I','Papa Adeodato I'],['pio-xi','Pio XI','Papa Pio XI'],['joao-paulo-i','João Paulo I','Papa João Paulo I'],['bento-xvi','Bento XVI','Papa Bento XVI'],['francisco','Francisco','Papa Francisco'],['leao-xiv','Leão XIV','Papa Leão XIV']];
function corta(t){const f=String(t||'').replace(/\s*\([^()]*(pronúncia|AFI|em latim|em italiano|em grego)[^()]*\)/g,'').split('\n')[0].split(/(?<=[^A-Z0-9][.!?])\s+(?=[A-ZÀ-Ú])/);let r='';for(const x of f){if(r&&(r+x).length>600)break;r+=(r?' ':'')+x}return r}
const R={santos:[],papas:{}};
async function artigo(titulo){const um=async t=>(await api(PT,{action:'query',redirects:'1',titles:t,prop:'extracts|pageimages|pageprops',exintro:'1',explaintext:'1',piprop:'name',pilicense:'free',ppprop:'wikibase_item|disambiguation'})).query?.pages?.[0];
  let p=await um(titulo);if(!p||p.missing||'disambiguation' in (p.pageprops||{})){const j=await api(PT,{action:'query',list:'search',srsearch:titulo,srlimit:'1'});p=j.query?.search?.[0]?await um(j.query.search[0].title):null}return p}
for(const [nome,tipo,festa,titulo] of SANTOS){try{const p=await artigo(titulo);if(!p)throw new Error('sem artigo');const q=p.pageprops?.wikibase_item,d=await dados(q);
  const nomes=[...new Set([nome.replace(/^(São|Santo|Santa|Beata) /,''),...(d.nomes||[])])],moderno=(d.morte??0)>=1839,o={nomes,arte:moderno,exigirNome:false};
  const r=await porNome(d.p18,o)||await porNome(p.pageimage,o)||await outras(q,o)||await busca(`${nomes[0]} ${moderno?'statue':'painting'}`,{nomes,arte:moderno,exigirNome:true});
  const ano=a=>a==null?'':a<0?`${-a} a.C.`:String(a);
  R.santos.push({nome,tipo,festa,titulo:p.title,resumo:corta(p.extract),nasc:ano(d.nasc),morte:ano(d.morte),url:'https://pt.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_')),img:r?await guarda(r,slug('santos-'+nome)):null});console.log('ok',nome,p.title,r?r.nome:'(sem imagem)')}catch(e){console.log('falha',nome,e.message)}}
for(const [id,nome,titulo] of PAPAS){try{const p=await artigo(titulo),q=p?.pageprops?.wikibase_item,o={nomes:[nome],arte:true,exigirNome:false};
  const r=await busca(`${nome} mosaic San Paolo fuori le mura`,{nomes:[nome],arte:false,exigirNome:true})||await outras(q,o)||await busca(`${nome} pope statue`,{nomes:[nome],arte:true,exigirNome:true})||await busca(`Papa ${nome} busto`,{nomes:[nome],arte:true,exigirNome:true});
  if(r)R.papas[id]=await guarda(r,slug('papas-'+id));console.log(id,r?r.nome:'(sem imagem)')}catch(e){console.log('falha',id,e.message)}}
fs.writeFileSync(path.join(root,saida),JSON.stringify(R));console.log('santos',R.santos.length,'papas',Object.keys(R.papas).length);
