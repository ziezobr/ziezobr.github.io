/* ZIEZO STREAM: compatibilidade de chamadas legadas encaminhadas ao
   backend próprio (Cloudflare), sem mudar layout nem comportamento. */
(() => {
'use strict';
const BACKEND = 'https://ziezo-backend-proprio.henzonline007.workers.dev';
const SESSION_KEY = 'ziezo-session';
const origFetch = window.fetch.bind(window);
const jsonRes = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const stored = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
const saveSession = (token, user) => { try { localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user })); } catch {} };
const clearSession = () => { try { localStorage.removeItem(SESSION_KEY); } catch {} };
const sessionShape = (token, user) => ({
  access_token: token, refresh_token: 'ziezo-backend', token_type: 'bearer',
  expires_in: 604800, expires_at: Math.floor(Date.now() / 1000) + 604800,
  user: { id: user.id, email: user.email, aud: 'authenticated', role: 'authenticated',
    user_metadata: { display_name: user.name || user.email.split('@')[0] }, app_metadata: { provider: 'email' } },
});
async function backend(path, opts = {}) {
  const s = stored();
  return origFetch(BACKEND + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(s?.token ? { Authorization: 'Bearer ' + s.token } : {}), ...(opts.headers || {}) } });
}
async function authCall(path, body, name) {
  const res = await origFetch(BACKEND + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return jsonRes({ error: 'invalid_grant', error_description: data.erro || 'E-mail ou senha incorretos.' }, res.status === 429 ? 429 : 400);
  const user = { id: data.user.id, email: data.user.email, name: name || data.user.name || data.user.email.split('@')[0] };
  saveSession(data.token, user);
  return jsonRes(sessionShape(data.token, user));
}
window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  if (!url.includes('ziezo-backend-proprio.henzonline007.workers.dev')) return origFetch(input, init);
  const u = new URL(url);
  const method = (init.method || (typeof input !== 'string' ? input.method : 'GET') || 'GET').toUpperCase();
  let body = {};
  try { body = typeof init.body === 'string' ? JSON.parse(init.body) : {}; } catch {}
  // ---- Auth
  if (u.pathname.startsWith('/auth/v1/token')) {
    if (u.searchParams.get('grant_type') === 'refresh_token') {
      const s = stored();
      if (!s?.token) return jsonRes({ error: 'invalid_grant', error_description: 'Sessão expirada.' }, 400);
      return jsonRes(sessionShape(s.token, s.user));
    }
    return authCall('/auth/login', { email: body.email, password: body.password });
  }
  if (u.pathname.startsWith('/auth/v1/signup')) {
    return authCall('/auth/signup', { email: body.email, password: body.password }, body.data?.display_name);
  }
  if (u.pathname.startsWith('/auth/v1/logout')) { clearSession(); return new Response(null, { status: 204 }); }
  if (u.pathname.startsWith('/auth/v1/recover')) {
    return jsonRes({ error: 'recover_unavailable', error_description: 'A recuperação por e-mail está sendo preparada. Fale com a ZIEZO pelo WhatsApp.' }, 400);
  }
  if (u.pathname.startsWith('/auth/v1/user')) {
    const s = stored();
    if (!s?.token) return jsonRes({ error: 'not_authenticated' }, 401);
    if (method === 'PUT' && body.password) {
      const res = await backend('/auth/set-password', { method: 'POST', body: JSON.stringify({ new_password: body.password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return jsonRes({ error: 'password_update_failed', error_description: data.erro || 'Não foi possível trocar a senha.' }, 400);
      if (data.token) saveSession(data.token, s.user);
    }
    return jsonRes(sessionShape(s.token, s.user).user);
  }
  // ---- Edge Function ziezo-api -> /api do backend (mesmo envelope)
  if (u.pathname.startsWith('/functions/v1/ziezo-api')) {
    let res = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
    try {
      const q = (body?.query?.query || body?.query?.q || body?.query?.search || body?.q || body?.search || '').trim();
      if (res.ok && q && (!body?.query?.action || body.query.action === 'browse')) {
        const data = await res.clone().json().catch(() => null);
        if (data && Array.isArray(data.items) && data.items.length === 0) {
          const alias = {'garota fofoqueira':'gossip girl','fofoqueira':'gossip girl'};
          const alt = alias[q.toLowerCase()] || q.split(' ')[0];
          if (alt && alt.toLowerCase() !== q.toLowerCase()) {
            if(body.query)body.query.query = alt; if(body.q)body.q=alt; if(body.search)body.search=alt;
            const retry = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
            if (retry.ok) res = retry;
          }
        }
      }
      if (res.status === 404 && body?.query?.action === 'details') {
        body.query.type = body.query.type === 'tv' ? 'movie' : 'tv';
        const retry = await backend('/api', { method: 'POST', body: JSON.stringify(body) });
        if (retry.ok) res = retry;
      }
    } catch {}
    return res;
  }
  // ---- REST: account_state
  if (u.pathname.startsWith('/rest/v1/ziezo_account_state')) {
    const s = stored();
    if (!s?.token) return jsonRes({ message: 'Entre na sua conta.' }, 401);
    if (method === 'GET') {
      const res = await backend('/account-state');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return jsonRes({ message: 'Não foi possível carregar.' }, res.status);
      return jsonRes(data.payload ? [{ payload: data.payload, revision: 0 }] : []);
    }
    const payload = Array.isArray(body) ? body[0]?.payload : body.payload;
    const res = await backend('/account-state', { method: 'PUT', body: JSON.stringify({ payload }) });
    if (!res.ok) return jsonRes({ message: 'Não foi possível salvar.' }, res.status);
    return jsonRes([{ revision: 1 }], method === 'POST' ? 201 : 200);
  }
  // ---- REST: avaliações (scripts antigos)
  if (u.pathname.startsWith('/rest/v1/ziezo_stream_reviews')) {
    const res = await backend('/reviews/mine');
    const data = await res.json().catch(() => ({}));
    return jsonRes(data.review ? [data.review] : []);
  }
  if (u.pathname.startsWith('/rest/v1/rpc/ziezo_stream_public_reviews')) {
    return backend('/reviews/public');
  }
  if (u.pathname.startsWith('/rest/v1/rpc/ziezo_save_stream_review')) {
    return backend('/reviews', { method: 'POST', body: JSON.stringify({
      stars: body.p_stars, comment: body.p_comment, recommendation_kind: body.p_kind,
      recommendation: body.p_recommendation, public: body.p_public !== false }) });
  }
  return origFetch(input, init);
};
})();
