// Riceve il modulo di Paginetta e lo inoltra per posta con Cloudflare Email Sending.
// Variabili del progetto Pages: CF_ACCOUNT_ID, CF_EMAIL_TOKEN (segreto), MITTENTE, DESTINATARIO.
const risposta = (stato, corpo) => new Response(JSON.stringify(corpo), {
  status: stato, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const LIMITI = { nome: 100, email: 200, attivita: 200, dominio: 200, obiettivo: 2000, vetrina: 60, formula: 500, stima: 120 };

export async function onRequestPost({ request, env }) {
  const origine = request.headers.get('origin');
  if (origine !== new URL(request.url).origin) return risposta(403, { ok: false });
  if (Number(request.headers.get('content-length') || 0) > 20000) return risposta(413, { ok: false });

  let dati;
  try { dati = await request.json(); } catch { return risposta(400, { ok: false }); }
  if (!dati || typeof dati !== 'object') return risposta(400, { ok: false });

  // Campo invisibile compilato: è un programma automatico. Si risponde ok senza spedire.
  if (dati.sito_web) return risposta(200, { ok: true });

  const d = {};
  for (const [campo, max] of Object.entries(LIMITI)) {
    let v = String(dati[campo] ?? '').trim().slice(0, max);
    d[campo] = campo === 'obiettivo' ? v : v.replace(/[\r\n\t]+/g, ' ');
  }
  if (!d.nome || !d.attivita || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(d.email))
    return risposta(400, { ok: false, errore: 'campi' });

  if (!env.CF_ACCOUNT_ID || !env.CF_EMAIL_TOKEN || !env.MITTENTE || !env.DESTINATARIO)
    return risposta(503, { ok: false, errore: 'configurazione' });

  const testo = [`Nome: ${d.nome}`, `Email: ${d.email}`, `Attività: ${d.attivita}`, `Vetrina di partenza: ${d.vetrina}`,
    `Formula e aggiunte: ${d.formula}`, `Stima mostrata: ${d.stima}`, `Dominio o sito attuale: ${d.dominio || 'non ancora'}`,
    '', 'Obiettivo:', d.obiettivo || 'da definire insieme'].join('\n');

  try {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.CF_EMAIL_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: { address: env.MITTENTE, name: 'Modulo Paginetta' }, to: env.DESTINATARIO,
        reply_to: d.email, subject: `Richiesta sito: ${d.attivita}`, text: testo }) });
    const j = await r.json();
    // Un indirizzo respinto può tornare con success: true, quindi conta solo la consegna.
    const consegnata = (j.result?.delivered?.length || 0) + (j.result?.queued?.length || 0) > 0;
    if (r.ok && j.success && consegnata) return risposta(200, { ok: true });
    console.error('Invio non riuscito', r.status, JSON.stringify(j.errors || []));
  } catch (e) { console.error('Invio non riuscito', e.message); }
  return risposta(502, { ok: false, errore: 'invio' });
}
