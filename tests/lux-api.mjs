import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const route = require('../api/lux.js');

const call = (method, body = {}) => new Promise(resolve => {
  const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(n) { this.statusCode = n; return this; }, json(value) { resolve({ status: this.statusCode, headers: this.headers, body: value }); } };
  route({ method, body, headers: {}, query: {} }, res);
});

const oldFetch = globalThis.fetch, oldGemini = process.env.GEMINI_API_KEY, oldGroq = process.env.GROQ_API_KEY;
try {
  assert.equal((await call('GET')).status, 405);
  assert.equal((await call('PUT')).status, 405);
  assert.equal((await call('POST', { q: 'x' })).status, 400);
  process.env.GEMINI_API_KEY = 'test-only';
  process.env.GROQ_API_KEY = 'test-only';
  let sawGemini = false, sawGroq = false;
  globalThis.fetch = async url => {
    const value = String(url);
    if (value.includes('duckduckgo.com')) return { ok: true, text: async () => '' };
    if (value.includes('wikipedia.org')) return { ok: true, json: async () => ({ query: { search: [{ title: 'Catecismo da Igreja Católica', snippet: 'Fonte complementar' }] } }) };
    if (value.includes('generativelanguage.googleapis.com')) { sawGemini = true; return { ok: false, json: async () => ({ error: { message: '429 resource exhausted' } }) }; }
    if (value.includes('api.groq.com')) { sawGroq = true; return { ok: true, json: async () => ({ choices: [{ message: { content: 'Resposta fundamentada [1].' } }] }) }; }
    throw new Error('URL inesperada no teste');
  };
  const result = await call('POST', { q: 'Explique um tema católico', ia: 'gemini', hist: [] });
  assert.equal(result.status, 200);
  assert.equal(result.body.ia, 'groq');
  assert.match(result.body.texto, /\[1\]/);
  assert.ok(Array.isArray(result.body.fontes));
  assert.equal(sawGemini && sawGroq, true);
  console.log('Lux AI: validação de método e pergunta + fallback Gemini → Groq passaram.');
} finally {
  globalThis.fetch = oldFetch;
  if (oldGemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = oldGemini;
  if (oldGroq === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroq;
}
