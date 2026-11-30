import page from './page.html';

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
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
