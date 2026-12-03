// Demo data for trying the platform locally. Never run this in production.
//   npm run seed
// Lawyer:  abogado@demo.test / demo-abogado-2026
// Client:  cliente@demo.test / demo-cliente-2026
const { get, run, now } = require('../src/db');
const { hashPassword } = require('../src/security');
const cases = require('../src/cases');
const { listSlots } = require('../src/slots');

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed demo data in production.');
  process.exit(1);
}
if (get('SELECT 1 AS x FROM users')) {
  console.log('Database already has users; nothing seeded.');
  process.exit(0);
}

const mk = (email, pw, name, role, country) =>
  run(
    'INSERT INTO users (email, password_hash, name, phone, country, role, created_at) VALUES (?,?,?,?,?,?,?)',
    email, hashPassword(pw), name, '+1 809 555 0100', country, role, now()
  ).id;

const adminId = mk('abogado@demo.test', 'demo-abogado-2026', 'Lic. Demo', 'admin', 'República Dominicana');
const clientId = mk('cliente@demo.test', 'demo-cliente-2026', 'María Pérez', 'client', 'Estados Unidos');
const admin = { id: adminId, role: 'admin', name: 'Lic. Demo' };
const client = { id: clientId, role: 'client', name: 'María Pérez' };

const a = cases.createCase(client, 'compraventa', 'Vivo en Nueva York y quiero comprar un apartamento en Santiago. El vendedor me envió copia del título y quiero verificarlo antes de pagar el inicial.');
run(`UPDATE cases SET status = 'quoted', quote_amount = 45000, quote_currency = 'DOP', quote_note = ? WHERE id = ?`,
  'Incluye investigación de título, contrato de venta y transferencia. El impuesto de transferencia y las tasas del Registro de Títulos se pagan aparte.', a);
cases.addEvent(a, 'status', { status: 'reviewing' });
cases.addEvent(a, 'quote');
cases.addMessage(cases.loadCase(a), admin, 'Buenas tardes, María. Revisé la copia del título. Le envié la cotización; al aceptarla solicito la certificación de estado jurídico.');
cases.addMessage(cases.loadCase(a), client, 'Gracias, licenciado. ¿Puedo firmar el contrato desde Nueva York?');

cases.createCase(client, 'poder', 'Necesito un poder para que mi hermana pueda firmar por mí la compra del apartamento.');

const days = listSlots();
if (days.length) {
  run('INSERT INTO consultations (user_id, case_id, starts_at, mode, topic, created_at) VALUES (?,?,?,?,?,?)',
    clientId, a, days[0].slots[2] || days[0].slots[0], 'video', 'Dudas sobre la firma del contrato desde el exterior', now());
}
// Demo only: publish every template so the library can be tried.
for (const t of require('../src/templates').defs) run('INSERT OR REPLACE INTO template_state (id, published, updated_at) VALUES (?,1,?)', t.id, now());
console.log('Demo data created.\n  Lawyer: abogado@demo.test / demo-abogado-2026\n  Client: cliente@demo.test / demo-cliente-2026');
