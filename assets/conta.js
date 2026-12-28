/* Conta opcional e sincronização (Firebase Auth + Firestore pela API REST, sem bibliotecas externas). */
(function(){
'use strict';
const SESSAO='luxsync-sessao',BASE='luxsync-base',DONO='luxsync-dono';
const cfg=()=>window.LUX_FIREBASE&&window.LUX_FIREBASE.apiKey&&window.LUX_FIREBASE.projectId?window.LUX_FIREBASE:null;
const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch(e){return p}};
const grava=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let sessao=ler(SESSAO,null),estado='',fila=Promise.resolve(),alvo=null;

/* Só dados da pessoa (chaves lux-*); a cópia das leituras do dia fica de fora. */
const minhas=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('lux-')&&!k.startsWith('lux-leitura-'))o[k]=localStorage.getItem(k)}return o};
const json=t=>{try{return JSON.parse(t)}catch(e){return t}};
/* Junção em três vias: o que mudou de um lado vence; se mudou nos dois, listas se unem. */
function junta(base,aqui,la){
  const r={};
  for(const k of new Set([...Object.keys(aqui),...Object.keys(la)])){
    const b=base[k],a=aqui[k],n=la[k];let v;
    if(a===n)v=a;else if(a===b)v=n;else if(n===b)v=a;else if(a===undefined)v=n;else if(n===undefined)v=a;
    else{const x=json(a),y=json(n);
      if(Array.isArray(x)&&Array.isArray(y))v=JSON.stringify([...new Map([...x,...y].map(i=>[JSON.stringify(i),i])).values()]);
      else if(x&&y&&typeof x==='object'&&typeof y==='object')v=JSON.stringify({...y,...x});
      else v=a}
    if(v!==undefined)r[k]=v;
  }
  return r;
}
const erro=c=>Object.assign(new Error(c),{codigo:c});
async function chama(url,opc){
  const r=await fetch(url,opc).catch(()=>{throw erro('REDE')}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(erro(String(j.error?.message||r.status).split(' ')[0]),{status:r.status});
  return j;
}
const auth=(acao,corpo)=>chama(`https://identitytoolkit.googleapis.com/v1/accounts:${acao}?key=${cfg().apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)});
async function token(){
  if(!sessao)throw erro('SEM_SESSAO');
  if(sessao.ate>Date.now()+60000)return sessao.id;
  try{const j=await chama(`https://securetoken.googleapis.com/v1/token?key=${cfg().apiKey}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:sessao.renova}).toString()});
    sessao={...sessao,id:j.id_token,renova:j.refresh_token,ate:Date.now()+j.expires_in*1000};grava(SESSAO,sessao);return sessao.id}
  catch(e){if(e.codigo!=='REDE'){sessao=null;grava(SESSAO,null)}throw e}
}
const doc=()=>`https://firestore.googleapis.com/v1/projects/${cfg().projectId}/databases/(default)/documents/usuarios/${sessao.uid}`;
const cab=async()=>({Authorization:'Bearer '+await token(),'Content-Type':'application/json'});
async function remoto(){
  try{const j=await chama(doc(),{headers:await cab()});return JSON.parse(j.fields?.dados?.stringValue||'{}')}
  catch(e){if(e.status===404)return {};throw e}
}
async function troca(){
  if(!sessao||!cfg())return false;
  const la=await remoto(),aqui=minhas(),base=ler(BASE,{}),novo=junta(base,aqui,la);
  let mudou=false;
  for(const k of new Set([...Object.keys(aqui),...Object.keys(novo)]))if(aqui[k]!==novo[k]){mudou=true;novo[k]===undefined?localStorage.removeItem(k):localStorage.setItem(k,novo[k])}
  if(JSON.stringify(junta({},novo,{}))!==JSON.stringify(la))
    await chama(doc(),{method:'PATCH',headers:await cab(),body:JSON.stringify({fields:{dados:{stringValue:JSON.stringify(novo)},em:{timestampValue:new Date().toISOString()}}})});
  grava(BASE,novo);
  if(mudou&&window.LuxTema)LuxTema.aplica();
  return mudou;
}
/* Uma sincronização por vez. */
function sincroniza(){
  return fila=fila.then(troca).then(m=>{estado='Sincronizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});desenha();if(m)avisa();return m},
    e=>{estado=e.codigo==='REDE'?'Sem conexão: seus dados continuam neste aparelho.':'Não foi possível sincronizar agora.';desenha()});
}
function avisa(){
  if(document.querySelector('.ct-aviso'))return;
  const d=document.createElement('div');d.className='ct-aviso';d.setAttribute('role','status');
  d.innerHTML='Dados de outro aparelho recebidos. <button type="button" class="btn2">Atualizar a tela</button>';
  d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d);
}
function apagaLocal(){for(const k of Object.keys(minhas()))localStorage.removeItem(k)}
async function entra(acao,email,senha){
  const j=await auth(acao,{email,password:senha,returnSecureToken:true});
  const dono=ler(DONO,null);
  if(dono&&dono!==j.localId){
    if(!confirm('Este aparelho tem dados de outra conta. Para continuar, eles serão apagados daqui. Continuar?'))return;
    apagaLocal();grava(BASE,null);
  }
  sessao={uid:j.localId,email:j.email,id:j.idToken,renova:j.refreshToken,ate:Date.now()+j.expiresIn*1000};
  grava(SESSAO,sessao);grava(DONO,sessao.uid);estado='Sincronizando…';desenha();await sincroniza();
}
function sai(apagar){sessao=null;grava(SESSAO,null);estado='';if(apagar){apagaLocal();grava(BASE,null);grava(DONO,null);window.LuxTema&&LuxTema.aplica();location.reload()}else desenha()}
async function exclui(senha){
  const j=await auth('signInWithPassword',{email:sessao.email,password:senha,returnSecureToken:true});
  sessao={...sessao,id:j.idToken,renova:j.refreshToken,ate:Date.now()+j.expiresIn*1000};
  await fila;
  await chama(doc(),{method:'DELETE',headers:await cab()});
  await auth('delete',{idToken:sessao.id});
  sessao=null;grava(SESSAO,null);grava(BASE,null);grava(DONO,null);estado='Conta excluída. Os dados deste aparelho foram mantidos.';
}

const MSG={EMAIL_EXISTS:'Já existe uma conta com este e-mail.',EMAIL_NOT_FOUND:'E-mail ou senha incorretos.',INVALID_PASSWORD:'E-mail ou senha incorretos.',INVALID_LOGIN_CREDENTIALS:'E-mail ou senha incorretos.',WEAK_PASSWORD:'A senha precisa de pelo menos 6 caracteres.',INVALID_EMAIL:'E-mail inválido.',TOO_MANY_ATTEMPTS_TRY_LATER:'Muitas tentativas. Espere alguns minutos.',USER_DISABLED:'Esta conta foi desativada.',OPERATION_NOT_ALLOWED:'O login por e-mail ainda não foi ativado no Firebase.',REDE:'Sem conexão.'};
const PRIVACIDADE=`<details class="ct-priv"><summary>Privacidade: o que fica na conta</summary><p>Guardamos no Firebase (Google) seu e-mail e os dados que você registra no site: favoritos, diário, orações, novenas, listas de vídeos e preferências. Eles podem revelar sua fé, um dado sensível pela LGPD, e servem apenas para sincronizar seus aparelhos. O diário não é cifrado de ponta a ponta: quem administra o projeto consegue acessá-lo. Você pode excluir a conta e os dados da nuvem nesta página.</p></details>`;
function desenha(){
  const el=alvo;if(!el||!el.isConnected||!cfg())return;
  const corpo=sessao?`<p>Conectado como <b>${esc(sessao.email)}</b></p><p class="mini" role="status">${esc(estado)}</p>
<div class="acoes"><button type="button" class="btn2" data-c="agora">Sincronizar agora</button><button type="button" class="btn2" data-c="sair">Sair</button><button type="button" class="btn2" data-c="apagar">Sair e apagar deste aparelho</button></div>
<details><summary>Excluir minha conta</summary><form id="ct-x"><label class="mini">Confirme a senha<input type="password" class="campo" name="senha" autocomplete="current-password" required></label><button type="submit" class="btn2">Excluir conta e dados da nuvem</button></form></details>`
  :`<p class="mini">Opcional. O site funciona sem conta; ela serve para levar seus dados a outros aparelhos.</p>
<form id="ct-f"><label class="mini">E-mail<input type="email" class="campo" name="email" autocomplete="email" required></label><label class="mini">Senha<input type="password" class="campo" name="senha" autocomplete="current-password" minlength="6" required></label>
<label class="ct-ok"><input type="checkbox" name="ok"> Para criar a conta: concordo em guardar na nuvem os dados descritos abaixo.</label>
<div class="acoes"><button type="submit" class="btn2" value="signInWithPassword">Entrar</button><button type="submit" class="btn2" value="signUp">Criar conta</button><button type="button" class="btn2" data-c="senha">Esqueci a senha</button></div></form><p class="mini" role="status">${esc(estado)}</p>`;
  el.innerHTML=`<section class="card cfg ct" aria-labelledby="ct-t"><h2 id="ct-t" aria-level="2">Conta e sincronização</h2>${corpo}<p class="mini ct-erro" role="alert"></p>${PRIVACIDADE}</section>`;
  const falha=t=>{const e=el.querySelector('.ct-erro');if(e)e.textContent=t};
  const tenta=async(f)=>{falha('');try{await f()}catch(e){falha(MSG[e.codigo]||'Não foi possível concluir. Tente de novo.')}};
  el.onclick=e=>{e.stopPropagation();const c=e.target.closest('[data-c]')?.dataset.c;
    if(c==='agora')sincroniza();else if(c==='sair')sai(false);
    else if(c==='apagar'){if(confirm('Apagar deste aparelho favoritos, diário e demais dados?'))sincroniza().then(()=>{if(/^Sincronizado/.test(estado))sai(true);else falha('Não apaguei: a sincronização falhou.')})}
    else if(c==='senha'){const email=el.querySelector('[name=email]').value.trim();if(!email)return falha('Digite seu e-mail primeiro.');tenta(async()=>{await auth('sendOobCode',{requestType:'PASSWORD_RESET',email});falha('Se houver uma conta, o link para trocar a senha foi enviado.')})}};
  const f=el.querySelector('#ct-f');
  if(f)f.onsubmit=e=>{e.preventDefault();const acao=e.submitter?.value||'signInWithPassword';
    if(acao==='signUp'&&!f.ok.checked)return falha('Marque a concordância para criar a conta.');
    tenta(()=>entra(acao,f.email.value.trim(),f.senha.value))};
  const x=el.querySelector('#ct-x');
  if(x)x.onsubmit=e=>{e.preventDefault();if(confirm('Excluir a conta? Isso não pode ser desfeito.'))tenta(async()=>{await exclui(x.senha.value);desenha()})};
}
window.LuxConta={monta(el){alvo=el;desenha()},junta};

if(typeof document!=='undefined'&&cfg()){
  addEventListener('DOMContentLoaded',()=>sessao&&sincroniza());
  document.addEventListener('visibilitychange',()=>sessao&&sincroniza());
  setInterval(()=>{if(sessao&&document.visibilityState==='visible'&&JSON.stringify(junta({},minhas(),{}))!==JSON.stringify(junta({},ler(BASE,{}),{})))sincroniza()},20000);
}
})();
