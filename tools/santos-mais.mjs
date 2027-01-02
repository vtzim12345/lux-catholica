// Gera assets/santos-mais.js: papas santos e beatos sem ficha no catálogo (de papas.json) e outros santos (tools/novos-achados.json).
import fs from 'node:fs';
const rd=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),js=f=>JSON.parse(rd(f));
const window={};for(const f of ['extra','data','santos-img'])new Function('window',rd(`assets/${f}.js`))(window);
const D=window.DATA,extra=js('assets/dados/santos.json').lista,P=js('assets/dados/papas.json').pontifices,G=js('assets/dados/galeria.json'),IM=js('assets/dados/imagens.json'),N=js('tools/novos-achados.json');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tem=[...D.SAN.map(s=>s[0]),...extra.map(s=>s.name)].map(norm);
const linhas=[],img={};
for(const p of P){if(!/^(santo|beato)$/.test(p.recognition)||extra.some(e=>e.id===p.saintId))continue;
  const base=p.name.replace(/\s*\(.*\)/,''),curto=base.replace(/ Magno$/,''),v=norm(curto);
  const numerado=/ [IVX]+$/.test(curto);
  if(tem.some(x=>x===`papa ${v}`||x.startsWith(`${v}, papa`)||(numerado&&new RegExp(`^(papa |sao |santo |beato )?${v}($|,| magno)`).test(x))))continue;
  const nome=`${p.recognition==='beato'?'Beato':/^[AEIOUÉÍH]/i.test(base)?'Santo':'São'} ${base}, papa`;
  let t=p.summary+(p.biography?' '+p.biography.split('\n')[0]:'');if(t.length>600)t=t.slice(0,600).replace(/[^.!?]*$/,'').trim()||p.summary;
  linhas.push([nome,p.recognition==='beato'?'Beato':'Santo Papa',t,'',p.birthLabel||'',p.deathLabel||'','','Igreja Católica','','','','','ia']);
  const g=G.papas[p.id]?.img,id=IM.ligas['papa:'+p.id]?.[0],a=id&&IM.imagens[id];
  if(g)img[nome]=g;else if(a)img[nome]={src:`/assets/img/acervo/${id}.webp`,autor:a.a||a.t,lic:a.l,url:a.o}}
for(const s of N.santos){if(tem.includes(norm(s.nome)))continue;
  linhas.push([s.nome,s.tipo,s.resumo,s.festa,s.nasc,s.morte,'','Igreja Católica','','','',s.url]);if(s.img){const {src,autor,lic,url}=s.img;img[s.nome]={src,autor,lic,url}}}
Object.assign(img,js('tools/imagens-obras.json'));
fs.writeFileSync(new URL('../assets/santos-mais.js',import.meta.url),`// Gerado por tools/santos-mais.mjs. Papas santos e beatos (resumos escritos com IA) e outros santos (Wikipédia, CC BY-SA 4.0).
(()=>{const D=window.DATA,I=${JSON.stringify(img)};
D.SAN.push(...${JSON.stringify(linhas)});Object.assign(D.SCRED,I);
D.SAN.forEach(s=>{const x=I[s[0]];if(x){s[9]='wm:'+s[0];D.SIMG[s[9]]=x.src}})})();
`);
fs.appendFileSync(new URL('../assets/santos-mais.js',import.meta.url),gerarFotos());
console.log('acrescentados',linhas.length,'com imagem',Object.keys(img).length,'sem:',linhas.filter(l=>!img[l[0]]).map(l=>l[0]).join('; '))
import {gerarFotos} from './santos-fotos.mjs';
