# Paginetta

Siti web per piccole attività: vetrine di esempio, formule e richiesta di preventivo.

Dominio: `paginettaweb.it` (Regery). Slogan: «Esisto anch’io». Hosting: Cloudflare Workers.

- `public/`: il sito (`index.html`, `privacy.html`, `condizioni.html`, caratteri, intestazioni di sicurezza)
- `src/`: riceve il modulo e lo manda per posta
- `wrangler.jsonc`: configurazione di Cloudflare

## Pubblicare

Progetto Cloudflare chiamato `servizio-siti`, collegato al ramo `main`:

- comando di build: vuoto
- comando di deploy: `npx wrangler deploy`
- cartella principale: `/`

Ogni modifica su `main` ripubblica il sito.

Se l'invio non riesce, la pagina mostra il testo già pronto da copiare o aprire nella propria posta.

## Attivare la posta

1. **Email Routing** in Cloudflare: crea `info@paginettaweb.it` e inoltrala alla tua casella. Conferma la casella dal messaggio che ricevi.
2. **Email Sending → Onboard Domain:** aggiungi `modulo.paginettaweb.it`.
3. Crea un **token API** con il solo permesso Account → Email Sending → Edit.
4. Nel progetto, **Settings → Variables and Secrets**:

| Nome | Valore |
| --- | --- |
| `CF_ACCOUNT_ID` | ID del tuo account Cloudflare |
| `CF_EMAIL_TOKEN` | il token, salvato come **segreto** |
| `MITTENTE` | `richieste@modulo.paginettaweb.it` |
| `DESTINATARIO` | la casella confermata al punto 1 |

5. Rilancia la pubblicazione: le variabili valgono solo da quella successiva.

Non scrivere mai il token in questa repository: è pubblica.

## Prima di accettare clienti

- [x] Nome, dominio, modulo, privacy e condizioni
- [ ] Dominio attivo e collegato al progetto Cloudflare
- [ ] Posta attivata e una richiesta di prova ricevuta
- [ ] Inquadramento fiscale confermato; con partita IVA, aggiungerla nel piede insieme all'indirizzo
- [ ] Privacy e condizioni rilette da un professionista
- [ ] Togliere `noindex` da `public/index.html`
