// Leitura do dia: título e referências vêm da Canção Nova (sempre os atuais do site);
// o texto vem da Bíblia do próprio Lux (Pe. Matos Soares, domínio público).
const BIBLIA = require('../assets/biblia.json');
const SIGLAS = BIBLIA.map(l => l[1]);
// Entidades HTML com nome (a página escreve "Respons&oacute;rio").
const MARCA = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308', cedil: '\u0327' };
const PONTUA = { nbsp: ' ', amp: '&', ndash: '–', mdash: '—', quot: '"', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', hellip: '…', ordm: 'º', ordf: 'ª' };
const entidades = s => s.replace(/&([a-zA-Z])(acute|grave|circ|tilde|uml|cedil);/g, (m, l, k) => (l + MARCA[k]).normalize('NFC'))
  .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
  .replace(/&([a-z]+);/g, (m, n) => PONTUA[n] ?? m);
const simples = h => entidades(String(h).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

// "3,3-7.14-17a" ou "15,1-6;21,1-3" ou "18,1–19,42" → versículos da Bíblia local.
function versos(sigla, trechos) {
  const i = SIGLAS.indexOf(sigla);
  if (i < 0) return [];
  const caps = BIBLIA[i][3], out = [];
  let cap = 0;
  const junta = (c, de, ate) => { for (let v = de; v <= Math.min(ate, caps[c - 1]?.length || 0); v++) out.push({ c, v, t: caps[c - 1][v - 1] }); };
  for (let parte of trechos.replace(/[a-z]|\s/g, '').split(';')) {
    const m = parte.match(/^(\d+),(.*)$/);
    if (m) { cap = +m[1]; parte = m[2]; }
    if (!cap) cap = caps.length === 1 ? 1 : 0;
    const longo = parte.match(/^(\d+)[-–—](\d+),(\d+)$/);
    if (longo) { const [, de, c2, ate] = longo.map(Number); junta(cap, de, 999); for (let c = cap + 1; c < c2; c++) junta(c, 1, 999); junta(c2, 1, ate); continue; }
    for (const f of parte.split('.')) { const r = f.match(/^(\d+)(?:[-–—](\d+))?/); if (r && cap) junta(cap, +r[1], +(r[2] || r[1])); }
  }
  return out;
}

function referencias(texto) {
  const achados = [];
  const re = /(Primeira Leitura|Segunda Leitura|Terceira Leitura|Evangelho)\s*\(\s*((?:[1-3]\s?)?[A-ZÀ-Ú][a-zà-ú]{0,4})\.?\s*(\d[^()]{0,60}?)\)|(Responsório)\s+S[lI]\s*(\d+)(?:\s*\(\d+\))?\s*[,.]?\s*([\d][\da-z.\-–—;, ]{0,60})/g;
  for (const m of texto.matchAll(re)) {
    const tipo = m[1] || 'Salmo', sigla = m[4] ? 'Sl' : m[2].replace(/\s/g, ''), trechos = m[4] ? `${m[5]},${m[6]}` : m[3];
    const ref = `${sigla} ${trechos.trim().replace(/[.,;]+$/, '')}`;
    if (!achados.some(a => a.ref === ref) && SIGLAS.includes(sigla)) achados.push({ tipo, ref, versos: versos(sigla, trechos) });
  }
  return achados;
}

const BASE = 'https://liturgia.cancaonova.com/pb/';
async function pagina(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LuxCatholica/1.0; +https://lux-catholica-y94o.vercel.app)' }, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error('cancaonova ' + r.status);
  return r.text();
}
// O endereço de cada dia muda com o nome da celebração: vem do calendário do mês.
function linkDoDia(html, a, m, d) {
  for (const x of html.matchAll(/href=["'](https:\/\/liturgia\.cancaonova\.com\/pb\/liturgia\/[a-z0-9-]+\/\?[^"']+)["']/g)) {
    const u = x[1].replace(/&#0?38;|&amp;/g, '&'), q = new URL(u).searchParams;
    if (+q.get('sDia') === d && +q.get('sMes') === m && +q.get('sAno') === a) return u;
  }
  return null;
}
const hojeNoBrasil = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

async function leituraDe(data) {
  const [a, m, d] = data.split('-').map(Number);
  let url = BASE, html;
  if (data !== hojeNoBrasil()) {
    url = linkDoDia(await pagina(`${BASE}liturgia/?sDia=${d}&sMes=${m}&sAno=${a}`), a, m, d);
    if (!url) return { data, titulo: '', url: BASE, leituras: [] };
  }
  html = await pagina(url);
  const h1 = html.match(/<h1[^>]*class="[^"]*entry-title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title>([\s\S]*?)<\/title>/i);
  const titulo = simples(h1?.[1] || '').replace(/\s*[-|–]\s*(Liturgia Diária|Canção Nova).*$/i, '').trim();
  return { data, titulo, url, leituras: referencias(simples(html)) };
}
const dataValida = s => /^20(2[6-9]|30)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s || '');
module.exports = { leituraDe, referencias, versos, dataValida };
