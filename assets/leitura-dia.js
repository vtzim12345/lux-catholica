/* Liturgia do dia completa, no alto da página "Leitura do dia". */
(function(){
'use strict';
const hojeISO=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
let pedido=0;
const texto=t=>esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>').replace(/^[*-]\s+/gm,'• ');
async function mostra(el,data){
  const eu=++pedido,c=el.querySelector('#lt-c');c.innerHTML='<p class="vazio" role="status">Buscando as leituras na Canção Nova…</p>';
  const chave='lux-leitura-'+data;
  let r=await fetch('/api/leitura?data='+data).catch(()=>null),j=r&&r.ok?await r.json().catch(()=>null):null,guardada=false;
  if(j){try{for(const k of Object.keys(localStorage))if(k.startsWith('lux-leitura-')&&k!==chave)localStorage.removeItem(k);localStorage.setItem(chave,JSON.stringify(j))}catch(e){}}
  else{try{j=JSON.parse(localStorage.getItem(chave));guardada=!!j}catch(e){}}
  if(eu!==pedido)return;
  const oficial=j?j.url:'https://liturgia.cancaonova.com/pb/';
  const botao=`<p><a class="btn2" target="_blank" rel="noopener" href="${esc(oficial)}">Ler o texto oficial na Canção Nova ↗</a></p>`;
  if(!j){c.innerHTML='<p class="vazio">Não foi possível buscar as leituras agora.</p>'+botao;return}
  const vistos={};
  c.innerHTML=`<h3 aria-level="3">${esc(j.titulo)}</h3>${guardada?'<p class="mini">Sem conexão: mostrando a cópia guardada neste aparelho.</p>':''}${botao}
<p class="aviso">Referências da Canção Nova; texto na tradução do Pe. Matos Soares, que difere do lecionário e pode ter a numeração deslocada em alguns versículos.</p>
${j.leituras.map(l=>{vistos[l.tipo]=(vistos[l.tipo]||0)+1;return `<article class="card lt"><h4>${esc(l.tipo)}${vistos[l.tipo]>1?' (outra opção)':''} <span class="tag">${esc(l.ref)}</span></h4><p>${l.versos.length?l.versos.map(v=>`<sup>${v.v}</sup> ${esc(v.t)}`).join(' '):'Trecho não encontrado nesta Bíblia; leia na Canção Nova.'}</p></article>`}).join('')}
<div class="acoes"><button type="button" class="btn2" id="lt-m">✨ Resumo, meditação e oração</button></div><div id="lt-r" aria-live="polite"></div>`;
  c.querySelector('#lt-m').onclick=async e=>{const b=e.currentTarget,a=c.querySelector('#lt-r');b.disabled=true;a.innerHTML='<p class="vazio" role="status">Preparando…</p>';
    const r2=await fetch('/api/lux?leitura='+data).catch(()=>null),m=r2&&await r2.json().catch(()=>null);
    if(!(r2&&r2.ok&&m)){a.innerHTML='<p class="vazio">Não foi possível preparar agora. Tente de novo.</p>';b.disabled=false;return}
    b.hidden=true;a.innerHTML=`<article class="card"><div class="lx-t">${texto(m.texto)}</div><p class="mini">Gerado por IA a partir das leituras acima, sem revisão eclesiástica.</p></article>`};
}
function monta(){
  const el=document.getElementById('lt-hoje');if(!el||el.dataset.pronto)return;el.dataset.pronto='1';
  el.innerHTML=`<div class="folha"><h2 aria-level="2">Liturgia do dia</h2><p><label class="mini">Data <input type="date" id="lt-d" class="campo" min="2026-01-01" max="2030-12-31"></label></p><div id="lt-c"></div></div>`;
  const d=el.querySelector('#lt-d');d.value=hojeISO();d.onchange=()=>d.value&&mostra(el,d.value);
  let ultimo='';
  /* Carrega ao abrir a página e de novo se o dia virar. */
  const ver=()=>{if(el.closest('[hidden]'))return;const h=hojeISO();if(h!==ultimo){ultimo=h;d.value=h;mostra(el,h)}};
  new MutationObserver(ver).observe(document.getElementById('leitura'),{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&ver());
  ver();
}
addEventListener('DOMContentLoaded',monta);
})();
