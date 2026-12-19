// Every client has a lawyer of their own from the moment they sign up. Leo assigns the lawyer with the fewest
// clients (with one lawyer, always that lawyer); a client's new cases go to that same lawyer. The client sees the
// lawyer's card in the Oficina Digital: name, matrícula, languages, a short introduction and how to reach them.
// Each lawyer fills the card in the Despacho, under Mi cuenta ("Mi ficha para los clientes").
const { get, run } = require('./db');

const LANGS = ['es', 'en', 'de'];
const TITLES = ['abogada', 'abogado'];

const isLawyer = (id) => !!(id && get("SELECT 1 FROM users WHERE id = ? AND role = 'admin'", id));

// The lawyer with the fewest clients, then the fewest open cases, then the oldest account.
function leastBusy() {
  const row = get(`SELECT u.id FROM users u WHERE u.role = 'admin'
    ORDER BY (SELECT COUNT(*) FROM users c WHERE c.lawyer_id = u.id AND c.role = 'client'),
             (SELECT COUNT(*) FROM cases k WHERE k.lawyer_id = u.id AND k.status NOT IN ('completed','closed')), u.id LIMIT 1`);
  return row ? row.id : null;
}

// Gives a client their lawyer if they have none (or theirs is no longer a lawyer at the firm). A client who
// already has cases keeps the lawyer of their latest case. Returns the lawyer's id, or null with no lawyers.
function assign(userId) {
  const u = get('SELECT id, role, lawyer_id FROM users WHERE id = ?', userId);
  if (!u || u.role !== 'client') return null;
  if (isLawyer(u.lawyer_id)) return u.lawyer_id;
  const last = get('SELECT lawyer_id FROM cases WHERE user_id = ? AND lawyer_id IS NOT NULL ORDER BY id DESC LIMIT 1', userId);
  const id = last && isLawyer(last.lawyer_id) ? last.lawyer_id : leastBusy();
  if (id) run('UPDATE users SET lawyer_id = ? WHERE id = ?', id, userId);
  return id;
}

// What the client sees of their lawyer. Only what the lawyer chose to show: the login email stays private.
function cardFor(user) {
  if (!user || user.role !== 'client') return null;
  const id = assign(user.id);
  const l = id && get('SELECT id, name, law_title, bar_no, law_langs, law_bio, law_email, law_phone, away_until FROM users WHERE id = ?', id);
  if (!l) return null;
  const phone = (l.law_phone || '').trim();
  const digits = phone.replace(/[^\d]/g, '');
  return {
    id: l.id,
    name: l.name,
    title: TITLES.includes(l.law_title) ? l.law_title : null,
    initials: l.name.replace(/^(Lic|Licda|Licdo|Dr|Dra)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(''),
    bar: (l.bar_no || '').trim() || null,
    langs: String(l.law_langs || '').split(',').filter((x) => LANGS.includes(x)),
    bio: (l.law_bio || '').trim() || null,
    email: (l.law_email || '').trim() || null,
    phone: phone || null,
    tel: digits ? (phone.trim().startsWith('+') ? '+' : '') + digits : null,
    whatsapp: digits.length >= 10 ? digits.length === 10 ? '1' + digits : digits : null,
    // "Fuera de la oficina hasta": shown until that day, inclusive
    awayUntil: l.away_until && l.away_until >= require('./slots').todayDR() ? l.away_until : null,
  };
}

module.exports = { assign, cardFor, leastBusy, isLawyer, LANGS, TITLES };
