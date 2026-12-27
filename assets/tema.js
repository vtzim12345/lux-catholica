/* Aplica aparência e movimento antes da primeira pintura (evita "piscar"). */
(function(){
const r=document.documentElement,ler=k=>{try{return localStorage.getItem(k)}catch(e){return null}},
  grava=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}},sistema=matchMedia('(prefers-color-scheme:dark)');
const cores=['azul','purpura','verde','vinho','grafite','contraste','daltonismo-rv','daltonismo-aa'];
function aplica(){const m=ler('lux-tema'),c=ler('lux-cor'),f=ler('lux-fonte'),mv=ler('lux-movimento');
  r.dataset.theme=m==='light'||m==='dark'?m:sistema.matches?'dark':'light';
  if(cores.includes(c))r.dataset.cor=c;else delete r.dataset.cor;
  if(f==='grande'||f==='maior')r.dataset.fonte=f;else delete r.dataset.fonte;
  r.dataset.movimento=mv==='suave'||mv==='nenhuma'?mv:'completa';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta&&document.body)meta.content=getComputedStyle(r).getPropertyValue('--bg').trim()||meta.content}
sistema.addEventListener&&sistema.addEventListener('change',aplica);
addEventListener('DOMContentLoaded',aplica);
window.LuxTema={aplica,ler,define:(k,v)=>{grava(k,v);aplica()}};
aplica();
})();
