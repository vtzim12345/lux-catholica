import {readFileSync} from 'node:fs';

// Imagens locais e créditos do Wikimedia Commons.
export function gerarFotos(){
  const dados=JSON.parse(readFileSync(new URL('./santos-fotos.json',import.meta.url),'utf8'));
  return `
// Fotografias e pinturas com créditos no Wikimedia Commons.
(()=>{const D=window.DATA,I=${JSON.stringify(dados)};D.SAN.forEach(s=>{const x=I[s[0]];if(x&&!(s[9]&&D.SIMG[s[9]])){s[9]='wm:'+s[0];D.SIMG[s[9]]=x.src;D.SCRED[s[0]]=x}})})();
`;
}
