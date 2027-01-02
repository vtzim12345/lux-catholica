/* Lux Catholica: seções migradas do Novus AI. Carrega depois de app.js e usa $, esc, norm, md, go, bibGo, CAL, SAN.
 * Os dados ficam em /assets/dados/*.json e só são baixados quando a seção é aberta. */
(function(){
'use strict';
const V=window.DV||'1';
const cache={};
const dados=n=>cache[n]||(cache[n]=fetch(`/assets/dados/${n}.json?v=${V}`).then(r=>{if(!r.ok)throw new Error(n);return r.json()}).catch(e=>{delete cache[n];throw e}));
const todos=(...n)=>Promise.all(n.map(dados));

/* ───── armazenamento local (só neste aparelho) ───── */
const ler=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('lux-'+k));return v==null?d:v}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem('lux-'+k,JSON.stringify(v))}catch(e){}};
const hojeISO=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};

/* ───── peças de tela ───── */
const EMB={coracao:'❤',asas:'🕊',estrela:'✦',cruz:'✝',lirio:'⚜',chave:'🗝',livro:'📖',pomba:'🕊',concha:'🐚','coroa-advento':'🕯',ostensorio:'☀',selo:'⛨'};
const emb=e=>`<span class="emb" aria-hidden="true">${EMB[e]||'✠'}</span>`;
const txt=t=>md(String(t||'')).replace(/\*(?!\s)([^*<>]+?)\*/g,'<i>$1</i>');
const par=t=>String(t||'').split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
const sec=(t,h)=>h?`<h2 aria-level="2">${esc(t)}</h2>${h}`:'';
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const glos=a=>a&&a.length?`<ul>${a.map(g=>`<li><b>${esc(g.termo)}:</b> ${esc(g.definicao)}</li>`).join('')}</ul>`:'';
const AVISO='Texto original, escrito com auxílio de inteligência artificial a partir das fontes indicadas. Ainda não passou por revisão eclesiástica: em matéria de fé, confira no Catecismo e com o seu pároco.';
/* Só vira botão o que é mesmo uma referência bíblica. */
const bbib=(r,rot)=>/^(cf\.\s*)?(\d\s?)?[A-Za-zÀ-ú]{1,5}\s+\d/.test(r||'')?`<button type="button" class="btn2" data-bib="${esc(r)}">${esc(rot||r)}</button>`:r?`<span class="tag">${esc(r)}</span>`:'';
const aviso=t=>`<p class="aviso">${esc(t||AVISO)}</p>`;
const chip=(t)=>t?`<span class="tag">${esc(t)}</span>`:'';
const card=(href,titulo,resumo,extra)=>`<a class="card" href="${href}">${extra||''}<h3 aria-level="3">${esc(titulo)}</h3>${resumo?`<p>${esc(resumo)}</p>`:''}</a>`;
const volta=(href,t)=>`<a class="volta" href="${href}">‹ ${esc(t)}</a>`;
const subnav=(base,itens,atual)=>`<nav class="chips sub" aria-label="subseções">${itens.map(([v,t])=>`<a class="btn2${v===atual?' on':''}" href="${base}${v?'?ver='+v:''}"${v===atual?' aria-current="page"':''}>${esc(t)}</a>`).join('')}</nav>`;

/* Referências bíblicas. Os Salmos destas referências usam a numeração hebraica; a Bíblia do site usa a da Vulgata. */
function irBiblia(ref){let r=String(ref).replace(/^cf\.\s*/i,'').trim().split(/;| e (?=Sl)/)[0].trim();
  /* Livros de um só capítulo ("Jd 20") e 2Cor 13,14, que na Vulgata é 13,13. */
  r=r.replace(/^(Jd|Fm|Ab|2Jo|3Jo)\s+(\d+)(?![\d,])/,'$1 1,$2').replace(/^2Cor 13,14/,'2Cor 13,13');
  if(!/,/.test(r))r=r.replace(/^(\d?[A-Za-zÀ-ú]+\s+\d+).*/,'$1,1');
  r=r.replace(/^Sl\s+(\d+)/,(m,n)=>{n=+n;return 'Sl '+(n>=10&&n<=147?n-1:n)});bibGo(r)}
/* Endereços internos do aplicativo de origem → endereços deste site. */
function rota(u){if(!u)return '';if(/^https?:/.test(u))return u;let m;
  const T=[[/^\/oracoes\/([\w-]+)/,'/oracoes?id='],[/^\/santos\/([\w-]+)/,'/santos?id='],[/^\/novenas\/([\w-]+)/,'/novenas?id='],[/^\/tercos\/([\w-]+)/,'/tercos?id='],[/^\/sacramentos\/([\w-]+)/,'/sacramentos?id='],[/^\/ordens\/vocacao/,'/ordens?ver=vocacao'],[/^\/ordens\/([\w-]+)/,'/ordens?id='],[/^\/historia\/evento\/([\w-]+)/,'/historia?evento=']];
  for(const [re,base] of T)if((m=u.match(re)))return base+(m[1]||'');
  if(/^\/(novenas|sao-bento|misericordia|horas|oracoes|santos|ordens)/.test(u))return u.replace('/sao-bento','/saobento');return ''}
function refs(a){if(!a||!a.length)return '';return `<div class="refs"><b>Fontes e referências</b><ul>${a.map(r=>{
  const rot=esc(r.titulo+(r.local?' — '+r.local:''));if(r.url&&r.url.startsWith('/biblia'))return `<li><button type="button" data-bib="${esc(r.local)}">${rot}</button></li>`;
  const u=rota(r.url);return `<li>${u?`<a href="${esc(u)}"${u.startsWith('http')?' target="_blank" rel="noopener"':''}>${rot}</a>`:rot}</li>`}).join('')}</ul></div>`}

/* Imagens do acervo, sempre com crédito e licença. */
let IMGS=null;const imgsDe=k=>IMGS&&(IMGS.ligas[k]||[]).map(id=>[id,IMGS.imagens[id]]).filter(x=>x[1])||[];
const src=(id,im,peq)=>`/assets/img/acervo/${id}${peq&&im.p?'-p':''}.webp`;
const credito=im=>`${esc(im.t)}${im.a?', '+esc(im.a):''}${im.d?' ('+esc(im.d)+')':''}. ${esc(im.l)}${im.f?' · '+esc(im.f):''} · <a target="_blank" rel="noopener" href="${esc(im.o)}">Wikimedia Commons</a>`;
const capa=k=>{const x=imgsDe(k)[0];return x?`<img class="capa" src="${src(x[0],x[1],1)}" alt="" loading="lazy" style="object-position:${x[1].x}% ${x[1].y}%">`:''};
const quadro=k=>{const x=imgsDe(k)[0];return x?`<figure class="quadro"><img src="${src(x[0],x[1])}" alt="${esc(x[1].alt)}" loading="lazy"><figcaption>${x[1].leg?esc(x[1].leg)+'<br>':''}${credito(x[1])}</figcaption></figure>`:''};

/* Imagens de papas, fundadores e arte sacra (assets/dados/galeria.json), com crédito. */
let GAL={};
const galeria=()=>dados('galeria').then(g=>GAL=g).catch(()=>GAL={});
const creditoG=im=>`${esc(im.autor)} · ${esc(im.lic)} · <a target="_blank" rel="noopener" href="${esc(im.url)}">Wikimedia Commons</a>`;
const fig=(im,alt)=>`<figure class="quadro"><img src="${esc(im.src)}" alt="${esc(alt)}" loading="lazy"><figcaption>${creditoG(im)}</figcaption></figure>`;
/* Primeiro a imagem curada do acervo; se não houver, a da galeria. */
const capaR=(g,id,chave,alt)=>{const c=capa(chave);if(c)return c;const im=GAL[g]?.[id]?.img;return im?`<img class="capa retrato" src="${esc(im.src)}" alt="${esc(alt||'')}" loading="lazy">`:''};
const quadroR=(g,id,chave,alt)=>{const q=quadro(chave);if(q)return q;const im=GAL[g]?.[id]?.img;return im?fig(im,alt):''};

/* Favoritos */
const favs=()=>ler('favoritos',[]);
const favBtn=(href,titulo,tipo)=>{const on=favs().some(f=>f.h===href);return `<button type="button" class="btn2 fav" data-fav="${esc(href)}" data-t="${esc(titulo)}" data-k="${esc(tipo)}" aria-pressed="${on}">${on?'★ Guardado':'☆ Guardar'}</button>`};
let COPIAS=[];const copiar=t=>`<button type="button" class="btn2" data-copy="${COPIAS.push(t)-1}">Copiar</button>`;

/* ───── ORAÇÕES ───── */
let ocat='',obusca='';
async function oracoes(el,q){const [d]=await todos('oracoes','imagens').then(x=>{IMGS=x[1];return x});
  const nomes=Object.fromEntries(d.categorias.map(c=>[c[0],c[1]]));const id=q.get('id');
  if(id){const o=d.lista.find(x=>x.id===id);if(!o)return naoAchei(el,'/oracoes');const h='/oracoes?id='+o.id;
    const tudo=o.title+'\n\n'+o.body+(o.latin?'\n\n'+(o.latinTitle||'')+'\n'+o.latin:'');
    el.innerHTML=`<div class="folha">${volta('/oracoes','Todas as orações')}${quadro('oracao:'+o.id)}<article class="card">${chip(nomes[o.category])}<h2 aria-level="2">${esc(o.title)}</h2>${o.summary?`<p class="mini">${esc(o.summary)}</p>`:''}<div class="acoes">${favBtn(h,o.title,'Oração')}${copiar(tudo)}</div>${window.LuxLatim.bloco(par(o.body),o.latin,'oracao:'+o.id,o.latin&&o.latinTitle)}${(o.steps||[]).map((s,i)=>`<details${i?'':' open'}><summary>${i+1}. ${esc(s.titulo)}</summary>${s.referencia?`<p class="mini">${bbib(s.referencia)}</p>`:''}${par(s.texto)}</details>`).join('')}<p class="mini">${esc(o.source||'')}${o.license?' '+esc(o.license):''}${o.translation?' Tradução: '+esc(o.translation):''}</p>${refs(o.refs)}</article></div>`;window.LuxLatim.abrir(el);return o.title}
  el.innerHTML=`<input class="sb" id="oq" type="search" placeholder="Buscar oração…" aria-label="buscar oração" value="${esc(obusca)}"><div class="chips" id="oc"></div><p class="mini" id="on" style="text-align:center" role="status"></p><div class="grid" id="ol"></div>`;
  const usadas=d.categorias.filter(c=>d.lista.some(o=>o.category===c[0]||(o.extra||[]).includes(c[0])));
  const chips=()=>$('oc').innerHTML=[['','Todas'],...usadas].map(c=>`<button type="button" data-c="${c[0]}" class="${c[0]===ocat?'on':''}">${esc(c[1])}</button>`).join('');
  const lista=()=>{const n=norm(obusca);const r=d.lista.filter(o=>(!ocat||o.category===ocat||(o.extra||[]).includes(ocat))&&(!n||norm(o.title+' '+(o.latinTitle||'')+' '+o.body).includes(n)));
    $('on').textContent=r.length+' oração(ões)';$('ol').innerHTML=r.map(o=>card('/oracoes?id='+o.id,o.title,(o.summary||o.body).slice(0,110),chip(nomes[o.category]))).join('')||'<p class="vazio">Nada encontrado.</p>'};
  $('oc').onclick=e=>{const b=e.target.closest('button');if(b){ocat=b.dataset.c;chips();lista()}};$('oq').oninput=e=>{obusca=e.target.value;lista()};chips();lista()}

/* ───── NOVENAS ───── */
const DIA=864e5,utc=s=>Date.parse(s+'T00:00:00Z'),somar=(s,n)=>new Date(utc(s)+n*DIA).toISOString().slice(0,10),entre=(a,b)=>Math.round((utc(b)-utc(a))/DIA);
function pascoa(ano){const a=ano%19,b=Math.floor(ano/100),c=ano%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return `${ano}-${pad(Math.floor(n/31))}-${pad(n%31+1)}`}
function periodo(r){if(r.tipo==='livre')return null;const h=hojeISO(),y=+h.slice(0,4);for(const a of [y-1,y,y+1]){const ini=r.tipo==='fixa'?`${a}-${pad(r.mes)}-${pad(r.dia)}`:somar(pascoa(a),r.dias),fim=somar(ini,8);if(fim>=h)return{ini,fim,curso:ini<=h,faltam:Math.max(0,entre(h,ini)),dia:ini<=h?entre(ini,h)+1:null}}return null}
const br=s=>s.split('-').reverse().join('/');
const quando=p=>!p?'Em qualquer época':p.curso?`Em curso: ${p.dia}º dia`:`Próxima: ${br(p.ini)} (${p.faltam} dia${p.faltam>1?'s':''})`;
async function novenas(el,q){const [d,im,t]=await todos('devocoes','imagens','tradicao');IMGS=im;const id=q.get('id');
  if(!id){const sobre=t.paginas.find(p=>p.id==='novenas');
    el.innerHTML=aviso('As reflexões e orações de cada dia são textos próprios, escritos com auxílio de IA e ainda sem revisão eclesiástica. As datas seguem a tradição de cada devoção.')+Object.entries(d.categoriasNovena).map(([c,nome])=>{const l=d.novenas.filter(n=>n.category===c).sort((a,b)=>(periodo(a.start)?.faltam??999)-(periodo(b.start)?.faltam??999));return l.length?`<h2 class="sec">${esc(nome)}</h2><div class="grid">${l.map(n=>card('/novenas?id='+n.id,n.name,n.summary,capa('novena:'+n.id)+chip(quando(periodo(n.start))))).join('')}</div>`:''}).join('')+`<div class="folha">${sobre.secoes.map(s=>`<details><summary>${esc(s.titulo)}</summary>${txt(s.texto)}</details>`).join('')}${refs(sobre.refs)}</div>`;return}
  const n=d.novenas.find(x=>x.id===id);if(!n)return naoAchei(el,'/novenas');const p=periodo(n.start),h='/novenas?id='+n.id;
  let prog=ler('novena-'+n.id,[]),dia=p&&p.curso?p.dia-1:Math.min(8,[...Array(9).keys()].find(i=>!prog.includes(i))??0);
  el.innerHTML=`<div class="folha">${volta('/novenas','Todas as novenas')}${quadro('novena:'+n.id)}<article class="card"><h2 aria-level="2">${esc(n.name)}</h2><p>${chip(n.dateLabel)}${chip(quando(p))}</p><div class="acoes">${favBtn(h,n.name,'Novena')}</div><p>${esc(n.intention)}</p><details><summary>Origem</summary>${par(n.origin)}</details></article>${aviso()}<div class="dia" id="nd" role="group" aria-label="dias da novena"></div><article class="card" id="nc"></article>${n.latin?`<details><summary>Latim</summary><div class="lat-t">${par(n.latin)}</div></details>`:''}<p class="mini">${esc(n.latinNote||'')}</p>${refs(n.refs)}</div>`;
  const ver=()=>{const x=n.days[dia];$('nd').innerHTML=n.days.map((_,i)=>`<button type="button" data-d="${i}" class="${i===dia?'on':prog.includes(i)?'feito':''}" aria-label="dia ${i+1}${prog.includes(i)?', rezado':''}">${i+1}</button>`).join('');
    $('nc').innerHTML=`<span class="tag">${dia+1}º dia</span><h2 aria-level="2">${esc(x.title)}</h2>${sec('Oração inicial',par(n.opening))}<p>${bbib(x.reference)}</p>${sec('Reflexão',par(x.reflection))}${sec('Oração do dia',par(x.prayer))}${x.latin?`<div class="lat-t">${par(x.latin)}</div>`:''}${sec('Gesto',par(x.practice))}${sec('Oração final',par(n.closing))}<div class="acoes"><button type="button" class="btn" id="nf">${prog.includes(dia)?'✓ Rezado':'Marcar como rezado'}</button>${copiar(`${n.name} — ${dia+1}º dia: ${x.title}\n\n${n.opening}\n\n${x.reference}\n${x.reflection}\n\n${x.prayer}\n\n${n.closing}`)}</div><p class="mini">${prog.length} de 9 dias rezados. A marcação fica só neste aparelho.</p>`;
    $('nf').onclick=()=>{prog=prog.includes(dia)?prog.filter(i=>i!==dia):[...prog,dia];gravar('novena-'+n.id,prog);ver()}};
  $('nd').onclick=e=>{const b=e.target.closest('button');if(b){dia=+b.dataset.d;ver()}};ver();return n.name}

/* ───── JEJUNS E QUARESMAS ───── */
const citar=([ab,c,a,b])=>`${ab} ${c},${a}${b>a?'-'+b:''}`;
const AVISO_J='Explicações escritas com auxílio de inteligência artificial, ainda sem revisão eclesiástica nem médica. O texto bíblico é o da tradução do Pe. Matos Soares, com o latim da Vulgata.';
const cuidados=r=>`<div class="aviso" role="note"><div><p><b>Antes de jejuar.</b> ${esc(r.saude)}</p><p>${esc(r.conselho)}</p></div></div>`;
async function jejuns(el,q){const [d,b]=await Promise.all([dados('jejuns'),json('/assets/biblia.json')]);const id=q.get('id');
  if(!id){el.innerHTML=`<div class="folha">${cuidados(d.regra)}<details><summary>O que a Igreja pede</summary>${ul(d.regra.obriga)}</details></div><div class="grid">${d.jejuns.map(j=>card('/jejuns?id='+j.id,j.nome,j.resumo,j.refs.length?chip(citar(j.refs[0])):chip('Devocional'))).join('')}${card('/quaresmas?id=sao-miguel','Jejum da Quaresma de São Miguel','Devoção de 15 de agosto a 29 de setembro, com oração e penitência.',chip('Quaresma'))}</div>${aviso(AVISO_J)}`;return}
  const j=d.jejuns.find(x=>x.id===id);if(!j)return naoAchei(el,'/jejuns');
  const textos=await Promise.all(j.refs.map(([ab,c,a,f])=>trecho(b.findIndex(x=>x[1]===ab),c,a,f)));
  el.innerHTML=`<div class="folha">${volta('/jejuns','Todos os jejuns')}<article class="card"><h2 aria-level="2">${esc(j.nome)}</h2><p>${esc(j.resumo)}</p><div class="acoes">${favBtn('/jejuns?id='+j.id,j.nome,'Jejum')}</div>${j.nota?`<p><b>${esc(j.nota)}</b></p>`:''}${sec('O relato',par(j.historia))}${textos.map((t,i)=>`<h3 aria-level="3">${esc(citar(j.refs[i]))}</h3>${duploH(t.pt,t.la)}`).join('')}${sec('O sentido',par(j.sentido))}${sec('Como viver hoje',ul(j.viver))}${j.cuidado?`<p class="aviso" role="note"><span><b>Atenção.</b> ${esc(j.cuidado)}</span></p>`:''}</article>${cuidados(d.regra)}${aviso(AVISO_J)}</div>`;window.LuxLatim.abrir(el);return j.nome}
/* Próximo período (ou o que está em curso) de uma quaresma. */
function epoca(x){const h=hojeISO(),y=+h.slice(0,4);for(const a of [y-1,y,y+1]){const data=r=>r.tipo==='fixa'?`${a}-${pad(r.mes)}-${pad(r.dia)}`:somar(pascoa(a),r.dias);const ini=data(x.inicio),fim=data(x.fim);if(fim>=h){const dias=[];for(let s=ini;s<=fim;s=somar(s,1))if(x.comDomingos||new Date(utc(s)).getUTCDay()!==0)dias.push(s);return{ini,fim,dias,curso:ini<=h,faltam:Math.max(0,entre(h,ini))}}}}
const situacao=e=>e.curso?`Em curso até ${br(e.fim)}`:`Começa em ${br(e.ini)} (${e.faltam} dia${e.faltam>1?'s':''})`;
async function quaresmas(el,q){const [d,o]=await todos('jejuns','oracoes');const id=q.get('id');
  if(!id){el.innerHTML=`<div class="folha">${aviso('Só a Quaresma antes da Páscoa é tempo litúrgico de toda a Igreja. As demais são devoções voluntárias. Os roteiros foram escritos com auxílio de IA, ainda sem revisão eclesiástica.')}</div><div class="grid">${d.quaresmas.map(x=>card('/quaresmas?id='+x.id,x.nome,x.resumo,chip(situacao(epoca(x))))).join('')}</div>`;return}
  const x=d.quaresmas.find(y=>y.id===id);if(!x)return naoAchei(el,'/quaresmas');
  const e=epoca(x),n=e.dias.length,chave='quaresma-'+x.id,hoje=e.dias.indexOf(hojeISO());
  let prog=ler(chave,[]).filter(i=>i<n),dia=hoje>=0?hoje:Math.max(0,[...Array(n).keys()].find(i=>!prog.includes(i))??0);
  const oracao=oid=>{const p=o.lista.find(y=>y.id===oid);return p?`<h3 aria-level="3">${esc(p.title)}</h3>${window.LuxLatim.bloco(par(p.body),p.latin,'oracao:'+p.id)}`:''};
  el.innerHTML=`<div class="folha">${volta('/quaresmas','Todas as quaresmas')}<article class="card"><h2 aria-level="2">${esc(x.nome)}</h2><p>${chip(x.periodo)}${chip(situacao(e))}</p><div class="acoes">${favBtn('/quaresmas?id='+x.id,x.nome,'Quaresma')}</div>${sec('Origem',par(x.origem))}${sec('Como fazer',ul(x.como))}${x.nota?`<p class="mini">${esc(x.nota)}</p>`:''}</article>${cuidados(d.regra)}<div class="dia" id="qd" role="group" aria-label="dias da quaresma"></div><article class="card" id="qc"></article><div class="acoes"><button type="button" class="btn2" id="qz">Recomeçar a contagem</button><a class="btn2" href="/jejuns">Ver os jejuns</a></div></div>`;
  const ver=()=>{const s=x.semanas[Math.min(x.semanas.length-1,Math.floor(dia*x.semanas.length/n))];
    $('qd').innerHTML=[...Array(n).keys()].map(i=>`<button type="button" data-d="${i}" class="${i===dia?'on':prog.includes(i)?'feito':''}" aria-label="dia ${i+1}${prog.includes(i)?', rezado':''}">${i+1}</button>`).join('');
    $('qc').innerHTML=`<span class="tag">${dia+1}º dia de ${n}</span><h2 aria-level="2">${esc(s.titulo)}</h2>${x.id==='sao-miguel'?oracao('sao-miguel'):''}<p>${bbib(s.ref)}</p><p>${esc(s.reflexao)}</p>${sec('Gesto',par(s.gesto))}${oracao('pai-nosso')}<div class="acoes"><button type="button" class="btn" id="qf">${prog.includes(dia)?'✓ Rezado':'Marcar como rezado'}</button></div><p class="mini">${prog.length} de ${n} dias rezados. Conta só a oração, e fica neste aparelho.</p>`;
    window.LuxLatim.abrir($('qc'));
    $('qf').onclick=()=>{prog=prog.includes(dia)?prog.filter(i=>i!==dia):[...prog,dia];gravar(chave,prog);ver()}};
  $('qd').onclick=ev=>{const b=ev.target.closest('button');if(b){dia=+b.dataset.d;ver()}};
  $('qz').onclick=()=>{if(confirm('Apagar as marcações desta quaresma?')){prog=[];dia=0;gravar(chave,prog);ver()}};ver();return x.nome}

/* ───── DEVOÇÕES ───── */
async function devocoes(el,q){const [d,o]=await todos('praticas','oracoes');const id=q.get('id');
  const nota=aviso('Devoções particulares ajudam a rezar, mas não são obrigação nem substituem a Missa e os sacramentos. Os textos explicativos foram escritos com auxílio de IA, sem revisão eclesiástica.');
  if(!id){el.innerHTML=`<div class="folha">${nota}</div><div class="grid">${d.map(x=>card('/devocoes?id='+x.id,x.nome,x.resumo,chip(x.quando))).join('')}${card('/tercos','Terços devocionais','Misericórdia, São Miguel, São José, Sete Dores e outros.',chip('Contas'))}${card('/novenas','Novenas','Nove dias de oração para as festas do ano.',chip('9 dias'))}</div>`;return}
  const x=d.find(y=>y.id===id);if(!x)return naoAchei(el,'/devocoes');
  const orac=x.oracoes.map(i=>o.lista.find(p=>p.id===i)).filter(Boolean);
  el.innerHTML=`<div class="folha">${volta('/devocoes','Todas as devoções')}<article class="card"><h2 aria-level="2">${esc(x.nome)}</h2><p>${chip(x.quando)}</p><p>${esc(x.resumo)}</p><div class="acoes">${favBtn('/devocoes?id='+x.id,x.nome,'Devoção')}</div>${sec('Origem',par(x.origem))}${sec('Como fazer',ul(x.como))}${x.passos.map(p=>`<h3 aria-level="3">${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>`).join('')}${x.nota?`<p class="aviso" role="note"><span>${esc(x.nota)}</span></p>`:''}</article>${orac.map(p=>`<article class="card"><h2 aria-level="2">${esc(p.title)}</h2>${window.LuxLatim.bloco(par(p.body),p.latin,'oracao:'+p.id)}</article>`).join('')}${nota}</div>`;window.LuxLatim.abrir(el);return x.nome}

/* ───── TERÇOS DEVOCIONAIS ───── */
function textoPasso(t,p,lib){
  if(p.oracao==='anuncio'){const g=t.structure.grupos[p.grupo];return{titulo:`${p.grupo+1}ª ${t.structure.nomeGrupo}: ${g.titulo}`,pt:g.meditacao+(g.pedido?'\n\nPedimos: '+g.pedido:''),ref:g.referencia}}
  const x=t.structure.textos[p.oracao],o=lib[x?x.base:p.oracao];
  if(x)return{titulo:x.titulo,pt:(x.antes?x.antes.pt+'\n\n':'')+(x.pt||o?.body||''),la:x.la?(x.antes?.la?x.antes.la+'\n\n':'')+x.la:o?.latin,nota:x.nota};
  return{titulo:o?.title||p.oracao,pt:o?.body||'',la:o?.latin}}
function tocador(box,t,lib){const chave='terco-'+t.id;let i=Math.min(ler(chave,0),t.passos.length-1);
  box.innerHTML=`<div class="rz"><div class="rcol"><svg class="dev-svg" viewBox="0 0 600 900" role="img" aria-label="Contas: ${esc(t.name)}"></svg></div><div class="rs"><div class="bar"><div></div></div><article class="card" aria-live="polite"></article><div class="tlnav"><button type="button" data-a="-1">‹ ANTERIOR</button><button type="button" data-a="1">PRÓXIMA ›</button><button type="button" data-a="0">REINICIAR</button></div></div></div>`;
  const svg=box.querySelector('svg'),ct=box.querySelector('.card'),bar=box.querySelector('.bar>div');const ord=t.pecas.filter(p=>/^[gc]\d/.test(p.id));
  const desenha=()=>{const p=t.passos[i],x=textoPasso(t,p,lib),feitas=new Set(t.passos.slice(0,i).map(s=>s.peca));
    const cl=id=>id===p.peca?'atual':feitas.has(id)?'feita':'';
    svg.innerHTML=`<circle class="fio" cx="300" cy="284" r="236" style="fill:none"/><path class="fio" style="fill:none" d="M300 520V${t.pecas.find(a=>a.id==='cruz').y}"/>`+t.pecas.map(a=>a.tipo==='cruz'?`<path data-peca="${a.id}" class="${cl(a.id)}" d="M${a.x-7} ${a.y}h14v14h14v14h-14v30h-14v-30h-14v-14h14z"/>`:`<circle data-peca="${a.id}" class="${cl(a.id)}" cx="${a.x}" cy="${a.y}" r="${a.tipo==='medalha'?22:a.tipo==='grande'?15:Math.min(10,Math.max(6,500/(ord.length||50)))}"/>`).join('');
    ct.innerHTML=`<span class="tag">Passo ${i+1} de ${t.passos.length}</span> ${p.total>1?chip(p.numero+' de '+p.total):''}${p.opcional?chip('opcional'):''}<h3 aria-level="3">${esc(x.titulo)}</h3><p class="mini">${esc(p.lugar)}</p><p class="pre">${esc(x.pt)}</p>${x.ref?`<p>${bbib(x.ref)}</p>`:''}${x.la?`<details><summary>Latim</summary><p class="pre lat-t">${esc(x.la)}</p></details>`:''}${x.nota?`<p class="mini">${esc(x.nota)}</p>`:''}`;
    bar.style.setProperty('--p',(i+1)/t.passos.length);gravar(chave,i)};
  box.onclick=e=>{const a=e.target.closest('[data-a]'),c=e.target.closest('[data-peca]');if(a){const v=+a.dataset.a;i=v?Math.max(0,Math.min(t.passos.length-1,i+v)):0;desenha()}else if(c){const k=t.passos.findIndex(s=>s.peca===c.dataset.peca);if(k>=0){i=k;desenha()}}};desenha()}
const fichaTerco=t=>`<article class="card"><h2 aria-level="2">${esc(t.name)}</h2><p>${esc(t.summary)}</p><div class="acoes">${favBtn('/tercos?id='+t.id,t.name,'Terço')}</div><p class="mini">${esc(t.nature)}</p><details><summary>Origem e tradição</summary>${par(t.origin)}${par(t.tradition)}<p class="mini">${esc(t.edition)}</p></details>${t.variants.length?`<details><summary>Modos de rezar e variações</summary>${t.variants.map(v=>`<p><b>${esc(v.nome)}.</b> ${esc(v.explica)}</p>`).join('')}</details>`:''}<p>${esc(t.intro)}</p><p class="mini">${esc(t.license)}</p></article>`;
async function tercos(el,q){const [d,o,im]=await todos('devocoes','oracoes','imagens');IMGS=im;const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));const id=q.get('id');
  if(!id){el.innerHTML=aviso('A estrutura de cada terço foi conferida em fontes publicadas; as meditações são textos próprios, escritos com auxílio de IA e sem revisão eclesiástica.')+`<div class="grid">${card('/rosario','Santo Rosário','Os quatro conjuntos de mistérios, com bolinhas.',capa('pagina:rosario')+chip('Rosário'))}${d.tercos.map(t=>card('/tercos?id='+t.id,t.name,t.summary,capa('terco:'+t.id)+chip(t.passos.length+' passos'))).join('')}</div>${d.fora.length?`<div class="folha"><details><summary>Devoções que ficaram de fora, e por quê</summary>${d.fora.map(f=>`<p><b>${esc(f.nome)}.</b> ${esc(f.motivo)}</p>`).join('')}</details></div>`:''}`;return}
  const t=d.tercos.find(x=>x.id===id);if(!t)return naoAchei(el,'/tercos');
  el.innerHTML=`<div class="folha">${volta('/tercos','Todos os terços')}${fichaTerco(t)}</div><div id="toc" style="margin-top:1.2rem"></div><div class="folha">${refs(t.refs)}</div>`;tocador($('toc'),t,lib);return t.name}

async function misericordia(el){const [d,o,t,im]=await todos('devocoes','oracoes','tradicao','imagens');IMGS=im;const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));
  const terco=d.tercos.find(x=>x.id==='misericordia'),pg=t.paginas.find(p=>p.id==='divina-misericordia');
  el.innerHTML=`<div class="folha">${quadro('terco:misericordia')}${fichaTerco(terco)}</div><h2 class="sec">Rezar o Terço da Misericórdia</h2><div id="toc"></div><div class="folha">${aviso()}${pg.secoes.map(s=>`<details><summary>${esc(s.titulo)}</summary>${txt(s.texto)}</details>`).join('')}<div class="acoes"><a class="btn2" href="/novenas?id=misericordia">Novena da Misericórdia</a></div>${refs([...pg.refs,...terco.refs])}</div>`;tocador($('toc'),terco,lib)}

/* ───── SÃO BENTO ───── */
async function saobento(el){const [t,im]=await todos('tradicao','imagens');IMGS=im;const pg=t.paginas.find(p=>p.id==='sao-bento');
  el.innerHTML=`<div class="folha">${quadro('santo:sao-bento')}${aviso()}${pg.secoes.map((s,i)=>`<details${i?'':' open'}><summary>${esc(s.titulo)}</summary>${txt(s.texto)}</details>`).join('')}<h2 aria-level="2">As letras da Medalha</h2>${quadro('pagina:sao-bento')}<div class="rola"><table class="tabela"><thead><tr><th>Onde</th><th>Letras</th><th>Latim</th><th>Português</th></tr></thead><tbody>${t.medalha.map(m=>`<tr><td>${esc(m.onde)}</td><td><b>${esc(m.letras)}</b></td><td><i>${esc(m.latim)}</i></td><td>${esc(m.portugues)}</td></tr>`).join('')}</tbody></table></div><h2 aria-level="2">Temas da Regra</h2><div class="linha">${t.regra.map(r=>`<div class="card"><h3 aria-level="3">${esc(r.tema)}</h3><p class="mini">${esc(r.onde)}</p><p>${esc(r.texto)}</p></div>`).join('')}</div><div class="acoes"><a class="btn2" href="/novenas?id=sao-bento">Novena de São Bento</a><a class="btn2" href="/ordens?id=beneditinos">Beneditinos</a><a class="btn2" href="/santos?id=sao-bento">Ficha do santo</a></div>${refs(pg.refs)}</div>`}

/* ───── LITURGIA DAS HORAS ───── */
const ARQ={};const json=u=>ARQ[u]||(ARQ[u]=fetch(u).then(r=>{if(!r.ok)throw new Error(u);return r.json()}).catch(e=>{delete ARQ[u];throw e}));
const latino=i=>json(`/assets/vulgata/${i}.json?v=1`);
/* Trecho bíblico nas duas línguas (Matos Soares e Vulgata Clementina). */
async function trecho(livro,cap,de,ate){const [b,v]=await Promise.all([json('/assets/biblia.json'),latino(livro)]);
  const linhas=a=>a[cap-1].slice(de-1,Math.min(ate,a[cap-1].length)).map((t,i)=>`<p><sup>${de+i}</sup> ${esc(t)}</p>`).join('');
  return {pt:linhas(b[livro][3]),la:linhas(v)}}
const duplo=(pt,la)=>window.LuxLatim.bloco(pt,la);
/* Como bloco(), mas com o latim já em HTML. */
const duploH=(pt,la)=>window.LuxLatim.bloco(pt,'',null).replace('<div class="bl-la" lang="la"></div>',()=>`<div class="bl-la" lang="la">${la}</div>`);
/* Dia litúrgico no Brasil: tempo, semana do saltério (1 a 4) e celebrações com salmos próprios. */
function diaLit(iso){const ano=+iso.slice(0,4),dia=s=>new Date(s+'T12:00:00Z').getUTCDay(),domDe=s=>somar(s,-dia(s));
  const adv=a=>{const n=`${a}-11-27`;return somar(n,(7-dia(n))%7)},domEntre=(mes,d)=>{const n=`${ano}-${mes}-${d}`;return somar(n,(7-dia(n))%7)};
  const E=pascoa(ano),epif=domEntre('01','02'),bat=+epif.slice(8)>=7?somar(epif,1):somar(epif,7),a1=adv(ano),dom=domDe(iso),sem=(ini)=>Math.floor(entre(ini,dom)/7);
  const md=iso.slice(5),de=n=>somar(E,n),r={dia:dia(iso),tempo:'comum',festa:'',oitava:'',triduo:false};let n;
  if(md>='12-25'){r.tempo='natal';r.oitava='natal';n=sem(a1)+1}
  else if(iso>=a1){r.tempo='advento';n=sem(a1)+1}
  else if(iso<=bat){r.tempo='natal';n=sem(adv(ano-1))+1;if(md==='01-01')r.oitava='natal'}
  else if(iso<de(-46)){n=sem(domDe(bat))+1}
  else if(iso<de(0)){r.tempo='quaresma';n=iso<de(-42)?4:sem(de(-42))+1;r.triduo=iso>=de(-3)}
  else if(iso<=de(49)){r.tempo='pascoa';n=sem(de(0))+1;if(iso<=de(6))r.oitava='pascoa'}
  else n=34-Math.round(entre(dom,somar(a1,-7))/7);
  r.semana=((n-1)%4+4)%4+1;
  const fixas={'01-01':'Santa Maria, Mãe de Deus','03-19':'São José','03-25':'Anunciação do Senhor','06-24':'Nascimento de São João Batista','10-12':'Nossa Senhora Aparecida','12-08':'Imaculada Conceição','12-25':'Natal do Senhor'};
  const moveis={[epif]:'Epifania do Senhor',[bat]:'Batismo do Senhor',[de(42)]:'Ascensão do Senhor',[de(49)]:'Pentecostes',[de(56)]:'Santíssima Trindade',[de(60)]:'Corpus Christi',[de(68)]:'Sagrado Coração de Jesus',[domEntre('06','28')]:'São Pedro e São Paulo',[domEntre('08','15')]:'Assunção de Nossa Senhora',[domEntre('11','01')]:'Todos os Santos',[somar(a1,-7)]:'Cristo Rei'};
  r.festa=moveis[iso]||fixas[md]||'';
  if(r.tempo==='natal'&&md>='12-26'&&r.dia===0||md==='12-30'&&dia(`${ano}-12-25`)===0)r.festa='Sagrada Família';
  return r}
const TEMPO={advento:'Advento',natal:'Tempo do Natal',quaresma:'Quaresma',pascoa:'Tempo Pascal',comum:'Tempo Comum'},DIAS=['dom','seg','ter','qua','qui','sex','sab'];
/* Salmos e cânticos do dia; devolve itens:null quando a celebração tem textos próprios. */
function salmodia(S,id,iso){const d=diaLit(iso),k={oficio:'o',laudes:'l',media:'m',vesperas:'v'}[id],forte=d.tempo!=='comum';
  const nome=d.festa||(d.oitava==='natal'?'Oitava do Natal':d.oitava==='pascoa'?'Oitava da Páscoa':'');
  const base={d,nome,rotulo:`${nome?nome+' · ':''}${TEMPO[d.tempo]}`};
  if(d.triduo)return{...base,itens:null};
  if(id==='laudes'&&iso===somar(pascoa(+iso.slice(0,4)),-46))return{...base,itens:null};
  if(id==='vesperas'){
    const am=somar(iso,1),a=diaLit(am);
    if(d.dia===6&&!d.oitava&&!d.festa)return a.festa?{...base,itens:null}:{...base,itens:S[a.semana].dom.i,nota:`I Vésperas do domingo (semana ${a.semana} do saltério)`};
    if(d.festa==='Sagrada Família'||iso.endsWith('12-31'))return{...base,itens:null};
    if(d.oitava==='natal'){return{...base,itens:[S[1].dom.v[0],S[4].dom.i[1],S[1].seg.natal],nota:'Salmos do Natal'}}
    if(d.oitava==='pascoa')return{...base,itens:S[1].dom.v,nota:'Salmos do Domingo de Páscoa'};
    if(d.festa||(a.festa&&am.slice(5)!=='01-01'))return{...base,itens:null}}
  if(d.festa||d.oitava){
    if(id==='laudes'||(id==='media'&&d.oitava==='pascoa'))return{...base,itens:S[1].dom[k],nota:'Salmos do domingo da 1ª semana, como nas festas'};
    if(id==='oficio')return{...base,itens:null}}
  const x=S[d.semana][DIAS[d.dia]];let itens=x[k]||x[forte?'s':'c'];
  if(id==='oficio'&&!x.o)itens=x[forte?'s':'c'];
  else if(id==='oficio'&&x.s&&!forte)itens=x.c;
  if(id==='vesperas'&&d.dia===0&&d.tempo==='quaresma')itens=[itens[0],itens[1],S[1].dom.quaresma];
  return{...base,itens,nota:`Semana ${d.semana} do saltério`}}
async function roteiro(box,hora,lib){const [d,S]=await Promise.all([dados('horas'),dados('salterio')]),h=d.horas[hora.id],par=window.LuxLatim.par;
  const t=(x)=>duplo(par(x.pt),x.la),ora=id=>{const o=lib[id];return o?duplo(par(o.body),o.latin):''},sec3=(n,c)=>c?`<h3 aria-level="3">${n}</h3>${c}`:'';
  const hoje=hojeISO(),sm=salmodia(S,hora.id==='completas'?'laudes':hora.id,hoje),gl=lib['gloria-ao-pai'],gloria=gl?duplo(par(gl.body),gl.latin):'';
  let itens=sm.itens;
  if(hora.id==='completas'){const i=sm.d.festa?0:new Date().getDay();itens=h.salmosPorDia[i].map(x=>({t:`Salmo ${x.n>9?`${x.n+1} (${x.n})`:x.n}${x.de>1&&x.ate<999?`, ${x.de}-${x.ate}`:''}`,p:[{l:22,c:x.n,v:[[x.de,x.ate]]}],s:1}))}
  else if(hora.id==='oficio'&&itens)itens=[{t:'Invitatório — Salmo 95 (94)',p:[{l:22,c:94,v:[[1,999]]}],s:1},...itens];
  const texto=async it=>{const r=[];for(const p of it.p)for(const [de,ate] of p.v)r.push(await trecho(p.l,p.c,de,ate));return{pt:r.map(x=>x.pt).join(''),la:r.map(x=>x.la).join('')}};
  const [tx,le]=await Promise.all([Promise.all((itens||[]).map(texto)),trecho(h.leitura.livro,h.leitura.cap,h.leitura.de,h.leitura.ate)]);
  const data=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const salmos=itens?itens.map((s,i)=>sec3(esc(s.t),duploH(tx[i].pt,tx[i].la)+(s.s?gloria:''))).join(''):`<p class="aviso" role="note"><span>Nesta celebração os salmos desta hora são próprios. Reze-os pela edição oficial indicada no alto da página.</span></p>`;
  box.innerHTML=`<article class="card lh"><h2 aria-level="2">Rezar ${esc(hora.nome)} agora</h2><p><b>${esc(data)}</b> · ${esc(sm.rotulo)}${itens&&sm.nota&&hora.id!=='completas'?` · ${esc(sm.nota)}`:''}</p><p class="mini">Os salmos e cânticos seguem o saltério de quatro semanas, na tradução do Pe. Matos Soares, sem as antífonas. Em festas de santos pode haver textos próprios. A leitura breve, o responsório e as orações deste roteiro são fixos, de devoção, e não os do ofício de hoje. A meditação${h.preces?' e as preces foram escritas':' foi escrita'} com IA, sem revisão eclesiástica.</p>
${sec3('Invocação inicial',t(h.abertura||d.abertura))}${h.exame?sec3('Exame de consciência',t(h.exame)+ora('confiteor-antigo')):''}
${hora.hino&&lib[hora.hino]?sec3('Hino — '+esc(lib[hora.hino].title),ora(hora.hino)):''}
${salmos}
${sec3('Leitura breve — '+esc(h.leitura.ref),duploH(le.pt,le.la))}${sec3('Meditação',`<p>${esc(h.meditacao)}</p>`)}${sec3('Responsório',t(h.responsorio))}
${hora.cantico?sec3(esc(hora.cantico.nome),ora(hora.cantico.oracao)):''}${h.preces?sec3('Preces',t(h.preces))+sec3('Pai-Nosso',ora('pai-nosso')):''}
${sec3('Oração final',t(h.oracao))}${h.bencao?sec3('Bênção',t(h.bencao)):''}${h.antifona?sec3('Antífona de Nossa Senhora',ora(h.antifona)):''}</article>`;}
async function horas(el,q){const [l,o,t]=await todos('liturgia','oracoes','tradicao');const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));const h=new Date().getHours();
  const atual=[...l.horas].filter(x=>x.de&&h>=x.de).sort((a,b)=>b.de-a.de)[0]||l.horas.find(x=>x.id==='completas');
  const sel=l.horas.find(x=>x.id===q.get('id'))||atual;const pg=t.paginas.find(p=>p.id==='liturgia-das-horas');
  const liga=(id,r)=>lib[id]?`<a class="btn2" href="/oracoes?id=${id}">${esc(r||lib[id].title)}</a>`:'';
  el.innerHTML=`<div class="folha">${`<p class="aviso" role="note"><span>O texto oficial completo do dia (antífonas, leituras e orações) é o da CNBB, publicado no livro da Liturgia das Horas e no aplicativo <a href="https://apps.apple.com/br/app/id366297822" target="_blank" rel="noopener">iLiturgia (iPhone e iPad)</a>, em coedição com as Edições CNBB. Aqui você reza os salmos do saltério para o dia, com um roteiro de apoio.</span></p>`}<nav class="chips sub" aria-label="horas">${l.horas.map(x=>`<a class="btn2${x.id===sel.id?' on':''}" href="/horas?id=${x.id}">${esc(x.nome)}${x.id===atual.id?' · agora':''}</a>`).join('')}</nav><article class="card"><h2 aria-level="2">${esc(sel.nome)}</h2><p class="lat-t">${esc(sel.latim)}</p>${chip(sel.quando)}<p>${esc(sel.texto)}</p><div class="acoes">${liga(sel.hino,'Hino')}${sel.cantico?liga(sel.cantico.oracao,sel.cantico.nome):''}</div></article><div id="lh-r" aria-live="polite"><p class="vazio" role="status">Preparando o roteiro…</p></div><h2 aria-level="2">A ordem de uma hora</h2><ol>${l.partes.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>${pg.secoes.map(s=>`<details><summary>${esc(s.titulo)}</summary>${txt(s.texto)}</details>`).join('')}${refs([l.iglh,...pg.refs])}</div>`;
  roteiro($('lh-r'),sel,lib).catch(()=>{const b=$('lh-r');if(b)b.innerHTML='<p class="vazio">Não foi possível carregar o roteiro agora. Tente recarregar a página.</p>'})}

/* ───── ANO LITÚRGICO ───── */
const GRP={advento:'Advento',natal:'Natal',quaresma:'Quaresma','semana-santa':'Semana Santa',pascal:'Tempo Pascal',ano:'Ao longo do ano'};
async function tempos(el,q){const [l,o,im]=await todos('liturgia','oracoes','imagens');IMGS=im;const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));
  const oras=a=>{const x=(a||[]).filter(i=>lib[i]);return x.length?sec('Orações deste tempo',`<div class="acoes">${x.map(i=>`<a class="btn2" href="/oracoes?id=${i}">${esc(lib[i].title)}</a>`).join('')}</div>`):''};
  const faq=a=>a&&a.length?sec('Perguntas',a.map(f=>`<details><summary>${esc(f.pergunta)}</summary>${par(f.resposta)}</details>`).join('')):'';
  const t=l.tempos.find(x=>x.id===q.get('tempo')),c=l.celebracoes.find(x=>x.id===q.get('id'));
  if(t){el.innerHTML=`<div class="folha">${volta('/tempos','Ano litúrgico')}${quadro('tempo:'+t.id)}${aviso()}<article class="card"><h2 aria-level="2">${esc(t.name)}</h2><p>${chip('Cor: '+t.color)}${chip(t.duration)}</p>${par(t.meaning)}${sec('Quando',par(t.startRule+'\n'+t.endRule))}${sec('Sinais',par(t.symbolism))}${sec('A cor',par(t.colorNote))}${sec('Como viver',ul(t.practices))}${sec('Leituras',par(t.readingsNote))}${faq(t.faq)}${oras(t.prayerIds)}${refs(t.refs)}</article></div>`;return t.name}
  if(c){el.innerHTML=`<div class="folha">${volta('/tempos','Ano litúrgico')}${quadro('celebracao:'+c.id)}${aviso()}<article class="card">${chip(GRP[c.grp])}<h2 aria-level="2">${esc(c.name)}</h2><div class="acoes">${favBtn('/tempos?id='+c.id,c.name,'Celebração')}</div><p>${esc(c.summary)}</p>${sec('Sentido',par(c.meaning))}${sec('O que se celebra na liturgia',par(c.rites))}${sec('Leituras',ul((c.readings||[]).map(r=>r.titulo+': '+r.referencia)))}${sec('Como viver',ul(c.practices))}${sec('Para pensar',par(c.reflection))}${faq(c.faq)}${oras(c.prayerIds)}${refs(c.refs)}</article></div>`;return c.name}
  const jor=(titulo,a)=>`<details><summary>${titulo}</summary>${a.map(e=>`<h3 aria-level="3">${esc(e.titulo)}</h3>${e.tema?`<p><b>${esc(e.tema)}</b></p>`:''}${par(e.reflexao||e.texto)}${e.oracao?`<p><i>${esc(e.oracao)}</i></p>`:''}${e.jejum?`<p><b>Penitência:</b> ${esc(e.jejum)}</p>`:''}${e.gesto?`<p><b>Gesto:</b> ${esc(e.gesto)}</p>`:''}${e.passagem?`<p>${bbib(e.passagem.rotulo)}</p>`:''}`).join('')}</details>`;
  el.innerHTML=aviso()+`<div class="grid">${l.tempos.map(x=>card('/tempos?tempo='+x.id,x.name,x.summary,capa('tempo:'+x.id)+chip(x.color))).join('')}</div>`+Object.entries(GRP).map(([g,n])=>{const a=l.celebracoes.filter(x=>x.grp===g);return a.length?`<h2 class="sec">${n}</h2><div class="grid">${a.map(x=>card('/tempos?id='+x.id,x.name,x.summary,capa('celebracao:'+x.id))).join('')}</div>`:''}).join('')+`<div class="folha" style="margin-top:2rem">${jor('Caminho do Advento',l.advento)}${jor('Caminho da Quaresma',l.quaresma)}${jor('Novena de Natal em família (breve)',l.novenaNatal)}</div>`}

/* ───── SACRAMENTOS ───── */
async function sacramentos(el,q){const [l,o,im]=await todos('liturgia','oracoes','imagens');IMGS=im;const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));const s=l.sacramentos.find(x=>x.id===q.get('id'));
  if(s){el.innerHTML=`<div class="folha">${volta('/sacramentos','Os sete sacramentos')}${quadro('sacramento:'+s.id)}${aviso()}<article class="card"><h2 aria-level="2">${esc(s.name)}</h2><p class="mini">${esc(s.otherNames)}</p><p>${esc(s.summary)}</p>${sec('O que é',par(s.whatIs))}${sec('Na Bíblia',par(s.biblicalNote)+`<div class="acoes">${s.biblical.map(b=>`<button type="button" class="btn2" data-bib="${esc(b.local)}">${esc(b.local)}</button>`).join('')}</div>`)}${sec('O que a Igreja ensina',par(s.teaching))}${sec('O rito: sinais e palavras',glos(s.signs))}${sec('Frutos',ul(s.grace))}${sec('Quem celebra',par(s.minister))}${sec('Disposições',par([].concat(s.dispositions).join('\n')))}${sec('Preparação',par([].concat(s.preparation).join('\n')))}${s.faq?.length?sec('Perguntas',s.faq.map(f=>`<details><summary>${esc(f.pergunta)}</summary>${par(f.resposta)}</details>`).join('')):''}${s.misconceptions?.length?sec('Equívocos comuns',s.misconceptions.map(m=>`<details><summary>${esc(Object.values(m)[0])}</summary>${par(Object.values(m)[1])}</details>`).join('')):''}${s.pastoralNote?`<p class="aviso">${esc(s.pastoralNote)}</p>`:''}${sec('Oração',par(s.prayerText))}<div class="acoes">${(s.prayerIds||[]).filter(i=>lib[i]).map(i=>`<a class="btn2" href="/oracoes?id=${i}">${esc(lib[i].title)}</a>`).join('')}${s.id==='penitencia'||/confiss|penit|reconcil/i.test(s.name)?'<a class="btn2" href="/exame">Exame de consciência</a>':''}</div>${refs(s.refs)}</article></div>`;return s.name}
  el.innerHTML=aviso()+Object.entries(l.grupos).map(([g,i])=>{const a=l.sacramentos.filter(x=>x.grp===g);return a.length?`<h2 class="sec">${esc(i.nome)}</h2><p class="sh" style="padding:0 1rem 1rem">${esc(i.explica)}</p><div class="grid">${a.map(x=>card('/sacramentos?id='+x.id,x.name,x.summary,capa('sacramento:'+x.id))).join('')}</div>`:''}).join('')}

/* ───── QUESTIONÁRIOS E CARTÕES ───── */
function quiz(box,perguntas){const itens=perguntas.map(p=>p.opcoes?{p:p.pergunta,o:p.opcoes,c:p.correta,e:p.explica}:{p:p.prompt,o:p.kind==='vf'?['Falso','Verdadeiro']:p.options,c:p.correct,e:p.explanation,m:p.modelAnswer});
  box.innerHTML=itens.map((x,i)=>!x.o?`<div class="card"><p><b>${i+1}. ${esc(x.p)}</b></p><p class="mini">Pergunta aberta: pense na sua resposta antes de abrir o modelo.</p><details><summary>Resposta modelo</summary><p>${esc(x.m||'')}</p><p class="mini">${esc(x.e||'')}</p></details></div>`:`<fieldset class="card" data-q="${i}"><legend>${i+1}. ${esc(x.p)}</legend>${x.o.map((o,j)=>`<button type="button" class="opc" data-o="${j}">${esc(o)}</button>`).join('')}<p class="mini" role="status"></p></fieldset>`).join('');
  box.onclick=e=>{const b=e.target.closest('.opc');if(!b)return;const f=b.closest('[data-q]'),x=itens[+f.dataset.q];if(f.dataset.ok)return;f.dataset.ok=1;const j=+b.dataset.o;f.querySelectorAll('.opc')[x.c].classList.add('certa');if(j!==x.c)b.classList.add('errada');f.querySelector('p').textContent=(j===x.c?'Certo. ':'Não é essa. ')+(x.e||'')}}
function cartoes(box,pares){let i=0,v=false;box.innerHTML=`<button type="button" class="card flash"></button><div class="tlnav"><button type="button" data-a="-1">‹ ANTERIOR</button><span class="tag"></span><button type="button" data-a="1">PRÓXIMO ›</button></div>`;
  const c=box.querySelector('.flash'),n=box.querySelector('.tag'),r=()=>{c.textContent=pares[i][v?1:0];c.setAttribute('aria-label',(v?'Resposta: ':'Frente: ')+pares[i][v?1:0]+'. Toque para virar.');n.textContent=(i+1)+' / '+pares.length};
  box.onclick=e=>{const a=e.target.closest('[data-a]');if(a){i=(i+ +a.dataset.a+pares.length)%pares.length;v=false;r()}else if(e.target.closest('.flash')){v=!v;r()}};r()}

/* ───── LATIM ───── */
async function latim(el,q){const [d,im]=await todos('latim','imagens');IMGS=im;const l=d.licoes.find(x=>x.id===q.get('id'));const feitas=ler('latim',[]);
  if(l){el.innerHTML=`<div class="folha">${volta('/latim','Lições')}${aviso()}<article class="card">${chip(d.niveis[l.level])}<h2 aria-level="2">${esc(l.title)}</h2>${txt(l.content)}<h2 aria-level="2">Vocabulário</h2><div class="rola"><table class="tabela"><thead><tr><th>Latim</th><th>Português</th><th>Pronúncia</th></tr></thead><tbody>${l.vocabulary.map(v=>`<tr><td lang="la"><b>${esc(v.la)}</b></td><td>${esc(v.pt)}</td><td>${esc(v.nota||'')}</td></tr>`).join('')}</tbody></table></div></article><h2 aria-level="2">Cartões</h2><div id="lf"></div><h2 aria-level="2">Exercícios</h2><div id="lx"></div><div class="acoes"><button type="button" class="btn" id="lok">${feitas.includes(l.id)?'✓ Lição concluída':'Concluir lição'}</button></div></div>`;
    cartoes($('lf'),l.vocabulary.map(v=>[v.la,v.pt]));quiz($('lx'),l.exercises);$('lok').onclick=()=>{gravar('latim',[...new Set([...feitas,l.id])]);$('lok').textContent='✓ Lição concluída'};return l.title}
  el.innerHTML=aviso()+`<p class="mini" style="text-align:center">${feitas.length} de ${d.licoes.length} lições concluídas neste aparelho.</p><div class="grid">${d.licoes.map((x,i)=>card('/latim?id='+x.id,(i+1)+'. '+x.title,x.summary,chip(d.niveis[x.level])+(feitas.includes(x.id)?chip('✓ concluída'):''))).join('')}</div><h2 class="sec" style="margin-top:2rem">Glossário das orações</h2><input class="sb" id="lq2" type="search" placeholder="Buscar palavra em latim ou português…" aria-label="buscar palavra"><div class="folha rola" id="lg2"></div>`;
  const busca=()=>{const n=norm($('lq2').value);const r=n?d.palavras.filter(p=>norm(p.form+' '+p.meaning).includes(n)):d.palavras;$('lg2').innerHTML=`<table class="tabela"><tbody>${r.slice(0,40).map(p=>`<tr><td lang="la"><b>${esc(p.form)}</b></td><td>${esc(p.meaning)}</td><td class="mini">${esc(p.grammar)}</td></tr>`).join('')}</tbody></table><p class="mini">${Math.min(40,r.length)} de ${r.length} palavras. Busque para filtrar.</p>`};$('lq2').oninput=busca;busca()}

/* ───── CURSOS ───── */
const videoAula=a=>`<h2 aria-level="2">Vídeo sobre a aula</h2><div class="vid"><button type="button" aria-label="Assistir ao vídeo sobre ${esc(a.titulo)}"><img src="https://i.ytimg.com/vi/${esc(a.video)}/hqdefault.jpg" alt="" loading="lazy"><span>▶ Assistir aqui</span></button></div><p class="mini">Vídeo de terceiros, do canal de origem no YouTube. <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(a.video)}">Abrir no YouTube ↗</a></p>`;
async function cursos(el,q){const [d,im]=await todos('formacao','imagens');IMGS=im;const c=d.cursos.find(x=>x.slug===q.get('id')),v=d.videos.find(x=>x.slug===q.get('video'));const demo='Material demonstrativo, escrito com auxílio de IA, sem certificado e sem revisão eclesiástica.';
  const abas=subnav('/cursos',[['','Cursos'],['videos','Videoaulas']],q.get('ver')||'');
  if(q.get('ver')==='videos'&&window.LCV){el.innerHTML=abas+'<div></div>';window.LCV(el.lastElementChild);return 'Videoaulas'}
  if(v){el.innerHTML=`<div class="folha">${volta('/cursos','Cursos')}${aviso('Os vídeos são de terceiros, abrem no YouTube e pertencem aos seus canais. A seleção e os resumos foram feitos com auxílio de IA. Links conferidos em '+br(d.videosEm)+'.')}<h2 aria-level="2">${esc(v.titulo)}</h2><p>${esc(v.descricao)}</p>${v.aulas.map(a=>`<details><summary>${esc(a.titulo)} <span class="tag">${Math.round(a.segundos/60)} min</span></summary><p class="mini">${esc(a.autor)} · ${esc(a.canal)}</p><div class="acoes"><a class="btn2" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(a.id)}">Assistir no YouTube ↗</a></div>${txt(a.conteudo)}${refs(a.refs)}</details>`).join('')}<h2 aria-level="2">Questionário</h2><div id="qz"></div></div>`;quiz($('qz'),v.quiz);return v.titulo}
  if(c){const a=c.aulas.find(x=>x.slug===q.get('aula'));const vistas=ler('aulas',[]);
    if(a){const i=c.aulas.indexOf(a),px=c.aulas[i+1];el.innerHTML=`<div class="folha">${volta('/cursos?id='+c.slug,c.titulo)}${aviso(demo)}<article class="card">${chip('Aula '+(i+1)+' de '+c.aulas.length)}<h2 aria-level="2">${esc(a.titulo)}</h2><p>${esc(a.intro)}</p>${sec('Objetivos',ul(a.objetivos))}${a.video?videoAula(a):''}${window.LuxLatim.bloco(txt(a.conteudo),'','aula:'+c.slug+':'+a.slug)}${a.aprofundamento?txt(a.aprofundamento)+'<p class="mini">“Para entender melhor” e os itens seguintes foram escritos com IA, sem revisão eclesiástica.</p>':''}${sec('Palavras-chave',glos(a.glossario))}${sec('Para refletir',ul([].concat(a.reflexao)))}${sec('Atividades',ul(a.exercicios))}${sec('Resumo',txt(a.resumo))}${sec('Revisão',ul(a.revisao))}${refs(a.refs)}</article>${a.glossario?.length?'<h2 aria-level="2">Cartões</h2><div id="af2"></div>':''}<div class="acoes"><button type="button" class="btn" id="aok">${vistas.includes(a.slug)?'✓ Aula concluída':'Concluir aula'}</button>${px?`<a class="btn2" href="/cursos?id=${c.slug}&amp;aula=${px.slug}">Próxima aula ›</a>`:''}</div></div>`;
      if(a.glossario?.length)cartoes($('af2'),a.glossario.map(g=>[g.termo,g.definicao]));$('aok').onclick=()=>{gravar('aulas',[...new Set([...vistas,a.slug])]);$('aok').textContent='✓ Aula concluída'};
      el.querySelector('.vid button')?.addEventListener('click',e=>{const d=e.currentTarget.parentNode;d.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${esc(a.video)}?autoplay=1&rel=0" title="Vídeo sobre ${esc(a.titulo)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`});window.LuxLatim.abrir(el);return a.titulo}
    el.innerHTML=`<div class="folha">${volta('/cursos','Cursos')}${quadro('curso:'+c.slug)}${aviso(demo)}<h2 aria-level="2">${esc(c.titulo)}</h2><p>${esc(c.descricao)}</p>${c.aulas.map((x,i)=>card(`/cursos?id=${c.slug}&amp;aula=${x.slug}`,(i+1)+'. '+x.titulo,x.descricao,vistas.includes(x.slug)?chip('✓ concluída'):'')).join('')}<h2 aria-level="2">Vídeos sobre este tema</h2><div class="acoes"><button type="button" class="btn2" data-rel="${esc(c.titulo+' católico')}">▶ Buscar videoaulas</button></div><div id="vd-rel"></div><h2 aria-level="2">Questionário</h2><div id="qz"></div></div>`;quiz($('qz'),c.quiz.perguntas||c.quiz);return c.titulo}
  const vistas=ler('aulas',[]),todas=d.cursos.flatMap(x=>x.aulas.map(a=>[x,a]));
  el.innerHTML=abas+aviso(demo)+`<h2 class="sec">Trilhas</h2><div class="folha">${d.trilhas.map(t=>{const a=t.aulas.map(s=>todas.find(x=>x[1].slug===s)).filter(Boolean);return `<details><summary>${esc(t.titulo)} <span class="tag">${a.filter(x=>vistas.includes(x[1].slug)).length}/${a.length}</span></summary><p>${esc(t.descricao)}</p><ol>${a.map(([x,y])=>`<li><a href="/cursos?id=${x.slug}&amp;aula=${y.slug}">${esc(y.titulo)}</a></li>`).join('')}</ol></details>`}).join('')}</div><h2 class="sec">Cursos</h2><div class="grid">${d.cursos.map(x=>card('/cursos?id='+x.slug,x.titulo,x.descricao,capa('curso:'+x.slug)+chip(x.nivel)+chip(x.aulas.length+' aulas'))).join('')}</div><h2 class="sec" style="margin-top:2rem">Videoaulas</h2><div class="grid">${d.videos.map(x=>card('/cursos?video='+x.slug,x.titulo,x.descricao,chip(x.nivel)+chip(x.aulas.length+' vídeos'))).join('')}</div>`}

/* ───── DOCUMENTOS ───── */
let dbusca='';
async function documentos(el,q){const d=await dados('estante');const ver=q.get('ver')||'';
  const nav=subnav('/documentos',[['','Documentos'],['catecismo','Catecismo por temas'],['passagens','Passagens'],['perguntas','Perguntas frequentes']],ver);
  el.innerHTML=nav+`<input class="sb" id="dq" type="search" placeholder="Buscar…" aria-label="buscar" value=""><div class="folha" id="dl"></div>`;
  const ext=(u,t)=>`<a class="btn2" target="_blank" rel="noopener" href="${esc(u)}">${t} ↗</a>`;
  const r=()=>{const n=norm($('dq').value),f=a=>a.filter(x=>!n||norm(JSON.stringify(x)).includes(n));let h='';
    if(ver==='catecismo')h=f(d.guia).map(g=>`<div class="card"><span class="tag">§§ ${g.de}–${g.ate}</span><h3 aria-level="3">${esc(g.tema)}</h3><p>${esc(g.sobre)}</p>${ext(g.url,'Ler no Vaticano')}</div>`).join('');
    else if(ver==='passagens')h=f(d.passagens).map(p=>`<div class="card"><h3 aria-level="3">${esc(p.nome)}</h3><p>${esc(p.sobre)}</p><button type="button" class="btn2" data-bib="${esc(p.abrev+' '+p.cap+(p.de?','+p.de+(p.ate?'-'+p.ate:''):''))}">${esc(p.abrev+' '+p.cap)}</button></div>`).join('');
    else if(ver==='perguntas')h=aviso('Respostas resumidas, escritas com auxílio de IA, sem revisão eclesiástica. A base de cada uma está indicada.')+f(d.perguntas).map(p=>`<details><summary>${esc(p.p[0])}</summary>${txt(p.r)}<p class="mini">Base: ${esc(p.base)}</p>${p.url?ext(p.url,'Conferir'):''}</details>`).join('');
    else h=Object.entries(d.secoes).map(([k,nome])=>{const a=f(d.documentos).filter(x=>x.section===k);return a.length?`<h2 aria-level="2">${esc(nome)}</h2>${a.map(x=>`<div class="card">${chip(x.docType)}${chip(x.publishedOn)}<h3 aria-level="3">${esc(x.title)}</h3><p class="mini">${esc(x.author)}${x.edition?' · '+esc(x.edition):''}</p><p>${esc(x.description)}</p>${ext(x.sourceUrl,'Abrir na fonte')}<p class="mini">${esc(x.license||'')}</p></div>`).join('')}`:''}).join('');
    $('dl').innerHTML=h||'<p class="vazio">Nada encontrado.</p>'};$('dq').oninput=r;r()}

/* ───── ORDENS E INSTITUTOS ───── */
async function ordens(el,q){const [[t,im]]=await Promise.all([todos('tradicao','imagens'),galeria()]);IMGS=im;
  const rosto=x=>capaR('fundadores',x.id,'fundador:'+x.id,'Retrato de '+x.name);
  const criadores=id=>t.fundadores.filter(x=>x.institutes.some(v=>v.id===id&&v.papel!=='companheiro'));const i=t.institutos.find(x=>x.id===q.get('id')),f=t.fundadores.find(x=>x.id===q.get('fundador')),ver=q.get('ver')||'';
  if(i){const fs=t.fundadores.filter(x=>x.institutes.some(v=>v.id===i.id));
    el.innerHTML=`<div class="folha">${volta('/ordens','Ordens e Institutos')}${quadro('instituto:'+i.id)}${aviso()}<article class="card">${chip(i.acronym)}${chip(i.founded)}${chip(i.country)}<h2 aria-level="2">${esc(i.name)}</h2><div class="acoes">${favBtn('/ordens?id='+i.id,i.name,'Instituto')}</div><p>${esc(i.summary)}</p>${sec('História',par(i.history))}${sec('Carisma',par(i.charism))}${sec('Espiritualidade',par(i.spirituality))}<dl class="fx">${[['Fundação',i.founder],['Regra',i.rule],['Hábito',i.habit],['Símbolos',i.symbols],['Lema',i.motto],['Organização',i.organization],['Obras',i.works],['No Brasil',i.brazil],['Situação canônica',i.canonicalStatus]].filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${i.saints?.length?sec('Santos',`<div class="acoes">${i.saints.map(s=>s.id?`<a class="btn2" href="/santos?id=${s.id}">${esc(s.nome)}</a>`:chip(s.nome)).join('')}</div>`):''}${i.site?`<p><a target="_blank" rel="noopener" href="${esc(i.site)}">Site oficial ↗</a></p>`:''}${refs(i.refs)}</article>${fs.length?`<h2 aria-level="2">Quem fundou e inspirou</h2>${fs.map(x=>{const v=x.institutes.find(v=>v.id===i.id);return `<article class="card">${quadroR('fundadores',x.id,'fundador:'+x.id,'Retrato de '+x.name)}${chip(t.papeis[v.papel]||v.papel)}<h3 aria-level="3"><a href="/ordens?fundador=${x.id}">${esc(x.name)}</a></h3><p>${esc(x.summary)}</p></article>`}).join('')}`:''}</div>`;return i.commonName||i.name}
  if(f){el.innerHTML=`<div class="folha">${volta('/ordens?ver=fundadores','Fundadores')}${quadroR('fundadores',f.id,'fundador:'+f.id,'Retrato de '+f.name)}${aviso()}<article class="card">${chip(f.title)}<h2 aria-level="2">${esc(f.name)}</h2><p class="mini">${esc([f.birthLabel,f.deathLabel].filter(Boolean).join(' – '))}</p><p>${esc(f.summary)}</p>${txt(f.content)}${f.institutes.map(v=>{const x=t.institutos.find(a=>a.id===v.id);return `<div class="card">${chip(t.papeis[v.papel]||v.papel)}<h3 aria-level="3">${x?`<a href="/ordens?id=${x.id}">${esc(x.name)}</a>`:esc(v.id)}</h3><p>${esc(v.participacao)}</p></div>`}).join('')}${f.officialUrl?`<p><a target="_blank" rel="noopener" href="${esc(f.officialUrl)}">Página oficial ↗</a></p>`:''}${refs(f.refs)}</article></div>`;return f.name}
  const nav=subnav('/ordens',[['','Ordens e institutos'],['fundadores','Fundadores'],['vocacao','Vocação'],['tradicao','Tradição litúrgica']],ver);
  if(ver==='fundadores')el.innerHTML=nav+aviso()+`<div class="grid">${t.fundadores.map(x=>card('/ordens?fundador='+x.id,x.name,x.summary,rosto(x))).join('')}</div>`;
  else if(ver==='vocacao'||ver==='tradicao'){const p=t.paginas.find(x=>x.id===(ver==='vocacao'?'vocacao':'tradicao-liturgica'));el.innerHTML=nav+`<div class="folha">${aviso()}${p.secoes.map(s=>`<details><summary>${esc(s.titulo)}</summary>${txt(s.texto)}</details>`).join('')}${ver==='vocacao'?sec('Etapas da formação',`<div class="linha">${t.etapas.map(e=>`<div class="card"><h3 aria-level="3">${esc(e.nome)}</h3><p>${esc(e.texto)}</p></div>`).join('')}</div>`)+sec('Perguntas para rezar',ul(t.perguntasVocacao))+sec('Por onde começar',ul(t.procurar)):''}${refs(p.refs)}</div>`}
  else el.innerHTML=nav+aviso()+Object.entries(t.categorias).map(([k,c])=>{const a=t.institutos.filter(x=>x.category===k);return a.length?`<h2 class="sec">${esc(c.nome)}</h2><p class="sh" style="padding:0 1rem 1rem">${esc(c.explica)}</p><div class="grid">${a.map(x=>card('/ordens?id='+x.id,x.commonName||x.name,x.summary,capa('instituto:'+x.id)+chip(x.acronym))).join('')}</div>`:''}).join('')}

/* ───── HISTÓRIA DA IGREJA ───── */
async function historia(el,q){const [h,im]=await todos('historia','imagens');IMGS=im;const p=h.periodos.find(x=>x.id===q.get('periodo')),ev=h.eventos.find(x=>x.id===q.get('evento'));
  const selo=c=>`<span class="tag" title="${esc(h.certezas[c]?.explica||'')}">${esc(h.certezas[c]?.nome||c)}</span>`;
  const evs=a=>`<div class="linha">${a.map(e=>card('/historia?evento='+e.id,e.title,e.summary,chip(e.dateLabel)+selo(e.certainty))).join('')}</div>`;
  if(ev){const per=h.periodos.find(x=>x.id===ev.periodId);el.innerHTML=`<div class="folha">${volta('/historia?periodo='+ev.periodId,per?.name||'História')}${quadro('evento:'+ev.id)}${aviso()}<article class="card">${chip(ev.dateLabel)}${chip(ev.place)}${selo(ev.certainty)}<h2 aria-level="2">${esc(ev.title)}</h2><p>${esc(ev.summary)}</p>${sec('Contexto',par(ev.context))}${sec('Pessoas',ul(ev.people))}${sec('Importância',par(ev.importance))}${sec('Consequências',par(ev.consequences))}${sec('Grau de certeza',par(ev.certaintyNote))}${sec('Glossário',glos(ev.glossary))}${refs(ev.refs)}</article></div>`;return ev.title}
  if(p){const i=h.periodos.indexOf(p),ant=h.periodos[i-1],px=h.periodos[i+1];el.innerHTML=`<div class="folha">${volta('/historia','Todos os períodos')}${quadro('periodo:'+p.id)}${aviso()}<article class="card">${chip(p.range)}<h2 aria-level="2">${esc(p.name)}</h2>${txt(p.content)}${sec('Glossário',glos(p.glossary))}${refs(p.refs)}</article>${sec('Acontecimentos',evs(h.eventos.filter(e=>e.periodId===p.id).sort((a,b)=>a.yearStart-b.yearStart)))}<div class="tlnav">${ant?`<a class="btn2" href="/historia?periodo=${ant.id}">‹ ${esc(ant.name)}</a>`:''}${px?`<a class="btn2" href="/historia?periodo=${px.id}">${esc(px.name)} ›</a>`:''}</div></div>`;return p.name}
  el.innerHTML=aviso()+`<div class="folha"><div class="linha lista">${h.periodos.map(x=>card('/historia?periodo='+x.id,x.name,x.summary,chip(x.range))).join('')}</div></div>`}

/* ───── O PAPA ───── */
let pbusca='',psec='';
async function papa(el,q){const [[p,im,fz]]=await Promise.all([todos('papas','imagens','feitos'),galeria()]);IMGS=im;const ver=q.get('ver')||'',x=p.pontifices.find(a=>a.id===q.get('id')),doc=p.documentos.find(a=>a.id===q.get('doc'));
  const nav=subnav('/papa',[['','O Papa'],['documentos','Documentos'],['historia','História dos papas']],ver);
  const nota=aviso(`Perfis e resumos escritos com auxílio de IA a partir das fontes oficiais, sem revisão eclesiástica. Consultado em ${p.consulta}: confira no site da Santa Sé o que for mais recente.`);
  const ficha=a=>`${quadroR('papas',a.id,'papa:'+a.id,'Retrato de '+a.name)}<article class="card">${a.isCurrent?chip('Papa atual'):''}${chip(a.birthName)}<h2 aria-level="2">${esc(a.name)}</h2><p>${esc(a.summary)}</p>${a.motto?`<p class="lat-t">“${esc(a.motto)}”</p><p class="mini">${esc(a.mottoNote)}</p>`:''}<dl class="fx">${[['Nascimento',[a.birthLabel,a.birthPlace].filter(Boolean).join(', ')],['Pontificado',p.pontificados.filter(n=>n.pontiffId===a.id).map(n=>`${n.number}º · ${n.startLabel}${n.endLabel?' – '+n.endLabel:n.startLabel?' – hoje':''}`).join('; ')]].filter(y=>y[1]).map(y=>`<dt>${y[0]}</dt><dd>${esc(y[1])}</dd>`).join('')}</dl>${sec('O que fez',fz[a.id]&&`<p>${esc(fz[a.id])}</p>`)}${sec('Breve história',a.biography?par(a.biography):GAL.papas?.[a.id]?.texto?`<p>${esc(GAL.papas[a.id].texto)}</p><p class="mini">Trecho da <a target="_blank" rel="noopener" href="${esc(GAL.papas[a.id].wiki)}">Wikipédia</a>, licença CC BY-SA 4.0.</p>`:'')}${sec('Vocação',a.vocation&&par(a.vocation))}${sec('Contexto',a.context&&par(a.context))}${a.events?.length?sec('Fatos do pontificado',ul(a.events.map(e=>e.data+': '+e.titulo))):''}${a.officialUrl?`<p><a target="_blank" rel="noopener" href="${esc(a.officialUrl)}">Página no site da Santa Sé ↗</a></p>`:''}${refs(a.refs)}</article>`;
  if(x){el.innerHTML=`<div class="folha">${volta('/papa?ver=historia','História dos papas')}${nota}${ficha(x)}</div>`;return x.name}
  if(doc){el.innerHTML=`<div class="folha">${volta('/papa?ver=documentos','Documentos')}${nota}<article class="card">${chip(p.tipos[doc.kind]?.nome)}${chip(br(doc.issuedOn))}<h2 aria-level="2">${esc(doc.title)}</h2><p>${esc(doc.summary)}</p>${sec('Pontos principais',ul(String(doc.content).split('\n').map(s=>s.replace(/^[-•]\s*/,'')).filter(Boolean)))}<p><a class="btn2" target="_blank" rel="noopener" href="${esc(doc.url)}">Ler o texto oficial ↗</a></p><p class="mini">Este resumo não substitui o documento.</p></article></div>`;return doc.title}
  const docs=a=>a.map(d=>card('/papa?doc='+d.id,d.title,d.summary,chip(p.tipos[d.kind]?.nome)+chip(br(d.issuedOn)))).join('');
  const ordenados=[...p.documentos].sort((a,b)=>b.issuedOn.localeCompare(a.issuedOn));
  if(ver==='documentos'){el.innerHTML=nav+nota+`<div class="grid">${docs(ordenados)}</div>`;return}
  if(ver==='historia'){el.innerHTML=nav+nota+`<input class="sb" id="pq" type="search" placeholder="Buscar papa por nome…" aria-label="buscar papa" value="${esc(pbusca)}"><div class="chips"><select class="btn2" id="ps" aria-label="século"><option value="">Todos os séculos</option>${[...Array(21).keys()].map(i=>`<option value="${i+1}"${psec==i+1?' selected':''}>Século ${i+1}</option>`).join('')}</select></div><p class="mini" id="pn2" style="text-align:center" role="status"></p><div class="grid" id="pl"></div>`;
    const r=()=>{const n=norm(pbusca),a=p.pontificados.filter(k=>{const y=p.pontifices.find(z=>z.id===k.pontiffId);return(!n||norm(y.name+' '+y.birthName).includes(n))&&(!psec||y.century==psec)}).sort((a,b)=>b.number-a.number);
      $('pn2').textContent=a.length+' pontificado(s)';$('pl').innerHTML=a.map(k=>{const y=p.pontifices.find(z=>z.id===k.pontiffId);return card('/papa?id='+y.id,y.name,fz[y.id]||'',capaR('papas',y.id,'papa:'+y.id)+chip(k.number+'º')+chip(k.startLabel?k.startLabel+(k.endLabel?' – '+k.endLabel:' – hoje'):k.electedLabel))}).join('')};
    $('pq').oninput=e=>{pbusca=e.target.value;r()};$('ps').onchange=e=>{psec=e.target.value;r()};r();return}
  const at=p.pontifices.find(a=>a.isCurrent);el.innerHTML=nav+`<div class="folha">${nota}${ficha(at)}<h2 aria-level="2">Documentos recentes</h2></div><div class="grid">${docs(ordenados.slice(0,6))}</div>`}

/* ───── MEU DIA ───── */
const COD={PSA:'Sl',JHN:'Jo',MAT:'Mt',ISA:'Is',ROM:'Rm',PHP:'Fl',LAM:'Lm','1CO':'1Cor',JOS:'Js',PRO:'Pr',LUK:'Lc',GAL:'Gl',WIS:'Sb',SIR:'Eclo',MIC:'Mq','1JN':'1Jo','2CO':'2Cor',HEB:'Hb',COL:'Cl'};
/* Entradas do diário de outros dias (inclusive as feitas pela Bíblia). */
function anteriores(hoje){let k=[];try{k=Object.keys(localStorage).filter(x=>/^lux-diario-\d{4}-\d{2}-\d{2}$/.test(x)&&x!=='lux-diario-'+hoje).sort().reverse()}catch(e){}
  const l=k.map(x=>[x.slice(11),ler(x.slice(4),'')]).filter(x=>x[1]).slice(0,60);
  return l.length?sec('Anotações anteriores',l.map(([d,t])=>`<details><summary>${br(d)}</summary><p style="white-space:pre-wrap">${esc(t)}</p></details>`).join('')):''}
async function meudia(el){const [m,o,dev]=await todos('meudia','oracoes','devocoes');const lib=Object.fromEntries(o.lista.map(x=>[x.id,x]));const d=new Date(),iso=hojeISO(),n=Math.floor((utc(iso)-utc(d.getFullYear()+'-01-01'))/DIA);
  const per=d.getHours()<12?'manha':d.getHours()<18?'tarde':'noite',nomes={manha:'Bom dia',tarde:'Boa tarde',noite:'Boa noite'};
  const [cod,cap,v1,v2]=m.versiculos[(d.getDate()-1)%m.versiculos.length];const ref=`${COD[cod]||cod} ${cap},${v1}${v2?'-'+v2:''}`,refl=m.reflexoes[n%m.reflexoes.length];
  const cel=CAL[iso];const andando=dev.novenas.filter(x=>ler('novena-'+x.id,[]).length>0&&ler('novena-'+x.id,[]).length<9);
  let rot=ler('rotina',null)||[{t:'Oração da manhã'},{t:'Evangelho do dia'},{t:'Terço'},{t:'Exame de consciência à noite'}];let feito=ler('feito',{});
  el.innerHTML=`<div class="folha"><article class="card"><h2 aria-level="2">${nomes[per]}</h2><p>${d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}${cel?' · '+esc(cel[0][0]):''}</p><div class="acoes"><button type="button" class="btn2" data-bib="${esc(ref)}">Versículo de hoje: ${esc(ref)}</button><a class="btn2" href="/leitura">Leitura do dia</a></div>${refl?`<h3 aria-level="3">${esc(refl.titulo)}</h3><p>${esc(refl.texto)}</p>`:''}</article><h2 aria-level="2">Para rezar agora</h2><div class="acoes">${(m.porPeriodo[per]||[]).filter(i=>lib[i]).map(i=>`<a class="btn2" href="/oracoes?id=${i}">${esc(lib[i].title)}</a>`).join('')}<a class="btn2" href="/rosario">Terço</a><a class="btn2" href="/horas">Liturgia das Horas</a></div>${andando.length?sec('Novenas em andamento',`<div class="acoes">${andando.map(x=>`<a class="btn2" href="/novenas?id=${x.id}">${esc(x.name)} (${ler('novena-'+x.id,[]).length}/9)</a>`).join('')}</div>`):''}<h2 aria-level="2">Minha rotina</h2><div class="card" id="rt"></div><form id="rf" class="acoes"><input class="sb" id="ri" placeholder="Acrescentar prática…" aria-label="nova prática" maxlength="80" style="margin:0;flex:1"><button class="btn2">Acrescentar</button></form><details><summary>Sugestões</summary>${m.sugestoes.map(s=>`<p><button type="button" class="btn2" data-sug="${esc(s.title)}">+ ${esc(s.title)}</button> <span class="mini">${esc(s.detail)}</span></p>`).join('')}</details><h2 aria-level="2"><label for="di">Anotações de hoje</label></h2><textarea id="di" class="card" rows="6" style="width:100%;font:inherit;color:var(--ink)" placeholder="Intenções, graças, propósitos…"></textarea><p class="mini">Rotina e anotações ficam só neste aparelho, sem conta e sem envio. Se limpar os dados do navegador, elas se perdem.</p><button type="button" class="btn2" id="dc">Copiar anotações</button>${anteriores(iso)}</div>`;
  const r=()=>{const h=feito[iso]||[];$('rt').innerHTML=rot.map((x,i)=>`<div class="ck"><label style="flex:1;display:flex;gap:.6rem"><input type="checkbox" data-i="${i}"${h.includes(x.t)?' checked':''}><span>${esc(x.t)}</span></label><button type="button" class="btn2" data-del="${i}" aria-label="remover ${esc(x.t)}">×</button></div>`).join('')+`<p class="mini">${rot.filter(x=>h.includes(x.t)).length} de ${rot.length} hoje.</p>`};
  const add=t=>{t=t.trim();if(t&&!rot.some(x=>x.t===t)){rot.push({t});gravar('rotina',rot);r()}};
  $('rt').onchange=e=>{const i=e.target.dataset.i;if(i==null)return;const h=new Set(feito[iso]||[]);e.target.checked?h.add(rot[i].t):h.delete(rot[i].t);feito[iso]=[...h];gravar('feito',feito);r()};
  $('rt').onclick=e=>{const b=e.target.closest('[data-del]');if(b){rot.splice(+b.dataset.del,1);gravar('rotina',rot);r()}};
  $('rf').onsubmit=e=>{e.preventDefault();add($('ri').value);$('ri').value=''};el.querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>add(b.dataset.sug));
  $('di').value=ler('diario-'+iso,'');$('di').oninput=e=>gravar('diario-'+iso,e.target.value);$('dc').onclick=()=>{cw($('di').value);$('dc').textContent='Copiado ✓'};r()}

function favoritos(el){const f=favs();el.innerHTML=f.length?`<div class="grid">${f.map(x=>card(x.h,x.t,'',chip(x.k))).join('')}</div><p class="mini" style="text-align:center">Guardados só neste aparelho.</p>`:'<p class="vazio">Nada guardado ainda. Toque em “☆ Guardar” numa oração, novena, terço ou santo.</p>'}
const naoAchei=(el,v)=>{el.innerHTML=`<p class="vazio">Não encontrei este conteúdo.</p><p style="text-align:center">${volta(v,'Voltar')}</p>`};

/* ───── SANTOS: fichas ampliadas, santos novos e Santo do Dia ───── */
let SANTOS=null,santosP=null;
function carregarSantos(){return santosP||(santosP=todos('santos','imagens').then(([s,im])=>{IMGS=im;SANTOS=s;
  for(const x of s.lista)if(!x.lux){x._i=SAN.length;SAN.push([x.name,s.reconhecimentos[x.recognition]?.nome||'Santo',x.summary,x.feasts?.length?`${x.feasts[0][1]}/${pad(x.feasts[0][0])}`:'',x.birthLabel,x.deathLabel,x.patronage||'','','','','','']);x.lux=x.name}
  $('sq').dispatchEvent(new Event('input'));return s}).catch(e=>{santosP=null;throw e}))}
const rico=i=>SANTOS&&SANTOS.lista.find(x=>x.lux===SAN[i][0]);
function ampliar(i){const s=rico(i),box=$('sd');if(!s||box.hidden||box.querySelector('.folha'))return;
  const novo=!SAN[i][11];if(novo){box.querySelector('.sdg>div>p.mini')?.remove();const q=imgsDe('santo:'+s.id)[0],fg=box.querySelector('.sf');if(q&&fg)fg.innerHTML=`<img src="${src(q[0],q[1])}" alt="${esc(q[1].alt)}" style="object-position:${q[1].x}% ${q[1].y}%"><figcaption>${credito(q[1])}</figcaption>`}
  box.insertAdjacentHTML('beforeend',`<div class="folha">${aviso()}<div class="acoes">${favBtn('/santos?id='+s.id,s.name,'Santo')}</div>${novo?'':quadro('santo:'+s.id)}<p><b>${esc(s.epithet)}</b></p>${sec('Vida',par(s.content))}${sec('Contexto',par(s.context))}${sec('Espiritualidade',par(s.spirituality))}${sec('Virtudes',glos(s.virtues))}${sec('Linha do tempo',s.timeline?.length?`<div class="linha">${s.timeline.map(t=>`<div class="card"><span class="tag">${esc(t.data)}</span>${t.tradicao?chip('tradição'):''}<p>${esc(t.fato)}</p></div>`).join('')}</div>`:'')}${sec('Frases',(s.quotes||[]).map(f=>`<blockquote class="card">“${esc(f.texto)}” <span class="mini">${esc(f.fonte||'')}</span></blockquote>`).join(''))}${sec('Obras',ul((s.works||[]).map(w=>w.titulo+(w.nota?': '+w.nota:''))))}${sec('O que não se sabe ao certo',par(s.uncertain))}${sec('Para meditar',par(s.reflection))}${sec('Oração',par(s.prayerText))}${refs(s.refs)}</div>`)}
function doDia(m,d){const a=SANTOS?SANTOS.lista.filter(s=>(s.feasts||[]).some(f=>f[0]===m+1&&f[1]===d)):[];return a.length?`<div class="acoes" style="justify-content:center">${a.map(s=>`<a class="btn2" href="/santos?id=${s.id}">${esc(s.name)}</a>`).join('')}</div>`:''}
async function santos(el,q){await carregarSantos();const d=new Date();const hoje=doDia(d.getMonth(),d.getDate()),cel=CAL[hojeISO()];
  el.innerHTML=`<div class="card" style="max-width:720px;margin:0 auto 1rem;text-align:center"><span class="tag">Santo do dia · ${d.getDate()}/${pad(d.getMonth()+1)}</span><p>${esc(cel?cel.map(c=>c[0]).join(' · '):'Sem celebração no calendário.')}</p>${hoje}</div>`;
  const id=q.get('id');if(id){const s=SANTOS.lista.find(x=>x.id===id);const i=s?SAN.findIndex(x=>x[0]===s.lux):-1;if(i>=0){const b=$('sg');const t=document.createElement('button');t.dataset.i=i;b.appendChild(t);t.click();t.remove();return s.name}}else $('sd').hidden=true}

/* ───── Calendário e Eucaristia ───── */
async function calendario(el){await carregarSantos();el.innerHTML='<div class="acoes" style="justify-content:center"><a class="btn2" href="/tempos">Tempos, Advento, Quaresma e Semana Santa ›</a></div>';if($('saint').querySelector('.acoes'))return;const s=document.querySelector('#cg .sel')||document.querySelector('#cg .t');if(s)s.click()}
async function eucaristia(){}
async function milagre(nome){try{const [h,im]=await todos('historia','imagens');IMGS=im;const m=h.milagres.find(x=>norm(x.name).includes(norm(nome)));const box=$('pn');if(!m||box.hidden||box.querySelector('.folha'))return;
  box.insertAdjacentHTML('beforeend',`<div class="folha">${aviso()}${quadro('milagre:'+m.id)}${sec('Contexto',par(m.context))}${sec('O relato',par(m.account))}${sec('Documentação',chip(h.documentacao[m.documentation?.nivel||m.documentation]?.nome)+par(typeof m.documentation==='string'&&!h.documentacao[m.documentation]?m.documentation:''))}${sec('Investigações',par(m.investigations))}${sec('Posição da Igreja',par(m.ecclesial))}${sec('Pontos discutidos',par(m.disputed))}${sec('O que ensina a fé',par(m.doctrine))}${refs(m.refs)}</div>`)}catch(e){}}

async function fontes(el){const im=await dados('imagens');el.innerHTML=`<div class="folha"><div class="card"><h3 aria-level="2">Conteúdo vindo do Novus AI</h3><p>Orações próprias, terços, novenas, santos, ordens, história, papas, ano litúrgico, sacramentos, latim, cursos e documentos foram trazidos do projeto Novus AI. São textos escritos com auxílio de inteligência artificial a partir das fontes indicadas em cada página, sem revisão eclesiástica. Os cursos são demonstrativos.</p></div><details><summary>Créditos das imagens do acervo (${Object.keys(im.imagens).length})</summary><p class="mini">Domínio público ou licença livre, conforme a página de origem no Wikimedia Commons, conferida em 25/12/2026.</p>${Object.values(im.imagens).sort((a,b)=>a.t.localeCompare(b.t)).map(x=>`<p class="mini">${credito(x)}${x.lu?` · <a target="_blank" rel="noopener" href="${esc(x.lu)}">licença</a>`:''}</p>`).join('')}</details></div>`}

/* ───── Rosário: modos, progresso e histórico ───── */
let restaurado=false;
function rosarioExtra(){const box=document.querySelector('#rosario .corpo');if(!box||!box.dataset.pronto)return;
  const t=$('rc').querySelector('h3')?.textContent||'',pos=$('rc').querySelector('.tag')?.textContent.match(/Passo (\d+) de (\d+)/);
  if(pos&&restaurado){gravar('rosario',+pos[1]);if(t==='Oração final'){const h=ler('rosario-hist',[]);if(h[0]!==hojeISO()){gravar('rosario-hist',[hojeISO(),...h].slice(0,60));histRosario()}}}}
function histRosario(){const h=ler('rosario-hist',[]);const e=$('rhist');if(e)e.textContent=h.length?`Você rezou até o fim em ${h.length} dia(s). Último: ${br(h[0])}.`:'Seu histórico aparecerá aqui quando você chegar à oração final.'}
async function rosario(el){const d=await dados('devocoes');const s=d.sobreRosario;
  if(!el.dataset.pronto){el.dataset.pronto=1;el.innerHTML=`<div class="folha"><div class="acoes" style="justify-content:center"><button type="button" class="btn2" id="rcont">Continuar de onde parei</button><a class="btn2" href="/tercos">Outros terços</a></div><p class="mini" id="rhist" style="text-align:center" role="status"></p><details><summary>Sobre o Rosário e os modos de rezar</summary>${par(s.origem)}${par(s.tradicao)}${s.variantes.map(x=>`<p><b>${esc(x.nome)}.</b> ${esc(x.explica)}</p>`).join('')}${refs(s.refs)}<p class="mini">Atalhos: setas ← → avançam e voltam.</p></details></div>`;
    const salvo=ler('rosario',1);$('rcont').hidden=salvo<2;$('rcont').onclick=()=>{let k=0;$('rr').click();while(++k<salvo)$('rn').click();$('rcont').hidden=true};restaurado=true}
  histRosario()}

/* ───── ARTE SACRA ───── */
async function arte(el){const [[a]]=await Promise.all([todos('arte'),galeria()]);el.innerHTML='';
  const nomes=Object.fromEntries(a.artistas.map(x=>[x.id,x]));
  const foto=(o,cls)=>{const im=GAL.obras?.[o.id]?.img;return im?`<button type="button" class="obra-img ${cls||''}" data-obra="${o.id}" aria-label="ampliar ${esc(o.titulo)}"><img src="${esc(im.src)}" alt="${esc(o.titulo+', de '+nomes[o.artista].nome)}" loading="lazy"></button>`:''};
  $('art').innerHTML=a.obras.map(o=>`<article class="card">${foto(o)}<h3 aria-level="2">${esc(o.titulo)}</h3><p><b>${esc(nomes[o.artista].nome)}</b> · ${esc(o.data)}</p><p class="mini">${esc(o.local)}</p><p>${esc(o.desc)}</p>${GAL.obras?.[o.id]?`<p class="credito">${creditoG(GAL.obras[o.id].img)}</p>`:''}</article>`).join('');
  $('artg').innerHTML=a.artistas.map(x=>{const r=GAL.artistas?.[x.id]?.img,os=a.obras.filter(o=>o.artista===x.id);return `<article class="card">${r?`<img class="capa retrato" src="${esc(r.src)}" alt="Retrato de ${esc(x.nome)}" loading="lazy"><p class="credito">${creditoG(r)}</p>`:''}<h3 aria-level="2">${esc(x.nome)}</h3><p><b>${esc(x.datas)}</b></p><p>${esc(x.sobre)}</p><div class="minis">${os.map(o=>foto(o,'mini-obra')).join('')}</div><p class="mini">${os.map(o=>esc(o.titulo)).join(' · ')}</p></article>`}).join('');
  const amplia=e=>{const b=e.target.closest('[data-obra]');if(!b)return;const o=a.obras.find(y=>y.id===b.dataset.obra);lbo(GAL.obras[o.id].img.src,o.titulo+' — '+nomes[o.artista].nome)};
  $('art').onclick=amplia;$('artg').onclick=amplia}

/* ───── busca geral ───── */
let extraIdx=null;
function indice(){return extraIdx||(extraIdx=todos('oracoes','devocoes','santos','tradicao','historia','papas','liturgia','formacao','jejuns','praticas').then(([o,d,s,t,h,p,l,f,j,pr])=>{const x=[];const a=(n,tipo,href)=>x.push([norm(n),n,tipo,href]);pr.forEach(i=>a(i.nome,'Devoção','/devocoes?id='+i.id));j.jejuns.forEach(i=>a(i.nome,'Jejum','/jejuns?id='+i.id));j.quaresmas.forEach(i=>a(i.nome,'Quaresma','/quaresmas?id='+i.id));
  o.lista.forEach(i=>a(i.title,'Oração','/oracoes?id='+i.id));d.novenas.forEach(i=>a(i.name,'Novena','/novenas?id='+i.id));d.tercos.forEach(i=>a(i.name,'Terço','/tercos?id='+i.id));s.lista.forEach(i=>a(i.name,'Santo','/santos?id='+i.id));t.institutos.forEach(i=>a(i.commonName||i.name,'Instituto','/ordens?id='+i.id));h.eventos.forEach(i=>a(i.title,'História','/historia?evento='+i.id));p.pontifices.forEach(i=>a(i.name,'Papa','/papa?id='+i.id));l.sacramentos.forEach(i=>a(i.name,'Sacramento','/sacramentos?id='+i.id));l.celebracoes.forEach(i=>a(i.name,'Liturgia','/tempos?id='+i.id));f.cursos.forEach(i=>a(i.titulo,'Curso','/cursos?id='+i.slug));return x}).catch(e=>{extraIdx=null;return[]}))}
$('gs').oninput=async e=>{const q=norm(e.target.value);if(q.length<2){$('gr').hidden=true;return}const x=await indice();if(norm($('gs').value)!==q)return;
  const antigos=GI.filter(i=>i[0].includes(q)&&i[2]!=='Oração').map(i=>[i[0],i[1],i[2],'/'+i[3],GI.indexOf(i)]);const r=[...x.filter(i=>i[0].includes(q)),...antigos].sort((a,b)=>b[0].startsWith(q)-a[0].startsWith(q)).slice(0,12);
  $('gr').hidden=!r.length;$('gr').innerHTML=r.map(i=>`<a href="${esc(i[3])}"${i[4]!=null?` data-i="${i[4]}"`:''}><span>${esc(i[1])}</span><small>${esc(i[2])}</small></a>`).join('')};
const antigoClique=$('gr').onclick;$('gr').onclick=e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.i!=null)antigoClique(e);else{$('gr').hidden=true;$('gs').value=''}};

/* ───── roteador ───── */
const R={noticias:(el,q)=>{window.LCN(el,q);return 'Notícias do Vaticano'},configuracoes:el=>{window.LCC(el);return 'Configurações'},luxai:el=>{window.LCA(el);return 'Lux AI'},oracoes,novenas,jejuns,quaresmas,devocoes,tercos,misericordia,saobento,horas,tempos,sacramentos,latim,cursos,documentos,biblioteca:(el,q)=>window.LCB(el,q),ordens,historia,papa,meudia,favoritos,santos,calendario,fontes,rosario,arte};
let vez=0,chaveAnt='';
async function abrir(k){const minha=++vez,sec_=$(k);if(!sec_)return;
  const chave=k+location.search;if(chave!==chaveAnt){chaveAnt=chave;sec_.classList.remove('entrando');void sec_.offsetWidth;sec_.classList.add('entrando');clearTimeout(sec_._t);sec_._t=setTimeout(()=>sec_.classList.remove('entrando'),900)}
  const el=sec_.querySelector('.corpo');if(!el||!R[k])return;const q=new URLSearchParams(location.search);
  /* Cada visita desenha numa caixa própria: uma resposta atrasada não sobrescreve a página seguinte. */
  let alvo=el;if(k!=='rosario'){alvo=document.createElement('div');el.replaceChildren(alvo);alvo.innerHTML='<p class="vazio" role="status">Carregando…</p>'}
  COPIAS=[];
  try{const t=await R[k](alvo,q);if(minha===vez&&t)document.title=t+' — Lux Catholica';
    if(k==='santos'&&!q.get('id'))$('sd').hidden=true}
  catch(err){console.error(err);if(minha===vez&&k!=='rosario')alvo.innerHTML='<p class="vazio">Não foi possível carregar este conteúdo. Verifique a conexão e tente de novo.</p>'}}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-bib]');if(b){irBiblia(b.dataset.bib);return}
  const c=e.target.closest('[data-copy]');if(c){cw(COPIAS[+c.dataset.copy]);c.textContent='Copiado ✓';return}
  const f=e.target.closest('[data-fav]');if(f){let l=favs();const h=f.dataset.fav,on=l.some(x=>x.h===h);l=on?l.filter(x=>x.h!==h):[{h,t:f.dataset.t,k:f.dataset.k},...l];gravar('favoritos',l);f.setAttribute('aria-pressed',!on);f.textContent=on?'☆ Guardar':'★ Guardado';return}
  const a=e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;const m=a.getAttribute('href').match(/^\/([a-z]*)\?(.+)$/);
  if(m&&NAV[m[1]]){e.preventDefault();history.pushState(null,'',a.getAttribute('href'));route()}});

/* Movimento: completo, suave ou nenhum. */
const MV=['completa','suave','nenhuma'],ICO={completa:'✦',suave:'✧',nenhuma:'○'};
const mv=$('mv'),marca=()=>{const m=document.documentElement.dataset.movimento||'completa';mv.textContent=ICO[m];mv.setAttribute('aria-label','Movimento: '+m+'. Toque para mudar.');mv.title='Movimento: '+m};
mv.onclick=()=>{const r=document.documentElement,m=MV[(MV.indexOf(r.dataset.movimento||'completa')+1)%3];r.dataset.movimento=m;try{localStorage.setItem('lux-movimento',m)}catch(e){}marca()};marca();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.dd').forEach(x=>x.classList.remove('open'));$('nv').classList.remove('open')}});

window.LC={rota:abrir,rosario:rosarioExtra,ficha:i=>carregarSantos().then(()=>ampliar(i)).catch(()=>{}),milagre,dia:(m,d)=>doDia(m,d)};
abrir(curRoute()in NAV?curRoute():'inicio');
})();
