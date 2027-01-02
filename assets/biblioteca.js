/* Biblioteca: catálogo de livros gratuitos e leitor com virada de página. */
(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch(e){return p}},gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LING={pt:'Português',la:'Latim'},TIPO={texto:'Leitor da Lux',scan:'Livro digitalizado'};
const FONTES=[['lora','Lora','Lora, Georgia, serif'],['cormorant','Cormorant',"'Cormorant Garamond', Garamond, serif"],['inter','Inter','Inter, system-ui, sans-serif'],['georgia','Georgia',"Georgia, 'Times New Roman', serif"],['legivel','Sem serifa ampla','Verdana, Tahoma, sans-serif'],['garamond','EB Garamond',"'EB Garamond', Garamond, serif"],['merriweather','Merriweather','Merriweather, Georgia, serif'],['crimson','Crimson Pro',"'Crimson Pro', Georgia, serif"],['baskerville','Baskerville',"'Libre Baskerville', Georgia, serif"],['atkinson','Alta legibilidade',"'Atkinson Hyperlegible', Verdana, sans-serif"],['gotica','Gótica','UnifrakturMaguntia, serif']];
const PADRAO={tema:'',fonte:'lora',tam:19,alt:1.7,letra:0,just:false,modo:'folha',papel:'liso',margem:'media',capitular:false};
const cfg=()=>{const c={...PADRAO,...ler('lux-leitor',{})};if(!c.tema)c.tema=document.documentElement.dataset.theme==='dark'?'escuro':'claro';return c};
let dados,oficiais,L=null,filtro={q:'',tipo:'',tema:'',lingua:''};

/* ───── catálogo ───── */
const capa=b=>`<div class="bk-capa" data-cor="${[...b.id].reduce((a,c)=>a+c.charCodeAt(0),0)%6}" aria-hidden="true"><span>✠</span><b>${esc(b.titulo)}</b><small>${esc(b.autor)}</small></div>`;
function cartao(b){
  const prog=ler('lux-livro-'+b.id,null);
  const acoes=b.tipo==='texto'
    ?`<button class="btn" data-ler="${esc(b.id)}">${prog?'Continuar':'Ler'}</button><button class="btn2" data-baixar="${esc(b.id)}">Baixar</button>`
    :`<button class="btn" data-folhear="${esc(b.id)}">Folhear</button><a class="btn2" href="https://archive.org/download/${esc(b.id)}/${encodeURIComponent(b.pdf)}" target="_blank" rel="noopener">Baixar PDF · ${b.mb} MB</a>`;
  return `<article class="card bk">${capa(b)}<div class="bk-inf"><p class="bk-meta">${esc(b.tema)}${b.ano?' · '+b.ano:''}</p><div class="bk-idiomas"><span class="bk-idi" title="Idioma original"><i aria-hidden="true">📜</i> Original: ${LING[b.lingua]}</span>${b.lingua==='la'&&b.tipo==='texto'?`<button type="button" class="bk-idi bk-pt" data-ler="${esc(b.id)}" data-pt title="Ler em português (tradução automática por IA)"><i aria-hidden="true">🌐</i> Tradução PT-BR</button>`:''}</div><h3 aria-level="3">${esc(b.titulo)}</h3><p>${esc(b.autor)}</p><p class="bk-desc">${b.tipo==='texto'?esc(b.desc)+' Cerca de '+b.paginas+' páginas.':'Páginas do exemplar antigo, na grafia original.'}</p><div class="bk-ac">${acoes}</div></div></article>`;
}
const oficial=d=>`<a class="card bk-of" href="${esc(d.sourceUrl)}" target="_blank" rel="noopener"><h3 aria-level="3">${esc(d.title)}</h3><p>${esc(d.author||'')}</p><span>Abrir no site oficial ↗</span></a>`;
function lista(){
  const q=norm(filtro.q),x=dados.livros.filter(b=>(!filtro.tipo||b.tipo===filtro.tipo)&&(!filtro.tema||b.tema===filtro.tema)&&(!filtro.lingua||b.lingua===filtro.lingua)&&(!q||norm(b.titulo+' '+b.autor+' '+b.tema).includes(q)));
  $('#bk-n').textContent=x.length+(x.length===1?' livro':' livros');
  $('#bk-lista').innerHTML=x.map(cartao).join('')||'<p class="vazio">Nenhum livro com esses filtros.</p>';
}
async function catalogo(el,q){
  const v=window.DV||'';
  if(!dados)dados=await fetch('/assets/dados/biblioteca.json?v='+v).then(r=>{if(!r.ok)throw new Error('biblioteca');return r.json()});
  if(!oficiais)oficiais=await fetch('/assets/dados/estante.json?v='+v).then(r=>r.json()).then(d=>d.documentos.filter(d=>d.sourceUrl)).catch(()=>[]);
  const temas=[...new Set(dados.livros.map(b=>b.tema))].sort((a,b)=>a.localeCompare(b,'pt'));
  const op=(v,t,s)=>`<option value="${esc(v)}"${v===s?' selected':''}>${esc(t)}</option>`;
  const abertos=dados.livros.filter(b=>b.tipo==='texto'&&ler('lux-livro-'+b.id,null));
  const lidas=ler('lux-leituras',[]);
  el.innerHTML=(lidas.length?`<details class="bk-mais"><summary>Minhas leituras (${lidas.length})</summary><div class="bk-cont">${lidas.map(x=>`<button class="btn2" data-ler="${esc(x.id)}">${esc(x.titulo)} · ${x.pct}% · ${esc(x.data)}</button>`).join('')}</div></details>`:'')+(abertos.length?`<h2 aria-level="2">Continuar lendo</h2><div class="bk-cont">${abertos.map(b=>`<button class="btn2" data-ler="${b.id}">📖 ${esc(b.titulo)}</button>`).join('')}</div>`:'')
  +`<div class="bk-filtros"><input type="search" id="bk-q" placeholder="Buscar título, autor ou assunto" aria-label="Buscar na biblioteca" value="${esc(filtro.q)}">
  <select id="bk-tipo" aria-label="Forma de leitura">${op('','Todas as formas',filtro.tipo)}${op('texto','Leitor da Lux',filtro.tipo)}${op('scan','Digitalizados',filtro.tipo)}</select>
  <select id="bk-tema" aria-label="Assunto">${op('','Todos os assuntos',filtro.tema)}${temas.map(t=>op(t,t,filtro.tema)).join('')}</select>
  <select id="bk-ling" aria-label="Idioma">${op('','Todos os idiomas',filtro.lingua)}${op('pt','Português',filtro.lingua)}${op('la','Latim',filtro.lingua)}</select></div>
  <p id="bk-n" class="bk-meta" role="status"></p><div id="bk-lista" class="bk-grade"></div>
  <h2 aria-level="2">Leitura nas fontes oficiais</h2><p>O Catecismo e outros documentos atuais têm direitos reservados. Leia de graça no site oficial.</p>
  <div class="grid">${oficiais.slice(0,6).map(oficial).join('')}</div>${oficiais.length>6?`<details class="bk-mais"><summary>Ver todos os ${oficiais.length} documentos</summary><div class="grid">${oficiais.slice(6).map(oficial).join('')}</div></details>`:''}
  <p class="bk-meta">Textos do leitor: Wikisource (obras em domínio público; transcrição sob CC BY-SA 4.0). Digitalizações: Internet Archive e bibliotecas indicadas em cada exemplar. A Bíblia completa em português e latim está na seção <a href="/biblia">Bíblia</a>.</p>`;
  const liga=(id,k,ev)=>el.querySelector(id).addEventListener(ev,e=>{filtro[k]=e.target.value;lista()});
  liga('#bk-q','q','input');liga('#bk-tipo','tipo','change');liga('#bk-tema','tema','change');liga('#bk-ling','lingua','change');lista();
  const id=q.get('ler');if(id&&!L)setTimeout(()=>abrir(id),0);
  return 'Biblioteca';
}

/* ───── textos e download ───── */
const livro=async id=>{const b=dados.livros.find(x=>x.id===id);const r=await fetch(`/assets/livros/${id}.json?v=${b.v}`);if(!r.ok)throw new Error(id);return {b,c:(await r.json()).capitulos}};
async function baixar(id,btn){
  const t=btn.textContent;btn.textContent='Preparando…';
  try{const {b,c}=await livro(id);
    const html=`<!doctype html><html lang="${b.lingua==='la'?'la':'pt-BR'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(b.titulo)}</title><style>body{max-width:40em;margin:2em auto;padding:0 1em;font:18px/1.7 Georgia,serif}@media(prefers-color-scheme:dark){body{background:#17120e;color:#eadfce}a{color:#d9b25f}}h1,h2{line-height:1.25}</style><h1>${esc(b.titulo)}</h1><p><i>${esc(b.autor)}</i></p><p><small>Fonte: <a href="${esc(b.fonte)}">Wikisource</a>. Obra em domínio público; transcrição sob CC BY-SA 4.0. Arquivo gerado pela Lux Catholica.</small></p>`+c.map(k=>`<h2>${esc(k.t)}</h2>`+k.b.map(([tp,x])=>tp==='h'?`<h3>${esc(x)}</h3>`:`<p>${esc(x)}</p>`).join('')).join('');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download=id+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);btn.textContent='Baixado ✓';
  }catch(e){btn.textContent='Falhou, tente de novo'}
  setTimeout(()=>btn.textContent=t,2500);
}

/* ───── leitor ───── */
const MODOS=[['folha','Uma folha','A folha vira da direita para a esquerda'],['dupla','Livro aberto','Duas páginas, como um livro de papel'],['deslizar','Deslizar','A página corre para o lado'],['cortina','Sobrepor','A nova página cobre a anterior'],['esmaecer','Esmaecer','Troca suave, sem movimento lateral'],['rolagem','Rolagem','Texto corrido, de cima para baixo'],['nenhuma','Sem efeito','Troca imediata']];
const TEMAS=[['site','Cores do site'],['claro','Claro'],['sepia','Sépia'],['pergaminho','Pergaminho'],['oliva','Oliva'],['vinho','Vinho'],['noite','Azul noite'],['escuro','Escuro'],['preto','Preto']];
const PAPEIS=[['liso','Liso'],['pautado','Pautado'],['moldura','Com moldura'],['envelhecido','Envelhecido']];
const MARGENS={estreita:'.7rem',media:'clamp(1rem,5vw,2.6rem)',larga:'clamp(1.8rem,9vw,4.5rem)'};
let fontesWeb=false;
function carregarFontes(){if(fontesWeb)return;fontesWeb=true;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=EB+Garamond&family=Merriweather&family=Crimson+Pro&family=Libre+Baskerville&family=Atkinson+Hyperlegible&family=UnifrakturMaguntia&display=swap';l.onload=()=>document.fonts?.ready.then(refazer);document.head.append(l)}
function remover(){if(!L)return;window.LCVoz?.parar();const {el,volta,b,cap}=L;L=null;el.remove();document.body.classList.remove('bk-aberto');removeEventListener('resize',refazer);document.removeEventListener('keydown',tecla);if(volta?.isConnected)volta.focus();b?.aoFechar?.(cap)}
/* Ao fechar depois de ler, pergunta se a pessoa quer guardar a leitura. */
function fechar(){if(L?.c&&L.viradas>=2&&!L.perguntou){quadroFim(true);return}remover()}
function moldura(titulo,miolo){
  remover();const el=document.createElement('div');el.className='bk-leitor';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',titulo);
  el.innerHTML=miolo;const volta=document.activeElement;document.body.append(el);document.body.classList.add('bk-aberto');document.addEventListener('keydown',tecla);L={el,volta};
  el.querySelector('[data-fechar]').onclick=fechar;el.querySelector('[data-fechar]').focus();return el;
}
function folhear(id){
  const b=dados.livros.find(x=>x.id===id);
  const el=moldura(b.titulo,`<div class="bk-topo"><button data-fechar>× Fechar</button><b>${esc(b.titulo)}</b><a href="https://archive.org/details/${esc(id)}" target="_blank" rel="noopener">Archive.org ↗</a></div><iframe class="bk-scan" title="${esc(b.titulo)}" src="https://archive.org/embed/${esc(id)}" allowfullscreen></iframe>`);
  el.dataset.tema=cfg().tema;
}
async function abrir(id,pt){
  if(id.startsWith('bib-')){window.LCBiblia?.(+id.slice(4));return}
  if(!dados.livros.some(b=>b.id===id&&b.tipo==='texto'))return;
  let x;try{x=await livro(id)}catch(e){alert('Não foi possível abrir o livro. Verifique a conexão.');return}
  if(pt)gravar('lux-lingua-'+id,'pt');
  montarLeitor(x.b,x.c,ler('lux-livro-'+id,{c:0,f:0}));
}
/* Serve para os livros da biblioteca e para os livros da Bíblia (montados na hora). */
function montarLeitor(b,c,pos){
  const id=b.id;carregarFontes();
  const el=moldura(b.titulo,`<div class="bk-topo"><button data-fechar>× Fechar</button><select aria-label="Capítulo">${c.map((k,i)=>`<option value="${i}">${esc(k.t)}</option>`).join('')}</select>${b.lingua==='la'?'<button data-trad aria-pressed="false" title="Traduzir para português">PT</button>':''}<button data-ouvir title="Escutar a leitura" aria-label="Escutar a leitura">🎧</button><button data-fim title="Guardar a leitura" aria-label="Guardar a leitura">✓</button><button data-aa aria-expanded="false" aria-label="Ajustes">Aa</button></div>
  <div class="bk-ajustes" hidden></div><div class="bk-aviso" role="status" hidden></div><div class="bk-mesa"><div class="bk-folha"><div class="bk-caixa"><div class="bk-fluxo"></div></div></div></div>
  <div class="bk-rodape"><div class="bk-linha"><div class="bk-trilho" aria-hidden="true"><i></i></div><input type="range" min="0" max="1000" step="1" aria-label="Linha do tempo da leitura"><output hidden></output></div>
  <div class="bk-pe"><button data-ant aria-label="Página anterior">‹</button><span role="status"></span><button data-seg aria-label="Próxima página">›</button></div></div>`);
  const tam=c.map(k=>k.b.reduce((a,x)=>a+x[1].length,0)),total=tam.reduce((a,x)=>a+x,0),antes=tam.map((_,i)=>tam.slice(0,i).reduce((a,x)=>a+x,0));
  Object.assign(L,{id,b,c,cap:Math.min(pos.c,c.length-1),pag:0,n:1,tam,total,antes,viradas:0,trad:b.lingua==='la'&&b.biblia===undefined&&ler('lux-lingua-'+id,'')==='pt',textos:ler('lux-trad-'+id+'-'+b.v,{})});
  el.classList.toggle('bk-biblia',b.biblia!==undefined);
  const $e=s=>el.querySelector(s);
  $e('.bk-trilho').insertAdjacentHTML('beforeend',c.length>1?antes.slice(1).map(a=>`<b style="left:${a/total*100}%"></b>`).join(''):'');
  $e('select').onchange=e=>{capitulo(+e.target.value,0);window.LCVoz?.reiniciar('inicio')};
  $e('[data-ouvir]').onclick=()=>window.LCVoz?.abrir(adaptadorVoz());
  if(!window.LCVoz)$e('[data-ouvir]').hidden=true;
  $e('[data-ant]').onclick=()=>virar(-1);$e('[data-seg]').onclick=()=>virar(1);
  $e('[data-aa]').onclick=e=>{const a=$e('.bk-ajustes');a.hidden=!a.hidden;e.currentTarget.setAttribute('aria-expanded',!a.hidden)};
  $e('[data-fim]').onclick=()=>quadroFim(false);
  if($e('[data-trad]')){$e('[data-trad]').onclick=()=>traduzirLivro(!L.trad);$e('[data-trad]').setAttribute('aria-pressed',L.trad)}
  const faixa=$e('input[type=range]'),balao=$e('output');
  const onde=v=>{const alvo=v/1000*total;let i=c.length-1;while(i>0&&antes[i]>alvo)i--;return [i,Math.min(.999,Math.max(0,(alvo-antes[i])/(tam[i]||1)))]};
  faixa.oninput=()=>{const [i]=onde(+faixa.value);balao.hidden=false;balao.textContent=`${Math.round(faixa.value/10)}% · ${c[i].t}`;$e('.bk-trilho i').style.width=faixa.value/10+'%'};
  faixa.onchange=()=>{balao.hidden=true;const [i,f]=onde(+faixa.value);capitulo(i,f);window.LCVoz?.reiniciar(null)};
  $e('.bk-caixa').addEventListener('scroll',()=>{if(cfg().modo!=='rolagem')return;clearTimeout(L?.rt);if(L)L.rt=setTimeout(()=>{if(!L?.c)return;const x=$e('.bk-caixa');L.pag=Math.min(L.n-1,Math.round(x.scrollTop/(x.clientHeight*.9)));indicar()},120)},{passive:true});
  const mesa=$e('.bk-mesa');let x0=null,y0=0;
  mesa.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
  mesa.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
    const toque=Math.abs(dx)<8&&Math.abs(dy)<8,meio=(()=>{const r=mesa.getBoundingClientRect(),p=(e.clientX-r.left)/r.width;return p>.2&&p<.8})();
    if(L.el.querySelector('.bk-marca')){semMarca();return}
    const vs=toque&&meio&&e.target.closest('.bk-vs');if(vs){marcar(vs);return}
    if(!$e('.bk-ajustes').hidden){$e('[data-aa]').click();return}
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))virar(dx<0?1:-1);
    else if(cfg().modo!=='rolagem'&&Math.abs(dx)<8&&Math.abs(dy)<8&&!String(getSelection())){const r=mesa.getBoundingClientRect(),p=(e.clientX-r.left)/r.width;if(p<.25)virar(-1);else if(p>.75)virar(1)}});
  addEventListener('resize',refazer);ajustes();aplicar();capitulo(L.cap,pos.f||0);
  document.fonts?.ready.then(()=>{if(L?.el===el)refazer()});
}
function ajustes(){
  const a=L.el.querySelector('.bk-ajustes'),c=cfg();
  const bt=(k,v,t,extra='')=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(c[k])===String(v)}"${extra}>${t}</button>`;
  const grupo=(t,h,cl='')=>`<fieldset class="${cl}"><legend>${t}</legend>${h}</fieldset>`;
  const voz=window.LCVoz?adaptadorVoz():null;
  a.innerHTML=(voz?window.LCVoz.ajustes(voz):'')+(L.b.lingua==='la'&&L.b.biblia===undefined?grupo('Idioma do livro',`<button data-idioma="" aria-pressed="${!L.trad}"><i aria-hidden="true">📜</i> Latim (original)</button><button data-idioma="pt" aria-pressed="${L.trad}"><i aria-hidden="true">🌐</i> Português (tradução)</button><p class="mini">A tradução é feita por IA, trecho a trecho. Pode conter erros e não passou por revisão da Igreja.</p>`):'')
  +grupo('Modo de passar a página',MODOS.map(m=>bt('modo',m[0],`<b>${m[1]}</b><span>${m[2]}</span>`)).join(''),'bk-lista')
  +(c.modo==='dupla'&&innerWidth<700?'<p class="mini">Nesta tela estreita aparece uma página por vez. Vire o aparelho para ver as duas.</p>':'')
  +grupo('Tema',TEMAS.map(t=>bt('tema',t[0],`<i data-tema="${t[0]}"></i>${t[1]}`)).join(''))
  +grupo('Papel',PAPEIS.map(t=>bt('papel',t[0],t[1])).join(''))
  +grupo('Margens',bt('margem','estreita','Estreitas')+bt('margem','media','Médias')+bt('margem','larga','Largas'))
  +grupo('Capitular no início',bt('capitular',false,'Não')+bt('capitular',true,'Sim'))
  +grupo('Fonte',FONTES.map(f=>bt('fonte',f[0],`<b>${f[1]}</b><span style="font-family:${f[2].replace(/"/g,'&quot;')}">Ave Maria, cheia de graça</span>`)).join(''),'bk-lista')
  +grupo(`Tamanho: ${c.tam}px`,`<button data-k="tam" data-v="${Math.max(14,c.tam-1)}" aria-label="Diminuir a letra">A−</button><button data-k="tam" data-v="${Math.min(32,c.tam+1)}" aria-label="Aumentar a letra">A+</button>`)
  +grupo('Espaço entre linhas',bt('alt',1.45,'Justo')+bt('alt',1.7,'Normal')+bt('alt',2.05,'Amplo'))
  +grupo('Espaço entre letras',bt('letra',0,'Normal')+bt('letra',0.03,'Amplo')+bt('letra',0.07,'Maior'))
  +grupo('Alinhamento',bt('just',false,'À esquerda')+bt('just',true,'Justificado'));
  if(voz)window.LCVoz.ligar(a,voz);
  a.querySelectorAll('button[data-idioma]').forEach(bt=>bt.onclick=()=>{const v=bt.dataset.idioma,topo=a.scrollTop;traduzirLivro(v==='pt');a.scrollTop=topo;a.querySelector(`[data-idioma="${v}"]`).focus({preventScroll:true})});
  a.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v,n={...cfg(),[k]:['tam','alt','letra'].includes(k)?+v:['just','capitular'].includes(k)?v==='true':v};
    const f=L.n>1?L.pag/L.n:0,topo=a.scrollTop;gravar('lux-leitor',n);ajustes();a.scrollTop=topo;a.querySelector(`[data-k="${k}"][data-v="${v}"]`)?.focus({preventScroll:true});aplicar();medir(f)});
}
function aplicar(){
  const c=cfg(),e=L.el;e.dataset.tema=c.tema;e.dataset.modo=c.modo;e.dataset.papel=c.papel;e.classList.toggle('bk-capitular',c.capitular);
  e.style.setProperty('--bk-fonte',(FONTES.find(f=>f[0]===c.fonte)||FONTES[0])[2]);e.style.setProperty('--bk-tam',c.tam+'px');e.style.setProperty('--bk-alt',c.alt);e.style.setProperty('--bk-letra',c.letra+'em');e.style.setProperty('--bk-just',c.just?'justify':'left');e.style.setProperty('--bk-margem',MARGENS[c.margem]||MARGENS.media);
}
/* Trechos de cerca de 2.200 letras: a mesma divisão é usada pelo servidor de tradução. */
function trechos(bl){const t=[];for(let i=0;i<bl.length;){let j=i,s=0;while(j<bl.length&&(j===i||s+bl[j][1].length<=2200)){s+=bl[j][1].length;j++}t.push([i,j]);i=j}return t}
function pintar(){
  semMarca();
  const k=L.c[L.cap],g=ler('lux-grifos',{}),html=([tp,x,n,la],q)=>tp==='h'?`<h3 data-q="${q}">${esc(x)}</h3>`:n===undefined?`<p data-q="${q}">${esc(x)}</p>`:`<p data-q="${q}" data-v="${n}" class="bk-vs ${g[chaveV(n)]?'g-'+esc(g[chaveV(n)]):''}"><sup>${n}</sup> ${esc(x)}${la?`<span class="bk-la" lang="la">${esc(la)}</span>`:''}</p>`;
  const fl=L.el.querySelector('.bk-fluxo');fl.lang=L.b.lingua==='la'&&!L.trad?'la':'pt-BR';
  fl.innerHTML=`<h2 data-q="0">${esc(k.t)}</h2>`+(L.trad?'<p class="bk-nota">Tradução automática por IA. Pode conter erros e não passou por revisão da Igreja.</p>'
    +trechos(k.b).map(([i,j])=>{const pt=L.textos[L.cap+':'+i];return pt?pt.map(x=>html(['p',x],i)).join(''):k.b.slice(i,j).map(x=>html(x,i).replace('<p ','<p class="bk-pend" lang="la" ').replace('<h3 ','<h3 class="bk-pend" ')).join('')}).join('')
    :k.b.map((x,i)=>html(x,i)).join(''));
}
const chaveV=n=>`${L.b.biblia}:${L.cap+1}:${n}`;
function semMarca(){L?.el.querySelector('.bk-marca')?.remove()}
/* Tocar num versículo abre as cores de grifo (os mesmos grifos da seção Bíblia). */
function marcar(p){
  const n=+p.dataset.v,m=document.createElement('div');m.className='bk-marca';
  const ref=`${L.b.titulo} ${L.cap+1},${n}`;
  m.innerHTML=`<b>${esc(ref)}</b>${[['am','Amarelo'],['vd','Verde'],['az','Azul'],['rs','Rosa']].map(([c,t])=>`<button class="g-${c}" data-cor="${c}" aria-label="Grifar em ${t.toLowerCase()}" title="${t}"></button>`).join('')}<button data-cor="">Tirar</button><button data-copiar>Copiar</button>`;
  L.el.append(m);
  m.onclick=e=>{const bt=e.target.closest('button');if(!bt)return;
    if(bt.dataset.cor!==undefined){const g=ler('lux-grifos',{}),k=chaveV(n);bt.dataset.cor?g[k]=bt.dataset.cor:delete g[k];gravar('lux-grifos',g);
      L.el.querySelectorAll(`.bk-vs[data-v="${n}"]`).forEach(x=>{x.className='bk-vs'+(bt.dataset.cor?' g-'+bt.dataset.cor:'')});semMarca()}
    else{const t=p.cloneNode(true);t.querySelector('sup')?.remove();navigator.clipboard?.writeText(`${t.textContent.trim()}\n(${ref})`).then(()=>{bt.textContent='Copiado ✓';setTimeout(semMarca,900)},()=>{bt.textContent='Não copiou'})}};
}
function capitulo(i,f){L.cap=i;L.el.querySelector('select').value=i;pintar();medir(f)}
const colunas=()=>cfg().modo==='dupla'&&L.el.querySelector('.bk-mesa').clientWidth>=700?2:1;
function medir(f){
  const caixa=L.el.querySelector('.bk-caixa'),fl=caixa.firstElementChild,rol=cfg().modo==='rolagem',per=rol?1:colunas();
  L.el.classList.toggle('bk-duas',per===2);
  const w=caixa.clientWidth,g=per===2?72:40;
  fl.style.transform='';
  if(rol){fl.style.columnWidth=fl.style.width=fl.style.columnGap='';L.n=Math.max(1,Math.ceil((caixa.scrollHeight-caixa.clientHeight)/(caixa.clientHeight*.9))+1)}
  else{const col=(w-g*(per-1))/per;fl.style.columnWidth=col+'px';fl.style.columnGap=g+'px';fl.style.width=w+'px';L.passo=w+g;L.col=col+g;L.per=per;
    L.n=Math.max(1,Math.ceil(Math.round((fl.scrollWidth+g)/L.col)/per))}
  L.pag=f==='fim'?L.n-1:Math.min(L.n-1,Math.round(f*L.n));mostrar();
}
function refazer(){if(L?.c)medir(L.n>1?L.pag/L.n:0)}
function mostrar(){
  const caixa=L.el.querySelector('.bk-caixa');
  if(cfg().modo==='rolagem')caixa.scrollTop=L.pag*caixa.clientHeight*.9;
  else{caixa.scrollTop=0;L.el.querySelector('.bk-fluxo').style.transform=`translateX(${-L.pag*L.passo}px)`}
  indicar();
}
function indicar(){
  const fim=L.pag>=L.n-1&&L.cap===L.c.length-1,g=fim?1:(L.antes[L.cap]+L.pag/L.n*L.tam[L.cap])/L.total,faixa=L.el.querySelector('input[type=range]');
  faixa.value=Math.round(g*1000);L.el.querySelector('.bk-trilho i').style.width=g*100+'%';
  faixa.setAttribute('aria-valuetext',`${Math.round(g*100)}%, ${L.c[L.cap].t}`);
  L.el.querySelector('.bk-pe span').textContent=`${Math.round(g*100)}% · página ${L.pag+1} de ${L.n} · capítulo ${L.cap+1} de ${L.c.length}`;
  L.el.querySelector('[data-ant]').disabled=!L.pag&&!L.cap;
  gravar('lux-livro-'+L.id,{c:L.cap,f:L.pag/L.n,g});
  if(L.trad)traduzir();
}
/* As folhas animadas são cópias da página; a verdadeira já está na posição nova. */
function virar(d){
  if(!L?.c)return;semMarca();
  const alvo=L.pag+d;if(alvo<0&&!L.cap)return;
  if(alvo>=L.n&&L.cap===L.c.length-1){quadroFim(false);return}
  L.viradas++;
  const mesa=L.el.querySelector('.bk-mesa'),folha=mesa.querySelector('.bk-folha'),c=cfg();
  mesa.querySelectorAll('.bk-giro').forEach(x=>x.remove());
  const trocar=()=>{if(alvo<0)capitulo(L.cap-1,'fim');else if(alvo>=L.n)capitulo(L.cap+1,0);else{L.pag=alvo;mostrar()}};
  let modo=c.modo;if(modo==='dupla'&&colunas()<2)modo='folha';
  const mov=document.documentElement.dataset.movimento||'completa';
  if(modo==='rolagem'&&alvo>=0&&alvo<L.n){L.pag=alvo;const x=L.el.querySelector('.bk-caixa');x.scrollTo({top:alvo*x.clientHeight*.9,behavior:'smooth'});indicar();return}
  if(modo==='nenhuma'||modo==='rolagem'||mov==='nenhuma'||matchMedia('(prefers-reduced-motion: reduce)').matches||!folha.animate){trocar();return}
  const copia=()=>{const g=folha.cloneNode(true);g.classList.add('bk-giro');g.setAttribute('aria-hidden','true');g.style.cssText=`left:${folha.offsetLeft}px;top:${folha.offsetTop}px;width:${folha.offsetWidth}px;height:${folha.offsetHeight}px`;return g};
  const dur=mov==='suave'?320:620,op={duration:dur,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'};
  const antiga=copia();trocar();
  const por=(...x)=>mesa.append(...x),some=(a,...x)=>a.onfinish=()=>x.forEach(e=>e.remove());
  if(modo==='esmaecer'){por(antiga);some(antiga.animate([{opacity:1},{opacity:0}],op),antiga)}
  else if(modo==='deslizar'){const nova=copia();por(antiga,nova);antiga.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-d*104}%)`,opacity:.4}],op);some(nova.animate([{transform:`translateX(${d*104}%)`},{transform:'translateX(0)'}],op),antiga,nova)}
  else if(modo==='cortina'){if(d>0){const nova=copia();antiga.classList.add('bk-baixo');por(antiga,nova);some(nova.animate([{transform:'translateX(104%)'},{transform:'translateX(0)'}],op),antiga,nova)}else{por(antiga);some(antiga.animate([{transform:'translateX(0)'},{transform:'translateX(104%)'}],op),antiga)}}
  else if(modo==='dupla'){
    /* A metade que vira gira em torno da lombada: primeiro a frente, depois o verso. */
    const nova=copia(),parada=antiga.cloneNode(true),metade=(e,lado)=>{e.style.clipPath=lado>0?'inset(-40px 0 -40px 50%)':'inset(-40px 50% -40px 0)';e.style.transformOrigin='center center';return e};
    metade(parada,-d).classList.add('bk-baixo');metade(antiga,d);metade(nova,-d);por(parada,antiga,nova);
    antiga.animate([{transform:'perspective(2200px) rotateY(0deg)',filter:'brightness(1)'},{transform:`perspective(2200px) rotateY(${-d*90}deg)`,filter:'brightness(.7)'}],{duration:dur/2,easing:'ease-in',fill:'both'});
    some(nova.animate([{transform:`perspective(2200px) rotateY(${d*90}deg)`,filter:'brightness(.7)'},{transform:'perspective(2200px) rotateY(0deg)',filter:'brightness(1)'}],{duration:dur/2,delay:dur/2,easing:'ease-out',fill:'both'}),parada,antiga,nova)}
  else{
    const quadros=[{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)',opacity:1,offset:0},{transform:'perspective(1800px) rotateY(-55deg)',filter:'brightness(.86)',opacity:1,offset:.55},{transform:'perspective(1800px) rotateY(-95deg)',filter:'brightness(.76)',opacity:1,offset:.85},{transform:'perspective(1800px) rotateY(-112deg)',filter:'brightness(.7)',opacity:0,offset:1}];
    if(d>0){por(antiga);some(antiga.animate(quadros,op),antiga)}
    else{const nova=copia();antiga.classList.add('bk-baixo');por(antiga,nova);some(nova.animate([...quadros].reverse().map(q=>({...q,offset:1-q.offset})),op),nova,antiga)}}
}

/* ───── o que o narrador precisa saber do leitor ───── */
function adaptadorVoz(){
  const eu=L,folha='.bk-mesa>.bk-folha:not(.bk-giro) .bk-fluxo',caixa=()=>L.el.querySelector('.bk-caixa');
  const painel=abre=>{const a=L.el.querySelector('.bk-ajustes');if(a.hidden===abre)L.el.querySelector('[data-aa]').click()};
  return {raiz:eu.el,ler,gravar,vivo:()=>L===eu,capitulo:()=>L.cap,lingua:()=>L.trad?'pt':L.b.lingua||'pt',
    itens(){const conta={};return [...L.el.querySelectorAll(folha+'>[data-q]')].map(el=>{const q=+el.dataset.q,t=el.cloneNode(true);t.querySelectorAll('sup,.bk-la').forEach(x=>x.remove());
      const tit=/^H\d$/.test(el.tagName),k=(tit?'t':'')+q;conta[k]=(conta[k]||0)+1;return {el,q:k,ord:conta[k]-1,texto:t.textContent,titulo:tit,pendente:el.classList.contains('bk-pend')}})},
    visivel(el){const r=caixa().getBoundingClientRect();return [...el.getClientRects()].some(x=>x.right>r.left+2&&x.left<r.right-2&&x.bottom>r.top+2&&x.top<r.bottom-2)},
    /* Leva a página até o ponto que está sendo lido (frac vai de 0 a 1 dentro do trecho). */
    seguir(els,frac){
      if(!els.length||L.el.querySelector('.bk-fim')||!L.el.querySelector('.bk-ajustes').hidden)return;
      const pedacos=els.flatMap(e=>[...e.getClientRects()]),soma=pedacos.reduce((a,x)=>a+x.height,0);if(!soma)return;
      let falta=Math.min(.99,Math.max(0,frac))*soma,p=pedacos[0];for(p of pedacos){if(falta<=p.height)break;falta-=p.height}
      const base=L.el.querySelector(folha).getBoundingClientRect(),c=caixa();
      const rola=cfg().modo==='rolagem';
      const alvo=rola?Math.round((p.top-base.top+falta)/(c.clientHeight*.9)-.4):Math.floor(Math.round((p.left-base.left)/L.col)/L.per);
      const pag=Math.max(0,Math.min(L.n-1,alvo));
      if(pag===L.pag)return;
      if(pag===L.pag+1)virar(1);else{L.pag=pag;mostrar()}
    },
    proximoCapitulo(){if(L.cap>=L.c.length-1)return false;capitulo(L.cap+1,0);return true},
    mudouAltura:refazer,abrirAjustes:()=>painel(true),fecharAjustes:()=>painel(false),
    refazerAjustes(){const a=L.el.querySelector('.bk-ajustes'),t=a.scrollTop;ajustes();a.scrollTop=t}};
}

/* ───── tradução do latim ───── */
function traduzirLivro(sim){
  const f=L.n>1?L.pag/L.n:0;L.trad=sim;L.falhou=false;gravar('lux-lingua-'+L.id,sim?'pt':'');
  L.el.querySelector('[data-trad]').setAttribute('aria-pressed',sim);aviso('');pintar();medir(f);ajustes();window.LCVoz?.reiniciar(null);
}
function aviso(t){const a=L.el.querySelector('.bk-aviso');a.hidden=!t;a.textContent=t}
/* Primeiro elemento que aparece na página: serve de âncora quando o texto muda de tamanho. */
function visivel(){
  const r=L.el.querySelector('.bk-caixa').getBoundingClientRect();
  return [...L.el.querySelectorAll('.bk-mesa>.bk-folha:not(.bk-giro) [data-q]')].filter(e=>[...e.getClientRects()].some(x=>x.right>r.left+2&&x.left<r.right-2&&x.bottom>r.top+2&&x.top<r.bottom-2));
}
/* Vai à página do elemento que ocupa a mesma posição relativa dentro do trecho. */
function irAte(q,rel){
  const l=L.el.querySelectorAll(`.bk-mesa>.bk-folha:not(.bk-giro) [data-q="${q}"]:not(h2)`),e=l[Math.min(l.length-1,Math.floor(rel*l.length))];if(!e)return;
  const caixa=L.el.querySelector('.bk-caixa');
  if(cfg().modo==='rolagem'){L.pag=Math.min(L.n-1,Math.round(e.offsetTop/(caixa.clientHeight*.9)));caixa.scrollTop=e.offsetTop}
  else{L.pag=Math.min(L.n-1,Math.floor(Math.round(e.offsetLeft/L.col)/L.per));L.el.querySelector('.bk-fluxo').style.transform=`translateX(${-L.pag*L.passo}px)`}
}
/* Redesenha sem tirar o leitor do lugar: se o trecho novo vem depois, a página não muda. */
function redesenhar(i){
  const v=visivel().filter(e=>e.tagName!=='H2')[0],q=v?+v.dataset.q:0,caixa=L.el.querySelector('.bk-caixa'),era=L.pag,topo=caixa.scrollTop;
  const irmaos=v?[...v.parentNode.querySelectorAll(`[data-q="${q}"]:not(h2)`)]:[],rel=v?irmaos.indexOf(v)/irmaos.length:0;
  pintar();medir(0);
  if(!era&&!topo)return;
  if(q<i){L.pag=Math.min(era,L.n-1);if(cfg().modo==='rolagem')caixa.scrollTop=topo;else mostrar()}
  else irAte(q,rel);
  indicar();
}
async function traduzir(){
  if(L.pedindo||L.falhou)return;const eu=L,cap=L.cap,k=L.c[cap],t=trechos(k.b);
  const v=visivel().map(e=>+e.dataset.q),ult=v.length?Math.max(...v):0;
  const quero=t.map(x=>x[0]).filter((i,n)=>(v.includes(i))||(i>ult&&t[n-1]?.[0]<=ult));
  const i=quero.find(i=>!L.textos[cap+':'+i]);if(i===undefined){aviso('');return}
  L.pedindo=true;if(v.includes(i))aviso('Traduzindo este trecho…');
  try{
    const r=await fetch(`/api/traducao?livro=${L.id}&cap=${cap}&p=${i}&v=${L.b.v}`),j=await r.json().catch(()=>null);
    if(!r.ok||!j?.paragrafos?.length)throw new Error(r.status===429?'calma':'falha');
    if(L!==eu)return;L.textos[cap+':'+i]=j.paragrafos;gravar('lux-trad-'+L.id+'-'+L.b.v,L.textos);L.pedindo=false;
    if(L.trad&&L.cap===cap)redesenhar(i);
    aviso('');traduzir();
  }catch(e){if(L!==eu)return;L.pedindo=false;L.falhou=true;aviso(e.message==='calma'?'Muitos pedidos seguidos. Aguarde um minuto e toque em PT duas vezes.':'Não consegui traduzir agora. O texto continua em latim. Toque em PT duas vezes para tentar de novo.')}
}

/* ───── quadro ao terminar a leitura ───── */
function quadroFim(saindo){
  if(L.el.querySelector('.bk-fim'))return;L.perguntou=true;
  const {b,c,cap,id}=L,href=b.href||'/biblioteca?ler='+id,fav=ler('lux-favoritos',[]).some(f=>f.h===href),volta=document.activeElement;
  const q=document.createElement('div');q.className='bk-fim';
  q.innerHTML=`<div class="bk-quadro" role="group" aria-label="Guardar a leitura"><h3>Deseja guardar esta leitura?</h3><p>${esc(b.titulo)} · ${esc(c[cap].t)}</p>
  <div class="bk-op"><button data-salvar>💾 Salvar leitura</button><button data-favorito aria-pressed="${fav}">${fav?'★ Nos favoritos':'☆ Favoritar'}</button></div>
  <label for="bk-diario">Falar sobre ela no diário</label><textarea id="bk-diario" rows="4" placeholder="O que esta leitura lhe disse?"></textarea>
  <button data-diario>✍ Guardar no diário</button><p class="bk-ok" role="status"></p>
  ${b.proximo?'<div class="bk-op"><button data-proximo>Ler o próximo livro ›</button></div>':''}
  <div class="bk-op"><button data-continuar>Continuar lendo</button><button data-sair>Fechar o livro</button></div></div>`;
  L.el.append(q);const $q=s=>q.querySelector(s),ok=t=>$q('.bk-ok').textContent=t;
  $q('[data-salvar]').onclick=()=>{const l=ler('lux-leituras',[]).filter(x=>x.id!==id);l.unshift({id,titulo:b.titulo,cap:c[cap].t,pct:Math.round((ler('lux-livro-'+id,{}).g||0)*100),data:new Date().toLocaleDateString('pt-BR')});gravar('lux-leituras',l.slice(0,50));ok('Leitura salva. Ela aparece em “Minhas leituras”, na Biblioteca.')};
  $q('[data-favorito]').onclick=e=>{let l=ler('lux-favoritos',[]);const tem=l.some(f=>f.h===href);l=tem?l.filter(f=>f.h!==href):[{h:href,t:b.titulo,k:'Livro'},...l];gravar('lux-favoritos',l);e.target.textContent=tem?'☆ Favoritar':'★ Nos favoritos';e.target.setAttribute('aria-pressed',!tem);ok(tem?'Removido dos favoritos.':'Adicionado aos favoritos.')};
  $q('[data-diario]').onclick=()=>{const t=$q('textarea').value.trim();if(!t){ok('Escreva algo antes de guardar.');return}
    const d=new Date(),k='lux-diario-'+[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),antes=ler(k,'');
    gravar(k,(antes?antes+'\n\n':'')+`Leitura: ${b.titulo}, ${c[cap].t}\n${t}`);$q('textarea').value='';ok('Guardado no diário de hoje, em “Meu dia”.')};
  const sem=()=>{q.remove();volta?.isConnected&&volta.focus()};
  $q('[data-continuar]').onclick=sem;$q('[data-sair]').onclick=remover;if(b.proximo)$q('[data-proximo]').onclick=()=>{const p=b.proximo;b.aoFechar=null;remover();p()};q.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();saindo?remover():sem()}};
  q.addEventListener('pointerup',e=>e.stopPropagation());$q('[data-salvar]').focus();
}
function tecla(e){
  if(!L)return;if(e.key==='Escape'){fechar();return}
  const caixa=L.el.querySelector('.bk-fim')||L.el;
  if(e.key==='Tab'){const f=[...caixa.querySelectorAll('button,select,a[href],iframe,input,textarea')].filter(x=>!x.disabled&&x.offsetParent);const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}return}
  if(!L.c||L.el.querySelector('.bk-fim')||/SELECT|INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();virar(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();virar(-1)}
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ler]');if(a){abrir(a.dataset.ler,a.dataset.pt!==undefined);return}const f=e.target.closest('[data-folhear]');if(f){folhear(f.dataset.folhear);return}const d=e.target.closest('[data-baixar]');if(d)baixar(d.dataset.baixar,d)});
addEventListener('popstate',remover);
window.LCB=catalogo;
catalogo.ler=montarLeitor;
})();
