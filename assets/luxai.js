/* Lux AI: conversa, com histórico guardado neste aparelho. */
(function(){
'use strict';
const hist=[];let pendente=null,falha=null,rascunho='',atual='',verHistorico=false;
/* A chave não começa com "lux-" de propósito: assim as conversas não são enviadas para a conta na nuvem. */
const CHAVE='luxai-conversas',MAXIMO=40;
const conversas=()=>{try{const l=JSON.parse(localStorage.getItem(CHAVE));return Array.isArray(l)?l.filter(c=>c&&c.id&&Array.isArray(c.m)&&c.m.length):[]}catch(e){return []}};
/* Se o armazenamento encher, as conversas mais antigas saem primeiro. */
function gravar(l){l=l.slice(0,MAXIMO);for(;;){try{l.length?localStorage.setItem(CHAVE,JSON.stringify(l)):localStorage.removeItem(CHAVE);return true}catch(e){if(l.length<2)return false;l=l.slice(0,-1)}}}
function guardar(){
  if(!hist.length)return;atual=atual||Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  gravar([{id:atual,t:hist[0].content.slice(0,90),d:Date.now(),m:hist.slice(-60)},...conversas().filter(c=>c.id!==atual)]);
}
const quando=d=>new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const SUGESTOES=[['🍞','O que é a Eucaristia?'],['📜','Quem foi Santo Agostinho?'],['📿','Como se reza o Terço?'],['🕊️','O que a Igreja ensina sobre o perdão?']];
const ERROS={calma:'Muitas perguntas em pouco tempo. Espere um minuto.',pergunta:'Escreva uma pergunta de 3 a 500 caracteres.',ia:'As IAs não responderam agora (talvez o limite gratuito do dia). Tente mais tarde.',rede:'Não foi possível falar com a Lux AI. Verifique a conexão.'};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};

/* Markdown simples (títulos, listas, negrito, itálico e [n]); o texto é escapado antes. */
function formata(t,fontes){
  const linha=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,'$1<i>$2</i>')
    .replace(/\[(\d)\]/g,(m,n)=>fontes[n-1]?`<a class="lc-ref" target="_blank" rel="noopener" href="${esc(fontes[n-1].url)}" aria-label="Fonte ${n}">${n}</a>`:m);
  let h='',lista='';
  const fecha=()=>{if(lista){h+=`</${lista}>`;lista=''}};
  for(const bruta of String(t).split('\n')){
    const s=bruta.trim();let m;
    if(!s){fecha();continue}
    if((m=s.match(/^#{1,4}\s*(.+)$/))){fecha();h+=`<h3 aria-level="3">${linha(m[1])}</h3>`}
    else if((m=s.match(/^(?:[*•-]|(\d+)[.)])\s+(.+)$/))){const tipo=m[1]?'ol':'ul';if(lista!==tipo){fecha();h+=`<${tipo}${m[1]&&m[1]!=='1'?` start="${m[1]}"`:''}>`;lista=tipo}h+=`<li>${linha(m[2])}</li>`}
    else{fecha();h+=`<p>${linha(s)}</p>`}
  }
  fecha();return h;
}
const avatar='<span class="lc-av" aria-hidden="true">✨</span>';
const eu=t=>`<div class="lc-m lc-eu"><div class="lc-b">${esc(t)}</div></div>`;
const fontesHtml=m=>`<div class="lc-fontes">${m.fontes?.length?'<b>Fontes na web</b><div>'+m.fontes.map((f,i)=>`<a target="_blank" rel="noopener" href="${esc(f.url)}" title="${esc(f.titulo)}"><i>${i+1}</i><span><em>${esc(f.titulo.replace(/ — [^—]+$/,''))}</em><small>${f.catolica?'✝ ':''}${esc(host(f.url))}</small></span><span aria-hidden="true">↗</span></a>`).join('')+'</div>':'<p class="mini">Nenhuma fonte na web foi encontrada para esta pergunta.</p>'}</div>`;
const resposta=(m,i)=>`<div class="lc-m">${avatar}<div class="lc-b"><div class="lc-t">${formata(m.content,m.fontes||[])}</div>${fontesHtml(m)}<div class="lc-a"><button type="button" data-a="copiar" data-i="${i}">⧉ Copiar</button><a target="_blank" rel="noopener" href="https://duckduckgo.com/?q=${encodeURIComponent(m.q)}">🔎 Pesquisar na web ↗</a>${i===hist.length-1?`<button type="button" data-a="refazer">↻ Refazer</button>`:''}<span>${m.ia==='groq'?'Groq':'Gemini'}</span></div></div></div>`;

window.LCA=function(el){
  el.innerHTML=`<div class="lc">
<header class="lc-h">${avatar}<div><b>Lux AI</b><small>Respostas com fontes católicas</small></div>
<label><span class="lc-so">Modelo de IA</span><select id="lx-ia"><option value="gemini">Gemini</option><option value="groq">Groq</option></select></label>
<button type="button" id="lx-h" title="Histórico de conversas" aria-label="Histórico de conversas" aria-pressed="false">🕘</button>
<button type="button" id="lx-n" title="Nova conversa" aria-label="Nova conversa">✎</button></header>
<div id="lx-c" role="log" aria-label="Conversa"></div>
<div class="lc-rodape"><form id="lx-f"><label class="lc-so" for="lx-q">Sua pergunta</label><textarea id="lx-q" rows="1" maxlength="500" placeholder="Pergunte sobre a fé…" enterkeyhint="send"></textarea><button type="submit" id="lx-b"></button></form>
<details class="lc-priv"><summary>A IA pode errar. Não escreva confissões nem dados pessoais. <u>Saiba mais</u></summary><p>A Lux AI é uma inteligência artificial: não é sacerdote e não passou por revisão eclesiástica. Ela consulta primeiro Vatican News, Canção Nova, Shalom e A12, e complementa com Wikipédia e DuckDuckGo. Sua pergunta é enviada a esses serviços e ao Google (Gemini) ou à Groq. O histórico de conversas fica guardado só neste aparelho: não vai para a sua conta, e quem usar este navegador pode vê-lo.</p></details></div>
<p class="lc-so" id="lx-s" role="status"></p></div>`;
  const c=$('lx-c'),q=$('lx-q'),b=$('lx-b');
  const cresce=()=>{q.style.height='auto';q.style.height=Math.min(q.scrollHeight,160)+'px'};
  const botao=()=>{b.textContent=pendente?'■':'↑';b.setAttribute('aria-label',pendente?'Parar':'Enviar');b.disabled=!pendente&&q.value.trim().length<3};
  function desenha(rolar){
    if(!c.isConnected)return;
    $('lx-h').setAttribute('aria-pressed',verHistorico);$('lx-f').hidden=verHistorico;
    if(verHistorico){const l=conversas();
      c.innerHTML=`<div class="lc-hist"><h2 aria-level="2">Histórico de conversas</h2>${l.length?`<input type="search" id="lx-busca" placeholder="Procurar nas conversas…" aria-label="Procurar nas conversas"><ul>${l.map(x=>`<li data-texto="${esc(x.m.map(m=>m.content).join(' ').toLowerCase())}"><button type="button" data-a="abrir" data-id="${esc(x.id)}"${x.id===atual?' aria-current="true"':''}><b>${esc(x.t)}</b><small>${quando(x.d)} · ${x.m.length/2|0} pergunta${x.m.length>3?'s':''}</small></button><button type="button" data-a="excluir" data-id="${esc(x.id)}" aria-label="Apagar a conversa: ${esc(x.t)}">✕</button></li>`).join('')}</ul><p class="mini" id="lx-nada" hidden>Nenhuma conversa com esse texto.</p><div class="lc-a"><button type="button" data-a="fechar">← Voltar à conversa</button><button type="button" data-a="limpar">Apagar todas</button></div>`:`<p>Ainda não há conversas guardadas. Elas aparecem aqui depois da primeira resposta.</p><div class="lc-a"><button type="button" data-a="fechar">← Voltar à conversa</button></div>`}</div>`;
      const busca=$('lx-busca');if(busca)busca.oninput=()=>{const t=busca.value.trim().toLowerCase();let n=0;c.querySelectorAll('li').forEach(li=>{li.hidden=!li.dataset.texto.includes(t);n+=!li.hidden});$('lx-nada').hidden=n>0};
      c.scrollTop=0;return}
    c.innerHTML=(hist.length||pendente||falha)?hist.map((m,i)=>m.role==='user'?eu(m.content):resposta(m,i)).join('')
      +(pendente?eu(pendente.q)+`<div class="lc-m">${avatar}<div class="lc-b lc-pensa"><i></i><i></i><i></i><span>Consultando as fontes…</span></div></div>`:'')
      +(falha?eu(falha.q)+`<div class="lc-m">${avatar}<div class="lc-b" role="alert"><p>${falha.msg}</p><div class="lc-a"><button type="button" data-a="tentar">↻ Tentar novamente</button></div></div></div>`:'')
      :`<div class="lc-oi"><span class="lc-av" aria-hidden="true">✨</span><h2 aria-level="2">Paz e bem!</h2><p>O que você quer saber sobre a fé?</p><div>${SUGESTOES.map(([i,s])=>`<button type="button" data-a="sugestao" data-q="${esc(s)}"><span aria-hidden="true">${i}</span>${esc(s)}</button>`).join('')}</div></div>`;
    botao();
    if(rolar){const ult=c.querySelectorAll('.lc-eu');ult.length&&ult[ult.length-1].scrollIntoView({block:'start',behavior:document.documentElement.dataset.movimento==='completa'?'smooth':'auto'})}
  }
  async function pergunta(texto){
    texto=texto.trim();if(pendente||texto.length<3)return;verHistorico=false;
    const ctl=new AbortController(),antes=hist.slice(-4).map(({role,content})=>({role,content})),eu_={q:texto,ctl};
    pendente=eu_;falha=null;q.value='';cresce();desenha(true);$('lx-s').textContent='Consultando as fontes…';
    let r=null,j=null;
    try{r=await fetch('/api/lux',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:texto,ia:$('lx-ia').value,hist:antes}),signal:ctl.signal});j=await r.json()}catch(e){}
    if(pendente!==eu_)return;   /* parada ou conversa nova */
    pendente=null;
    if(r&&r.ok&&j&&j.texto){hist.push({role:'user',content:texto},{role:'assistant',content:j.texto,fontes:j.fontes,ia:j.ia,q:texto});guardar();$('lx-s').textContent='Resposta pronta.'}
    else{falha={q:texto,msg:ERROS[j&&j.erro]||ERROS.rede};$('lx-s').textContent=''}
    desenha(true);
  }
  const para=()=>{if(!pendente)return;const t=pendente.q;pendente.ctl.abort();pendente=null;q.value=t;cresce();desenha()};
  $('lx-f').onsubmit=e=>{e.preventDefault();pendente?para():pergunta(q.value)};
  q.value=rascunho;
  q.oninput=()=>{rascunho=q.value;cresce();botao()};
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();rascunho='';pergunta(q.value)}};
  c.onclick=e=>{const x=e.target.closest('[data-a]');if(!x)return;const a=x.dataset.a;
    if(a==='fechar'){verHistorico=false;desenha()}
    else if(a==='abrir'){const alvo=conversas().find(k=>k.id===x.dataset.id);if(!alvo){desenha();return}
      if(pendente)pendente.ctl.abort();pendente=falha=null;atual=alvo.id;hist.length=0;hist.push(...alvo.m);verHistorico=false;desenha(true)}
    else if(a==='excluir'){if(!confirm('Apagar esta conversa?'))return;const id=x.dataset.id;gravar(conversas().filter(k=>k.id!==id));if(id===atual){atual='';hist.length=0}desenha()}
    else if(a==='limpar'){if(!confirm('Apagar todas as conversas deste aparelho?'))return;gravar([]);atual='';hist.length=0;desenha()}
    else if(a==='sugestao')pergunta(x.dataset.q);
    else if(a==='tentar')pergunta(falha.q);
    else if(a==='refazer'&&!pendente){const u=hist.splice(-2)[0];pergunta(u.content)}
    else if(a==='copiar'){const m=hist[x.dataset.i],t=m.content+(m.fontes?.length?'\n\nFontes:\n'+m.fontes.map((f,i)=>`[${i+1}] ${f.url}`).join('\n'):'');
      navigator.clipboard?.writeText(t).then(()=>{x.textContent='✓ Copiado'},()=>{x.textContent='Não foi possível copiar'})}
  };
  $('lx-h').onclick=()=>{verHistorico=!verHistorico;desenha(!verHistorico)};
  $('lx-n').onclick=()=>{if(pendente)pendente.ctl.abort();pendente=falha=null;atual='';verHistorico=false;hist.length=0;q.value=rascunho='';cresce();desenha()};
  $('lx-ia').value=LuxTema.ler('lux-ia')||'gemini';$('lx-ia').onchange=e=>LuxTema.define('lux-ia',e.target.value);
  cresce();desenha();
};
})();
