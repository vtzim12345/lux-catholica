const PRIORITARIAS = ['vatican.va', 'vaticannews.va', 'cnbb.org.br', 'cancaonova.com', 'comshalom.org', 'a12.com'];
const limpar = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const urlSegura = s => { try { const u = new URL(s); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
const oficial = url => { try { const h = new URL(url).hostname.replace(/^www\./, ''); return PRIORITARIAS.some(d => h === d || h.endsWith('.' + d)); } catch { return false; } };

async function buscar(pergunta) {
  const buscarDuck = async q => {
    const params = new URLSearchParams({ q, kl: 'br-pt' });
    const html = await fetch('https://html.duckduckgo.com/html/?' + params, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LuxCatholica/1.0)' }, signal: AbortSignal.timeout(4500)
    }).then(r => r.ok ? r.text() : '');
    const fontes = [];
    for (const m of html.matchAll(/<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)) {
      let link = urlSegura(m[1]);
      try { const parsed = new URL(link); if (parsed.hostname.endsWith('duckduckgo.com')) link = urlSegura(parsed.searchParams.get('uddg')); } catch { link = ''; }
      if (!link || fontes.some(f => f.url === link)) continue;
      fontes.push({ titulo: limpar(m[2]), trecho: limpar(m[3]), url: link, catolica: oficial(link) });
      if (fontes.length >= 6) break;
    }
    return fontes;
  };
  try {
    const primeiro = await buscarDuck(`${pergunta} site:vatican.va OR site:vaticannews.va OR site:cnbb.org.br OR site:cancaonova.com OR site:comshalom.org OR site:a12.com`);
    if (primeiro.length) return primeiro;
    const gerais = await buscarDuck(pergunta);
    if (gerais.length) return gerais;
  } catch {}
  try {
    const r = await fetch('https://pt.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=5&srsearch=' + encodeURIComponent(pergunta), { signal: AbortSignal.timeout(4500) });
    if (!r.ok) return [];
    const j = await r.json();
    return (j.query?.search || []).map(x => ({ titulo: limpar(x.title), trecho: limpar(x.snippet), url: 'https://pt.wikipedia.org/wiki/' + encodeURIComponent(x.title.replace(/ /g, '_')), catolica: false }));
  } catch { return []; }
}

const instrucao = `Você é a Lux AI, assistente de um acervo católico independente. Responda em português claro e organizado. Fundamente fatos nas fontes fornecidas e use citações [1], [2] etc. Nunca invente fontes, URLs, documentos ou citações. Separe com clareza doutrina oficial quando uma fonte eclesial oficial a sustenta, tradição, opiniões teológicas e interpretações. Não apresente opinião ou fonte complementar como doutrina oficial. Se as fontes não bastarem, diga isso e sugira consultar o Catecismo, um documento magisterial ou um sacerdote. Não peça nem exponha dados pessoais ou confissões.`;
const jsonFetch = async (url, options, timeout = 8500) => {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String(j.error?.message || r.status));
  return j;
};
const listaFontes = xs => xs.map((f, i) => `[${i + 1}] ${f.titulo} — ${new URL(f.url).hostname}: ${f.trecho} (${f.url})`).join('\n');

async function gemini(q, hist, fontes) {
  if (!process.env.GEMINI_API_KEY) throw new Error('Gemini sem chave');
  const modelo = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const data = await jsonFetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: instrucao }] },
      contents: [...hist.map(x => ({ ...x, role: x.role === 'assistant' ? 'model' : 'user' })), { role: 'user', parts: [{ text: `Fontes pesquisadas:\n${listaFontes(fontes)}\n\nPergunta: ${q}` }] }],
      tools: [{ google_search: {} }], generationConfig: { temperature: 0.25, maxOutputTokens: 1300 }
    })
  });
  const candidato = data.candidates?.[0], texto = candidato?.content?.parts?.map(p => p.text || '').join('').trim();
  const grounded = (candidato?.groundingMetadata?.groundingChunks || []).map(x => ({ titulo: limpar(x.web?.title), url: urlSegura(x.web?.uri), catolica: oficial(x.web?.uri || '') })).filter(x => x.titulo && x.url);
  if (!texto) throw new Error('Gemini sem resposta');
  return { texto, fontes: grounded, ia: 'gemini' };
}
async function groq(q, hist, fontes) {
  if (!process.env.GROQ_API_KEY) throw new Error('Groq sem chave');
  const conversa = hist.map(x => ({ role: x.role, content: x.content }));
  conversa.push({ role: 'user', content: `Fontes pesquisadas (cite somente estas; não crie referências):\n${listaFontes(fontes)}\n\nPergunta: ${q}` });
  const data = await jsonFetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', temperature: 0.25, max_tokens: 1300, messages: [{ role: 'system', content: instrucao }, ...conversa] })
  });
  const texto = data.choices?.[0]?.message?.content?.trim();
  if (!texto) throw new Error('Groq sem resposta');
  return { texto, fontes, ia: 'groq' };
}
const erroPublico = e => /429|quota|rate|resource_exhausted/i.test(e.message) ? 'calma' : 'ia';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ erro: 'pergunta' }); }
  const q = String(req.body?.q || '').trim();
  if (q.length < 3 || q.length > 500) return res.status(400).json({ erro: 'pergunta' });
  const hist = Array.isArray(req.body?.hist) ? req.body.hist.slice(-4).map(x => ({ role: x?.role === 'assistant' ? 'assistant' : 'user', content: String(x?.content || '').slice(0, 1200) })) : [];
  const fontes = await buscar(q);
  const selecionada = req.body?.ia === 'groq' ? 'groq' : 'gemini';
  const provedores = selecionada === 'gemini' ? [gemini, groq] : [groq, gemini];
  let ultima = null;
  for (const provedor of provedores) {
    try {
      const resultado = await provedor(q, hist, fontes);
      if (resultado.fontes.length) return res.status(200).json({ ...resultado, fontes: resultado.fontes.slice(0, 6) });
      if (fontes.length) return res.status(200).json({ ...resultado, fontes: fontes.slice(0, 6) });
      return res.status(200).json({ ...resultado, fontes: [] });
    } catch (e) { ultima = e; console.warn('Lux AI provider falhou:', e.message); }
  }
  const status = ultima ? erroPublico(ultima) : (fontes.length ? 'ia' : 'rede');
  return res.status(503).json({ erro: status });
};
