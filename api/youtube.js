// Intermediário da YouTube Data API: a chave fica na variável YT_API_KEY da Vercel, nunca no navegador.
// Cache na borda para poupar a cota diária (10.000 unidades; cada busca gasta 100, o resto gasta 1).
const CANAIS = {
  vaticano: { id: 'UCGYSq4b4DXmtK4jyq6r-FYg' },
  paulo: { handle: '@PadrePauloRicardo' },
  aparecida: { handle: '@tvaparecida' },
  cancaonova: { handle: '@cancaonova' }
};
const API = 'https://www.googleapis.com/youtube/v3/';

async function yt(caminho, p) {
  const r = await fetch(API + caminho + '?' + new URLSearchParams(p), { headers: { 'x-goog-api-key': process.env.YT_API_KEY } });
  const j = await r.json();
  if (!r.ok) throw Object.assign(new Error(j.error?.message || 'erro'), { motivo: j.error?.errors?.[0]?.reason, status: r.status });
  return j;
}
const miniatura = s => (s.thumbnails?.medium || s.thumbnails?.default || {}).url || '';
const video = (id, s) => ({ id, titulo: s.title, canal: s.videoOwnerChannelTitle || s.channelTitle, img: miniatura(s), data: (s.publishedAt || '').slice(0, 10) });
const daLista = async id => (await yt('playlistItems', { part: 'snippet', playlistId: id, maxResults: '48' })).items
  .filter(i => i.snippet.resourceId?.videoId && miniatura(i.snippet)).map(i => video(i.snippet.resourceId.videoId, i.snippet));

module.exports = async (req, res) => {
  const responde = (status, corpo, segundos) => {
    res.setHeader('Cache-Control', segundos ? `public, max-age=300, s-maxage=${segundos}` : 'no-store');
    res.status(status).json(corpo);
  };
  if (req.method !== 'GET') return responde(405, { erro: 'método' });
  const origem = req.headers['sec-fetch-site'];
  if (origem && origem !== 'same-origin' && origem !== 'none') return responde(403, { erro: 'origem' });
  if (!process.env.YT_API_KEY) return responde(503, { erro: 'sem-chave' });
  const q = req.query || {};
  try {
    if (q.modo === 'canal' && Object.hasOwn(CANAIS, q.id)) {
      const c = CANAIS[q.id];
      const d = (await yt('channels', { part: 'snippet,contentDetails', ...(c.id ? { id: c.id } : { forHandle: c.handle }) })).items?.[0];
      if (!d) return responde(404, { erro: 'canal' });
      const [videos, listas] = await Promise.all([
        daLista(d.contentDetails.relatedPlaylists.uploads),
        yt('playlists', { part: 'snippet,contentDetails', channelId: d.id, maxResults: '24' })
      ]);
      return responde(200, {
        canal: d.snippet.title, videos,
        series: listas.items.filter(l => l.contentDetails.itemCount).map(l => ({ id: l.id, titulo: l.snippet.title, total: l.contentDetails.itemCount, img: miniatura(l.snippet) }))
      }, 21600);
    }
    if (q.modo === 'serie' && /^[\w-]{10,60}$/.test(q.id || '')) return responde(200, { videos: await daLista(q.id) }, 21600);
    const termo = String(q.q || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (q.modo === 'busca' && termo.length >= 3 && termo.length <= 80) {
      const j = await yt('search', { part: 'snippet', type: 'video', q: termo, maxResults: '24', safeSearch: 'strict', videoEmbeddable: 'true', relevanceLanguage: 'pt', regionCode: 'BR' });
      return responde(200, { videos: j.items.map(i => video(i.id.videoId, i.snippet)) }, 86400);
    }
    if (q.modo === 'dia' && termo.length >= 3 && termo.length <= 80) {
      const j = await yt('search', { part: 'snippet', type: 'video', q: termo + ' católico significado', maxResults: '25', safeSearch: 'strict', videoEmbeddable: 'true', relevanceLanguage: 'pt', regionCode: 'BR' });
      const confiavel = /can[çc][ãa]o nova|vatican|paulo ricardo|aparecida|a12|shalom|cnbb|cl[ée]ofas|felipe aquino|evangelizar|rede vida|s[ée]culo 21/i;
      const todos = j.items.map(i => video(i.id.videoId, i.snippet));
      return responde(200, { videos: [...todos.filter(v => confiavel.test(v.canal)), ...todos.filter(v => !confiavel.test(v.canal))].slice(0, 4) }, 43200);
    }
    return responde(400, { erro: 'pedido' });
  } catch (e) {
    console.error('youtube', e.status, e.motivo, e.message);
    return responde(502, { erro: e.motivo === 'quotaExceeded' ? 'cota' : 'youtube' });
  }
};
