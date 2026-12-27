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

const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8'),ctx);
const {SAN,SIMG}=ctx.window.DATA;
const feito={};
if(fs.existsSync(saida)){const m=fs.readFileSync(saida,'utf8').match(/const I=(\{.*\});$/m);if(m)Object.assign(feito,JSON.parse(m[1]))}

// Para recusar uma imagem, escreva o nome do santo em tools/santos-excluir.json.
const excluir=new Set(JSON.parse(fs.readFileSync(path.join(root,'tools/santos-excluir.json'),'utf8')));
for(const n of excluir)if(feito[n]){fs.rmSync(path.join(root,feito[n].src),{force:true});delete feito[n]}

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

const alvo=SAN.filter(s=>!(s[9]&&SIMG[s[9]])&&!feito[s[0]]&&!excluir.has(s[0])&&/pt\.wikipedia\.org\/wiki\//.test(s[11]||''))
  .map(s=>({nome:s[0],titulo:decodeURIComponent(s[11].split('/wiki/')[1]).replace(/_/g,' ').split('#')[0]}));
console.log('Santos sem imagem:',alvo.length);

// 1. Wikipédia: imagem principal e item do Wikidata
for(const l of lotes(alvo)){
  const {query}=await api('https://pt.wikipedia.org/w/api.php',{action:'query',redirects:'1',titles:l.map(a=>a.titulo).join('|'),prop:'pageimages|pageprops',piprop:'name',pilimit:'50',pilicense:'free',ppprop:'wikibase_item'});
  for(const a of l){const p=resolve(query,a.titulo);a.wp=p?.pageimage;a.q=p?.pageprops?.wikibase_item}
}
// 2. Wikidata: data da morte e imagem alternativa
for(const l of lotes(alvo.filter(a=>a.q))){
  const {entities}=await api('https://www.wikidata.org/w/api.php',{action:'wbgetentities',ids:l.map(a=>a.q).join('|'),props:'claims'});
  for(const a of l){
    const c=entities[a.q]?.claims||{},val=p=>c[p]?.[0]?.mainsnak?.datavalue?.value;
    a.morte=ano(val('P570'));a.p18=val('P18');a.cat=val('P373');
  }
}
// Sem data de morte conhecida, fica de fora.
const antigos=alvo.filter(a=>mariano(a.nome)||(a.morte!==null&&a.morte!==undefined&&a.morte<1839));
console.log('Santos aptos a receber obra de arte:',antigos.length);

// 3. Commons: reúne candidatas, dá nota a cada uma e fica com a melhor
fs.mkdirSync(pasta,{recursive:true});
const usados=new Set(Object.values(feito).map(v=>v.src));
const slug=n=>sem(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const limpo=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const livre=l=>/^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(l);
const INFO={prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:'500'};
const commons=p=>api('https://commons.wikimedia.org/w/api.php',{action:'query',...INFO,...p});

// Coisas que não são uma imagem do santo (nomes em várias línguas).
const RUIM=/coat[ _]of[ _]arms|bras[aã]o|wappen|stemma|blason|escudo|\bmaps?\b|\bmapa|signature|assinatura|autograph|stamp|selo|francobollo|briefmarke|\bcoins?\b|moeda|medal|logo|diagram|genealog|manuscript|manuscrito|\bpage\b|folio|title[ _]page|book|tomb|t[uú]mulo|grave|sepul|sarcophag|reliqu|relic|skull|cr[aâ]nio|plaque|placa|inscription|street|\brua\b|square|pra[cç]a|village|town|landscape|panorama|exterior|fa[cç]ade|fachada|campanile|belfry|school|hospital|cemetery|ruins?\b|photograph of (the )?(church|chapel)/i;
const EDIFICIO=/church|igreja|chiesa|[eé]glise|kirche|iglesia|chapel|capela|cathedral|catedral|basilica|abbey|abadia|monaster|mosteiro|convent|parish|par[oó]quia/i;
const ARTE=/paint|pintura|peinture|gem[aä]lde|dipinto|\bicon\b|icona|[ií]cone|fresco|afresco|altarpiece|retable|retablo|pala d|portrait|retrato|ritratto|miniature|mosaic|engraving|gravura|oil on|[oó]leo|tempera|circa|\bc\. ?1\d{3}/i;
const ARTISTAS=/el greco|zurbar[aá]n|murillo|rubens|van dyck|caravaggio|guido reni|guercino|raphael|rafael sanzio|titian|tiziano|botticelli|fra angelico|crivelli|memling|van eyck|velázquez|velazquez|ribera|tiepolo|giotto|perugino|bellini|mantegna|champaigne|dolci/i;
const PARAR=new Set('santo santa sao são beato beata nossa senhora virgem de da do das dos e o a i ii iii iv'.split(' '));

function nota(nome,c){
  const i=c.imageinfo?.[0];if(!i?.thumburl)return null;
  const m=i.extmetadata||{},v=k=>limpo(m[k]?.value);
  const arq=c.title.replace(/^File:/,''),texto=[arq,v('ObjectName'),v('ImageDescription')].join(' '),cats=v('Categories');
  const lic=v('LicenseShortName'),r=i.height/i.width;
  if(!livre(lic)||!/^image\/(jpeg|png|tiff)$/.test(i.mime))return null;
  if(i.width<400||i.height<500||r<0.8||r>2.4)return null;          // pequena, deitada ou tira
  if(RUIM.test(arq)||RUIM.test(cats))return null;
  const arte=ARTE.test(texto+' '+cats)||ARTISTAS.test(texto+' '+v('Artist')+' '+cats);
  const estatua=/statue|est[aá]tua|sculpture|escultura|statua/i.test(texto+' '+cats);
  if(EDIFICIO.test(arq)&&!arte&&!estatua)return null;
  const palavras=sem(nome).split(/[^a-z]+/).filter(p=>p.length>2&&!PARAR.has(p));
  const citado=palavras.some(p=>sem(texto+' '+cats).includes(p.slice(0,5)));
  let n=0;
  if(arte)n+=4; if(estatua)n+=1; if(/stained[ _]glass|vitral/i.test(texto+' '+cats))n+=1;
  if(ARTISTAS.test(v('Artist')+' '+texto))n+=2;
  if(citado)n+=2;
  if(r>=1.1&&r<=1.7)n+=2;                                          // formato de retrato
  if(Math.min(i.width,i.height)>=900)n+=1;
  if(c.origem==='wikidata')n+=3; if(c.origem==='wikipedia')n+=2;   // escolhidas por editores
  // Da categoria só vale o que é claramente arte; o nome sozinho não basta.
  if(c.origem==='categoria'&&!(arte&&citado))return null;
  return n>=6?{n,i,lic,autor:v('Artist').slice(0,120)||'autor desconhecido'}:null;
}

async function candidatas(a){
  const nomes=[[a.p18,'wikidata'],[a.wp,'wikipedia']].filter(x=>x[0]).map(([f,o])=>['File:'+f.replace(/_/g,' '),o]);
  const lista=[];
  if(nomes.length){
    const {query}=await commons({titles:[...new Set(nomes.map(x=>x[0]))].join('|')});
    for(const [t,origem] of nomes){const p=resolve(query,t);if(p&&!lista.some(x=>x.title===p.title))lista.push({...p,origem})}
  }
  if(a.cat){
    const {query}=await commons({generator:'categorymembers',gcmtitle:'Category:'+a.cat,gcmtype:'file',gcmlimit:'40'});
    for(const p of query?.pages||[])if(!lista.some(x=>x.title===p.title))lista.push({...p,origem:'categoria'});
  }
  return lista;
}

let novos=0,falhas=0,semBoa=0;
for(const a of antigos){
  try{
    const melhor=(await candidatas(a)).map(c=>nota(a.nome,c)).filter(Boolean).sort((x,y)=>y.n-x.n)[0];
    if(!melhor){semBoa++;continue}
    const {i,lic,autor}=melhor;
    const buf=Buffer.from(await (await pega(i.thumburl)).arrayBuffer());
    const ext=/\.png(\?|$)/i.test(i.thumburl)?'png':'jpg';
    let src=`/assets/img/santos/${slug(a.nome)}.${ext}`;for(let n=2;usados.has(src);n++)src=`/assets/img/santos/${slug(a.nome)}-${n}.${ext}`;
    fs.writeFileSync(path.join(root,src),buf);usados.add(src);
    feito[a.nome]={src,autor,lic,url:i.descriptionurl};novos++;
    await pausa(300);
  }catch(e){falhas++;console.warn(a.nome,e.message)}
}
console.log('Sem imagem boa o bastante (ficam com a ilustração):',semBoa);
fs.writeFileSync(saida,`// Gerado por tools/buscar-santos.mjs. Imagens da Wikimedia Commons.
(()=>{const D=window.DATA;
const I=${JSON.stringify(feito)};
D.SCRED=I;D.SAN.forEach(s=>{const x=I[s[0]];if(x&&!(s[9]&&D.SIMG[s[9]])){s[9]='wm:'+s[0];D.SIMG[s[9]]=x.src}})})();
`);
console.log(`Imagens novas: ${novos} · total: ${Object.keys(feito).length} · falhas: ${falhas}`);
