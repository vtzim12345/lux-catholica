import fs from 'node:fs';
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'},pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function pega(u){for(let t=1;t<=6;t++){const r=await fetch(u,{headers:UA});if(r.ok)return r;await pausa(5000*t)}throw new Error(u)}
const C=JSON.parse(fs.readFileSync('tools/quarta.json'));let n=0;
for(const i of [0,1,2,3]){const j=await (await pega('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',prop:'imageinfo',iiprop:'url',iiurlwidth:'3840',titles:C[i].arquivo}))).json();
const x=j.query.pages[0].imageinfo[0];fs.writeFileSync(`assets/img/faltantes/cand-grande-${i}.jpg`,Buffer.from(await (await pega(x.thumburl||x.url)).arrayBuffer()));await pausa(2000)}
