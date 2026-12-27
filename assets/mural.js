/* Mural do dia: abre ao tocar no botão "Hoje" da página inicial. */
(function(){
'use strict';
const V=window.DV||'1',sem=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const COR={B:'branco',R:'vermelho',V:'verde',P:'roxo',Ro:'rosa'};
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const pega=n=>fetch(`/assets/dados/${n}.json?v=${V}`).then(r=>r.ok?r.json():null).catch(()=>null);
/* Imagens antigas do acervo, escolhidas pelo nome da festa. */
const FESTAS=[['sagrada familia','sagradafamilia'],['natal do senhor','natal'],['epifania','epifania'],['maria, mae de deus','santamaria'],['santo estevao','santoestevao'],['santos inocentes','santosinocentes'],['joao, apostolo','joaoevangelista'],['joao evangelista','joaoevangelista'],['cinzas','cinzas'],['ramos','ramos'],['ceia do senhor','ceiadosenhor'],['paixao do senhor','paixaodosenhor'],['sabado santo','sabadosanto'],['pascoa','pascoa'],['ascensao','ascensaodosenhor'],['pentecostes','pentecostes'],['santissima trindade','santissimatrindade'],['corpo e sangue','corpuschristi'],['coracao de jesus','scj'],['assuncao','assuncao'],['aparecida','NSAparecida'],['todos os santos','todosossantos'],['fieis defuntos','fieisdefuntos'],['rei do universo','cristoreidouniverso'],['imaculada conceicao','imaculada'],['anunciacao','anunciacao'],['apresentacao do senhor','apresentacao'],['transfiguracao','transfiguracao'],['exaltacao','exaltacao'],['sao jose','saojose'],['pedro e sao paulo','pedroepaulo']];

const figura=(src,leg,cred)=>`<figure class="mu-f"><img src="${esc(src)}" alt="${esc(leg)}" loading="lazy"><figcaption>${esc(leg)}${cred?`<br><small>${cred}</small>`:''}</figcaption></figure>`;
const link=(u,t)=>/^https:\/\//.test(u||'')?`<a target="_blank" rel="noopener" href="${esc(u)}">${t}</a>`:t;
const botoes=l=>l.map((f,i)=>`<a class="btn2" target="_blank" rel="noopener" href="${esc(f.url)}"><span>[${i+1}] ${esc(f.titulo)}${f.catolica?' <span class="tag">católica</span>':''}</span><span aria-hidden="true">↗</span></a>`).join('');

async function abrir(){
  const hoje=new Date(),chave=`${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}-${pad(hoje.getDate())}`;
  const lista=CAL[chave]||[],t=lista.find(x=>x[2]!=='FÉRIA')||lista[0];
  const dia=`${hoje.getDate()} de ${MESES[hoje.getMonth()]}`;
  const santos=DATA.SAN.filter(s=>sem(s[3])===sem(dia));
  const nome=t?t[0]:santos[0]?santos[0][0]:'Liturgia de '+dia;
  document.querySelector('.mu')?.remove();
  const volta=document.activeElement,d=document.createElement('dialog');d.className='mu';d.setAttribute('aria-labelledby','mu-t');
  d.innerHTML=`<div class="mu-topo"><button type="button" class="btn2" data-mu-fechar>× Fechar</button></div>
<p class="mini">${dia} de ${hoje.getFullYear()}${t?` · ${esc(t[2].toLowerCase())} · cor ${COR[t[1]]||''} · tempo: ${esc(t[3])}`:''}</p>
<h2 id="mu-t" aria-level="2">${esc(nome)}</h2><div class="mu-g" id="mu-g"></div><div id="mu-l"></div>
<h3 aria-level="3">Vídeo sobre hoje</h3><div id="mu-v"><p class="vazio" role="status">Procurando um vídeo…</p></div>
<h3 aria-level="3">Em detalhes</h3><div id="mu-d"><p class="vazio" role="status">Consultando fontes católicas…</p></div>
${santos.length?`<h3 aria-level="3">Santos de ${dia}</h3>${santos.slice(0,6).map(s=>`<details><summary>${esc(s[0])}</summary><p>${esc(s[2])}</p><p>${link(s[11],'Ler na Wikipédia ↗')}</p></details>`).join('')}`:''}`;
  document.body.appendChild(d);
  d.addEventListener('close',()=>{d.remove();volta&&volta.focus&&volta.focus()});
  d.addEventListener('click',e=>{if(e.target.closest('[data-mu-fechar]')||e.target===d)return d.close();
    const v=e.target.closest('[data-mu-video]');if(v)toca(d,v.dataset.muVideo,v.dataset.t)});
  d.showModal();d.scrollTop=0;
  explica(d,nome);video(d,nome);

  const [lit,im]=await Promise.all([pega('liturgia'),pega('imagens')]);if(!d.isConnected)return;
  const n=sem(nome),cel=lit&&lit.celebracoes.find(c=>n.includes(sem(c.name))||sem(c.name).includes(n));
  const figs=[];
  if(cel&&im)for(const id of im.ligas['celebracao:'+cel.id]||[]){const x=im.imagens[id];if(x)figs.push(figura(`/assets/img/acervo/${id}.webp`,x.leg||x.t,`${esc(x.a||'')} · ${esc(x.l)} · ${link(x.o,'Wikimedia Commons')}`))}
  const festa=FESTAS.find(f=>n.includes(f[0]));
  if(festa&&DATA.P[festa[1]])figs.push(figura(DATA.P[festa[1]],nome,'Acervo do site (ver Fontes)'));
  /* Santos do dia e o santo citado no nome da festa. */
  const doDia=[...santos,...DATA.SAN.filter(s=>!santos.includes(s)&&s[0].length>8&&n.includes(sem(s[0])))];
  for(const s of doDia){const src=s[9]&&DATA.SIMG[s[9]];if(!src||figs.length>=4)continue;const c=DATA.SCRED&&DATA.SCRED[s[0]];
    figs.push(figura(src,s[0],c?`${esc(c.autor)} · ${esc(c.lic)} · ${link(c.url,'Wikimedia Commons')}`:'Acervo do site (ver Fontes)'))}
  d.querySelector('#mu-g').innerHTML=figs.join('');
  if(cel)d.querySelector('#mu-l').innerHTML=`<p><b>${esc(cel.summary)}</b></p><p>${esc(cel.meaning)}</p><p>${esc(cel.rites||'')}</p>${cel.readings?.length?`<h3 aria-level="3">Leituras</h3><ul>${cel.readings.map(r=>`<li>${esc(r.titulo)}: ${esc(r.referencia)}</li>`).join('')}</ul>`:''}${cel.practices?.length?`<h3 aria-level="3">Para viver hoje</h3><ul>${cel.practices.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}${cel.reflection?`<p><i>${esc(cel.reflection)}</i></p>`:''}<p><a class="btn2" href="/tempos?id=${esc(cel.id)}">Abrir a página desta celebração</a></p>`;
}

async function explica(d,nome){
  const alvo=d.querySelector('#mu-d');
  const r=await fetch('/api/lux?'+new URLSearchParams({dia:nome})).catch(()=>null),j=r&&await r.json().catch(()=>null);
  if(!(r&&r.ok&&j)){alvo.innerHTML=`<p class="vazio">A explicação detalhada não está disponível agora.</p><a class="btn2" target="_blank" rel="noopener" href="https://duckduckgo.com/?q=${encodeURIComponent(nome)}">Pesquisar na web ↗</a>`;return}
  alvo.innerHTML=`<div class="lx-t">${esc(j.texto).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>').replace(/^[*-]\s+/gm,'• ')}</div>${j.fontes.length?`<div class="lx-fontes"><b>Fontes na web</b>${botoes(j.fontes)}</div>`:''}<p class="mini">Texto gerado por IA, sem revisão eclesiástica. Pode conter erros.</p>`;
}

async function video(d,nome){
  const alvo=d.querySelector('#mu-v');
  const r=await fetch('/api/youtube?'+new URLSearchParams({modo:'dia',q:nome.slice(0,70)})).catch(()=>null),j=r&&await r.json().catch(()=>null);
  const l=(r&&r.ok&&j&&j.videos)||[];
  if(!l.length){alvo.innerHTML=`<a class="btn2" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(nome)}">Procurar no YouTube ↗</a>`;return}
  alvo.videos=l;
  alvo.innerHTML=`<div id="mu-tela"><button type="button" class="vd-img" data-mu-video="${esc(l[0].id)}" data-t="${esc(l[0].titulo)}" aria-label="Assistir: ${esc(l[0].titulo)}"><img src="${esc(l[0].img)}" alt=""><span aria-hidden="true">▶</span></button></div><p><b>${esc(l[0].titulo)}</b><br><span class="mini">${esc(l[0].canal)}</span></p><div class="lx-fontes">${l.slice(1,4).map(v=>`<button type="button" class="btn2" data-mu-video="${esc(v.id)}" data-t="${esc(v.titulo)}"><span>▶ ${esc(v.titulo)} — ${esc(v.canal)}</span></button>`).join('')}<a class="btn2" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(l[0].id)}"><span>Abrir no YouTube</span><span aria-hidden="true">↗</span></a></div>`;
}
function toca(d,id,titulo){const t=d.querySelector('#mu-tela');t.innerHTML=`<div class="vd-tela"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${esc(titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;t.scrollIntoView({block:'nearest'})}

document.addEventListener('click',e=>{if(e.target.closest('#hs'))abrir();else if(e.target.closest('.mu a[href^="/"]'))document.querySelector('.mu')?.close()},true);
addEventListener('popstate',()=>document.querySelector('.mu')?.close());
})();
