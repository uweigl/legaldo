# Digital law firm platform (Dominican Republic)

A bilingual (Spanish / English) platform for a fully online law practice:

- **Public site**: home, services with published starting fees, FAQ, privacy policy and terms.
- **Case intake**: a client describes their matter and gets a private portal in one step.
- **Client portal**: case status, fee quote and acceptance, bank-transfer instructions and proof-of-payment upload, secure messages, document upload, consultation booking (times also shown in the client's own time zone).
- **Lawyer panel** (`/admin`): cases needing attention, status updates, quotes, payment confirmation, internal notes, messages, documents, consultations, client list.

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
4. Connect notifications in `src/notify.js` (email or WhatsApp). Until then, events are only written to the server log and nobody is emailed.

## Security built in

- Passwords hashed with scrypt; sessions are random tokens stored hashed, in `HttpOnly`, `SameSite=Lax` cookies.
- CSRF token on every form; strict Content-Security-Policy; no third-party scripts, fonts or trackers.
- Clients can only reach their own cases and files; the admin area answers 404 to non-admins.
- Uploads limited to 15 MB and to document/image types, stored outside the web root under random names, served only through an access-checked download route.
- Login and registration are rate limited.

## Not included yet

- Email/WhatsApp delivery of notifications (hook is ready in `src/notify.js`).
- Online card payments (payment is by bank transfer with proof upload).
- Self-service password reset by email (depends on email delivery).
- Electronic signature of documents.
- More than one lawyer account with separate caseloads (multiple admins work, but all see all cases).
