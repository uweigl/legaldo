# Digital law firm platform (Dominican Republic)

A bilingual (Spanish / English) platform for a fully online law practice:

- **Public site**: home, services with published starting fees, FAQ, privacy policy and terms.
- **Case intake**: a client describes their matter and gets a private portal in one step.
- **Client portal**: case status, hiring at the published price with no quote step (services without a published price still get a quote from the lawyer), bank-transfer instructions and proof-of-payment upload, secure messages, a "next step" card that always says what to do now, a checklist of required documents with tap-or-drag upload, consultation booking (times also shown in the client's own time zone).
- **Electronic signature**: the lawyer marks a shared document as needing signature; the client signs in the portal and both get a printable record (name, time, IP, file fingerprint).
- **Free tool**: a five-question guide to the right company type (`/herramientas/tipo-de-empresa`).
- **Lawyer panel** (`/admin`): cases needing attention, status updates, fees (the lawyer can change a fee before payment; the client must accept it again), payment confirmation, internal notes, messages, documents, consultations, client list.

## Run it

Requires Node.js 22.13 or newer. No external database: data lives in a SQLite file.

```bash
npm install
npm run seed     # optional demo data (lawyer and client logins are printed)
npm start        # http://localhost:3000
npm test         # end-to-end tests
```

## Make it yours

| What | Where |
| --- | --- |
| Firm name, lawyer, bar number, contact, bank account, office hours, consultation fee | `config/firm.js` |
| Services, starting fees, timelines, required documents | `config/services.js` |
| Privacy policy and terms | `views/legal.ejs` |
| Colors and typography | top of `public/css/style.css` |

Everything in `[brackets]` in `config/firm.js` is a placeholder. All fees are placeholders.

## Lawyer account

Either set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) on first start, or run:

```bash
node scripts/set-password.js admin abogado@sufirma.do "Lic. Nombre Apellido"
```

Reset a client's password (after verifying their identity):

```bash
node scripts/set-password.js reset cliente@correo.com
```

## Going live

1. Host on any Node host with a **persistent disk** (a small VPS, Render, Railway, Fly.io). Set `NODE_ENV=production` and `DATA_DIR` (see `.env.example`).
2. Serve over **HTTPS** only. In production the app marks cookies `Secure` and sends HSTS; it expects to sit behind the host's TLS proxy.
3. **Back up `DATA_DIR`** daily, encrypted. It contains the database and every client document.
4. Configure email (see below). Until then, nobody is emailed and clients cannot reset their own password.

## Template library

`/plantillas` offers 323 fill-in Dominican documents in nine categories (business agreements, employment, leases and property, sales and loans, service contracts by trade, intellectual property and media, website and technology, proposals/quotes/invoices, personal), with search. A client answers a form and gets the document in their portal, to print or save as PDF, download in Word, edit, or send to the lawyer for a paid review.

- **Nothing is public until the lawyer approves it.** Every template starts unpublished. In the Despacho (the lawyer panel at `/admin`), *Plantillas* shows each text with a sample preview; edit it if needed and press *Aprobar y publicar*. `npm run seed` publishes all of them for demo purposes only.
- Documents are generated in Spanish; the forms are bilingual.
- In the admin list the lawyer can tick several templates and publish or unpublish them together.
- Template texts live in `templates/*.js`; `templates/_build.js` has builders (`contract`, `single`, `letter`, `doc`) that keep new ones short. To add one, copy an existing entry: fields, signature lines and a body using `{{campo}}`, `{{campo|upper}}` and `{{#if campo}}…{{/if}}`.

## Free tools, guides and contact

- `/herramientas`: formation requirements by company type, name generator and name-rule checker (availability is confirmed at ONAPI; the page links there), trademark class finder (45 Nice classes), business legal checkup, estate planning checkup and a severance (prestaciones laborales) calculator. Logic lives in `src/tools.js`. Nothing a visitor enters is stored.
- More checkups under `/herramientas`: bylaws and partner agreement, corporate formalities, employer registration, bookkeeping, and a compliance calendar of recurring DGII, TSS, Ministry of Labour and Chamber of Commerce dates.
- `/glosario` (`config/glossary.js`), `/nosotros` and `/seguridad`.
- In *Mi cuenta* a client can list up to five people the firm may inform about their matters; they appear in the lawyer's client list.
- `/guias`: nine plain-language guides (`config/guides.js`), each linked to a service.
- `/contacto`: phone, WhatsApp, email, hours.
- **AI document review** (`/herramientas/revisar-documento`) is off by default. It sends the client's pasted text to Anthropic's API and returns a plain-language summary and points to check; it requires login, a consent tick and is limited to 10 per day per user. To enable it set `AI_REVIEW=on` and `ANTHROPIC_API_KEY`. It has not been run against the live API yet: test it before announcing it.

## Security built in

- Passwords hashed with scrypt; sessions are random tokens stored hashed, in `HttpOnly`, `SameSite=Lax` cookies.
- CSRF token on every form; strict Content-Security-Policy; no third-party scripts, fonts or trackers.
- Clients can only reach their own cases and files; the admin area answers 404 to non-admins.
- Uploads limited to 15 MB and to document/image types, stored outside the web root under random names, served only through an access-checked download route.
- Login and registration are rate limited.

## Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` (any SMTP provider), plus `BASE_URL` (the public address, used in links). Without SMTP, notifications and password-reset links are only written to the server log. Emails never include case details: they only say something is waiting in the portal.

## Not included yet

- Online card payments (payment is by bank transfer with proof upload).
- Recurring billing for the yearly and monthly services (attorney plans, registered office, compliance, trademark monitoring): they are quoted and renewed by hand.
- More than one lawyer account with separate caseloads (multiple admins work, but all see all cases).

See `docs/legalzoom-audit.md` for how the catalog maps to LegalZoom's US offering and which gaps remain.

## Fonts

Body text is Public Sans and headings are Libre Caslon Text, both under the SIL Open Font License and served from `public/fonts/` (licence texts included). No third-party font service is used.

## Logo, illustrations and photos

The logo, area icons and illustrations are original SVG files in `public/img/`. Real photos are optional: save the lawyer's portrait as `public/img/abogada.jpg` and an office photo as `public/img/oficina.jpg` (`.webp` or `.png` also work) and they appear on `/nosotros`.

## Mascot

The guide character is Leo, an owl in round glasses. His name is set in `config/firm.js` (`mascot`). The poses in `public/img/mascota-*.svg` are original artwork generated by `node scripts/mascot-art.js public/img`; any page can show her with a speech bubble via `include('partials/guide', { pose, say })`.

Each pose file carries its own animation in a `<style>` block (waving, signing, scanning, celebrating…), switched off under `prefers-reduced-motion`. Because the site's Content-Security-Policy forbids inline styles, `src/security.js` serves `/img/*.svg` with a narrower policy (`default-src 'none'; style-src 'unsafe-inline'`). To make Leo react on a page, pass `lines` to the guide partial (`{ key: [pose, text] }`); `public/js/app.js` switches pose and text on the events `area`, `service`, `writing`, `written`, `password`, `consent`, `slot`, `invalid`, `sending`, `over`, `uploading` and `badfile`.

## Sound

`public/js/sound.js` synthesises every interface sound in the browser with the Web Audio API (no audio files): soft bell tones in one key through a short hall reverb, plus a damped "latch" on anything that stores or protects something (signing in, uploading, paying). `public/js/app.js` maps interactions to sounds (`tap`, `select`, `good`, `pop`, `close`, `send`, `lock`, `success`, `fanfare`, `error`, `drop`, `chirp`, `stamp`). By the owner's decision there is no on-site switch to turn sounds off; the visitor's device volume still applies. Browsers only allow audio after the visitor has interacted with the page, so a sound tied to a page load (for example the success chime after a redirect) may be skipped.

## Motivation design (what is and is not used)

The portal uses behavioural design that tells the truth: a to-do panel with only what is really waiting on the client, a pending count in the navigation and browser tab (computed in `pendingFor` in `server.js`), a goal bar and milestone stamps per case, a reveal when a stamp was earned since the last visit, the service's usual time while the firm is working, and an explicit "you are all caught up, you can close this page" state. Deliberately not used: countdowns or invented deadlines, scarcity or social-proof numbers, streaks, guilt messages, or random rewards.

## Dominican identity

- **Colours**: the palette is the flag's blue (`#002d62`), red (`#ce1126`) and white, with a tricolour ribbon across the top of every page. The art (Leo, icons, logo) uses the same colours; Leo is regenerated with `node scripts/mascot-art.js public/img`.
- **Words of the Padres de la Patria**: `config/quotes.js` holds quotes from Duarte and Sánchez with their sources. The home page rotates through them and the footer shows one per day. They are quoted in Spanish; the English site adds our own translation beneath. Check wording against the *Ideario de Duarte* before adding or editing any, and do not add a quote without a source.
- The site uses the flag's colours and one tiny drawn flag on the fort in the coast scene; it does not use the coat of arms.
- **Landscape above the footer** (`views/partials/paisaje.ejs`): the island from a hill (bay, Cordillera, zinc-roofed casitas, palms) at the hour it is in Santo Domingo: dawn, day, dusk with the lamps coming on, and night. Our own renders (`scripts/paisaje/`), one wide and one composed for phones; it is a picture, not a depiction of a specific place.
- **Fechas patrias**: `config/fechas.js` lists civic dates; on those days a greeting banner appears under the header (Santo Domingo time). Preview one locally with `PREVIEW_FECHA=02-27`.
- **Santo Domingo clock** in the footer, for clients abroad. Larimar and amber are the accent colours.

## Touch and security cues

Paper grain, card-stock edges, carved form fields, press-down cards, key-like checkboxes, a ripple from the point pressed and a short vibration on phones that support it (`navigator.vibrate`; iPhones do not). Logged-in pages carry a "private area" plate; it mentions the encrypted connection only when the request really arrived over HTTPS. The signature record shows a pressed "firma electrónica registrada" seal on screen only (never printed), so it cannot be mistaken for a notarial seal.

## Context

- **Office status** (`src/office.js`): "Oficina digital abierta 24/7" on the home page, contact page and Leo's help panel while `firm.alwaysOpen` is true.
- **On the visitor's device only** (localStorage, never sent to the server): the last service they looked at (offered again on the home page for 14 days), a half-written case description (restored for 7 days, cleared on sending, with a button to clear it), photos and files added before the case is sent (at most a day, uploaded to the case when it is created), and whether they dismissed the English offer.
- Visitors whose clock differs from Santo Domingo see both times; a device set to English is offered the English site once.
- On the services page Leo describes the service under the pointer (time and number of documents).

## Positioning and personalisation

- **The claim**: `config/firm.js` `claim` ("La primera firma de abogados 100% digital de la República Dominicana") appears in the hero, the about page, the footer and the page description. It is a factual advertising claim; the firm must be able to support it.
- **Who are you**: on the home page a visitor can say which of four profiles fits them (`src/personal.js`). The choice is kept in a cookie (and on the account once signed in) and puts matching services first, changes Leo's line and sets which currency is shown first. "Cambiar" clears it. Nothing is inferred without the visitor choosing.
- **Account preferences**: profile, currency shown first, and preferred contact channel. The lawyer sees them on the case screen.
- **Since your last visit**: the portal lists what the firm did on the client's cases since their previous visit (a visit starts after 30 quiet minutes).
- **Also useful for you**: up to three services that usually follow the client's existing cases (`NEXT` in `src/personal.js`). Review that map: it is a suggestion list, not legal advice.
- **Open 24/7**: `firm.alwaysOpen` makes every status line say the digital office is open around the clock. `firm.hours` is only the calendar for booking consultation calls.

## Ease-of-use audit

Four reviewers used the public site, the new-client journey, the client portal and the lawyer panel on phone and desktop sizes. What changed as a result:

- Result messages float under the header, so they are seen wherever the page lands, and can be closed.
- The lawyer confirms before anything the client is told about or that cannot be undone: confirming a payment (only offered once the client has hired, and it can be undone), cancelling a consultation, sharing a file. Shared files that are not signed can be withdrawn.
- Fee amounts accept "50,000", "50.000" and "RD$ 50 000"; anything unclear is rejected and nothing is sent.
- Status wording depends on the reader ("Esperando al cliente" for the lawyer, "Esperando por usted" for the client), and a hired-but-unpaid case says so.
- Portal to-do items open the right case; the lawyer's request is quoted in the next-step card; "since your last visit" lists only what the firm did.
- Search matches everyday words (`WORDS` in `src/personal.js`), hides the browsing tiles while searching and shows a result count.
- A new visitor who asks for a consultation is shown what it costs and when, and creates an account, instead of meeting a sign-in wall. A call by WhatsApp or phone asks for the number.
- Intake: the chosen service stays in sight, a draft survives sign-in or an error, the consent box stays ticked after an error.

## Trust

- **No placeholders in public.** `src/ready.js` decides which firm details in `config/firm.js` are real. A bar number, phone, email or bank account still holding its placeholder is not shown to visitors; the lawyer's dashboard lists what is missing. Without a bank account, clients are told the lawyer sends payment details by portal message.
- **Document verifier** at `/verificar`. The browser computes the file's SHA-256 and sends only the fingerprint; the answer says whether that exact file was signed here and when, never who signed or for which case. Limited to 30 checks an hour per address.
- **Account activity** on `/cuenta`: the last five sign-ins (time, device, IP) and a button that signs out every other device.
- **"What you can check for yourself"** on the home page lists only things the product really does. Keep it that way: no testimonials, counters or badges that are not real.

## Quick search

The 🔎 button in the header (or `/`, or Ctrl/⌘+K) opens one search box over services, free tools, guides, published templates, glossary terms and key pages. It reads `/buscar.json` once per visit. Before anything is typed it suggests the visitor's last viewed service and their profile's services. Without JavaScript the button is a plain link to `/servicios`.

## Terms in place, saved services, suggested service

- Glossary terms found in service descriptions, guides and FAQ answers become tappable and open their definition on the spot (up to eight per page, each term once).
- 🔖 on a service card saves it on the visitor's device only (`localStorage`); saved services appear on the home page and in the quick search.
- On the intake form, if no service is chosen, Leo proposes one from what the person writes. It only uses the curated phrases in `INTENTS` (`src/personal.js`) and stays silent on a tie or no match. The lawyer should review that list.

## Live conversation

An open case page (client or lawyer) asks `…/casos/:id/mensajes.json` every 12 seconds while the tab is visible. New messages appear on their own, sending no longer reloads the page, and when something else on the case changes (status, fee, payment, documents) a "Hay novedades" notice offers a refresh. If the check fails it backs off up to two minutes and the page still works by ordinary form posts. The lawyer gets quick replies that depend on where the case stands.

## Wider catalog

The catalog now has 717 services in 13 areas (six widenings; the last added 440 found by reviewing the practice slice by slice). Added areas: immigration and citizenship, employee rights, claims and disputes, foreign investment and tourism, and documents and errands from a distance; plus compliance, family and real-estate additions. Every service publishes a fee: its own price in `config/services.js`, or a tier from `config/fees.js` (a fixed amount, or a percentage for money claims and for purchases, sales and mergers). `node scripts/fee-schedule.js` writes the full list to `docs/fee-schedule.md`. **All fees are proposals until the lawyer confirms them.** **Before launch the lawyer must confirm the firm takes each kind of matter** (criminal, labor litigation and immigration in particular) and check each description and the laws it names; remove from `config/services.js` whatever the firm does not offer.

## Finding gaps from real demand

When the quick search finds nothing, the words searched are noted (`/buscar/falta`, table `search_misses`): no account, no address, and any query containing a digit or `@` is dropped whole. The lawyer's dashboard lists them under "Lo que buscan y no encuentran", with the count of cases filed as "Otro asunto". This, not guesswork, should drive further additions to the catalog.

## Search engines

Each service (`/servicios/:id`), practice area (`/areas/:id`) and place (`/abogados/:slug`) has its own page with a title, description, canonical address, language alternates and structured data. `/preguntas` holds the FAQ, `/guias` the guides and `/glosario` the glossary. `/sitemap.xml` lists every public page; `robots.txt` blocks crawling outside production. Set `BASE_URL` to the real domain in production. The plan is in `docs/seo-plan.md`.

## Speed

`src/perf.js` compresses public text responses, sets cache lifetimes and sends preload headers. `PERF=off` turns it off. `node scripts/perf-check.js` measures the main pages.

## Leo's mood engine

Leo's feelings are driven by two files:

- `public/js/leo-mind.js` is his mind, with no page access so it can be tested (`test/leo.test.js`). It reads what a
  person writes (Spanish and English, with negation and emphasis), keeps his own mood as warmth and energy that settle
  over time, keeps a bond that only grows, and decides how he answers each event, with priorities and cooldowns so he
  never flickers or chatters. He answers feelings rather than mirroring them: fear is met with steadiness, loss with
  sorrow, anger with resolve.
- `public/js/leo.js` is his body. It turns page events into feelings, shows the expression, and adjusts breathing,
  cheeks, ears and eyelids continuously. It also gives him small things to do on his own.

Leo also understands the matter (`understand()` in `leo-mind.js`): from what a person writes he works out the topic
(work, rent, family, inheritance, debt, accident, property, company, immigration, violence), which facts are already
there, and the next one a lawyer would ask for. When the person pauses he says one useful thing: an emergency number
if there is violence, a note about a deadline, the next missing fact (three questions at most), or that the essentials
are all there. It is rule-based and runs in the browser; nothing the person writes is sent anywhere for this.

Add `?leo=debug` to any page with Leo on it to see his state and try every expression and event.
Leo waves a warm goodbye when people head for the tab bar (and says their text is saved), encourages them to start and finish, calls them back from
another tab, and celebrates return visits (streaks, "I missed you", an unfinished case). Two rules remain: every line
must be true (no invented deadlines or scarcity), and all of this is switched off for anyone writing about loss, harm
or fear.

### Talking with Leo

Every page (except the lawyer's side) has a "Hable con Leo" button, and every speech bubble of his has "Respóndale a
Leo". Both open a short conversation (`public/js/leo-talk.js`): the visitor writes in their own words; Leo answers the
feeling, shows the service that fits with a link to its price, asks for the next fact a lawyer would need, and offers
to pass everything to the intake form, where the visitor reviews it before sending. It is rule-based: he says he is
not a lawyer, and nothing written leaves the browser until the visitor sends it. The conversation lasts for the visit.

### What Leo understands (all in the browser)

Leo stays local: no language model and nothing a visitor writes is sent anywhere until they choose to send it.
Within that limit, `public/js/leo-mind.js` gives him:

- **Hearing**: `norm()` repairs texting shortcuts and misspellings ("xq me botaron d mi trabago", "alkiler", "divorsio") towards a short list of words that matter, and leaves real look-alikes ("cheque", "gerencia") alone.
- **Figures**: `values()` takes the amount, the length of time and the date out of a story ("45 mil pesos", "8 años", "ayer", "15/11/2026").
- **Answers**: a short reply counts as the answer to the question he just asked, so he does not ask twice.
- **Saying it back**: `describe()` lets him tell the person what he understood before it goes to the lawyer; the hand-over to the intake form includes his questions with their answers.
- **The calculator**: for a work matter with salary, time and end date he links the firm's severance calculator with the numbers filled in.
- **Written answers**: questions ("¿cómo pago?", "¿qué es un pagaré?", "¿cuántos días de vacaciones me tocan?", "¿dónde están ubicados?") are matched in the browser by `rank()` against `/leo.json`, built by `src/leo-library.js` from what the site already publishes: the FAQ, the glossary, `config/leo-process.js` (working with the firm, and questions about the firm), the area pages' questions, the tools' sourced rules (Labour Code articles, claim deadlines, government procedures) and, last, the guides passage by passage. Each answer links to the page it comes from. `rank()` reads synonyms as one word ("cobran" = "cuesta"), weighs "how much / when" words less than what the question is about, and needs the most specific word asked to be in the answer. In order: a near-exact written answer; a service named in the question (its price, time, documents, steps); a written answer; the page's service; a guide passage. "¿Hacen divorcios?" gets "yes, we take every case" with the closest services. If nothing fits, he says he does not have it written and points to the FAQ, the guides and the lawyer, instead of guessing.


## Leo's job: the prepared case file

Leo's work on a case is to gather everything the lawyer needs and hand over a prepared file: the **information**, the **documents** and the **payment**. `src/leo-file.js` works out, for one case, what is in and what is missing.

- **Client** (`/portal/casos/:id`, section "Leo prepara su expediente"): one list with three parts and a progress bar. Leo asks the questions still unanswered for that kind of matter (the same questions he asks in conversation, read from `public/js/leo.js`), shows which documents are in, and where the payment stands. Answers are saved with `POST /portal/casos/:id/datos` in the table `case_facts`.
- **Lawyer** (`/admin/casos/:id`, section "Expediente preparado por Leo"): a one-line summary, each fact with its value (taken from the client's own words or from their answer to Leo), documents received and missing, the payment state, a link to the severance estimate when the figures allow it, and a single "Falta:" line. The file is marked ready only when everything is in and the payment is verified.

Leo collects and orders; he does not assess the case. Facts come from rules, not a language model, and nothing leaves the server.

### One thing at a time

- The client's case page opens with Leo's list and a single **"Ahora, solo esto"** card: the price to accept, the payment to make, one question, or one document with its upload box right there. Hiring and payment come first once there is a price; then his questions; then the documents. The three parts (information, documents, payment) are folded underneath, and the milestones and the original description are folded in the side column.
- **"No tengo este documento"**: the client can say so, with a note. Leo stops asking for it and the lawyer sees the note in the file (`POST /portal/casos/:id/no-tengo`).
- **The lawyer hears once** when the client has delivered everything (email `file_ready`), and can press **"Que Leo se lo recuerde"** to send the client a reminder (`POST /admin/casos/:id/recordar`, at most once every 20 hours). Like every email, these name no case details.
- On phones the home page lists the thirteen areas as one short list of names, and the footer is shorter.

## Leo, sympathy

What makes him feel like he cares (all in `public/js/leo.js`, `public/js/app.js` and the "Leo, sympathy" block of `style.css`):

- **Eyes with depth.** The light on his eyes stays put while the eye turns beneath it; the upper lid follows his gaze; when he is moved his eyes fill and glisten.
- **He leans in to listen** while someone writes to him, and nods when a sentence ends or the person pauses, not to the rhythm of the keys.
- **Beside someone who is hurting he gets smaller**, raises his brows, puts a wing over his heart and breathes slowly inside a soft ring (four seconds in, six out).
- **Restraint.** No comic business while someone is writing to him, and none at all once they have written about grief, harm or fear.
- **He never asks anyone to stay.** The tab title no longer calls people back, he says nothing when the pointer leaves the page unless there is unsent writing (then only that it is saved), and he encourages the next step at most once per page, after 90 seconds, never when the person is hurting.

## Calm

Rules the pages follow, and where they live ("Calm" blocks at the end of `app.js` and `style.css`):

- **One loud button per screen.** Buttons that repeat down a list use `.btn-quiet`.
- **Services on a phone:** each area is one line until opened; search still looks through all of them. Prices are one tap away and on every area and service page.
- **Starting a case:** the case first; the person's details, consent and the send button appear after "Continuar". Nothing is hidden when there is an error, something already filled in, or the visitor is signed in. Without JavaScript the whole form shows.
- **A case on a phone:** price, documents, messages and history are tabs; the one that matters for the current step opens first. Links and `#anchors` into a hidden tab open it.
- **Dashboard:** no offers of other services while the client has something to do; no empty "my documents" block.
- **One Leo at a time:** his floating button steps aside while he is on the page with his reply button.
- **Footer on a phone:** link lists fold.
- **Motion:** decoration (button shine, badge shine, bobbing pictures) plays two or three times and rests; only "live" indicators and Leo keep moving.

### Calm, second pass (six areas reviewed in parallel)

Merged as "Calm layer 1–6" at the end of `style.css` and `app.js`:

1. **Home:** one headline, one sentence and one button on a phone's first screen; areas, pledges and the example case fold; quotes change only by hand.
2. **Services:** a phone shows one priced service per area before a tap; area pages list services compactly with "show all" and a search; the service page puts the price on the first screen and folds the detail.
3. **Starting a case:** the area grid folds on a phone; Leo's sticky bubble is a slim strip that no longer covers labels.
4. **Client portal:** one upload box at a time, skipped documents shown as such, desktop case sections as tabs, booking reveals its second step after a time is chosen, the account page is an accordion.
5. **Free resources:** glossary, questions, guides and templates show one group at a time; questionnaires ask one question at a time; calculators lead with the result.
6. **Lawyer's office and firm pages:** the case opens on what needs her now, with the rest folded or in tabs on a phone; templates start folded; contact, security and place pages are shorter.

Every fold is progressive: without JavaScript the full page shows.

### Calm, third pass

- Confetti is kept for one moment only: a finished case. Hiring, answering, earning a stamp and completing a form no longer throw it.
- Result messages stay six seconds and are a slim line on a phone.
- On a phone Leo's floating button peeks in from the right edge instead of sitting on the text.
- The case stepper's current step reads the same as the status badge; the Documents tab counts what Leo counts (delivered plus "no lo tengo").
- After uploading a listed document with more still to deliver, the client returns to Leo's card (`#expediente`), where the next one waits.
- Service search no longer matches on an area's general words, so "divorcio" finds the divorce services, not every family service.
- The phone footer drops the quote and tightens its spacing.

### Calm, fourth pass

- A finished case shows its card and one modest burst of confetti; the owl no longer also flies across the page, and the bare progress line is gone on a phone.
- Search results list name matches first.
- Leo takes back "¡Buena elección!" when the visitor taps "Cambiar servicio".

## Paying in two halves

Fixed fees of RD$10,000 / US$170 or more (`config/firm.js` → `split`) are paid in two halves; smaller fees, monthly plans and percentage fees are paid as before. Rules live in `src/pay.js` (`plan(c)` gives the phase: `first`, `between`, `balance`, `done`).

- Hiring costs nothing. Leo asks his questions and collects the documents first; the starting half is asked for when the file is complete (the client may pay earlier).
- The lawyer confirms the starting half as before; when the case is marked completed the client is asked for the balance, reports it with a receipt and the lawyer confirms it (`balance_status`: none → reported → paid). Final documents are not withheld.
- **Percentage fees with a minimum** (a purchase, a sale, a merger: `config/fees.js`, e.g. 1.5% with a RD$60,000 minimum) start with an advance of half the minimum (`cases.advance_min` holds the minimum). The lawyer records the value of the transaction; the fee is the percentage, never below the minimum, and the balance is that fee less the advance. Recovery fees (30%) start with their RD$35,000 advance instead, and owe nothing more if nothing is recovered.
- The service page, FAQ, engagement record, client and lawyer fee panels show both halves. The lawyer's dashboard has "Del inicio al cobro": started, price accepted, starting payment confirmed, finished, paid in full, and balances owed.

## Leo, the office manager

Leo plans each lawyer's day from the state of the cases (`src/workday.js`, pure functions; tests in `test/workday.test.js`).

- **Plan for today** (top of `/admin`): today's agenda (consultations, reminders with a time), then one task marked "Ahora" and the rest in order, with a time estimate, a progress bar ("2 de 6 hechas") and a "Hecho hoy" list. Tasks are done by doing the work: when the payment is confirmed or the answer sent, Leo ticks the task off by himself (`day_tasks`). Pages opened from the plan show a "Volver a mi plan" bar.
- **Leo's working rules** (house standards, not legal deadlines): verify a payment, answer a message and send a custom fee within 1 working day; start a case within 2 working days of its file being complete and paid; give the client news at least every 7 days while the firm works the case; the service's published time marks an estimated finish date; a client quiet for 7 days gets an optional "write to them". Anything a client is waiting on enters today's plan at once; the deadline only says when it becomes late.
- **A working day's size**: about 6 hours (`config/firm.js` → `workday.minutes`, default 360). Overdue work, money and client answers always stay; the rest beyond that goes to "Si le queda tiempo". Any task except payments, answers and consultations can be moved to the next working day.
- **Calendar** (`/admin/agenda`): month view with consultations, reminders, Leo's deadlines and estimated finish dates, days off and national dates; a day view to note something.
- **Reminders**: lawyers note hearings, appointments and legal deadlines (with or without a time, optionally on a case). Leo puts them in the plan that day.
- **Automatic emails** (`src/office-jobs.js`, every 5 minutes): the morning plan at 7:00 on working days (task count and minutes only), and half an hour before a confirmed consultation or a timed reminder. No case details, like every email.
- **Several lawyers**: a new case goes to the lawyer with the fewest open cases; the case page lets the team change the owner. Older cases without an owner are shared by everyone.

## Calm, fifth pass (one thing per step)

- Client: the dashboard and the case page always name the same next thing (Leo's questions come before documents in both). Hiring no longer talks about paying: "Contratar" only, and the confirmation says Leo now asks for what is missing. Message suggestions depend on where the case stands (at most three; "Ya realicé el pago" is gone). Leo's dashboard line no longer repeats the card under it. "Sus logros" shows only on a finished case. The security line fits one line on most phones.
- Lawyer: the plan is the first thing on the dashboard; the turn counters above it are gone and the case lists are folded under "Panorama de sus casos". A two-column grid could be pushed wider than a phone by a long line; columns now shrink.

## Private preview on Fly.io (yata.do/LegalDO)

For the firm's own testing, Juris runs as its own Fly app, `legaldo-rd` (region `iad`, one machine, a 1 GB volume `legaldo_datos` mounted at `/data` for the database and uploads), set up like Yatá's `yata-rd`. `yata.do/LegalDO` forwards there (a temporary 302 in Yatá's `server.py`, `YATA_LEGALDO_URL`).

- **Kept out of search engines, no password**: `NOINDEX = "1"` in `fly.toml` marks every page `noindex` and `robots.txt` disallows everything. Remove it the day the firm opens. (A Fly secret `PREVIEW_PASSWORD` would also put the site behind the browser's sign-in box; not used.)
- **Deploys**: `.github/workflows/fly.yml` deploys on every push to `main` once the repository has the secret `FLY_API_TOKEN` (`fly tokens create org personal`). The first run creates the app and the volume. Optional repository secrets `ADMIN_EMAIL`, `ADMIN_PASSWORD` (the lawyer's first account) and `PREVIEW_PASSWORD` are copied into Fly secrets.
- By hand instead: `fly deploy --remote-only` from this folder.
- The Render preview (`render.yaml`) is still public and still deploys from `main`; set `PREVIEW_PASSWORD` there too, or suspend that service.
