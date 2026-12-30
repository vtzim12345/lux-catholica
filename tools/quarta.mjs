import fs from 'node:fs';
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'},pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function pega(u){for(let t=1;t<=6;t++){const r=await fetch(u,{headers:UA});if(r.ok)return r;await pausa(4000*t)}throw new Error(u)}
const api=async p=>(await pega('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'500',...p}))).json();
const limpo=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const R=[];fs.mkdirSync('assets/img/faltantes',{recursive:true});
async function junta(id,p){const j=await api(p);let k=R.filter(x=>x.id===id).length;for(const g of j.query?.pages||[]){if(k>=4)break;const i=g.imageinfo?.[0];if(!i?.thumburl)continue;const lic=limpo(i.extmetadata?.LicenseShortName?.value);if(!/^(public domain|pd|cc0|cc[ -]by)/i.test(lic)||/nc|nd/i.test(lic))continue;
  const src=`/assets/img/faltantes/cand-${id}-${++k}.jpg`;fs.writeFileSync('.'+src,Buffer.from(await (await pega(i.thumburl)).arrayBuffer()));R.push({id,src,lic,autor:limpo(i.extmetadata?.Artist?.value).slice(0,120)||'autor desconhecido',url:i.descriptionurl,arquivo:g.title});await pausa(500)}}
for(const [id,n] of [['bento-xvi','Benedictus XVI'],['francisco','Franciscus']]){
  await junta(id,{generator:'categorymembers',gcmtitle:`Category:Round Portraits of ${n} in Saint Paul Outside the Walls`,gcmtype:'file',gcmlimit:'10'});}
await junta('bento-xvi',{titles:'File:Ratzinger Mosaic Katowice.jpg|File:Critical Mass (Pope Benedict XVI).jpg'});
await junta('francisco',{generator:'categorymembers',gcmtitle:'Category:Portraits of Franciscus',gcmtype:'file',gcmlimit:'30'});
fs.writeFileSync('tools/quarta.json',JSON.stringify(R));console.log(R.length);
