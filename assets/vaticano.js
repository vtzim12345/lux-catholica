/* Notícias do Vaticano, documentos recentes do Papa e fotos das aparições marianas. */
(function(){
'use strict';
const ABAS=[['papa','O Papa'],['vaticano','Vaticano'],['igreja','Igreja no mundo'],['documentos','Documentos do Papa']];
const quando=(d,hora)=>{if(!d)return '';const x=new Date(d.length===10?d+'T12:00:00':d);return isNaN(x)?'':x.toLocaleString('pt-BR',hora?{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}:{day:'2-digit',month:'long',year:'numeric'})};
const seguro=(u,h)=>{try{const x=new URL(u);return x.protocol==='https:'&&h.includes(x.hostname)?x.href:''}catch(e){return ''}};
const memo=new Map();
async function buscar(url,validade){const m=memo.get(url);if(m&&Date.now()-m.t<validade)return m.j;const r=await fetch(url);if(!r.ok)throw new Error(r.status);const j=await r.json();memo.set(url,{t:Date.now(),j});return j}

let relogio=0;
window.LCN=function(el,q){
  let aba=ABAS.some(a=>a[0]===q?.get('ver'))?q.get('ver'):'papa',filtro='';
  el.innerHTML=`<div class="folha"><div class="chips" id="vn-abas" role="group" aria-label="O que ver">${ABAS.map(([v,t])=>`<button type="button" data-aba="${v}">${t}</button>`).join('')}</div><div class="chips" id="vn-tipos"></div><p class="mini" id="vn-estado" role="status"></p><div id="vn-lista"></div></div>`;
  const pega=id=>el.querySelector('#'+id);
  async function desenha(forcar){
    const minha=aba,url=minha==='documentos'?'/api/vaticano?tipo=documentos':'/api/vaticano?tipo=noticias&canal='+minha;
    el.querySelectorAll('[data-aba]').forEach(b=>{b.classList.toggle('on',b.dataset.aba===minha);b.setAttribute('aria-pressed',b.dataset.aba===minha)});
    if(forcar)memo.delete(url);else pega('vn-estado').textContent='Carregando…';
    let j;
    try{j=await buscar(url,6e5)}catch(e){if(minha!==aba)return;pega('vn-tipos').innerHTML='';pega('vn-estado').textContent='';
      pega('vn-lista').innerHTML=`<div class="card"><p>Não foi possível carregar agora. Verifique a conexão.</p><p><button type="button" class="btn2" data-de-novo>Tentar de novo</button> <a class="btn2" target="_blank" rel="noopener" href="${minha==='documentos'?'https://www.vatican.va/content/leo-xiv/pt.html':'https://www.vaticannews.va/pt.html'}">Abrir no site oficial ↗</a></p></div>`;return}
    if(minha!==aba)return;
    const docs=minha==='documentos',tipos=docs?[...new Set(j.itens.map(d=>d.tipo))]:[];
    pega('vn-tipos').innerHTML=docs?['',...tipos].map(t=>`<button type="button" data-tipo="${esc(t)}" class="${t===filtro?'on':''}" aria-pressed="${t===filtro}">${esc(t||'Todos')}</button>`).join(''):'';
    pega('vn-estado').textContent=`${docs?`Documentos do Papa ${j.papa} no site da Santa Sé`:'Fonte: Vatican News'} · atualizado em ${quando(j.em,true)}`;
    pega('vn-lista').innerHTML=j.itens.filter(i=>!docs||!filtro||i.tipo===filtro).map(i=>{const u=seguro(i.url,['www.vaticannews.va','www.vatican.va']);
      return u?`<article class="card vn">${docs?`<span class="tag">${esc(i.tipo)}</span>`:''}${i.data?`<span class="tag">${esc(quando(i.data,!docs))}</span>`:''}<h2 aria-level="2"><a target="_blank" rel="noopener" href="${esc(u)}">${esc(i.titulo)}</a></h2>${i.resumo?`<p>${esc(i.resumo)}</p>`:''}<a class="btn2" target="_blank" rel="noopener" href="${esc(u)}">${docs?'Ler o documento':'Ler a notícia'} ↗</a></article>`:''}).join('');
  }
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.aba){aba=b.dataset.aba;filtro='';pega('vn-lista').innerHTML='';desenha()}
    else if(b.dataset.tipo!==undefined){filtro=b.dataset.tipo;desenha()}
    else if(b.hasAttribute('data-de-novo'))desenha()};
  /* Com a página aberta, busca novidades a cada 10 minutos. */
  clearInterval(relogio);relogio=setInterval(()=>{if(!el.isConnected||!el.offsetParent)return;if(!document.hidden)desenha(true)},6e5);
  desenha();
};

window.LCFM=async function(nome,onde){
  if(!onde)return;
  onde.innerHTML='<p class="mini" role="status">Buscando mais imagens…</p>';
  let j;try{j=await buscar('/api/fotos-marianas?n='+encodeURIComponent(nome),36e5)}catch(e){onde.innerHTML='<p class="mini">Não foi possível buscar mais imagens agora.</p>';return}
  onde.innerHTML=`<h4>Mais imagens</h4><div class="fm">${j.fotos.map(f=>{const s=seguro(f.src,['upload.wikimedia.org']),u=seguro(f.url,['commons.wikimedia.org']);
    return s&&u?`<figure><a target="_blank" rel="noopener" href="${esc(u)}"><img src="${esc(s)}" alt="${esc(f.titulo)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${esc(f.autor)} · ${esc(f.lic)} · <a target="_blank" rel="noopener" href="${esc(u)}">Wikimedia Commons</a></figcaption></figure>`:''}).join('')}</div><p class="mini">Imagens de santuários e obras ligados à aparição, escolhidas automaticamente a partir da Wikipédia e da Wikimedia Commons. Toque para ampliar.</p>`;
  onde.querySelectorAll('img').forEach(i=>i.onerror=()=>i.closest('figure').remove());
};
})();
