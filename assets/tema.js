/* Aplica tema e nível de movimento antes da primeira pintura (evita "piscar"). */
(function(){const r=document.documentElement,ler=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const t=ler('lux-tema'),m=ler('lux-movimento');if(t==='light'||t==='dark')r.dataset.theme=t;
r.dataset.movimento=m==='suave'||m==='nenhuma'?m:'completa';})();
