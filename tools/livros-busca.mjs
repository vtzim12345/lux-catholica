import fs from 'node:fs';
const UA={'User-Agent':'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)'},pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function j(u){for(let t=1;t<=5;t++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(90000)});if(r.ok)return await r.json();console.log(r.status,u)}catch(e){console.log(e.message)}await pausa(8000*t)}return null}
const api=(h,p)=>j(`https://${h}/w/api.php?`+new URLSearchParams({format:'json',formatversion:'2',...p}));
const rom=['Primus','Secundus','Tertius','Quartus','Quintus','Sextus','Septimus','Octavus','Nonus','Decimus','Undecimus','Duodecimus','Tertius Decimus'];
const anch=[];for(const [p,n] of [['I',15],['II',9],['III',12],['IV',12]])for(let i=1;i<=n;i++)anch.push(`Vida do Padre José de Anchieta/${p}/${['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'][i-1]}`);
const R='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII XXIII XXIV XXV XXVI XXVII XXVIII XXIX XXX XXXI XXXII XXXIII XXXIV XXXV XXXVI XXXVII XXXVIII XXXIX XL XLI XLII XLIII XLIV XLV XLVI XLVII XLVIII XLIX L LI LII LIII LIV LV LVI LVII LVIII LIX LX LXI LXII LXIII LXIV LXV LXVI LXVII LXVIII'.split(' ');
const PT='pt.wikisource.org',LA='la.wikisource.org';
const L={
 'vieira-sermoes':[PT,['Sermões do padre Antonio Vieira/Sermão da Sexagesima','Sermão da Quinta Dominga da Quaresma','Sermão da Dominga XIX depois do Pentecoste','Sermão do Mandato (1655)','Sermão do Mandato (1670)','Sermão de Santo António (1654)','Sermão pelo Bom Sucesso das Armas de Portugal contra as de Holanda (1640)']],
 'vida-anchieta':[PT,['Vida do Padre José de Anchieta',...anch]],
 'castelo-perigoso':[PT,['Castelo Perigoso/Prólogo',...R.map(x=>'Castelo Perigoso/'+x)]],
 'imitatione':[LA,['I','II','III','IV'].map(x=>'De imitatione Christi/'+x)],
 'confessiones':[LA,rom.map(x=>'Confessiones/Liber '+x)],
 'regula-benedicti':[LA,['Regula sancti Benedicti']],
 'regula-augustini':[LA,['Prologus','Caput I','Caput II','Caput III','Caput IV','Caput V','Caput VI','Caput VII','Caput VIII'].map(x=>'Regula Sancti Augustini/'+x)],
 'proslogion':[LA,['Proslogion seu Alloquium de Dei existentia']],
 'itinerarium':[LA,['Itinerarium mentis in Deum']],
 'catechismus-minor':[LA,['Catechismus minor']]};
const out={textos:{},scans:{}};
for(const [k,[h,ts]] of Object.entries(L)){out.textos[k]=[];for(const t of ts){const r=await api(h,{action:'parse',page:t,prop:'text',redirects:'1',disableeditsection:'1',disabletoc:'1'});if(r?.parse)out.textos[k].push({t,url:`https://${h}/wiki/${encodeURIComponent(t.replace(/ /g,'_'))}`,html:r.parse.text});else console.log('sem',t);await pausa(700)}console.log(k,out.textos[k].length)}
for(const id of ['imitaodechri00thom','introducav00fran','confissoes-do-grande-doutor-da-igreja-santo-agosti','catecismobrasili00ara','resumodocatecism00gaum','DELTA53587_1FA','exerciciosespiri01lisbuoft','sermesselectos00vieigoog','flossanctorumhis00rosa','vidadobeatonunoa00cordiala','historiadocultod00pime','biblia-sagrada-vulgata-antonio-pereira-de-figueiredo-1866','onovotestamentod00lisb','pampartidoempe0102bernuoft','santuariomariano01sant','ograndethaumatu01nevegoog','bub_gb_KAdCAAAAYAAJ','vidaeregrasrelig00fruc','peregrinaamdef00pint','sermoensdopanton01viei','mariarosamystica00viei','meditaoensdaglo00quengoog','ramalheteespirit00antouoft','chronicadoscarme02sant']){
  const m=await j('https://archive.org/metadata/'+id);if(!m?.metadata){console.log('sem scan',id);continue}const md=m.metadata;
  const pdf=(m.files||[]).filter(f=>/\.pdf$/i.test(f.name)).sort((a,b)=>(/_text\.pdf$/i.test(a.name)?1:0)-(/_text\.pdf$/i.test(b.name)?1:0))[0];
  const paginas=(m.files||[]).some(f=>/_jp2\.zip$|_jp2\.tar$|_scandata\.xml$/i.test(f.name));
  out.scans[id]={title:md.title,creator:md.creator,date:md.date,restrito:md['access-restricted-item']||'',pdf:pdf?.name||'',tam:+pdf?.size||0,paginas};await pausa(500)}
fs.writeFileSync('tools/livros-busca.json',JSON.stringify(out));
