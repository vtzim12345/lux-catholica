import fs from 'node:fs';
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'},pausa=ms=>new Promise(r=>setTimeout(r,ms));
const L=JSON.parse(fs.readFileSync('tools/quinta-lista.json'));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const STOP=new Set('santo santa santos sao saint san sankt sint sant papa beato beata martir de da do das dos del della di von van the and filha frei irma irmaos maria'.split(' '));
const toks=s=>norm(s).replace(/\([^)]*\)/g,' ').split(/[^a-z]+/).filter(t=>t.length>2&&!STOP.has(t));
const ARTE=/statue|statua|estatua|figur|mosaic|paint|pintura|dipinto|peinture|gemalde|icon|ikon|vitral|vetrata|vitrail|stained|window|fresco|affresco|mural|bust|relief|sculpt|scultura|escultura|engrav|gravura|drawing|altar|retab|medallion|monument|standbeeld|beeld|pomnik|rzezba|obraz|witraz/;
const SANTO=/\b(st|saint|san|santo|santa|sankt|sint|sw|swiety|blessed|beato|beata|heilige|bienheureux)\b/;
async function pega(u,o={}){for(let t=1;t<=4;t++){const r=await fetch(u,{headers:UA,...o});if(r.ok)return r;if(r.status!==429&&r.status<500)throw new Error(r.status+' '+u);await pausa(8000*t)}throw new Error('sem resposta '+u)}
const R=[];fs.mkdirSync('tools/cand',{recursive:true});let n=0;
for(const [i,s] of L.entries()){
  let nomes=[s.nome];const w=s.url.split('/wiki/')[1];
  if(w&&/pt\.wikipedia/.test(s.url))try{const j=await (await pega('https://pt.wikipedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',redirects:'1',titles:decodeURIComponent(w),prop:'langlinks',lllimit:'100'}))).json();
    for(const l of j.query?.pages?.[0]?.langlinks||[])if(['en','it','es','fr','de','pl'].includes(l.lang))nomes.push(l.title)}catch(e){}
  const qs=[...new Set(nomes.map(x=>x.replace(/\s*\([^)]*\)/g,'').replace(/, .*$/,'').trim()))];
  let k=0;const visto=new Set();
  for(const q of qs){if(k>=3)break;let j;
    try{j=await (await pega('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',generator:'search',gsrnamespace:'6',gsrsearch:`"${q}" filetype:bitmap`,gsrlimit:'20',prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'500'}))).json()}catch(e){console.log('falha',s.nome,e.message);continue}
    for(const p of (j.query?.pages||[]).sort((a,b)=>a.index-b.index)){if(k>=3)break;const x=p.imageinfo?.[0];if(!x?.thumburl||x.width<200||visto.has(p.title))continue;visto.add(p.title);
      const v=c=>String(x.extmetadata?.[c]?.value||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();const lic=v('LicenseShortName');
      if(!/^(public domain|pd|cc0|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(lic)||/coat of arms|wappen|stemma|blason|\bmap|signature|stamp|\bcoin|tomb|grave|plaque|school|hospital|street|logo|flag/.test(norm(p.title)))continue;
      try{const r=await pega(x.thumburl);const f=`tools/cand/${i}-${k+1}.jpg`;fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));k++;
        R.push({i,nome:s.nome,f,titulo:p.title,autor:v('Artist').slice(0,120)||'autor desconhecido',lic,url:x.descriptionurl});await pausa(400)}catch(e){}}
    await pausa(300)}
  fs.writeFileSync('tools/quinta.json',JSON.stringify(R));console.log(i,s.nome,k);
}
