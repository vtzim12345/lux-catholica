// Gera assets/dados/*.json e assets/img/acervo a partir de uma cópia local do Novus AI.
// Uso (na raiz da Lux):  npm i --no-save esbuild && node tools/migrar-novus.js /caminho/do/novus
// Rode depois: node tools/montar.mjs
// Atenção: executa os módulos de conteúdo de src/demo; use só com um código do Novus em que você confia.
const fs=require('fs'),path=require('path'),vm=require('vm');
const LUX=path.resolve(__dirname,'..'),SRC=path.resolve(process.argv[2]||'');
if(!fs.existsSync(SRC+'/src/demo'))throw new Error('Informe a pasta do Novus (a que contém src/demo).');
const MODULOS=['oracoes','tercos','novenas','santos','institutos','fundadores','vocacao','historia','papas','liturgia','sacramentos','latim','formacao','videos','biblioteca','milagres','paginas','perguntas','acervo'];
const entrada=MODULOS.map(m=>`export * as ${m} from '@/demo/${m}';`).join('\n')+"\nexport * as dev from '@/lib/devocoes';export * as tipos from '@/lib/tipos';export * as rotina from '@/lib/rotina-textos';";
const bundle=require('esbuild').buildSync({stdin:{contents:entrada,resolveDir:SRC,loader:'ts'},bundle:true,format:'iife',globalName:'N',alias:{'@':SRC+'/src'},write:false,logLevel:'warning'}).outputFiles[0].text;
global.window={};require(LUX+'/assets/data.js');const D=window.DATA;
const ctx={console};vm.createContext(ctx);vm.runInContext(bundle+';globalThis.N=N',ctx);
const N=JSON.parse(JSON.stringify(ctx.N)),dev=ctx.N.dev;
const out=LUX+'/assets/dados';fs.mkdirSync(out,{recursive:true});
const W=(n,o)=>{const s=JSON.stringify(o);fs.writeFileSync(`${out}/${n}.json`,s);console.log(n,(s.length/1024|0)+'KB')};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

/* ORAÇÕES: Novus é a base; da Lux entram só as que não repetem título nem texto. */
const words=s=>new Set(norm(s).split(' ').filter(w=>w.length>3));
const sim=(a,b)=>{let i=0;for(const w of a)if(b.has(w))i++;return i/(a.size+b.size-i||1)};
const nov=N.oracoes.oracoes;const nb=nov.map(o=>[norm(o.title),words(o.body),o]);
const cats=N.oracoes.CATEGORIAS.map(c=>c.slice());
const slug=s=>norm(s).replace(/ /g,'-');
const LUXCAT={'Jaculatórias':'jaculatorias','Comunhão':'comunhao','Orações diversas':'diversas','Orações comuns':'comuns','Orações diárias':'diarias'};
for(const [n,s] of Object.entries(LUXCAT))cats.push([s,n,'Da coleção Lux']);
const usados=new Set(nov.map(o=>o.id));let dup=0;const extras=[];
D.ORA.forEach(([t,c,b])=>{const tn=norm(t),w=words(b);
  const hit=nb.find(([nt,nw])=>nt===tn||sim(w,nw)>=0.62);
  if(hit){dup++;const o=hit[2];o.extra=[...new Set([...(o.extra||[]),LUXCAT[c]])];return}
  let id=slug(t);while(usados.has(id))id+='-lux';usados.add(id);
  extras.push({id,title:t,category:LUXCAT[c],body:b.replace(/ — (?=\d+\. )/g,'\n'),source:'Coleção anterior da Lux Catholica (Meu Canto Católico, GPL-3.0).'})});
console.log('orações: repetidas',dup,'somadas da Lux',extras.length);
W('oracoes',{categorias:cats,lista:[...nov,...extras]});

/* TERÇOS e NOVENAS: a sequência de passos e a posição das contas usam a própria lógica do Novus. */
const tercos=N.tercos.tercos.map(t=>{const e=ctx.N.tercos.tercos.find(x=>x.id===t.id).structure;
  const passos=dev.passosDoTerco(e);const lugares=passos.map((_,i)=>dev.lugarDoPasso(passos,i));
  return {...t,passos:passos.map((p,i)=>({...p,lugar:lugares[i]})),pecas:dev.pecasDoTerco(e).map(p=>({...p,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10}))}});
W('devocoes',{tercos,novenas:N.novenas.novenas,categoriasNovena:N.dev.CATEGORIAS_NOVENA,sobreRosario:N.tercos.SOBRE_ROSARIO,fora:N.tercos.TERCOS_FORA});

/* SANTOS: fichas do Novus ligadas às da Lux (mesma pessoa = uma ficha só). */
const MAPA={'sao-jose':null,'sao-pedro':'São Pedro','sao-paulo':'São Paulo','santo-estevao':null,'sao-sebastiao':'Sebastião de Narbona','sao-bento':'Bento de Núrsia','santo-antonio':'António de Lisboa','sao-tomas-de-aquino':'Tomás de Aquino','santa-catarina-de-sena':'Catarina de Siena','sao-jose-de-anchieta':null,'sao-frei-galvao':'Frei Galvão','sao-joao-bosco':'Dom Bosco','santa-teresinha':'Santa Teresinha de Lisieux','santa-paulina':'Paulina do Coração Agonizante de Jesus','santa-dulce':'Irmã Dulce','sao-luis-de-montfort':null,'sao-bras':null,'sao-joao-evangelista':'São João Evangelista','santa-maria-madalena':'Santa Maria Madalena','santo-atanasio':'Santo Atanásio','santa-monica':'Santa Mônica','santo-agostinho':'Santo Agostinho','sao-jeronimo':'São Jerônimo','sao-lourenco':'São Lourenço'};
const santos=N.santos.santos.map(s=>{let lux;
  if(s.id in MAPA)lux=MAPA[s.id];else{const k=norm(s.name).replace(/^(sao|santa|santo) /,'');const m=D.SAN.filter(x=>norm(x[0]).replace(/^(sao|santa|santo) /,'')===k);lux=m.length===1?m[0][0]:null}
  if(lux&&!D.SAN.some(x=>x[0]===lux))throw new Error('santo Lux inexistente: '+lux);
  return {...s,lux}});
console.log('santos ligados',santos.filter(s=>s.lux).length,'novos',santos.filter(s=>!s.lux).map(s=>s.name).join(', '));
W('santos',{lista:santos,vocacoes:N.tipos.VOCACOES,reconhecimentos:N.tipos.RECONHECIMENTOS});

W('tradicao',{institutos:N.institutos.institutos,categorias:N.tipos.CATEGORIAS_INSTITUTO,ramos:N.tipos.RAMOS,papeis:N.tipos.PAPEIS_FUNDADOR,fundadores:N.fundadores.fundadores,origens:N.fundadores.ORIGENS,
 paginas:N.paginas.paginas,medalha:N.paginas.LETRAS_MEDALHA,regra:N.paginas.REGRA_BENTO,etapas:N.vocacao.ETAPAS_FORMACAO,perguntasVocacao:N.vocacao.PERGUNTAS_VOCACAO,procurar:N.vocacao.PROCURAR_COMUNIDADE});
W('historia',{periodos:N.historia.periodos,eventos:N.historia.eventos,certezas:N.tipos.CERTEZAS,milagres:N.milagres.milagres,documentacao:N.tipos.DOCUMENTACAO});
W('papas',{consulta:N.papas.PAPAS_CONSULTA,pontifices:N.papas.pontifices.map(p=>{const {perfil,questions,...r}=p;return r}),pontificados:N.papas.pontificados,documentos:N.papas.documentosPapais,tipos:N.tipos.TIPOS_DOCUMENTO_PAPAL});
W('liturgia',{tempos:N.liturgia.temposLiturgicos,celebracoes:N.liturgia.celebracoes,advento:N.liturgia.jornadaAdvento,novenaNatal:N.liturgia.novenaNatal,quaresma:N.liturgia.jornadaQuaresma,
 horas:N.paginas.HORAS,partes:N.paginas.PARTES_HORA,salmos:N.paginas.SALMOS_COMPLETAS,iglh:N.paginas.IGLH,sacramentos:N.sacramentos.sacramentos,grupos:N.tipos.GRUPOS_SACRAMENTO});
W('formacao',{cursos:N.formacao.cursos,trilhas:N.formacao.trilhas,categorias:N.formacao.categorias,videos:N.videos.cursosVideo,videosEm:N.videos.VERIFICADO_EM});
W('latim',{licoes:N.latim.licoesLatim,palavras:N.latim.palavrasLatinas,niveis:N.tipos.NIVEIS_LATIM});
W('estante',{documentos:N.biblioteca.documentos,secoes:N.biblioteca.SECOES_BIBLIOTECA,idiomas:N.biblioteca.IDIOMAS,guia:N.biblioteca.guiaCatecismo,passagens:N.biblioteca.guiaPassagens,perguntas:N.perguntas.perguntasFrequentes});
W('meudia',{versiculos:N.biblioteca.versiculosDoDia,reflexoes:N.biblioteca.reflexoes,porPeriodo:N.biblioteca.oracaoPorPeriodo,sugestoes:N.rotina.SUGESTOES_ATIVIDADE});

/* IMAGENS: só o necessário para mostrar e creditar. */
const imgOut=LUX+'/assets/img/acervo';fs.mkdirSync(imgOut,{recursive:true});
const imagens={},ligas={};let n=0;
for(const a of N.acervo.acervo){
  const big=`${SRC}/public/acervo/${a.id}.webp`,sm=`${SRC}/public/acervo/${a.id}-p.webp`;
  if(!fs.existsSync(big))continue;fs.copyFileSync(big,`${imgOut}/${a.id}.webp`);if(fs.existsSync(sm))fs.copyFileSync(sm,`${imgOut}/${a.id}-p.webp`);n++;
  imagens[a.id]={t:a.titulo,a:a.autor,d:a.data,l:a.licenca,lu:a.licencaUrl,o:a.origem,f:a.fotografo,alt:a.alt,leg:a.legenda,x:a.focoX,y:a.focoY,p:fs.existsSync(sm)?1:0};
  for(const l of a.ligacoes){const k=l.tipo+':'+l.id;(ligas[k]=ligas[k]||[])[l.papel==='galeria'?'push':'unshift'](a.id)}}
console.log('imagens',n);
W('imagens',{imagens,ligas});
