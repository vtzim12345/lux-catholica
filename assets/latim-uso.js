/* "Rezar em latim": Português, Latim ou lado a lado. A escolha vale para todo o site. */
(function(){
'use strict';
const MODOS=[['pt','Português'],['la','Latim'],['2','Lado a lado']],pedidos={};
const modo=()=>{try{return localStorage.getItem('lux-idioma-oracao')||'pt'}catch(e){return 'pt'}};
const par=t=>String(t||'').split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
const botoes=()=>`<div class="bl-op" role="group" aria-label="Idioma">${MODOS.map(([v,n])=>`<button type="button" data-lingua="${v}" aria-pressed="${v===modo()}">${n}</button>`).join('')}</div>`;
/* pt: HTML pronto. la: texto latino, se existir. pede: chave para tradução por IA quando não existir. */
function bloco(pt,la,pede,nota){
  return `<div class="bl" data-modo="${modo()}"${!la&&pede?` data-pede="${esc(pede)}"`:''}>${botoes()}<div class="bl-c"><div class="bl-pt">${pt}</div><div class="bl-la" lang="la">${la?par(la)+(nota?`<p class="mini" lang="pt-BR">${esc(nota)}</p>`:''):''}</div></div></div>`;
}
async function busca(chave){
  return pedidos[chave]||(pedidos[chave]=fetch('/api/lux?latim='+encodeURIComponent(chave)).then(r=>r.ok?r.json():Promise.reject(r)).catch(e=>{delete pedidos[chave];throw e}));
}
/* Traduz só o que a pessoa abriu em latim. */
function completa(el){
  const chave=el.dataset.pede,la=el.querySelector('.bl-la');
  if(!chave||el.dataset.modo==='pt'||el.dataset.carregando)return;
  el.dataset.carregando='1';la.innerHTML='<p class="vazio" role="status" lang="pt-BR">Traduzindo para o latim…</p>';
  busca(chave).then(j=>{la.innerHTML=par(j.texto.replace(/\*\*/g,''))+'<p class="mini" lang="pt-BR">Tradução para o latim feita por IA, sem revisão. Não é texto litúrgico oficial.</p>';delete el.dataset.pede},
    ()=>{la.innerHTML='<p class="vazio" lang="pt-BR">Não foi possível traduzir agora. <button type="button" class="btn2" data-lingua="'+el.dataset.modo+'">Tentar de novo</button></p>'}).finally(()=>delete el.dataset.carregando);
}
function aplica(v){
  try{localStorage.setItem('lux-idioma-oracao',v)}catch(e){}
  document.querySelectorAll('.bl').forEach(el=>{el.dataset.modo=v;el.querySelectorAll('.bl-op button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lingua===v))});
  document.dispatchEvent(new CustomEvent('lux-idioma',{detail:v}));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lingua]');if(!b)return;const el=b.closest('.bl');aplica(b.dataset.lingua);
  /* Traduções: só o bloco tocado e os que já estão abertos na tela (poupa a cota). */
  if(el)completa(el)});
/* Blocos dentro de <details> traduzem quando são abertos. */
document.addEventListener('toggle',e=>{if(e.target.open)e.target.querySelectorAll?.('.bl[data-pede]').forEach(completa)},true);
window.LuxLatim={bloco,botoes,modo,par,abrir:raiz=>raiz.querySelectorAll('.bl[data-pede]').forEach(el=>{if(!el.closest('details:not([open])'))completa(el)})};
})();
