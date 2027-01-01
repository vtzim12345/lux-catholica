/* Aplica aparência e movimento antes da primeira pintura (evita "piscar"). */
(function(){
const r=document.documentElement,ler=k=>{try{return localStorage.getItem(k)}catch(e){return null}},
  grava=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}},sistema=matchMedia('(prefers-color-scheme:dark)');
const cores=['azul','purpura','verde','vinho','grafite','contraste','daltonismo-rv','daltonismo-aa','rosa','marial','franciscano','carmelo','pentecostes','lavanda','turquesa','ambar','aurora','oliveira','ardosia','meianoite','meu'];
/* Tema feito pela pessoa: fundo, cartões, texto, destaque e detalhes. O resto é derivado daqui. */
const VARS=['--bg','--beige','--card','--ink','--mut','--ter','--pur','--line','--sea','--nog','--nog2','--glass','--vidro','--gold','--gold2','--yel'];
const HEX=/^#[0-9a-f]{6}$/i,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mistura=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const c=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const contraste=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)};
/* Escurece ou clareia a cor até dar leitura sobre todos os fundos dados. */
function legivel(cor,fundos){const alvo=lum(fundos[0])>.18?'#000000':'#ffffff';let c=cor;for(let t=.08;t<=1.001&&fundos.some(f=>contraste(c,f)<4.5);t+=.08)c=mistura(cor,alvo,Math.min(1,t));return c}
function derivar(m){
  if(!m||!['bg','card','ink','ter','gold'].every(k=>HEX.test(m[k]||'')))return null;
  const bg=m.bg,escuro=lum(bg)<=.18;
  /* O cartão não pode ficar do lado oposto do fundo, senão nenhum texto serve para os dois. */
  const card=(lum(m.card)<=.18)===escuro?m.card:mistura(bg,escuro?'#ffffff':'#ffffff',escuro?.05:.6);
  const ink=legivel(m.ink,[bg,card]),ter=legivel(m.ter,[bg,card]),beige=mistura(bg,ter,.08),nog=mistura(escuro?bg:ter,'#000000',escuro?.4:.55);
  return {escuro,ajustado:card!==m.card||ink!==m.ink||ter!==m.ter,v:{'--bg':bg,'--beige':beige,'--card':card,'--ink':ink,'--mut':legivel(mistura(ink,bg,.26),[bg]),'--ter':ter,'--pur':mistura(ter,ink,.35),'--line':mistura(bg,ter,.24),'--sea':beige,'--nog':nog,'--nog2':nog,'--glass':card+'ee','--vidro':card+'dd','--gold':m.gold,'--gold2':mistura(m.gold,'#ffffff',.25),'--yel':mistura(m.gold,'#ffffff',.45)}};
}
const meuTema=()=>{try{return derivar(JSON.parse(ler('lux-meu-tema')))}catch(e){return null}};
function aplica(){const m=ler('lux-tema'),c=ler('lux-cor'),f=ler('lux-fonte'),mv=ler('lux-movimento');
  r.dataset.theme=m==='light'||m==='dark'?m:sistema.matches?'dark':'light';
  const meu=c==='meu'?meuTema():null;
  VARS.forEach(k=>r.style.removeProperty(k));
  if(meu){r.dataset.theme=meu.escuro?'dark':'light';for(const [k,v] of Object.entries(meu.v))r.style.setProperty(k,v)}
  if(cores.includes(c)&&(c!=='meu'||meu))r.dataset.cor=c;else delete r.dataset.cor;
  if(f==='grande'||f==='maior')r.dataset.fonte=f;else delete r.dataset.fonte;
  r.dataset.movimento=mv==='suave'||mv==='nenhuma'?mv:'completa';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta&&document.body)meta.content=getComputedStyle(r).getPropertyValue('--bg').trim()||meta.content}
sistema.addEventListener&&sistema.addEventListener('change',aplica);
addEventListener('DOMContentLoaded',aplica);
/* O botão de claro/escuro do topo sai do tema pessoal, que tem cores fixas. */
addEventListener('click',e=>{if(ler('lux-cor')==='meu'&&e.target.closest?.('#th2')){grava('lux-cor','');aplica()}},true);
window.LuxTema={aplica,ler,define:(k,v)=>{grava(k,v);aplica()},derivar};
aplica();
})();
