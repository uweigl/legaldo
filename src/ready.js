// Which of the firm's public details are real. A detail still holding its placeholder is never shown to
// visitors; the lawyer sees the list of what is missing in the Oficina Digital.
const firm = require('../config/firm');
const ph = (v) => !v || /[[\]]/.test(String(v));
module.exports = () => {
  const has = {
    bar: !ph(firm.lawyer.bar),
    rnc: !ph(firm.rnc),
    phone: !/^1?8090000000$/.test(String(firm.whatsapp || '')) && !ph(firm.whatsapp),
    email: !ph(firm.email) && !/@example\.(com|org|net)$/i.test(firm.email),
    bank: !ph(firm.bank.bank) && !ph(firm.bank.accountName) && !ph(firm.bank.accountNumber),
  };
  has.all = has.bar && has.phone && has.email && has.bank;
  return has;
};
