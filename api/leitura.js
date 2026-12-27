const { leituraDe, dataValida } = require('./_leitura');
module.exports = async (req, res) => {
  const data = req.query?.data;
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' || !dataValida(data)) return res.status(400).json({ erro: 'data' });
  try {
    const l = await leituraDe(data);
    if (!l.leituras.length) return res.status(502).json({ erro: 'sem-leituras', url: l.url });
    // Meia hora de cache: o que mudar na Canção Nova aparece aqui em seguida.
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800');
    return res.status(200).json(l);
  } catch (e) {
    console.error('leitura', e.message);
    return res.status(502).json({ erro: 'fonte' });
  }
};
