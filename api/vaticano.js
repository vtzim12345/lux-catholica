// Notícias (RSS oficial do Vatican News) e documentos recentes do Papa (vatican.va). Sem chave; cache na borda.
const UA = { 'User-Agent': 'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)' };
const FEEDS = { papa: 'papa', vaticano: 'vaticano', igreja: 'igreja' };
const PAPA = { slug: 'leo-xiv', nome: 'Leão XIV' };          // trocar aqui quando houver novo pontífice
const SITE = 'https://www.vatican.va';

async function texto(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.text();
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', ndash: '–', mdash: '—', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', hellip: '…', ordm: 'º', ordf: 'ª',
  aacute: 'á', agrave: 'à', acirc: 'â', atilde: 'ã', eacute: 'é', ecirc: 'ê', iacute: 'í', oacute: 'ó', ocirc: 'ô', otilde: 'õ', uacute: 'ú', ccedil: 'ç', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ccedil: 'Ç', Atilde: 'Ã' };
const entidades = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return ENT[e] ?? m;
  const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const limpo = s => entidades(entidades(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const corta = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
const campo = (item, t) => (item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '';

function noticias(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, i]) => {
    const data = new Date(limpo(campo(i, 'pubDate')));
    return { titulo: limpo(campo(i, 'title')), url: limpo(campo(i, 'link')), data: isNaN(data) ? '' : data.toISOString(), resumo: corta(limpo(campo(i, 'description')), 180) };
  }).filter(n => n.titulo && /^https:\/\/www\.vaticannews\.va\//.test(n.url)).slice(0, 25);
}

const MESES = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, giugno: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
function documentos(html, tipo) {
  const saida = [];
  for (const [, href, dentro] of html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const caminho = href.replace(/^https?:\/\/www\.vatican\.va/, '');
    if (!caminho.startsWith(`/content/${PAPA.slug}/pt/`) || !/\/documents\/[^"]+\.html$/.test(caminho)) continue;
    const titulo = limpo(dentro);
    if (titulo.length < 5) continue;                              // os links "PT", "EN" etc.
    const d = caminho.split('/').pop().match(/(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])/);
    saida.push({ tipo, titulo, url: SITE + caminho, data: d ? `${d[1]}-${d[2]}-${d[3]}` : '' });
  }
  return saida;
}
async function recentes() {
  const base = `${SITE}/content/${PAPA.slug}/pt/`, ano = new Date().getUTCFullYear(), anos = [ano, ano - 1];
  const paginas = [['Encíclica', 'encyclicals.index.html'], ['Exortação apostólica', 'apost_exhortations.index.html'], ['Carta apostólica', 'apost_letters.index.html'], ['Motu proprio', 'motu_proprio.index.html']];
  for (const a of anos) paginas.push(['Homilia', `homilies/${a}.index.html`], ['Mensagem', `messages/pont-messages/${a}.index.html`], ['Carta', `letters/${a}.index.html`], ['Angelus', `angelus/${a}.index.html`], ['Audiência', `audiences/${a}.index.html`]);
  // Os discursos são separados por mês: descobre os dois meses mais recentes.
  const meses = (await Promise.all(anos.map(a => texto(`${base}speeches/${a}.index.html`).then(h => [...h.matchAll(/speeches\/(20\d\d)\/([a-z]+)\.index\.html/g)].map(m => ({ a: +m[1], m: MESES[m[2]] || 0, nome: m[2] }))).catch(() => [])))).flat();
  const unicos = [...new Map(meses.map(m => [m.a * 100 + m.m, m])).entries()].sort((x, y) => y[0] - x[0]).slice(0, 2);
  for (const [, m] of unicos) paginas.push(['Discurso', `speeches/${m.a}/${m.nome}.index.html`]);
  const lidas = await Promise.allSettled(paginas.map(([t, p]) => texto(base + p).then(h => documentos(h, t))));
  const todos = [...new Map(lidas.flatMap(r => r.status === 'fulfilled' ? r.value : []).map(d => [d.url, d])).values()].sort((a, b) => b.data.localeCompare(a.data));
  const porTipo = {};
  return todos.filter(d => (porTipo[d.tipo] = (porTipo[d.tipo] || 0) + 1) <= 12);
}

module.exports = async (req, res) => {
  const responde = (status, corpo, segundos) => {
    res.setHeader('Cache-Control', segundos ? `public, max-age=300, s-maxage=${segundos}, stale-while-revalidate=86400` : 'no-store');
    res.status(status).json(corpo);
  };
  if (req.method !== 'GET') return responde(405, { erro: 'método' });
  const origem = req.headers['sec-fetch-site'];
  if (origem && origem !== 'same-origin' && origem !== 'none') return responde(403, { erro: 'origem' });
  const q = req.query || {};
  try {
    if (q.tipo === 'noticias' && Object.hasOwn(FEEDS, q.canal)) {
      const itens = noticias(await texto(`https://www.vaticannews.va/pt/${FEEDS[q.canal]}.rss.xml`));
      return itens.length ? responde(200, { itens, em: new Date().toISOString() }, 900) : responde(502, { erro: 'fonte' });
    }
    if (q.tipo === 'documentos') {
      const itens = await recentes();
      return itens.length ? responde(200, { itens, papa: PAPA.nome, fonte: `${SITE}/content/${PAPA.slug}/pt.html`, em: new Date().toISOString() }, 3600) : responde(502, { erro: 'fonte' });
    }
    return responde(400, { erro: 'pedido' });
  } catch (e) {
    console.error('vaticano', e.message);
    return responde(502, { erro: 'fonte' });
  }
};
module.exports.interno = { noticias, documentos };
