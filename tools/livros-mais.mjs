import fs from 'node:fs';
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'},pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function j(u){for(let t=1;t<=5;t++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(90000)});if(r.ok)return await r.json()}catch(e){}await pausa(7000*t)}return null}
const api=(h,p)=>j(`https://${h}/w/api.php?`+new URLSearchParams({format:'json',formatversion:'2',...p}));
const out={paginas:{},textos:{},scans:{}};
const LA='la.wikisource.org',PT='pt.wikisource.org';
const L={'historia-futuro':[PT,'História do Futuro/I/'],'diligendo-deo':[LA,'De diligendo Deo'],'monologion':[LA,'Monologion'],'cur-deus-homo':[LA,'Cur Deus homo'],
'doctrina-christiana':[LA,'De doctrina christiana'],'consolatione':[LA,'De consolatione philosophiae'],'soliloquia':[LA,'Soliloquia'],'enchiridion':[LA,'Enchiridion'],'magistro':[LA,'De magistro'],
'vera-religione':[LA,'De vera religione'],'trinitate':[LA,'De Trinitate'],'civitate':[LA,'De civitate Dei'],'regula-francisci':[LA,'Regula Bullata (Franciscus Assisiensis)'],'regula-clarae':[LA,'Regula Sanctae Clarae'],
'legenda-francisci':[LA,'Legenda maior'],'didache':[LA,'Didache'],'gradibus':[LA,'De gradibus humilitatis'],'ente':[LA,'De ente et essentia'],'vita-antonii':[LA,'Vita Antonii'],'passio-perpetuae':[LA,'Passio Perpetuae'],'fioretti':[PT,'Florinhas'],'carta-guia':[PT,'Carta de Guia']};
for(const [k,[h,pre]] of Object.entries(L)){
  const r=await api(h,{action:'query',generator:'allpages',gapprefix:pre,gaplimit:'150',gapfilterredir:'nonredirects',prop:'info'});
  const ps=(r?.query?.pages||[]).map(p=>[p.title,p.length]);out.paginas[k]=ps;
  out.textos[k]=[];if(ps.length>80)continue;
  for(const [t] of ps){const x=await api(h,{action:'parse',page:t,prop:'text',disableeditsection:'1',disabletoc:'1'});if(x?.parse)out.textos[k].push({t,url:`https://${h}/wiki/${encodeURIComponent(t.replace(/ /g,'_'))}`,html:x.parse.text});await pausa(600)}
  console.log(k,ps.length)}
for(const q of ['title:(catecismo) AND language:(por OR lat)','title:(santos OR santo) AND title:(vida)','title:(oração OR orações OR devocionario OR novena)','title:(evangelho OR evangelhos)','creator:(Vieira, Antonio) AND title:(sermoens OR sermões OR cartas)','title:(imitatione Christi)','creator:(Bernardes, Manuel)','title:(breviarium Romanum OR missale Romanum OR catechismus Romanus)']){
  const r=await j('https://archive.org/advancedsearch.php?'+new URLSearchParams([['q',`(${q}) AND mediatype:texts AND date:[1500-01-01 TO 1926-12-31]`],['fl[]','identifier'],['fl[]','title'],['fl[]','creator'],['fl[]','date'],['fl[]','language'],['sort[]','downloads desc'],['rows','25'],['output','json']]));
  for(const d of r?.response?.docs||[]){if(out.scans[d.identifier]||!/por|lat|Portuguese|Latin/i.test(String(d.language)))continue;const m=await j('https://archive.org/metadata/'+d.identifier);if(!m?.metadata)continue;
    const pdf=(m.files||[]).filter(f=>/\.pdf$/i.test(f.name)).sort((a,b)=>(/_text\.pdf$/i.test(a.name)?1:0)-(/_text\.pdf$/i.test(b.name)?1:0))[0];
    if(!pdf||m.metadata['access-restricted-item']||!(m.files||[]).some(f=>/_jp2\.(zip|tar)$|_scandata\.xml$/i.test(f.name)))continue;
    out.scans[d.identifier]={title:d.title,creator:d.creator,date:d.date,language:d.language,pdf:pdf.name,tam:+pdf.size||0};await pausa(300)}}
fs.writeFileSync('tools/livros-mais.json',JSON.stringify(out));
