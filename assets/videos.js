/* Videoaulas: catálogo, busca, listas e "assistir mais tarde". Tudo o que é pessoal fica só neste aparelho. */
(function(){
'use strict';
const ler=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('lux-'+k));return v==null?d:v}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem('lux-'+k,JSON.stringify(v))}catch(e){}};
const CANAIS=[['vaticano','Vatican News'],['paulo','Padre Paulo Ricardo'],['aparecida','TV Aparecida'],['cancaonova','Canção Nova']];
const vistos=new Map();   // id → dados do vídeo mostrado na tela
let aba=null,atual='vaticano';

const depois=()=>ler('v-depois',[]),listas=()=>ler('v-listas',[]),assistidos=()=>ler('v-vistos',[]);
async function api(p){
  const r=await fetch('/api/youtube?'+new URLSearchParams(p)).catch(()=>null);
  const j=r&&await r.json().catch(()=>null);
  if(r&&r.ok&&j)return j;
  const m={cota:'O limite diário de consultas ao YouTube acabou. Tente amanhã.','sem-chave':'Os vídeos ainda não foram configurados.'};
  throw new Error(m[j&&j.erro]||'Não foi possível falar com o YouTube. Verifique a conexão e tente de novo.');
}
const cartao=(v,lista)=>{vistos.set(v.id,v);const g=depois().some(x=>x.id===v.id),ok=assistidos().includes(v.id);
  return `<article class="card vd"><button type="button" class="vd-img" data-ver="${esc(v.id)}" aria-label="Assistir: ${esc(v.titulo)}"><img src="${esc(v.img)}" alt="" loading="lazy"><span aria-hidden="true">▶</span></button><h3 aria-level="3">${esc(v.titulo)}</h3><p class="mini">${esc(v.canal||'')}${ok?' · ✓ assistido':''}</p><div class="acoes"><button type="button" class="btn2" data-depois="${esc(v.id)}" aria-pressed="${g}">${g?'★ Salvo':'☆ Ver depois'}</button><button type="button" class="btn2" data-add="${esc(v.id)}">+ Lista</button>${lista!=null?`<button type="button" class="btn2" data-tirar="${esc(v.id)}" data-l="${lista}">Remover</button>`:''}</div></article>`};
const grade=(l,lista,vazio)=>l.length?`<div class="grid">${l.map(v=>cartao(v,lista)).join('')}</div>`:`<p class="vazio">${esc(vazio||'Nenhum vídeo por aqui.')}</p>`;
async function carregar(alvo,p,desenha){alvo.innerHTML='<p class="vazio" role="status">Carregando…</p>';
  try{const d=await api(p);alvo.innerHTML=desenha(d)}catch(e){alvo.innerHTML=`<p class="vazio">${esc(e.message)}</p>`}}

const canal=()=>carregar($('vd-c'),{modo:'canal',id:atual},d=>`${d.series.length?`<details><summary>Séries e cursos de ${esc(d.canal)} <span class="tag">${d.series.length}</span></summary><div class="acoes">${d.series.map(s=>`<button type="button" class="btn2" data-serie="${esc(s.id)}">${esc(s.titulo)} (${s.total})</button>`).join('')}</div></details>`:''}<div id="vd-s">${grade(d.videos)}</div>`);

function desenha(){
  const c=$('vd-c');if(!c)return;
  aba.querySelectorAll('[data-aba]').forEach(b=>{const on=b.dataset.aba===atual;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(atual==='depois')c.innerHTML=grade(depois(),null,'Toque em “Ver depois” num vídeo para guardá-lo aqui.');
  else if(atual==='listas'){const l=listas();c.innerHTML=l.length?l.map((x,i)=>`<h2 class="sec">${esc(x.nome)}</h2><div class="acoes"><button type="button" class="btn2" data-apagar="${i}">Apagar lista</button></div>${grade(x.videos,i,'Lista vazia.')}`).join(''):'<p class="vazio">Toque em “+ Lista” num vídeo para criar a primeira.</p>'}
  else canal();
}

window.LCV=function(el){
  aba=el;if(!CANAIS.some(c=>c[0]===atual)&&atual!=='depois'&&atual!=='listas')atual='vaticano';
  el.innerHTML=`<p class="aviso">Os vídeos são do YouTube e pertencem aos seus canais; a presença aqui não é aprovação de cada conteúdo. Ao tocar um vídeo, você se conecta ao YouTube (<a target="_blank" rel="noopener" href="https://www.youtube.com/t/terms">Termos</a> · <a target="_blank" rel="noopener" href="https://policies.google.com/privacy">Privacidade</a>). Listas e “ver depois” ficam só neste aparelho.</p>
<form class="acoes" id="vd-f" role="search"><input type="search" id="vd-q" class="campo" placeholder="Pesquisar vídeos no YouTube…" aria-label="Pesquisar vídeos" minlength="3" maxlength="80" required><button class="btn2" type="submit">Pesquisar</button></form>
<nav class="chips sub" aria-label="Catálogo">${CANAIS.map(([k,n])=>`<button type="button" class="btn2" data-aba="${k}">${n}</button>`).join('')}<button type="button" class="btn2" data-aba="depois">★ Ver depois</button><button type="button" class="btn2" data-aba="listas">Minhas listas</button></nav><div id="vd-c"></div>`;
  $('vd-f').onsubmit=e=>{e.preventDefault();const t=$('vd-q').value.trim();if(t.length<3)return;aba.querySelectorAll('[data-aba]').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')});carregar($('vd-c'),{modo:'busca',q:t},d=>'<p class="mini">Resultados do YouTube, sem seleção do site.</p>'+grade(d.videos))};
  desenha();
};

/* ───── janela: tocar vídeo e escolher lista ───── */
let voltar=null;
function janela(html,rotulo){fechar();voltar=document.activeElement;const d=document.createElement('dialog');d.className='vd-dlg';d.setAttribute('aria-label',rotulo);d.innerHTML=`<button type="button" class="btn2" data-fechar>× Fechar</button>${html}`;document.body.appendChild(d);d.addEventListener('close',fechar);d.showModal();return d}
function fechar(){const d=document.querySelector('.vd-dlg');if(!d)return;d.remove();voltar&&voltar.focus&&voltar.focus()}
addEventListener('popstate',fechar);

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-ver],[data-depois],[data-add],[data-tirar],[data-apagar],[data-aba],[data-serie],[data-fechar],[data-lista],[data-nova],[data-rel]');if(!b)return;const d=b.dataset;
  if('fechar' in d)return fechar();
  if(d.aba){atual=d.aba;return desenha()}
  if(d.serie)return carregar($('vd-s'),{modo:'serie',id:d.serie},r=>grade(r.videos));
  if(d.rel!=null)return carregar($('vd-rel'),{modo:'busca',q:d.rel},r=>'<p class="mini">Resultados do YouTube, sem seleção do site.</p>'+grade(r.videos.slice(0,9)));
  if(d.ver){const v=vistos.get(d.ver);if(!v)return;gravar('v-vistos',[v.id,...assistidos().filter(x=>x!==v.id)].slice(0,500));
    janela(`<div class="vd-tela"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0" title="${esc(v.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><h2 aria-level="2">${esc(v.titulo)}</h2><p><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}">Abrir no YouTube</a></p>`,v.titulo);return}
  if(d.depois){const l=depois(),on=l.some(x=>x.id===d.depois),v=vistos.get(d.depois);gravar('v-depois',on?l.filter(x=>x.id!==d.depois):[v,...l]);
    b.setAttribute('aria-pressed',!on);b.textContent=on?'☆ Ver depois':'★ Salvo';if(atual==='depois')desenha();return}
  if(d.add){const l=listas();janela(`<h2 aria-level="2">Adicionar à lista</h2><div class="acoes">${l.map((x,i)=>`<button type="button" class="btn2" data-lista="${i}" data-v="${esc(d.add)}">${esc(x.nome)}</button>`).join('')}</div><p><input class="campo" id="vd-nome" maxlength="60" placeholder="Nome da nova lista" aria-label="Nome da nova lista"> <button type="button" class="btn2" data-nova="${esc(d.add)}">Criar e adicionar</button></p>`,'Adicionar à lista');return}
  if(d.lista!=null||d.nova){const l=listas(),v=vistos.get(d.v||d.nova);let i=+d.lista;
    if(d.nova){const nome=$('vd-nome').value.trim();if(!nome)return $('vd-nome').focus();i=l.push({nome,videos:[]})-1}
    if(!l[i].videos.some(x=>x.id===v.id))l[i].videos.push(v);gravar('v-listas',l);fechar();if(atual==='listas')desenha();return}
  if(d.tirar){const l=listas();l[+d.l].videos=l[+d.l].videos.filter(x=>x.id!==d.tirar);gravar('v-listas',l);return desenha()}
  if(d.apagar!=null){const l=listas();if(!confirm('Apagar a lista “'+l[+d.apagar].nome+'”?'))return;l.splice(+d.apagar,1);gravar('v-listas',l);desenha()}
});
})();
