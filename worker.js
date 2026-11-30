import page from './page.html';

const COPILOT_MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct'];

// Founder only: the Supabase function checks the admin and returns the studio summary; Cloudflare AI answers through the AI binding.
async function copilot(request, env, sbUrl, sbKey) {
  const j = (o) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (!env.AI) return j({ error: 'The AI binding is not added yet. In Cloudflare open the wexali Worker, then Settings, Bindings, Add, choose Workers AI, name it AI, and Deploy.' });
  let b;
  try { b = await request.json(); } catch (e) { return j({ error: 'Bad request.' }); }
  const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-8)
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length) return j({ error: 'Ask a question first.' });
  const r = await fetch(sbUrl + '/functions/v1/wex-copilot', {
    method: 'POST',
    headers: { Authorization: request.headers.get('Authorization') || '', apikey: sbKey, 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'context', tab: String(b.tab || 'Overview').slice(0, 40) }),
  });
  const c = await r.json().catch(() => ({}));
  if (!c.system) return j({ error: r.status === 401 || r.status === 403 ? 'Please sign in as the founder to use the Copilot.' : (c.error || 'Could not read the studio summary.') });
  for (const m of COPILOT_MODELS) {
    try {
      const out = await env.AI.run(m, { messages: [{ role: 'system', content: c.system }, ...msgs], max_tokens: 700 });
      const t = out && (out.response || (out.result && out.result.response));
      if (t) return j({ reply: String(t).replace(/\s*[\u2014\u2013]\s*/g, ', ') });
    } catch (e) { /* try the next model */ }
  }
  return j({ error: 'Cloudflare AI did not answer. Try again in a moment.' });
}


export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (u.pathname === '/api/copilot' && request.method === 'POST') return copilot(request, env, env.SB_URL, env.SB_KEY);
    if (u.hostname.startsWith('www.')) {
      u.hostname = u.hostname.slice(4);
      return Response.redirect(u.toString(), 301);
    }
    const body = page
      .replace('__SITE__', env.SITE_URL)
      .replace('__SB_URL__', env.SB_URL)
      .replace('__SB_KEY__', env.SB_KEY);
    return new Response(body, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'cache-control': 'no-cache',
      },
    });
  },
};
