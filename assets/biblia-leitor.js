/* Leitor da Bíblia: seleção de versículos, grifos em cores, cópia, anotações no diário e modo de páginas.
 * Carrega depois de app.js (usa $, esc, cw, BIB, BABB, bI, bC, bshow). Tudo fica em chaves lux-*. */
(function(){
'use strict';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('lux-'+k))??d}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem('lux-'+k,JSON.stringify(v))}catch(e){return false}return true};
const CORES=[['am','Amarelo'],['vd','Verde'],['az','Azul'],['rs','Rosa']];
const sel=new Set();let aqui='';
const chave=n=>`${bI}:${bC}:${n}`;
const caixa=$('bvs');

const topo=document.createElement('div');topo.className='btools';
topo.innerHTML='<button type="button" class="btn2" id="bmodo">📖 Ler como livro</button><button type="button" class="btn2" id="bmeus" aria-expanded="false" aria-controls="bmarc">🖍 Meus grifos e notas</button><a class="btn2" href="/meudia">✎ Abrir diário</a>';
const marc=document.createElement('div');marc.id='bmarc';marc.className='card';marc.hidden=true;
const barra=document.createElement('div');barra.className='bbar';barra.hidden=true;barra.setAttribute('role','region');barra.setAttribute('aria-label','Ações do versículo');
barra.innerHTML=`<div class="bbar-t"><b id="bsel-ref" role="status"></b><button type="button" class="btn2" data-a="fechar" aria-label="cancelar seleção">✕</button></div><div class="bbar-b">${CORES.map(([c,t])=>`<button type="button" class="cor g-${c}" data-cor="${c}" aria-label="grifar em ${t.toLowerCase()}" title="${t}"></button>`).join('')}<button type="button" class="btn2" data-a="limpar">Tirar grifo</button><button type="button" class="btn2" data-a="copiar">Copiar</button><button type="button" class="btn2" data-a="anotar">Anotar no diário</button></div><form class="bbar-n" hidden><label for="bnota">Sua anotação</label><textarea id="bnota" rows="4" maxlength="4000" placeholder="O que esta palavra diz a você hoje?"></textarea><button class="btn2">Salvar no diário</button></form>`;
caixa.before(topo,marc);/* Fica no body: a seção tem animação com transform, que prenderia o position:fixed. */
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

/* ── leitura como livro: o mesmo leitor da Biblioteca ── */
async function comoLivro(i,cap){
  try{await loadBible()}catch(e){alert('Não foi possível carregar a Bíblia agora.');return}
  const bk=BIB[i];if(!bk||!window.LCB?.ler)return;
  const modo=window.LuxLatim?LuxLatim.modo():'pt';let la=null;
  if(modo!=='pt'){try{la=VULG[i]||await vulgata(i)}catch(e){}}
  const c=bk[3].map((ch,k)=>({t:`${bk[0]} ${k+1}`,b:ch.map((v,j)=>{const [n,t]=bvt(v,j),l=la?.[k]?.[n-1];return ['p',modo==='la'&&l?l:t,n,modo==='2'&&l?l:'']})}));
  const salvo=JSON.parse(localStorage.getItem('lux-livro-bib-'+i)||'null');
  const pos=cap?{c:cap-1,f:salvo?.c===cap-1?salvo.f:0}:salvo||{c:0,f:0};
  LCB.ler({id:'bib-'+i,biblia:i,titulo:bk[0],autor:'Bíblia Sagrada, tradução do Pe. Matos Soares',lingua:modo==='la'&&la?'la':'pt',v:'b',href:'/biblia?livro='+i,
    proximo:i<BIB.length-1?()=>comoLivro(i+1,1):null,
    aoFechar:k=>{if(!document.getElementById('biblia').hidden)bshow(i,k+1)}},c,pos);
}
window.LCBiblia=comoLivro;
$('bmodo').onclick=()=>comoLivro(bI,bC);
let pedido=new URLSearchParams(location.search).get('livro');
document.addEventListener('lux-biblia',()=>{if(pedido===null)return;const i=+pedido;pedido=null;setTimeout(()=>comoLivro(i),0)});
function montar(){const id=`${bI}:${bC}`;if(id!==aqui){aqui=id;sel.clear()}pintar()}
document.addEventListener('lux-biblia',montar);

/* ── seleção e ações ── */
function alternar(el){const v=el.closest?.('.vs');if(!v)return;const n=+v.dataset.v;sel.has(n)?sel.delete(n):sel.add(n);v.classList.remove('hl');pintar()}
/* Substitui o antigo "toque para copiar" (app.js atribui onclick/onkeydown ao carregar a Bíblia). */
function assumir(){caixa.onclick=e=>{alternar(e.target)};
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
