import fs from 'node:fs';
import path from 'node:path';

export function gerarDevocionais(root) {
  const dados=JSON.parse(fs.readFileSync(path.join(root,'tools/devocionais-fotos.json'),'utf8'));
  fs.writeFileSync(path.join(root,'assets/devocionais-fotos.js'),
    'window.DEV_FOTOS='+JSON.stringify(dados)+';\n');
}
