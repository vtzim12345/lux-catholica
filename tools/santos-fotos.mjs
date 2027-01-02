// Fotografias e pinturas selecionadas no Wikimedia Commons.
import {createHash} from 'node:crypto';
const fotos=[
  [
    "Anna Maria Rubatto",
    "Anna Maria Rubatto.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Anna Schäffer",
    "Anna Schäffer.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Callisto Caravario",
    "Callisto Caravario (1903-1930).jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Charles de Foucauld",
    "St Charles de Foucauld.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Clélia Barbieri",
    "Clelia Barbieri.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Elena Guerra",
    "Guerra Elena.png",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Ludwik Pius Bartosik",
    "BŁ o Ludwik Pius Bartosik.png",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Luigi Versiglia",
    "Luigi Versiglia (1873-1930).jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Marie-Eugénie de Jésus",
    "Marie Eugénie de Jésus Milleret de Brou.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Marie-Léonie Paradis",
    "Marie-Léonie Paradis.jpg",
    "Centre Marie-Léonie Paradis",
    "Domínio público"
  ],
  [
    "Pauline Martin",
    "Pauline Martin jeune fille.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Benito Menni",
    "Benedeto-menni.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Cristóvão de Magalhães",
    "Cristobal.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Irmãos Massabki",
    "Martyrs of Damascus.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Jacques Berthieu",
    "Jacques Berthieu (1838-1896).jpg",
    "Grentidez",
    "CC0 1.0"
  ],
  [
    "Mariam Baouardy",
    "Mirjam Abbelin 4.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Santa Regina",
    "(Castres) Sainte Régine d'Alésia par Francisco Pacheco - Musée Goya.jpg",
    "Francisco Pacheco / Didier Descouens",
    "CC BY-SA 4.0"
  ],
  [
    "Santo Hilarião",
    "Giusto fiammingo saint hilarion.jpg",
    "Giusto Fiammingo",
    "Domínio público"
  ],
  [
    "São Tiago das Marcas",
    "Francisco de Zurbaran James of the Marches.JPG",
    "Francisco de Zurbarán",
    "Domínio público"
  ],
  [
    "São Donato de Arezzo",
    "Attributed to Leonardo da Vinci and Lorenzo di Credi A Miracle of Saint Donatus of Arezzo 1475-1479.jpg",
    "Leonardo da Vinci e Lorenzo di Credi (atribuição)",
    "Domínio público"
  ],
  [
    "Euplúsio",
    "Mosaic of Saint Euplos of Catania at the Daphni Monastery.jpg",
    "Autor desconhecido",
    "Domínio público"
  ],
  [
    "Isabel da Trindade",
    "Visage d'Elisabeth de la Trinité.jpg",
    "Willuconquer",
    "CC BY-SA 3.0"
  ],
  [
    "São Nicolau Tavelić e Companheiros",
    "Sveti Nikola Tavelić.jpg",
    "Roberta F.",
    "CC BY-SA 3.0"
  ],
  [
    "Maria do Monte Carmelo",
    "SaintMaríadelCarmenSallésBarangueras.jpg",
    "Fotógrafo desconhecido",
    "Domínio público"
  ]
];
export function gerarFotos(){
  const dados=Object.fromEntries(fotos.map(([nome,arquivo,autor,lic])=>{
    const f=arquivo.replace(/ /g,'_'),h=createHash('md5').update(f).digest('hex');
    const src='https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h.slice(0,2)+'/'+encodeURIComponent(f);
    const url='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f);
    return [nome,{src,autor,lic,url}];
  }));
  return `\n// Fotografias e pinturas com créditos no Wikimedia Commons.\n(()=>{const D=window.DATA,I=${JSON.stringify(dados)};D.SAN.forEach(s=>{const x=I[s[0]];if(x&&!(s[9]&&D.SIMG[s[9]])){s[9]='wm:'+s[0];D.SIMG[s[9]]=x.src;D.SCRED[s[0]]=x}})})();\n`;
}

