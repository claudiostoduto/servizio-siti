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

## Posta

- `info@paginettaweb.it` è inoltrata con Cloudflare Email Routing.
- Il modulo spedisce da `modulo@paginettaweb.it` alla casella scritta nel segreto `DESTINATARIO` (progetto → Settings → Variables and Secrets). Deve essere una casella verificata in Email Routing → Destination Addresses.

Non serve nessun token. Non scrivere la casella personale in questa repository: è pubblica.

## Prima di accettare clienti

- [x] Nome, dominio, modulo, privacy e condizioni
- [x] Dominio attivo e collegato al progetto Cloudflare
- [x] Posta attivata
- [x] Una richiesta di prova ricevuta dal modulo
- [ ] Inquadramento fiscale confermato; con partita IVA, aggiungerla nel piede insieme all'indirizzo
- [ ] Privacy e condizioni rilette da un professionista
- [x] Sito aperto ai motori di ricerca (27 dicembre 2026)
