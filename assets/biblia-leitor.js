/* Leitor da Bíblia: seleção de versículos, grifos em cores, cópia, anotações no diário e modo de páginas.
 * Carrega depois de app.js (usa $, esc, cw, BIB, BABB, bI, bC, bshow). Tudo fica em chaves lux-*. */
(function(){
'use strict';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('lux-'+k))??d}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem('lux-'+k,JSON.stringify(v))}catch(e){return false}return true};
const CORES=[['am','Amarelo'],['vd','Verde'],['az','Azul'],['rs','Rosa']];
const sel=new Set();let pagina=0,total=1,irFim=false,aqui='';
const paginado=()=>ler('biblia-paginas',false);
const chave=n=>`${bI}:${bC}:${n}`;
const caixa=$('bvs');

const topo=document.createElement('div');topo.className='btools';
topo.innerHTML='<button type="button" class="btn2" id="bmodo" aria-pressed="false">📖 Modo páginas</button><button type="button" class="btn2" id="bmeus" aria-expanded="false" aria-controls="bmarc">🖍 Meus grifos e notas</button><a class="btn2" href="/meudia">✎ Abrir diário</a>';
const marc=document.createElement('div');marc.id='bmarc';marc.className='card';marc.hidden=true;
const nav=document.createElement('div');nav.className='bpag';nav.hidden=true;
nav.innerHTML='<button type="button" class="btn2" id="bpa" aria-label="página anterior">‹</button><span id="bpn" role="status"></span><button type="button" class="btn2" id="bpd" aria-label="próxima página">›</button>';
const barra=document.createElement('div');barra.className='bbar';barra.hidden=true;barra.setAttribute('role','region');barra.setAttribute('aria-label','Ações do versículo');
barra.innerHTML=`<div class="bbar-t"><b id="bsel-ref" role="status"></b><button type="button" class="btn2" data-a="fechar" aria-label="cancelar seleção">✕</button></div><div class="bbar-b">${CORES.map(([c,t])=>`<button type="button" class="cor g-${c}" data-cor="${c}" aria-label="grifar em ${t.toLowerCase()}" title="${t}"></button>`).join('')}<button type="button" class="btn2" data-a="limpar">Tirar grifo</button><button type="button" class="btn2" data-a="copiar">Copiar</button><button type="button" class="btn2" data-a="anotar">Anotar no diário</button></div><form class="bbar-n" hidden><label for="bnota">Sua anotação</label><textarea id="bnota" rows="4" maxlength="4000" placeholder="O que esta palavra diz a você hoje?"></textarea><button class="btn2">Salvar no diário</button></form>`;
caixa.before(topo,marc);caixa.after(nav);/* Fica no body: a seção tem animação com transform, que prenderia o position:fixed. */
document.body.append(barra);
new MutationObserver(()=>{if(document.getElementById('biblia').hidden&&sel.size)limparSel()}).observe(document.getElementById('biblia'),{attributes:true,attributeFilter:['hidden']});
const form=barra.querySelector('form'),nota=barra.querySelector('textarea');

const versos=()=>[...caixa.querySelectorAll('.vs')];
const escolhidos=()=>versos().filter(v=>sel.has(+v.dataset.v));
const textoDe=v=>{const c=v.cloneNode(true);c.querySelectorAll('sup,.vnota').forEach(x=>x.remove());return[...c.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join(' — ')};
function intervalo(ns){const r=[];for(const n of ns){const u=r[r.length-1];if(u&&n===u[1]+1)u[1]=n;else r.push([n,n])}return r.map(([a,b])=>a===b?a:`${a}-${b}`).join('.')}
const referencia=()=>`${BABB[bI]} ${bC},${intervalo(escolhidos().map(v=>+v.dataset.v))}`;
const dizer=t=>{$('bmsg').textContent=t};

function pintar(){const g=ler('grifos',{}),n=ler('notas',{});
  for(const v of versos()){const k=chave(+v.dataset.v);CORES.forEach(([c])=>v.classList.toggle('g-'+c,g[k]===c));
    const marcado=sel.has(+v.dataset.v);v.classList.toggle('sel',marcado);v.setAttribute('aria-pressed',marcado);v.title='Toque para selecionar';
    v.querySelector('.vnota')?.remove();if(n[k])v.insertAdjacentHTML('beforeend','<span class="vnota" role="img" aria-label="tem anotação"> ✎</span>')}
  barra.hidden=!sel.size;document.getElementById('biblia').classList.toggle('com-barra',!!sel.size);
  if(sel.size)$('bsel-ref').textContent=referencia()+(sel.size>1?` · ${sel.size} versículos`:'');else{form.hidden=true;nota.value=''}}
const limparSel=()=>{sel.clear();pintar()};

/* ── páginas ── */
function paginar(manter){const pc=caixa.querySelector('.pc');nav.hidden=!pc;if(!pc)return;
  const pj=pc.parentElement,W=pj.clientWidth;if(!W)return;const gap=40;pc.style.transform='none';pc.style.columnWidth=W+'px';pc.style.columnGap=gap+'px';
  total=Math.max(1,Math.round((pc.scrollWidth+gap)/(W+gap)));
  if(irFim){pagina=total-1;irFim=false}else if(!manter){const h=pc.querySelector('.hl');pagina=h?Math.floor((h.offsetLeft-pc.offsetLeft+1)/(W+gap)):0}
  mostrar(Math.min(pagina,total-1))}
function mostrar(p){const pc=caixa.querySelector('.pc');if(!pc)return;pagina=Math.max(0,Math.min(total-1,p));const W=pc.parentElement.clientWidth;
  pc.parentElement.scrollLeft=0;pc.style.transform=`translateX(${-pagina*(W+40)}px)`;$('bpn').textContent=`Página ${pagina+1} de ${total}`}
function virar(d){const p=pagina+d;if(p>=0&&p<total)return mostrar(p);
  const b=BIB[bI];if(d>0){if(bC<b[3].length||bI<BIB.length-1)$('bnx').click()}else if(bC>1||bI>0){irFim=true;$('bpv').click()}
  topo.scrollIntoView({block:'start'})}
function montar(){const id=`${bI}:${bC}`;if(id!==aqui){aqui=id;sel.clear()}
  const on=paginado();$('bmodo').setAttribute('aria-pressed',on);$('bmodo').textContent=on?'📜 Modo rolagem':'📖 Modo páginas';caixa.classList.toggle('pg',on);
  if(on&&!caixa.querySelector('.pc')){const pj=document.createElement('div');pj.className='pj';const pc=document.createElement('div');pc.className='pc';pc.append(...versos());pj.append(pc);caixa.append(pj)}
  else if(!on){const pj=caixa.querySelector('.pj');if(pj){pj.before(...versos());pj.remove()}}
  pintar();paginar()}
document.addEventListener('lux-biblia',montar);
document.addEventListener('focusin',e=>{const v=e.target.closest?.('#bvs .pc .vs');if(!v)return;const pc=v.parentElement,W=pc.parentElement.clientWidth;mostrar(Math.floor((v.offsetLeft-pc.offsetLeft+1)/(W+40)))});
let tr=0;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>paginar(true),150)});
document.addEventListener('keydown',e=>{if(document.getElementById('biblia').hidden||!paginado()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'){e.preventDefault();virar(1)}else if(e.key==='ArrowLeft'){e.preventDefault();virar(-1)}});
let ini=null,arrastou=false;
caixa.addEventListener('touchstart',e=>{ini=paginado()&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;arrastou=false},{passive:true});
caixa.addEventListener('touchend',e=>{if(!ini)return;const dx=e.changedTouches[0].clientX-ini[0],dy=e.changedTouches[0].clientY-ini[1];ini=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){arrastou=true;virar(dx<0?1:-1)}},{passive:true});
$('bpa').onclick=()=>virar(-1);$('bpd').onclick=()=>virar(1);
$('bmodo').onclick=()=>{gravar('biblia-paginas',!paginado());montar()};

/* ── seleção e ações ── */
function alternar(el){const v=el.closest?.('.vs');if(!v)return;const n=+v.dataset.v;sel.has(n)?sel.delete(n):sel.add(n);v.classList.remove('hl');pintar()}
/* Substitui o antigo "toque para copiar" (app.js atribui onclick/onkeydown ao carregar a Bíblia). */
function assumir(){caixa.onclick=e=>{if(arrastou){arrastou=false;return}alternar(e.target)};
  caixa.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.vs')){e.preventDefault();alternar(e.target)}}}
document.addEventListener('lux-biblia',assumir);
barra.onclick=e=>{const b=e.target.closest('button[data-a],button[data-cor]');if(!b)return;
  if(b.dataset.cor||b.dataset.a==='limpar'){const g=ler('grifos',{});for(const n of sel)b.dataset.cor?g[chave(n)]=b.dataset.cor:delete g[chave(n)];const ref=referencia();
    dizer(gravar('grifos',g)?(b.dataset.cor?'Grifado: ':'Grifo retirado: ')+ref:'Não foi possível salvar neste aparelho.');limparSel();listar()}
  else if(b.dataset.a==='copiar'){const vs=escolhidos(),ref=referencia();try{cw(vs.map(v=>(vs.length>1?v.dataset.v+' ':'')+textoDe(v)).join('\n')+'\n('+ref+')');dizer('Copiado: '+ref);limparSel()}catch(x){dizer('Selecione o texto para copiar.')}}
  else if(b.dataset.a==='anotar'){form.hidden=!form.hidden;if(!form.hidden)nota.focus()}
  else limparSel()};
form.onsubmit=e=>{e.preventDefault();const t=nota.value.trim();if(!t){nota.focus();return}
  const d=new Date(),k='diario-'+[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),ref=referencia(),vs=escolhidos();
  const bloco=`📖 ${ref} — “${vs.map(textoDe).join(' ')}”\n${t}`,antes=ler(k,'');
  if(!gravar(k,antes?antes.replace(/\s+$/,'')+'\n\n'+bloco:bloco)){dizer('Não foi possível salvar neste aparelho.');return}
  const n=ler('notas',{}),p=chave(+vs[0].dataset.v);n[p]=n[p]?n[p]+'\n'+t:t;gravar('notas',n);dizer('Anotação salva no diário: '+ref);limparSel();listar()};

/* ── meus grifos e notas ── */
function listar(){if(marc.hidden)return;const g=ler('grifos',{}),n=ler('notas',{});
  const ks=[...new Set([...Object.keys(g),...Object.keys(n)])].map(k=>k.split(':').map(Number)).filter(([i,c,v])=>BIB[i]?.[3][c-1]?.[v-1]!=null).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
  marc.innerHTML=`<h3 aria-level="2">Meus grifos e notas</h3>${ks.length?ks.map(([i,c,v])=>{const k=`${i}:${c}:${v}`,t=BIB[i][3][c-1][v-1],s=typeof t==='string'?t:t[1];return `<button type="button" class="bres${g[k]?' g-'+esc(g[k]):''}" data-ir="${k}"><b>${esc(BABB[i])} ${c},${v}</b> ${esc(s.length>160?s.slice(0,157)+'…':s)}${n[k]?`<span class="bnt">✎ ${esc(n[k])}</span>`:''}</button>`}).join(''):'<p class="mini">Nada ainda. Toque num versículo para grifar ou anotar.</p>'}<p class="mini">Ficam neste aparelho (ou na sua conta, se você tiver entrado).</p>`}
$('bmeus').onclick=()=>{marc.hidden=!marc.hidden;$('bmeus').setAttribute('aria-expanded',!marc.hidden);listar()};
marc.onclick=e=>{const b=e.target.closest('[data-ir]');if(!b)return;const[i,c,v]=b.dataset.ir.split(':').map(Number);marc.hidden=true;$('bmeus').setAttribute('aria-expanded',false);bshow(i,c,v,v);topo.scrollIntoView({block:'start'})};
if(caixa.querySelector('.vs')){assumir();montar()}
})();
