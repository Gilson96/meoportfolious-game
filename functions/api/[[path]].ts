// Cloudflare Pages Function: proxies /api/* to the Laravel backend (replaces the Netlify redirect),
// so the browser only talks to this site and no CORS setup is needed.
const BACKEND = "https://meoportfolious-backend-production-ojb8n3.laravel.cloud";

export const onRequest: PagesFunction = async ({ request }) => {
  const url = new URL(request.url);
  return fetch(new Request(BACKEND + url.pathname + url.search, request));
};
