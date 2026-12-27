// Cloudflare serve da solo i file di public/. Qui arrivano soltanto le altre richieste.
import { richiesta } from './richiesta.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/richiesta') return new Response('Pagina non trovata', { status: 404 });
    if (request.method === 'GET') return Response.json({ modulo: env.EMAIL && String(env.DESTINATARIO || '').trim() ? 'configurato' : 'da configurare' }, { headers: { 'cache-control': 'no-store' } });
    if (request.method !== 'POST') return new Response('Metodo non ammesso', { status: 405, headers: { allow: 'GET, POST' } });
    return richiesta(request, env);
  },
};
