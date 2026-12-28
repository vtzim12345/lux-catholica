module.exports = async (req, res) => {
  const g = u => fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LuxCatholica/1.0)' } }).then(r => r.text());
  const s = await g('https://liturgia.cancaonova.com/pb/liturgia/os-santos-inocentes-martires-festa-segunda-feira/?sDia=28&sMes=12&sAno=2026');
  const j = await g('https://liturgia.cancaonova.com/pb/liturgia/?sDia=6&sMes=1&sAno=2027');
  const links = [...j.matchAll(/href=["']([^"']*sDia=[^"']*)["']/g)].map(m => m[1]);
  res.json({ salmo: [...s.matchAll(/Respons/g)].map(m => s.slice(m.index - 80, m.index + 220)), n: links.length, links: links.slice(0, 6).concat(links.slice(-6)) });
};
