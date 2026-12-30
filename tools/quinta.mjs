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
  const qs=[...new Set(nomes.map(x=>x.replace(/\s*\([^)]*\)/g,'').replace(/, .*$/,'').trim()))].slice(0,2);
  let k=0;const visto=new Set();
  for(const q of qs){if(k>=4)break;let j;
    try{j=await (await pega('https://api.openverse.org/v1/images/?'+new URLSearchParams({q,license:'by,by-sa,cc0,pdm',page_size:'20'}))).json()}catch(e){console.log('falha',s.nome,e.message);continue}
    await pausa(3200);
    for(const x of j.results||[]){if(k>=4)break;if(visto.has(x.id))continue;visto.add(x.id);
      const texto=norm([x.title,...(x.tags||[]).map(t=>t.name)].join(' '));
      if(!qs.concat(nomes).some(nm=>{const t=toks(nm);return t.length&&t.filter(a=>texto.includes(a)).length>=Math.min(2,t.length)&&(t.length>1||SANTO.test(texto))}))continue;
      if(!ARTE.test(texto))continue;
      try{const r=await pega(x.thumbnail||x.url);const f=`tools/cand/${i}-${k+1}.jpg`;fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));k++;
        R.push({i,nome:s.nome,f,titulo:x.title,autor:(x.creator||'autor desconhecido').slice(0,120),lic:(x.license==='pdm'?'Public domain':x.license==='cc0'?'CC0':`CC ${x.license.toUpperCase()} ${x.license_version||''}`).trim(),url:x.foreign_landing_url,full:x.url,fonte:x.source})}catch(e){}}}
  fs.writeFileSync('tools/quinta.json',JSON.stringify(R));console.log(i,s.nome,k);
}
