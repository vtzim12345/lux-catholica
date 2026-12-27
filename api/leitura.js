module.exports = async (req, res) => {
  if (process.env.VERCEL_ENV !== 'preview') return res.status(404).end();
  const H = { 'User-Agent': 'Mozilla/5.0 (compatible; LuxCatholica/1.0)' }, B = 'https://liturgia.cancaonova.com/pb/', q = 'sDia=28&sMes=12&sAno=2026';
  const out = {};
  for (const u of [B, B + '?' + q, B + 'liturgia/x/?' + q, B + 'liturgia/?' + q, 'https://liturgia.cancaonova.com/wp-json/', B + 'wp-json/wp/v2/types']) {
    try {
      const r = await fetch(u, { headers: H, redirect: 'follow' }), t = await r.text();
      out[u] = { s: r.status, final: r.url, h1: (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]?.replace(/<[^>]*>/g, '').trim().slice(0, 90), links: [...new Set(t.match(/https?:\/\/liturgia\.cancaonova\.com\/pb\/[^"'\s<>]*(sDia|liturgia)[^"'\s<>]*/g) || [])].slice(0, 12), extra: u.includes('wp-json') ? t.slice(0, 600) : (t.match(/.{0,100}(sDia|admin-ajax|data-ano|wp-calendar).{0,100}/g) || []).slice(0, 5) };
    } catch (e) { out[u] = e.message; }
  }
  res.status(200).json(out);
};
