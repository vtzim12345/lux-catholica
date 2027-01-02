import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=JSON.parse(read('tools/santos-fotos.json'));
const ctx={window:{}};
vm.createContext(ctx);
for(const name of ['data','santos-img','santos-mais'])vm.runInContext(read('assets/'+name+'.js'),ctx);
const data=ctx.window.DATA;
for(const [name,credit] of Object.entries(manifest)){
  assert.notEqual(credit.tipo,'contexto','Imagem de lugar não permitida: '+name);
  const saint=data.SAN.find(s=>s[0]===name);
  assert.ok(saint,'Ficha ausente: '+name);
  assert.equal(data.SIMG[saint[9]],credit.src,'Imagem não associada: '+name);
  assert.ok(fs.statSync(path.join(root,credit.src.slice(1))).size>0,'Arquivo vazio: '+name);
  assert.ok(credit.autor&&credit.lic&&credit.url.startsWith('https://commons.wikimedia.org/'),'Crédito incompleto: '+name);
}
assert.deepEqual(Array.from(data.SAN).filter(s=>!s[9]||!data.SIMG[s[9]]).map(s=>s[0]),[],'Há fichas de santos sem imagem.');
console.log(Object.keys(manifest).length+' imagens locais de santos validadas.');
