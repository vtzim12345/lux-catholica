/* Página de configurações. As escolhas ficam só neste aparelho. */
(function(){
'use strict';
const TEMAS=[['','Pergaminho','O visual original: creme e ouro','#faf5ea','#7b4a22','#e2b743'],
['azul','Azul e dourado','Azul profundo com detalhes em ouro','#0f1e3d','#f1d49b','#d7b46d'],
['purpura','Púrpura','Tom de Advento e Quaresma','#f7f2fa','#5b2a78','#b98a24'],
['verde','Verde','Tom do Tempo Comum','#f2f7f0','#1f5c3a','#b98a24'],
['vinho','Vinho','Vermelho escuro e ouro','#fbf3f2','#7d1f2c','#b98a24'],
['grafite','Grafite','Cinza, discreto e sem distrações','#f4f4f5','#303238','#8a8d93'],
['contraste','Alto contraste','Texto e bordas mais fortes','#ffffff','#000000','#ffbf00'],
['daltonismo-rv','Daltonismo vermelho-verde','Destaques em azul e laranja','#f7f8fb','#0b4f9c','#e69f00'],
['daltonismo-aa','Daltonismo azul-amarelo','Destaques em vermelho e turquesa','#f8f7f7','#a1122f','#009e9e']];
const botao=(chave,valor,atual,titulo,texto,amostra)=>`<button type="button" class="op" data-k="${chave}" data-v="${valor}" aria-pressed="${valor===atual}">${amostra||''}<b>${titulo}</b><small>${texto}</small></button>`;
const amostra=(f,t,d)=>`<span class="am" style="background:${f}" aria-hidden="true"><i style="background:${t}"></i><i style="background:${t};opacity:.55"></i><i style="background:${d}"></i></span>`;
const grupo=(id,titulo,texto,html)=>`<section class="card cfg" aria-labelledby="cf-${id}"><h2 id="cf-${id}" aria-level="2">${titulo}</h2><p class="mini">${texto}</p><div class="ops">${html}</div></section>`;

window.LCC=function(el){
  const l=k=>LuxTema.ler(k)||'';
  const desenha=()=>{
    const modo=l('lux-tema'),cor=l('lux-cor'),fonte=l('lux-fonte'),mv=l('lux-movimento')||'completa',ia=l('lux-ia')||'gemini';
    el.innerHTML=`<div class="folha"><div id="cf-conta"></div>
${grupo('modo','Claro ou escuro','Escolha um modo fixo ou siga o aparelho.',[['light','☀ Claro','Fundo claro'],['dark','☾ Escuro','Menos brilho'],['','🖥 Sistema','Segue o aparelho']].map(([v,t,d])=>botao('lux-tema',v,modo,t,d)).join(''))}
${grupo('cor','Tema','Cada tema tem uma versão clara e uma escura.',TEMAS.map(([v,t,d,f,tx,ac])=>botao('lux-cor',v,cor,t,d,amostra(f,tx,ac))).join(''))}
${grupo('fonte','Tamanho do texto','Para ler com mais conforto.',[['','Normal'],['grande','Grande'],['maior','Maior']].map(([v,t])=>botao('lux-fonte',v,fonte,t,'Aa')).join(''))}
${grupo('mv','Animações','O ajuste de reduzir movimento do aparelho também é respeitado.',[['completa','Completas'],['suave','Suaves'],['nenhuma','Nenhuma']].map(([v,t])=>botao('lux-movimento',v,mv,t,'')).join(''))}
${grupo('ia','IA preferida na Lux AI','Se ela falhar, a outra responde.',[['gemini','Gemini','Google'],['groq','Groq','Modelos abertos']].map(([v,t,d])=>botao('lux-ia',v,ia,t,d)).join(''))}
<p style="text-align:center"><button type="button" class="btn2" id="cf-zero">Restaurar o padrão</button></p></div>`;
    window.LuxConta&&LuxConta.monta($('cf-conta'));
    $('cf-zero').onclick=()=>{['lux-tema','lux-cor','lux-fonte','lux-movimento','lux-ia'].forEach(k=>LuxTema.define(k,''));desenha()};
  };
  el.onclick=e=>{const b=e.target.closest('.op');if(!b)return;const {k,v}=b.dataset;LuxTema.define(k,v);desenha();const n=el.querySelector(`.op[data-k="${k}"][data-v="${v}"]`);n&&n.focus({preventScroll:true})};
  desenha();
};
})();
