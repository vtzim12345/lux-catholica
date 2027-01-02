import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const app=read('assets/app.js');
const extract=(name,end)=>{
  const start=app.indexOf('const '+name+'=');
  assert.ok(start>=0);
  return Function(app.slice(start,app.indexOf(end,start))+';return '+name)();
};
const aparicoes=extract('AP','AP.forEach');
const milagres=extract('E','/* Onde');
const fotos=JSON.parse(read('tools/devocionais-fotos.json'));
const context={window:{}};
vm.runInNewContext(read('assets/devocionais-fotos.js'),context);
assert.equal(JSON.stringify(context.window.DEV_FOTOS),JSON.stringify(fotos));
for(const [grupo,nomes] of [
  ['aparicoes',aparicoes.map(a=>a[0])],
  ['milagres',milagres.map(e=>e.l)]
]){
  assert.deepEqual(Object.keys(fotos[grupo]).sort(),nomes.sort());
  for(const [nome,f] of Object.entries(fotos[grupo])){
    assert.ok(f.autor&&f.lic&&f.leg&&f.url.startsWith('https://commons.wikimedia.org/'),nome);
    if(f.pendente)assert.match(f.leg,/referência/i,'Arte ilustrativa sem identificação: '+nome);
    if(grupo==='aparicoes')assert.ok(['imagem','pintura','escultura','medalha'].includes(f.tipo),'Aparição deve mostrar a Virgem ou uma representação: '+nome);
    if(grupo==='milagres'&&f.tipo==='local')assert.match(f.leg,/local relacionado ao milagre/i,nome);
    if(f.tipo==='regiao')assert.match(f.leg,/regional/i,nome);
    const bytes=fs.readFileSync(path.join(root,f.src.slice(1)));
    assert.equal(bytes.toString('ascii',0,4),'RIFF',nome);
    assert.equal(bytes.toString('ascii',8,12),'WEBP',nome);
  }
}
assert.ok(read('index.html').indexOf('/assets/devocionais-fotos.js')<read('index.html').indexOf('/assets/app.js'));
console.log('Imagens e créditos de '+aparicoes.length+' aparições e '+milagres.length+' milagres validados.');
