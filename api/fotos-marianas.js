// Fotos livres das aparições marianas: imagens dos artigos da Wikipédia, completadas pela busca na Wikimedia Commons.
const UA = { 'User-Agent': 'LuxCatholica/1.0 (https://github.com/vtzim12345/lux-catholica)' };
const AP = {
  'Nossa Senhora de Guadalupe': ['Our Lady of Guadalupe', 'Basilica of Our Lady of Guadalupe Mexico', /guadalup|tepeyac/i],
  'Nossa Senhora de Laus': ['Our Lady of Laus', 'Notre-Dame du Laus sanctuaire', /\blaus\b/i],
  'Nossa Senhora da Medalha Milagrosa': ['Miraculous Medal', 'Chapelle de la Médaille Miraculeuse rue du Bac', /miraculous|miraculeuse|milagrosa|rue du bac|labour/i],
  'Nossa Senhora de La Salette': ['Our Lady of La Salette', 'Sanctuaire Notre-Dame de La Salette', /salette/i],
  'Nossa Senhora de Lourdes': ['Sanctuary of Our Lady of Lourdes', 'Lourdes grotte de Massabielle', /lourdes|massabielle/i],
  'Nossa Senhora de Champion': ['National Shrine of Our Lady of Champion', 'Shrine of Our Lady of Good Help Champion Wisconsin', /champion|good help|adele brise/i],
  'Nossa Senhora de Pontmain': ['Our Lady of Pontmain', 'Basilique Notre-Dame de Pontmain', /pontmain/i],
  'Nossa Senhora de Knock': ['Knock Shrine', 'Knock Shrine Ireland', /\bknock\b/i],
  'Nossa Senhora de Fátima': ['Sanctuary of Fátima', 'Santuário de Fátima', /f[aá]tima|cova da iria/i],
  'Nossa Senhora do Coração de Ouro': ['Our Lady of Beauraing', 'Sanctuaire de Beauraing', /beauraing/i],
  'Nossa Senhora dos Pobres': ['Our Lady of Banneux', 'Banneux sanctuaire Notre-Dame', /banneux/i],
  'Nossa Senhora de Akita': ['Our Lady of Akita', 'Seitai Hoshikai Akita Our Lady', /akita|seitai|yuzawadai/i],
  'Nossa Senhora de Kibeho': ['Our Lady of Kibeho', 'Kibeho', /kibeho|nyaruguru/i]
};
const FORA = /\b(map|carte|locator|icon|logo|flag|coat of arms|blason|signature|symbol|wiki\w*|commons|ambox|question|edit|portal|disambig|plan)\b|\.svg$/i;
const LIVRE = /^(public domain|pd|cc0|cc[ -]by([ -]sa)?[ -]?\d)/i;
const semTags = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

function filtrar(paginas, tema) {
  return paginas.flatMap(p => {
    const i = p.imageinfo?.[0];
    if (!i || !/^image\/(jpeg|png)$/.test(i.mime) || i.width < 400 || i.height < 300) return [];
    const nome = p.title.replace(/^[^:]+:/, '').replace(/_/g, ' '), m = i.extmetadata || {}, lic = semTags(m.LicenseShortName?.value);
    if (!tema.test(nome) || FORA.test(nome) || !LIVRE.test(lic) || /\bN[CD]\b/i.test(lic)) return [];
    if (!/^https:\/\/upload\.wikimedia\.org\//.test(i.thumburl || '') || !/^https:\/\/commons\.wikimedia\.org\//.test(i.descriptionurl || '')) return [];
    return [{ src: i.thumburl, autor: semTags(m.Artist?.value).slice(0, 80) || 'Autor não indicado', lic, url: i.descriptionurl, titulo: nome.replace(/\.\w+$/, '').slice(0, 100) }];
  });
}
async function consulta(host, params) {
  const r = await fetch(`https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName', ...params }), { headers: UA, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('http ' + r.status);
  return (await r.json()).query?.pages || [];
}

module.exports = async (req, res) => {
  const responde = (status, corpo, segundos) => {
    res.setHeader('Cache-Control', segundos ? `public, max-age=86400, s-maxage=${segundos}` : 'no-store');
    res.status(status).json(corpo);
  };
  if (req.method !== 'GET') return responde(405, { erro: 'método' });
  const origem = req.headers['sec-fetch-site'];
  if (origem && origem !== 'same-origin' && origem !== 'none') return responde(403, { erro: 'origem' });
  const n = String((req.query || {}).n || '');
  if (!Object.hasOwn(AP, n)) return responde(404, { erro: 'aparição' });
  const [artigo, busca, tema] = AP[n];
  const [a, b] = await Promise.allSettled([
    consulta('en.wikipedia.org', { generator: 'images', titles: artigo, gimlimit: '50', redirects: '1' }),
    consulta('commons.wikimedia.org', { generator: 'search', gsrsearch: busca + ' filetype:bitmap', gsrnamespace: '6', gsrlimit: '20' })
  ]);
  const lista = r => r.status === 'fulfilled' ? filtrar(r.value, tema) : [];
  const fotos = [...new Map([...lista(a), ...lista(b).sort((x, y) => x.titulo.localeCompare(y.titulo))].map(f => [f.url, f])).values()].slice(0, 12);
  if (!fotos.length) return responde(502, { erro: 'fonte' });
  return responde(200, { fotos }, 604800);
};
module.exports.interno = { filtrar };
