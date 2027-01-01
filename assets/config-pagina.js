/* Página de configurações. As escolhas ficam só neste aparelho. */
(function(){
'use strict';
const TEMAS=[['','Pergaminho','O visual original: creme e ouro','#faf5ea','#7b4a22','#e2b743','#0e111c','#f1d49b'],
['azul','Azul e dourado','Azul profundo com detalhes em ouro','#f4f6fb','#16386e','#d7b46d','#08142e','#f1d49b'],
['purpura','Púrpura','Tom de Advento e Quaresma','#f7f2fa','#5b2a78','#b98a24','#150d1d','#d9b3f0'],
['verde','Verde','Tom do Tempo Comum','#f2f7f0','#1f5c3a','#b98a24','#0b1610','#9fdcb0'],
['vinho','Vinho','Vermelho escuro e ouro','#fbf3f2','#7d1f2c','#b98a24','#1a0b0e','#f3b1a8'],
['grafite','Grafite','Cinza, discreto e sem distrações','#f4f4f5','#303238','#8a8d93','#101113','#d5d7dc'],
['contraste','Alto contraste','Texto e bordas mais fortes','#ffffff','#000000','#ffbf00','#000000','#ffd633'],
['daltonismo-rv','Daltonismo vermelho-verde','Destaques em azul e laranja','#f7f8fb','#0b4f9c','#e69f00','#0c1118','#7cc0ff'],
['daltonismo-aa','Daltonismo azul-amarelo','Destaques em vermelho e turquesa','#f8f7f7','#a1122f','#009e9e','#120e0f','#ff8f9e'],
['rosa','Rosa de Gaudete','Rosa suave da alegria','#fdf3f5','#9c2b52','#c27a8e','#1d0f14','#ffb0c8'],
['marial','Azul mariano','Azul claro do manto de Maria','#f1f7fd','#155a9c','#5b9bd5','#071826','#9bd0ff'],
['franciscano','Terra franciscana','Tons de burel e argila','#f6f0e8','#7a4a26','#a8794a','#17120d','#e0ad7c'],
['carmelo','Monte Carmelo','Castanho e creme','#faf6ee','#5c3a21','#b08d57','#140f0c','#d9b48c'],
['pentecostes','Pentecostes','Vermelho do Espírito Santo','#fff5f2','#b3261e','#e07a2f','#1c0906','#ff9d8f'],
['lavanda','Lavanda','Violeta claro e sereno','#f6f4fd','#52409c','#9a86d1','#11101f','#bcb0ff'],
['turquesa','Águas vivas','Turquesa fresco','#eff9f8','#0d6b66','#2aa39a','#061716','#7fded6'],
['ambar','Vitral âmbar','Luz dourada de vitral','#fff8e8','#855300','#d99a1e','#181104','#ffc75a'],
['aurora','Aurora','Coral do amanhecer','#fff4ee','#a83e17','#e8875a','#1b0f0b','#ffab86'],
['oliveira','Oliveira','Verde oliva e pedra','#f5f6ec','#556015','#9aa64a','#11130a','#c9d67c'],
['ardosia','Ardósia','Cinza azulado','#f2f4f7','#35506f','#7d93b0','#0e131a','#a8c3e6'],
['meianoite','Meia-noite','Escuro quase preto, ótimo em telas OLED','#f7f7f9','#2c2f6b','#b98a24','#000000','#e2b743']];
const botao=(chave,valor,atual,titulo,texto,amostra)=>`<button type="button" class="op" data-k="${chave}" data-v="${valor}" aria-pressed="${valor===atual}">${amostra||''}<b>${titulo}</b><small>${texto}</small></button>`;
const amostra=(f,t,d)=>`<span class="am" style="background:${f}" aria-hidden="true"><i style="background:${t}"></i><i style="background:${t};opacity:.55"></i><i style="background:${d}"></i></span>`;
const amostra2=(f,t,d,fe,te)=>`<span class="am2" aria-hidden="true">${amostra(f,t,d)}${amostra(fe,te,d)}</span>`;
const CAMPOS=[['bg','Fundo'],['card','Cartões'],['ink','Texto'],['ter','Destaque'],['gold','Detalhes']];
const BASES={claro:{bg:'#faf5ea',card:'#ffffff',ink:'#3b2815',ter:'#7b4a22',gold:'#b98a24'},escuro:{bg:'#0e111c',card:'#161a2a',ink:'#f5efe2',ter:'#f1d49b',gold:'#d7b46d'}};
const json=(k,p)=>{try{return JSON.parse(LuxTema.ler(k))||p}catch(e){return p}};
const limpo=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Cores válidas do tema em edição (o que vier de fora é descartado). */
const rascunho=()=>{const m=json('lux-meu-tema',{}),base=document.documentElement.dataset.theme==='dark'?BASES.escuro:BASES.claro;return Object.fromEntries(CAMPOS.map(([k])=>[k,/^#[0-9a-f]{6}$/i.test(m[k]||'')?m[k]:base[k]]))};
function meu(cor){
  const m=rascunho(),salvos=json('lux-meus-temas',[]),d=LuxTema.derivar(m);
  return `<section class="card cfg" aria-labelledby="cf-meu"><h2 id="cf-meu" aria-level="2">Criar o meu tema</h2><p class="mini">Escolha as cores e veja o site mudar na hora. Fundo escuro cria um tema escuro; fundo claro, um tema claro.</p>
<div class="meu-linha"><button type="button" class="btn2" data-base="claro">Começar de um claro</button><button type="button" class="btn2" data-base="escuro">Começar de um escuro</button></div>
<div class="meu-cores">${CAMPOS.map(([k,t])=>`<label><input type="color" data-cor="${k}" value="${m[k]}">${t}</label>`).join('')}</div>
<p class="mini" id="meu-aviso" role="status">${cor==='meu'&&d&&d.ajustado?AVISO:''}</p>
<div class="meu-linha"><input id="meu-nome" maxlength="24" placeholder="Nome do tema" aria-label="Nome do tema"><button type="button" class="btn2" data-meu="salvar">Salvar tema</button><button type="button" class="btn2" data-meu="usar" aria-pressed="${cor==='meu'}">${cor==='meu'?'Em uso ✓':'Usar estas cores'}</button></div>
${salvos.length?`<div class="meu-linha">${salvos.map((s,i)=>`<span class="meu-salvo"><button type="button" class="btn2" data-abrir="${i}"><i style="background:${/^#[0-9a-f]{6}$/i.test(s.c?.bg)?s.c.bg:'#888'}"></i> <i style="background:${/^#[0-9a-f]{6}$/i.test(s.c?.ter)?s.c.ter:'#888'}"></i> ${limpo(s.n)}</button><button type="button" class="btn2" data-tema-fora="${i}" aria-label="Apagar o tema ${limpo(s.n)}">✕</button></span>`).join('')}</div>`:''}</section>`;
}
const AVISO='Ajustei um pouco as cores para o texto continuar legível.';
const grupo=(id,titulo,texto,html)=>`<section class="card cfg" aria-labelledby="cf-${id}"><h2 id="cf-${id}" aria-level="2">${titulo}</h2><p class="mini">${texto}</p><div class="ops">${html}</div></section>`;

window.LCC=function(el){
  const l=k=>LuxTema.ler(k)||'';
  const desenha=()=>{
    const modo=l('lux-tema'),cor=l('lux-cor'),fonte=l('lux-fonte'),mv=l('lux-movimento')||'completa',ia=l('lux-ia')||'gemini';
    el.innerHTML=`<div class="folha"><div id="cf-conta"></div>
${grupo('modo','Claro ou escuro','Escolha um modo fixo ou siga o aparelho.',[['light','☀ Claro','Fundo claro'],['dark','☾ Escuro','Menos brilho'],['','🖥 Sistema','Segue o aparelho']].map(([v,t,d])=>botao('lux-tema',v,modo,t,d)).join(''))}
${grupo('cor','Tema','Cada tema tem uma versão clara e uma escura.',TEMAS.map(([v,t,d,f,tx,ac,fe,te])=>botao('lux-cor',v,cor,t,d,amostra2(f,tx,ac,fe,te))).join(''))}
${meu(cor)}
${grupo('fonte','Tamanho do texto','Para ler com mais conforto.',[['','Normal'],['grande','Grande'],['maior','Maior']].map(([v,t])=>botao('lux-fonte',v,fonte,t,'Aa')).join(''))}
${grupo('mv','Animações','O ajuste de reduzir movimento do aparelho também é respeitado.',[['completa','Completas'],['suave','Suaves'],['nenhuma','Nenhuma']].map(([v,t])=>botao('lux-movimento',v,mv,t,'')).join(''))}
${grupo('ia','IA preferida na Lux AI','Se ela falhar, a outra responde.',[['gemini','Gemini','Google'],['groq','Groq','Modelos abertos']].map(([v,t,d])=>botao('lux-ia',v,ia,t,d)).join(''))}
<p style="text-align:center"><button type="button" class="btn2" id="cf-zero">Restaurar o padrão</button></p></div>`;
    window.LuxConta&&LuxConta.monta($('cf-conta'));
    $('cf-zero').onclick=()=>{['lux-tema','lux-cor','lux-fonte','lux-movimento','lux-ia'].forEach(k=>LuxTema.define(k,''));desenha()};
  };
  const usar=c=>{LuxTema.define('lux-meu-tema',JSON.stringify(c));LuxTema.define('lux-cor','meu')};
  el.oninput=e=>{const i=e.target.closest('input[data-cor]');if(!i)return;usar({...rascunho(),[i.dataset.cor]:i.value});
    const d=LuxTema.derivar(rascunho());$('meu-aviso').textContent=d&&d.ajustado?AVISO:'';
    el.querySelectorAll('.op[data-k="lux-cor"]').forEach(x=>x.setAttribute('aria-pressed','false'));const u=el.querySelector('[data-meu="usar"]');u.textContent='Em uso ✓';u.setAttribute('aria-pressed','true')};
  el.onclick=e=>{
    const m=e.target.closest('[data-base],[data-meu],[data-abrir],[data-tema-fora]');
    if(m){const salvos=json('lux-meus-temas',[]),{base,meu:acao,abrir,temaFora:apagar}=m.dataset;
      if(base)usar(BASES[base]);
      else if(acao==='usar')usar(rascunho());
      else if(acao==='salvar'){const n=$('meu-nome').value.trim()||'Meu tema '+(salvos.length+1),c=rascunho();usar(c);LuxTema.define('lux-meus-temas',JSON.stringify([...salvos.filter(s=>s.n!==n),{n,c}].slice(-8)))}
      else if(abrir!==undefined&&salvos[abrir])usar(salvos[abrir].c);
      else if(apagar!==undefined){salvos.splice(+apagar,1);LuxTema.define('lux-meus-temas',salvos.length?JSON.stringify(salvos):'')}
      desenha();const alvo=base?`[data-base="${base}"]`:acao?`[data-meu="${acao}"]`:abrir!==undefined?`[data-abrir="${abrir}"]`:'[data-meu="salvar"]';el.querySelector(alvo)?.focus({preventScroll:true});return}
    const b=e.target.closest('.op');if(!b)return;const {k,v}=b.dataset;if(k==='lux-tema'&&LuxTema.ler('lux-cor')==='meu')LuxTema.define('lux-cor','');LuxTema.define(k,v);desenha();const n=el.querySelector(`.op[data-k="${k}"][data-v="${v}"]`);n&&n.focus({preventScroll:true})};
  desenha();
};
})();
