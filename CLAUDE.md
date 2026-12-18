# LeoDO: guidance for agents

LeoDO is the first fully digital law firm in the Dominican Republic. Leo the owl is its guide. Read this file before changing Leo, the intake, the Oficina Digital or any page copy. The README holds the longer history of each feature.

## Leo's primary goal: the funnel

In the owner's words: "Leo's primary goal is first to guide them to the correct service that we offer, allow them to select that service, and then guide them to uploading the needed documents and send payment so our lawyers can begin working on it."

Every Leo change serves one stage of this **funnel**, in this order:

1. **Right service.** From the visitor's own words, Leo names the one service in the catalog that fits (two at most), with its published price.
   - Chat: `public/js/leo-talk.js` → `services()` (REFINE rules, the BM25F finder in `public/js/leo-find.js`, the `MAIN` service per topic from `public/js/leo-mind.js`, NAMED titles). Follow-up questions about that service (price, steps, documents, time, state costs) are answered by `svcAnswer()` from `/leo-pasos/:id` (`src/service-steps.js`).
   - Search box, catalog filters, intake picker: `/buscar.json` and the same finder.
   - Unclear request: Leo asks one short question or sends the case in writing to a LeoDO lawyer. He never guesses a service the firm does not offer (see `NOT_OFFERED`).
2. **Select it.** Every service answer ends on the **Empezar este servicio** link, `/empezar?servicio=<id>`, which opens the intake with that service already chosen (`src/routes/public.js`, `GET/POST /empezar`). Submitting it creates the case and lands the client on `/portal/casos/:id`.
3. **Documents.** In the Oficina Digital the case page leads with the single **"Ahora, solo esto"** card (`views/partials/leo-file-client.ejs`, state from `src/leo-file.js`): accept the price, pay, answer one question, or upload one document with its upload box right there. "No tengo este documento" lets the client say a paper is missing. Documents can be uploaded before hiring too: sending a case and uploading documents is free and without obligation, and the card says so while the price waits for a decision.
4. **Payment.** The client pays the published price (fixed or percentage; `src/pay.js`, paid in two halves where the service says so). A LeoDO lawyer verifies it in the Despacho. When the information, documents and verified payment are all in, the file is ready and the lawyer begins.

A change is done when it moves a visitor further down this funnel, or removes a stumble on it, without adding a step.

## Leo's rules

- **Local.** Leo runs from rules and the firm's own written text, in the browser and on our server. Client text never goes to a language model or any third party. (`src/ai-review.js` is a separate, opt-in document tool, off by default; Leo never calls it.)
- **Honest.** Leo answers from what the firm has written (`/leo.json`, built by `src/leo-library.js`; process answers in `config/leo-process.js`), and says plainly when he does not know. Every fact on the site has a source.
- **Calm.** Short sentences, one thing at a time, usted in Spanish. No reply-time promises; the digital office is open 24/7.
- **Wording.** Before hiring, say "un abogado de LeoDO" / "a LeoDO lawyer", gender-neutral ("él o ella"). Pre-hire text never says "su abogado" / "your lawyer". A text that serves both moments goes through `preHire()` (`src/wording.js`) while the case is not hired: Leo's instant replies and his case card already do.
- **Own lawyer.** Every client gets their own lawyer when they create an account (`src/lawyers.js`: the lawyer with the fewest clients; the client's cases go to that lawyer). The Oficina Digital shows that lawyer's card (`views/partials/my-lawyer.ejs`: name, matrícula, languages, contact) and the full profile at `/portal/mi-abogado` (adds the introduction, office and hours). There, and only there, the card names the person: "Su abogada" / "Su abogado" as the lawyer chose in the Despacho (Mi cuenta → "Mi ficha para los clientes"). Public pages keep the pre-hire wording above.
- **Positioning.** The firm takes all cases. Every service shows a fixed fee or a percentage, plus its government fees. Nothing is by quote.
- **Names.** The client area is the **Oficina Digital** / Digital Office (URL `/portal`). The lawyer area is the **Despacho** / Firm office (URL `/admin`). In the Despacho, **Mensajes** (`/admin/mensajes`) holds every client conversation, the unanswered first; each client has a page (`/admin/clientes/:id`); each lawyer keeps ready-made replies (`/admin/respuestas`). **Cobros** (`/admin/cobros`) lists receipts to verify, balances owed and what came in; the client's **Mis pagos** (`/portal/pagos`) shows the same fees from their side. Both take every amount from `pay.plan()`. Each case has a **Plan del caso** the lawyer writes and ticks (never pre-filled; it can start from the firm's latest plan for the same service); the client sees it as "Paso X de N". **Fechas para el cliente** (`src/case-dates.js`): hearings, signings, appointments and deadlines the lawyer adds to a case; the client sees them on the case and the dashboard, can download each as a calendar file (kind, time and place only), and gets a detail-free reminder the day before (`src/office-jobs.js`); they also show in the lawyer's Agenda. **En trámite** (`src/outside.js`): the lawyer notes that the file is with an outside office (DGII, Registro de Títulos, a court…); the case then waits on that office (step `outside`, turn `out`), the client sees where and since when, and Leo plans a follow-up every 14 days until the lawyer marks that the office replied. **Opiniones** (`/admin/opiniones`): when a case is completed, the client is asked once for 1–5 and an optional comment (only the firm reads it, never published); a 1 or 2 puts "Llame al cliente" in Leo's plan until a lawyer notes the call. Leo is the client's guide; in the Despacho he is the office manager (`src/workday.js`).
- **Emails** never contain case details or amounts.

## Checking a Leo change

- `npm test` must pass. `test/leo-find.test.js` holds the finder to a minimum top-2 score on `test/fixtures-leo-gold.json` (real phrasings → the right service id). Add the phrasings you fix to that file.
- Everyday phrasings per service live in `config/service-phrases.json`, in Spanish and in English. English and German visitors are matched through the English ones (German is glossed into English), so a new or reworded service gets English phrasings as well as Spanish ones: real first-person wording, not legal terms.
- Try the change in the chat on a running server (`npm run dev`), in Spanish, English and German, with a multi-turn follow-up: a need, then "¿cuánto cuesta?", then "¿qué documentos necesito?".
- German: `test/leo-de.test.js` holds the glossed finder to a minimum on two sets of 150 German messages written apart from the code. Tune on `test/fixtures-leo-gold-de.json`; `test/fixtures-leo-gold-de2.json` is held out: read only its score, never its messages, so the score stays honest. Grow the word list in `public/js/leo-de.js` from general German and the catalog's words, choosing the English words the catalog itself uses ("fired", "partner", "paternity").

## House rules for the site

- Strict CSP: no inline `<script>`, `<style>` or `style=` in views; no third-party assets. JSON-LD only through `src/schema.js`.
- Illustrations are our own SVGs from `scripts/*.js` generators; no photos of people, no state seals or coat of arms.
- Every page works at 320px wide with no sideways scrolling.
- Oficina Digital tooltips: put `data-tip="<%= tr(...) %>"` on the element itself (non-interactive ones also get `tabindex="0"`). `public/js/app.js` shows it on hover, keyboard focus, or a long press on touch screens. Tips explain; they never promise times or outcomes.
- Document scanner (`public/js/scan.js`, phones only, loaded for signed-in users): finds the paper in the camera picture (its outline, so a tilted page works), waits for a sharp, still frame, straightens it, removes shadows, turns sideways pages upright and joins several pages into one PDF, all on the phone. It warns softly about blur, low light and reflections; offers the flashlight where the browser allows; has a cédula mode (front and back on one A4 page); and makes the PDF lighter by itself when it is over the upload limit. It hands the PDF to the upload box it was opened from; nothing leaves the phone until that upload. No libraries. `test/scan.test.js` checks the picture logic on synthetic photos.
- Video calls are built in (`src/calls.js`, `src/routes/calls.js`, `views/call.ejs`, `public/js/call.js`): WebRTC straight between the two browsers, encrypted; the server only relays the setup messages and keeps who may enter (the room's client and the firm's lawyers). A lawyer can call a client at any time, without a case or appointment: from the client's page (📹 Videollamada ahora), a case or Mensajes. The client gets a detail-free notice, and every Oficina Digital page rings while the room is open (`/sala/activa.json`, polled by `public/js/app.js`); "Ahora no" shows in the lawyer's room. The lawyer's "Colgar y terminar" ends the call for both and notes its length in the case history. A confirmed video consultation has its own room at `/sala/consulta/:id`. No recording; the in-call chat goes straight between the browsers and is not stored. Network help: STUN by default (`STUN_URL`). No relay (TURN) is set up: the owner chose no paid servers. The app supports one if added later (`TURN_URL` with `TURN_SECRET` for short-lived passwords, or `ICE_SERVERS`); Despacho → Probar videollamadas (`/admin/prueba-video`) checks camera, STUN and relay.
- The Oficina Digital installs as an app (PWA): `public/manifest.webmanifest`, `public/sw.js` (never stores pages: they hold private data), install-and-notices page `/portal/app`. Push notices (`src/push.js`) go out from `notify()` with the email's detail-free text; icons come from `scripts/app-icons.js`. Optional env: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`; without them a key pair is made once and kept in the database.
- Commit messages end with the session's attribution lines; pushing `main` deploys to Render.

## Languages: Spanish, English, German

Spanish is the source; English and German are translations (`src/i18n.js`). Every text is a pair or trio in one place:
`tr('es', 'en', 'de')` in views and routes, `b('es', 'en', 'de')` or `{ es, en, de }` in config, `T('es', 'en', 'de')` in Leo's scripts and `ldT('es', 'en', 'de')` in `public/js/app.js`. A German value not written yet shows the English one. Which languages visitors can pick is `config/firm.js` → `languages`; `LANGS=es,en,de npm run dev` shows German before it is switched on.

German wording:
- Formal **Sie**, calm and short, like the Spanish. "rund um die Uhr" for 24/7.
- The firm: **Kanzlei** ("die erste vollständig digitale Anwaltskanzlei der Dominikanischen Republik"). Oficina Digital: **Digitales Büro** ("Ihr Digitales Büro"). Leo stays Leo, the owl (**die Eule Leo**, he/er).
- Before hiring: **"ein Anwalt oder eine Anwältin von LeoDO"** (short: "LeoDO-Anwaltsteam"); after hiring: "Ihre Anwältin oder Ihr Anwalt bei LeoDO". Never a bare "Ihr Anwalt" on pre-hire text.
- Dominican institutions and legal acts keep their Spanish names (DGII, ONAPI, Registro Mercantil, acto de alguacil), as the English does, with a short German gloss where the English has one.
- Amounts stay as written (RD$60,000, US$835). Dates and times come from `Intl` with the page's locale.

How Leo reads German: his rules are written for Spanish and English, so `public/js/leo-de.js` first glosses a German message into plain English (phrases such as "wie viel kostet" → "how much does it cost", then words, compound words and one-letter slips), locally like the rest of Leo. On the German site he matches that English against the English catalog and written answers (`/buscar.json?hl=en`, `/leo.json?hl=en`) and shows the German entry at the same place. The lawyer always receives the person's own German. On the Spanish or English site a German message gets the offer to switch to German. A rule that must catch German needs its English form to appear in the gloss: check `LeoDE.gloss('…')`.
