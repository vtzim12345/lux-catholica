/* Escutar a leitura: voz da Gemini Live (pelo servidor) ou, como reserva, a voz do próprio aparelho.
   O leitor (biblioteca.js) entrega um adaptador; aqui ficam o áudio, os trechos e os controles. */
(function(){
'use strict';
const VOZES=[['Kore','feminina, firme'],['Aoede','feminina, leve'],['Leda','feminina, jovem'],['Zephyr','feminina, clara'],['Sulafat','feminina, calorosa'],['Charon','masculina, explicativa'],['Puck','masculina, animada'],['Orus','masculina, firme'],['Fenrir','masculina, expressiva'],['Achird','masculina, amigável']];
const VELS=[.75,.9,1,1.15,1.3,1.5,1.75];
const LIM=600,PRIMEIRO=280;
const guardados=new Map();   // áudio já gerado, para não pedir de novo ao voltar
let N=null,audio=null;

const pref=()=>({voz:'Kore',vel:1,motor:'gemini',...(N?N.ad.ler('lux-voz',{}):{})});
const temFalaLocal=()=>'speechSynthesis'in window;
const nomeVel=v=>String(v).replace('.',',')+'×';

/* Um WAV de silêncio tocado no toque do botão libera o áudio nos celulares. */
function liberar(){
  if(audio)return;audio=new Audio();audio.preload='auto';
  audio.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAwF0AAIC7AAACABAAZGF0YQIAAAAAAA==';
  audio.play().catch(()=>{});
}
function frases(t,max){
  const r=[];let s='';
  for(const f of t.match(/[^.!?;:]+[.!?;:»”"')\]]*\s*|[.!?;:]+\s*/g)||[t]){
    let x=f;
    while(x.length>max){let i=x.lastIndexOf(' ',max);if(i<max/2)i=max;if(s){r.push(s);s=''}r.push(x.slice(0,i));x=x.slice(i)}
    if(s&&s.length+x.length>max){r.push(s);s=''}
    s+=x;
  }
  if(s.trim())r.push(s);
  return r.map(x=>x.trim()).filter(Boolean);
}
/* Parágrafos grandes são repartidos; a chave (parágrafo, posição, parte) sobrevive a um redesenho. */
function lista(){
  const r=[];
  for(const it of N.ad.itens()){
    const t=it.texto.replace(/\s+/g,' ').trim();if(!t)continue;
    (it.pendente?[t.slice(0,LIM)]:frases(t,LIM)).forEach((p,i)=>r.push({...it,texto:p,chave:it.q+':'+it.ord+':'+i}));
  }
  return r;
}
function montar(l,i,max){
  let j=i,t='';
  while(j<l.length&&!l[j].pendente&&(j===i||t.length+l[j].texto.length<=max)){
    let p=l[j].texto;if(l[j].titulo&&!/[.!?:]$/.test(p))p+='.';
    t+=(t?'\n\n':'')+p;j++;
  }
  return {itens:l.slice(i,j),texto:t.slice(0,900),fim:j};
}

function pedir(texto){
  const p=pref(),lingua=N.ad.lingua(),k=p.voz+'|'+lingua+'|'+texto;
  if(!guardados.has(k)){
    const pr=fetch('/api/voz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texto,voz:p.voz,lingua}),signal:AbortSignal.timeout(65000)})
      .then(async r=>{if(!r.ok)throw Object.assign(new Error('voz'),{status:r.status});return URL.createObjectURL(await r.blob())});
    pr.catch(()=>guardados.delete(k));guardados.set(k,pr);
    if(guardados.size>14){const [a,v]=guardados.entries().next().value;guardados.delete(a);v.then(u=>{if(audio?.src!==u)URL.revokeObjectURL(u)},()=>{})}
  }
  return guardados.get(k);
}

function destacar(){
  N.ad.raiz.querySelectorAll('.bk-lendo').forEach(e=>e.classList.remove('bk-lendo'));
  if(!N.trecho)return[];
  const atuais=lista(),els=[...new Set(N.trecho.itens.map(x=>atuais.find(a=>a.chave===x.chave)?.el).filter(Boolean))];
  els.forEach(e=>e.classList.add('bk-lendo'));return els;
}
function acompanhar(frac){const els=destacar();if(els.length)N.ad.seguir(els,frac)}

function estado(msg){
  if(!N)return;const b=N.barra,s=N.tocando;
  const pp=b.querySelector('[data-v="tocar"]');pp.textContent=s?'⏸':'▶';pp.setAttribute('aria-label',s?'Pausar':'Ouvir');
  if(msg!==undefined)N.msg=msg;
  b.querySelector('[role="status"]').textContent=N.msg||(s?(pref().motor==='gemini'?'Voz '+pref().voz:'Voz do aparelho'):'Pausado');
  b.querySelector('[data-v="vel"]').textContent=nomeVel(pref().vel);
}
function silenciar(){if(audio){audio.onended=audio.ontimeupdate=null;audio.pause()}if(temFalaLocal())speechSynthesis.cancel()}
function pausar(msg){if(!N)return;N.tocando=false;N.gen++;silenciar();estado(msg||'')}

const espera=ms=>new Promise(ok=>setTimeout(ok,ms));

/* Lê a partir da chave dada (ou do primeiro parágrafo visível). */
async function ler(chave){
  if(!N)return;
  const g=++N.gen;silenciar();N.tocando=true;N.pausado=false;N.emCurso=false;
  const vale=()=>N&&N.gen===g&&N.ad.vivo();
  let l=lista(),i=chave==='inicio'?0:chave?l.findIndex(x=>x.chave===chave):-1;
  if(i<0&&chave&&chave!=='inicio'){const q=chave.split(':')[0];i=l.findIndex(x=>String(x.q)===q)}
  if(i<0)i=Math.max(0,l.findIndex(x=>N.ad.visivel(x.el)));
  /* Livro em latim com tradução ligada: espera o trecho ficar pronto. */
  for(let n=0;l[i]?.pendente;n++){
    estado('Aguardando a tradução deste trecho…');N.ad.seguir([l[i].el],0);
    if(n>90){pausar('A tradução não chegou. Toque em ▶ para tentar de novo.');N.chave=l[i].chave;return}
    const k=l[i].chave;await espera(500);if(!vale())return;
    l=lista();i=l.findIndex(x=>x.chave===k);if(i<0)i=l.findIndex(x=>String(x.q)===k.split(':')[0]);
  }
  if(!l[i]){return seguinteCapitulo()}
  const tr=montar(l,i,N.comecou?LIM:PRIMEIRO);N.comecou=true;N.trecho=tr;N.chave=l[i].chave;N.depois=l[tr.fim]?.chave||null;
  acompanhar(0);
  if(pref().motor!=='gemini')return falarLocal(tr,0,g);
  estado('Preparando a voz…');
  let url;
  try{url=await pedir(tr.texto)}
  catch(e){
    if(!vale())return;
    if(e.status===429){pausar('Muitos pedidos seguidos. Aguarde um minuto e toque em ▶.');return}
    if(!temFalaLocal()){pausar('A voz não respondeu. Toque em ▶ para tentar de novo.');return}
    N.reserva=true;N.msg='A voz Gemini não respondeu; usando a voz do aparelho.';
    return falarLocal(tr,0,g);
  }
  if(!vale())return;
  estado('');
  audio.src=url;audio.defaultPlaybackRate=audio.playbackRate=pref().vel;
  let ultimo=0;
  audio.ontimeupdate=()=>{if(!vale()||!audio.duration||Date.now()-ultimo<700)return;ultimo=Date.now();acompanhar(audio.currentTime/audio.duration)};
  audio.onended=()=>{if(vale())adiante()};N.emCurso=true;
  try{await audio.play()}catch{if(vale())pausar('Toque em ▶ para ouvir.');N.pausado=true;return}
  /* Já prepara o próximo trecho para não haver silêncio entre eles. */
  const prox=l[tr.fim]&&!l[tr.fim].pendente&&montar(l,tr.fim,LIM);
  if(prox?.texto)pedir(prox.texto).catch(()=>{});
}
function adiante(){if(N.depois)ler(N.depois);else seguinteCapitulo()}
function seguinteCapitulo(){
  if(N.ad.proximoCapitulo()){N.trecho=null;ler('inicio')}
  else{N.chave=null;pausar('Fim do livro.')}
}

function falarLocal(tr,de,g){
  const partes=frases(tr.texto.replace(/\n+/g,' '),190),lingua=N.ad.lingua();
  const cod={pt:'pt-BR',la:'it-IT',es:'es-ES',en:'en-US',fr:'fr-FR',it:'it-IT'}[lingua]||'pt-BR';
  const um=i=>{
    if(!N||N.gen!==g||!N.ad.vivo())return;
    if(i>=partes.length){adiante();return}
    const u=new SpeechSynthesisUtterance(partes[i]);u.lang=cod;u.rate=pref().vel;
    const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===cod)||speechSynthesis.getVoices().find(v=>v.lang.startsWith(cod.slice(0,2)));if(v)u.voice=v;
    u.onend=()=>um(i+1);u.onerror=e=>{if(N&&N.gen===g&&!['canceled','interrupted'].includes(e.error))pausar('Este aparelho não conseguiu falar o texto.')};
    acompanhar(i/partes.length);estado();speechSynthesis.speak(u);
  };
  um(de);
}

function alternar(){
  if(!N)return;
  if(N.tocando){N.tocando=false;if(N.emCurso&&!audio.ended){audio.pause();N.pausado=true}else{N.gen++;silenciar()}estado('');return}
  if(N.pausado&&N.ad.capitulo()===N.cap){N.tocando=true;N.pausado=false;audio.play().catch(()=>pausar('Toque em ▶ de novo.'));estado('');return}
  const mesmo=N.cap===N.ad.capitulo();N.cap=N.ad.capitulo();ler(mesmo?N.chave:null);
}
function pular(d){
  if(!N)return;const l=lista();let i=l.findIndex(x=>x.chave===N.chave);if(i<0)i=Math.max(0,l.findIndex(x=>N.ad.visivel(x.el)));
  if(d>0&&N.trecho){N.cap=N.ad.capitulo();adiante();return}
  const j=Math.max(0,i-1);ler(l[j]?.chave);
}
/* Mudou voz, motor ou capítulo: recomeça o trecho. */
function reiniciar(chave){
  if(!N)return;N.cap=N.ad.capitulo();N.pausado=false;N.reserva=false;N.msg='';
  if(N.tocando)ler(chave===undefined?N.chave:chave);else{N.gen++;silenciar();N.chave=chave===undefined?N.chave:chave;N.trecho=null;destacar();estado()}
}

function barra(){
  const b=document.createElement('div');b.className='bk-voz';b.setAttribute('role','group');b.setAttribute('aria-label','Escutar a leitura');
  b.innerHTML=`<button data-v="antes" aria-label="Trecho anterior">⏮</button><button data-v="tocar" aria-label="Ouvir">▶</button><button data-v="depois" aria-label="Próximo trecho">⏭</button><span role="status"></span><button data-v="vel" title="Velocidade">1×</button><button data-v="voz" title="Escolher a voz">Voz</button><button data-v="fim" aria-label="Encerrar a narração">✕</button>`;
  b.onclick=e=>{const k=e.target.closest('button')?.dataset.v;if(!k)return;
    if(k==='tocar')alternar();else if(k==='antes')pular(-1);else if(k==='depois')pular(1);else if(k==='fim')parar();
    else if(k==='vel')mudar('vel',VELS[(VELS.indexOf(pref().vel)+1)%VELS.length]);
    else N.ad.abrirAjustes()};
  return b;
}
function abrir(ad){
  liberar();
  if(N&&N.ad.raiz===ad.raiz){alternar();return}
  parar();liberar();
  N={ad,gen:0,tocando:false,msg:'',cap:ad.capitulo(),barra:barra()};
  ad.raiz.querySelector('.bk-rodape').before(N.barra);ad.mudouAltura();
  ler(null);
}
function parar(){
  if(!N)return;N.gen++;silenciar();const {ad,barra:b}=N;N.trecho=null;destacar();b.remove();N=null;audio=null;if(ad.vivo())ad.mudouAltura();
}
function mudar(k,v){
  const ad=N?.ad;if(!ad)return;
  ad.gravar('lux-voz',{...pref(),[k]:v});
  if(k==='vel'){if(audio){audio.defaultPlaybackRate=v;audio.playbackRate=v}if(N.tocando&&(pref().motor!=='gemini'||N.reserva))ler(N.chave);estado()}
  else reiniciar();
  ad.refazerAjustes();
}
/* Bloco que entra nos ajustes do leitor (botão Aa). */
function ajustes(ad){
  const p={voz:'Kore',vel:1,motor:'gemini',...ad.ler('lux-voz',{})};
  const bt=(k,v,t)=>`<button data-voz="${k}" data-v="${v}" aria-pressed="${String(p[k])===String(v)}">${t}</button>`;
  return `<fieldset><legend>Escutar a leitura</legend><button data-voz="ouvir">🎧 ${N?'Pausar ou continuar':'Ouvir desta página'}</button>${bt('motor','gemini','Voz Gemini')}${temFalaLocal()?bt('motor','aparelho','Voz do aparelho'):''}</fieldset>`
    +(p.motor==='gemini'?`<fieldset class="bk-lista"><legend>Voz</legend>${VOZES.map(v=>bt('voz',v[0],`<b>${v[0]}</b><span>${v[1]}</span>`)).join('')}</fieldset>`:'')
    +`<fieldset><legend>Velocidade da leitura</legend>${VELS.map(v=>bt('vel',v,nomeVel(v))).join('')}</fieldset><p class="mini">A voz Gemini é gerada por IA, precisa de internet e tem uma cota gratuita diária. Pode errar a pronúncia ou alguma palavra; o texto escrito é o que vale.</p>`;
}
function ligar(painel,ad){
  painel.querySelectorAll('button[data-voz]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.voz,v=k==='vel'?+b.dataset.v:b.dataset.v,topo=painel.scrollTop;
    if(k==='ouvir'){ad.fecharAjustes();abrir(ad);return}
    if(N)mudar(k,v);else{ad.gravar('lux-voz',{voz:'Kore',vel:1,motor:'gemini',...ad.ler('lux-voz',{}),[k]:v});ad.refazerAjustes()}
    painel.scrollTop=topo;painel.querySelector(`[data-voz="${k}"][data-v="${v}"]`)?.focus({preventScroll:true});
  });
}
window.LCVoz={abrir,parar,reiniciar,ajustes,ligar};
})();
