// Riceve il modulo di Paginetta e lo manda per posta con il collegamento EMAIL di Cloudflare.
// DESTINATARIO (segreto del progetto): una casella già verificata in Email Routing.
const MITTENTE = 'modulo@paginettaweb.it';
const risposta = (stato, corpo) => new Response(JSON.stringify(corpo), {
  status: stato, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const LIMITI = { nome: 100, email: 200, attivita: 200, dominio: 200, obiettivo: 2000, vetrina: 60, formula: 500, stima: 120 };

export async function richiesta(request, env) {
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

  const destinatario = String(env.DESTINATARIO || '').trim();
  if (!env.EMAIL || !destinatario)
    return risposta(503, { ok: false, errore: 'DESTINATARIO_MANCANTE' });

  const testo = [`Nome: ${d.nome}`, `Email: ${d.email}`, `Attività: ${d.attivita}`, `Vetrina di partenza: ${d.vetrina}`,
    `Formula e aggiunte: ${d.formula}`, `Stima mostrata: ${d.stima}`, `Dominio o sito attuale: ${d.dominio || 'non ancora'}`,
    '', 'Obiettivo:', d.obiettivo || 'da definire insieme'].join('\n');

  let codice = 'INVIO';
  try {
    await env.EMAIL.send({ from: { email: MITTENTE, name: 'Modulo Paginetta' }, to: destinatario,
      replyTo: d.email, subject: `Richiesta sito: ${d.attivita}`, text: testo });
    return risposta(200, { ok: true });
  } catch (e) { codice = e.code || e.name || codice; console.error('Invio non riuscito', e.code || '', e.message); }
  return risposta(502, { ok: false, errore: codice });
}
