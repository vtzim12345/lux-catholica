/* Lux AI: conversa. O histórico vive só enquanto a aba está aberta. */
(function(){
'use strict';
const hist=[];let ocupado=false;
const SUGESTOES=['O que é a Eucaristia?','Quem foi Santo Agostinho?','Como se reza o Terço?','O que a Igreja ensina sobre o perdão?'];
const formata=(t,fontes)=>esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>').replace(/^[*-]\s+/gm,'• ')
  .replace(/\[(\d)\]/g,(m,n)=>fontes[n-1]?`<a target="_blank" rel="noopener" href="${esc(fontes[n-1].url)}">[${n}]</a>`:m);
const balao=m=>m.role==='user'?`<div class="lx-m lx-eu"><p>${esc(m.content)}</p></div>`
  :`<div class="lx-m card"><div class="lx-t">${formata(m.content,m.fontes||[])}</div><div class="lx-fontes">${m.fontes?.length?'<b>Fontes na web</b>'+m.fontes.map((f,i)=>`<a class="btn2" target="_blank" rel="noopener" href="${esc(f.url)}"><span>[${i+1}] ${esc(f.titulo)}${f.catolica?' <span class="tag">católica</span>':''}</span><span aria-hidden="true">↗</span></a>`).join(''):'<span class="mini">Nenhuma fonte na web foi encontrada para esta pergunta.</span>'}${m.q?`<a class="btn2" target="_blank" rel="noopener" href="https://duckduckgo.com/?q=${encodeURIComponent(m.q)}"><span>Pesquisar esta pergunta na web</span><span aria-hidden="true">↗</span></a>`:''}</div><p class="mini">Gerado por IA (${esc(m.ia||'')}). Pode conter erros.</p></div>`;
const ERROS={calma:'Muitas perguntas em pouco tempo. Espere um minuto.',pergunta:'Escreva uma pergunta de 3 a 500 caracteres.',ia:'As IAs não responderam agora (talvez o limite gratuito do dia). Tente mais tarde.'};

window.LCA=function(el){
  el.innerHTML=`<div class="folha"><p class="aviso">A Lux AI é uma inteligência artificial: erra, não é sacerdote e não passou por revisão eclesiástica. Ela consulta primeiro Vatican News, Canção Nova, Shalom e A12, e complementa com Wikipédia e DuckDuckGo. Sua pergunta é enviada a esses serviços e ao Google (Gemini) ou à Groq. Não escreva confissões nem dados pessoais.</p>
<div id="lx-c" aria-live="polite"></div>
<div class="acoes" id="lx-s">${SUGESTOES.map(s=>`<button type="button" class="btn2">${esc(s)}</button>`).join('')}</div>
<form id="lx-f"><label for="lx-q" class="mini">Sua pergunta</label><textarea id="lx-q" class="campo" rows="3" maxlength="500" required></textarea>
<div class="acoes"><label class="mini">IA <select id="lx-ia" class="campo"><option value="gemini">Gemini</option><option value="groq">Groq</option></select></label><button type="submit" class="btn2" id="lx-b">Perguntar</button><button type="button" class="btn2" id="lx-n">Nova conversa</button></div></form></div>`;
  const desenha=extra=>{$('lx-c').innerHTML=hist.map(balao).join('')+(extra||'');$('lx-s').hidden=hist.length>0||!!extra};
  async function pergunta(q){
    q=q.trim();if(ocupado||q.length<3)return;ocupado=true;$('lx-b').disabled=true;
    const ia=$('lx-ia').value,antes=hist.slice(-4).map(({role,content})=>({role,content}));
    desenha(`<div class="lx-m lx-eu"><p>${esc(q)}</p></div><p class="vazio" role="status">Consultando as fontes…</p>`);
    const r=await fetch('/api/lux',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,ia,hist:antes})}).catch(()=>null);
    const j=r&&await r.json().catch(()=>null);ocupado=false;
    if(!$('lx-c'))return;$('lx-b').disabled=false;
    if(r&&r.ok&&j){hist.push({role:'user',content:q},{role:'assistant',content:j.texto,fontes:j.fontes,ia:j.ia,q});$('lx-q').value='';desenha();const u=$('lx-c').lastElementChild;u.scrollIntoView({block:'start',behavior:'smooth'})}
    else{desenha(`<p class="vazio" role="alert">${ERROS[j&&j.erro]||'Não foi possível falar com a Lux AI. Verifique a conexão.'}</p>`)}
  }
  $('lx-f').onsubmit=e=>{e.preventDefault();pergunta($('lx-q').value)};
  $('lx-q').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();pergunta($('lx-q').value)}};
  $('lx-s').onclick=e=>{const b=e.target.closest('button');if(b)pergunta(b.textContent)};
  $('lx-n').onclick=()=>{hist.length=0;desenha()};
  $('lx-ia').value=LuxTema.ler('lux-ia')||'gemini';$('lx-ia').onchange=e=>LuxTema.define('lux-ia',e.target.value);
  desenha();
};
})();
