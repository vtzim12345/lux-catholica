/* Biblioteca: catálogo de livros gratuitos e leitor com virada de página. */
(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch(e){return p}},gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LING={pt:'Português',la:'Latim'},TIPO={texto:'Leitor da Lux',scan:'Livro digitalizado'};
const FONTES=[['lora','Lora','Lora, Georgia, serif'],['cormorant','Cormorant',"'Cormorant Garamond', Garamond, serif"],['inter','Inter','Inter, system-ui, sans-serif'],['georgia','Georgia',"Georgia, 'Times New Roman', serif"],['legivel','Sem serifa ampla','Verdana, Tahoma, sans-serif']];
const PADRAO={tema:'',fonte:'lora',tam:19,alt:1.7,letra:0,just:false};
const cfg=()=>{const c={...PADRAO,...ler('lux-leitor',{})};if(!c.tema)c.tema=document.documentElement.dataset.tema==='escuro'||matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro';return c};
let dados,oficiais,L=null,filtro={q:'',tipo:'',tema:'',lingua:''};

/* ───── catálogo ───── */
const capa=b=>`<div class="bk-capa" data-cor="${[...b.id].reduce((a,c)=>a+c.charCodeAt(0),0)%6}" aria-hidden="true"><span>✠</span><b>${esc(b.titulo)}</b><small>${esc(b.autor)}</small></div>`;
function cartao(b){
  const prog=ler('lux-livro-'+b.id,null);
  const acoes=b.tipo==='texto'
    ?`<button class="btn" data-ler="${esc(b.id)}">${prog?'Continuar':'Ler'}</button><button class="btn2" data-baixar="${esc(b.id)}">Baixar</button>`
    :`<button class="btn" data-folhear="${esc(b.id)}">Folhear</button><a class="btn2" href="https://archive.org/download/${esc(b.id)}/${encodeURIComponent(b.pdf)}" target="_blank" rel="noopener">Baixar PDF · ${b.mb} MB</a>`;
  return `<article class="card bk">${capa(b)}<div class="bk-inf"><p class="bk-meta">${esc(b.tema)} · ${LING[b.lingua]}${b.ano?' · '+b.ano:''}</p><h3 aria-level="3">${esc(b.titulo)}</h3><p>${esc(b.autor)}</p><p class="bk-desc">${b.tipo==='texto'?esc(b.desc)+' Cerca de '+b.paginas+' páginas.':'Páginas do exemplar antigo, na grafia original.'}</p><div class="bk-ac">${acoes}</div></div></article>`;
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
  el.innerHTML=(abertos.length?`<h2 aria-level="2">Continuar lendo</h2><div class="bk-cont">${abertos.map(b=>`<button class="btn2" data-ler="${b.id}">📖 ${esc(b.titulo)}</button>`).join('')}</div>`:'')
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
function fechar(){if(!L)return;const {el,volta}=L;L=null;el.remove();document.body.classList.remove('bk-aberto');removeEventListener('resize',refazer);document.removeEventListener('keydown',tecla);if(volta?.isConnected)volta.focus()}
function moldura(titulo,miolo){
  fechar();const el=document.createElement('div');el.className='bk-leitor';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',titulo);
  el.innerHTML=miolo;const volta=document.activeElement;document.body.append(el);document.body.classList.add('bk-aberto');document.addEventListener('keydown',tecla);L={el,volta};
  el.querySelector('[data-fechar]').onclick=fechar;el.querySelector('[data-fechar]').focus();return el;
}
function folhear(id){
  const b=dados.livros.find(x=>x.id===id);
  const el=moldura(b.titulo,`<div class="bk-topo"><button data-fechar>× Fechar</button><b>${esc(b.titulo)}</b><a href="https://archive.org/details/${esc(id)}" target="_blank" rel="noopener">Archive.org ↗</a></div><iframe class="bk-scan" title="${esc(b.titulo)}" src="https://archive.org/embed/${esc(id)}" allowfullscreen></iframe>`);
  el.dataset.tema=cfg().tema;
}
async function abrir(id){
  if(!dados.livros.some(b=>b.id===id&&b.tipo==='texto'))return;
  let x;try{x=await livro(id)}catch(e){alert('Não foi possível abrir o livro. Verifique a conexão.');return}
  const {b,c}=x,pos=ler('lux-livro-'+id,{c:0,f:0});
  const el=moldura(b.titulo,`<div class="bk-topo"><button data-fechar>× Fechar</button><select aria-label="Capítulo">${c.map((k,i)=>`<option value="${i}">${esc(k.t)}</option>`).join('')}</select><button data-aa aria-expanded="false">Aa Ajustes</button></div>
  <div class="bk-ajustes" hidden></div><main class="bk-mesa"><div class="bk-folha"><div class="bk-caixa"><div class="bk-fluxo" lang="${b.lingua==='la'?'la':'pt-BR'}"></div></div></div></main>
  <div class="bk-pe"><button data-ant aria-label="Página anterior">‹</button><span role="status"></span><button data-seg aria-label="Próxima página">›</button></div>`);
  Object.assign(L,{id,b,c,cap:Math.min(pos.c,c.length-1),pag:0,n:1});
  el.querySelector('select').onchange=e=>capitulo(+e.target.value,0);
  el.querySelector('[data-ant]').onclick=()=>virar(-1);el.querySelector('[data-seg]').onclick=()=>virar(1);
  el.querySelector('[data-aa]').onclick=e=>{const a=el.querySelector('.bk-ajustes');a.hidden=!a.hidden;e.currentTarget.setAttribute('aria-expanded',!a.hidden)};
  const mesa=el.querySelector('.bk-mesa');let x0=null,y0=0;
  mesa.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
  mesa.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
    if(!el.querySelector('.bk-ajustes').hidden){el.querySelector('[data-aa]').click();return}
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))virar(dx<0?1:-1);
    else if(Math.abs(dx)<8&&Math.abs(dy)<8&&!String(getSelection())){const r=mesa.getBoundingClientRect(),p=(e.clientX-r.left)/r.width;if(p<.25)virar(-1);else if(p>.75)virar(1)}});
  addEventListener('resize',refazer);ajustes();aplicar();capitulo(L.cap,pos.f||0);
  document.fonts?.ready.then(()=>{if(L?.el===el)refazer()});
}
function ajustes(){
  const a=L.el.querySelector('.bk-ajustes'),c=cfg();
  const bt=(k,v,t,extra='')=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(c[k])===String(v)}"${extra}>${t}</button>`;
  a.innerHTML=`<fieldset><legend>Tema</legend>${bt('tema','claro','☀ Claro')}${bt('tema','sepia','📜 Sépia')}${bt('tema','escuro','☾ Escuro')}</fieldset>
  <fieldset class="bk-fontes"><legend>Fonte</legend>${FONTES.map(f=>bt('fonte',f[0],`<b>${f[1]}</b><span style="font-family:${f[2].replace(/"/g,'&quot;')}">Ave Maria, cheia de graça</span>`)).join('')}</fieldset>
  <fieldset><legend>Tamanho: ${c.tam}px</legend><button data-k="tam" data-v="${Math.max(14,c.tam-1)}" aria-label="Diminuir a letra">A−</button><button data-k="tam" data-v="${Math.min(30,c.tam+1)}" aria-label="Aumentar a letra">A+</button></fieldset>
  <fieldset><legend>Espaço entre linhas</legend>${bt('alt',1.45,'Justo')}${bt('alt',1.7,'Normal')}${bt('alt',2.05,'Amplo')}</fieldset>
  <fieldset><legend>Espaço entre letras</legend>${bt('letra',0,'Normal')}${bt('letra',0.03,'Amplo')}${bt('letra',0.07,'Maior')}</fieldset>
  <fieldset><legend>Alinhamento</legend>${bt('just',false,'À esquerda')}${bt('just',true,'Justificado')}</fieldset>`;
  a.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v,n={...cfg(),[k]:k==='tema'||k==='fonte'?v:k==='just'?v==='true':+v};
    const f=L.n>1?L.pag/L.n:0;gravar('lux-leitor',n);ajustes();a.querySelector(`[data-k="${k}"][data-v="${v}"]`)?.focus();aplicar();medir(f)});
}
function aplicar(){
  const c=cfg(),e=L.el;e.dataset.tema=c.tema;
  e.style.setProperty('--bk-fonte',(FONTES.find(f=>f[0]===c.fonte)||FONTES[0])[2]);e.style.setProperty('--bk-tam',c.tam+'px');e.style.setProperty('--bk-alt',c.alt);e.style.setProperty('--bk-letra',c.letra+'em');e.style.setProperty('--bk-just',c.just?'justify':'left');
}
function capitulo(i,f){
  L.cap=i;const k=L.c[i];L.el.querySelector('select').value=i;
  L.el.querySelector('.bk-fluxo').innerHTML=`<h2>${esc(k.t)}</h2>`+k.b.map(([tp,x])=>tp==='h'?`<h3>${esc(x)}</h3>`:`<p>${esc(x)}</p>`).join('');
  medir(f);
}
function medir(f){
  const caixa=L.el.querySelector('.bk-caixa'),fl=caixa.firstElementChild,w=caixa.clientWidth;
  fl.style.columnWidth=w+'px';fl.style.width=w+'px';fl.style.transform='';
  L.passo=w+40;L.n=Math.max(1,Math.round((fl.scrollWidth+40)/L.passo));
  L.pag=f==='fim'?L.n-1:Math.min(L.n-1,Math.round(f*L.n));mostrar();
}
function refazer(){if(L?.c)medir(L.n>1?L.pag/L.n:0)}
function mostrar(){
  L.el.querySelector('.bk-fluxo').style.transform=`translateX(${-L.pag*L.passo}px)`;
  L.el.querySelector('.bk-pe span').textContent=`Página ${L.pag+1} de ${L.n} · capítulo ${L.cap+1} de ${L.c.length}`;
  L.el.querySelector('[data-ant]').disabled=!L.pag&&!L.cap;L.el.querySelector('[data-seg]').disabled=L.pag===L.n-1&&L.cap===L.c.length-1;
  gravar('lux-livro-'+L.id,{c:L.cap,f:L.pag/L.n});
}
/* A folha que gira é uma cópia da página: ao avançar, sai a antiga; ao voltar, entra a anterior. */
function virar(d){
  if(!L?.c)return;
  const alvo=L.pag+d;if((alvo<0&&!L.cap)||(alvo>=L.n&&L.cap===L.c.length-1))return;
  const mesa=L.el.querySelector('.bk-mesa'),folha=mesa.querySelector('.bk-folha');
  mesa.querySelectorAll('.bk-giro').forEach(x=>x.remove());
  const trocar=()=>{if(alvo<0)capitulo(L.cap-1,'fim');else if(alvo>=L.n)capitulo(L.cap+1,0);else{L.pag=alvo;mostrar()}};
  const mov=document.documentElement.dataset.movimento||'completa';
  if(mov==='nenhuma'||matchMedia('(prefers-reduced-motion: reduce)').matches||!folha.animate){trocar();return}
  const copia=()=>{const g=folha.cloneNode(true);g.classList.add('bk-giro');g.setAttribute('aria-hidden','true');g.style.cssText=`left:${folha.offsetLeft}px;top:${folha.offsetTop}px;width:${folha.offsetWidth}px;height:${folha.offsetHeight}px`;return g};
  const quadros=[{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)',opacity:1},{transform:'perspective(1800px) rotateY(-55deg)',filter:'brightness(.86)',opacity:1,offset:.55},{transform:'perspective(1800px) rotateY(-95deg)',filter:'brightness(.76)',opacity:1,offset:.85},{transform:'perspective(1800px) rotateY(-112deg)',filter:'brightness(.7)',opacity:0}];
  const op={duration:mov==='suave'?320:620,easing:'cubic-bezier(.45,.05,.35,1)'};
  if(d>0){const g=copia();mesa.append(g);trocar();g.animate(quadros,op).onfinish=()=>g.remove()}
  else{const antiga=copia();trocar();const nova=copia();antiga.classList.add('bk-baixo');mesa.append(antiga,nova);
    nova.animate([...quadros].reverse().map(q=>q.offset?{...q,offset:1-q.offset}:q),op).onfinish=()=>{nova.remove();antiga.remove()}}
}
function tecla(e){
  if(!L)return;if(e.key==='Escape'){fechar();return}
  if(e.key==='Tab'){const f=[...L.el.querySelectorAll('button,select,a[href],iframe')].filter(x=>!x.disabled&&x.offsetParent);const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}return}
  if(!L.c||/SELECT|INPUT/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();virar(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();virar(-1)}
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ler]');if(a){abrir(a.dataset.ler);return}const f=e.target.closest('[data-folhear]');if(f){folhear(f.dataset.folhear);return}const d=e.target.closest('[data-baixar]');if(d)baixar(d.dataset.baixar,d)});
addEventListener('popstate',fechar);
window.LCB=catalogo;
})();
