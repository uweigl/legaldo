// Before hiring, the firm speaks of "un abogado de Juris" / "a Juris lawyer" / "das Juris-Anwaltsteam",
// never "su abogado" / "your lawyer" (CLAUDE.md, Wording). Texts written for a hired client pass through
// preHire() while the case is not hired yet, so one text serves both moments.
const RULES = [
  [/\bSu abogado(?: o abogada)?\b/g, 'Un abogado de Juris'],
  [/\bsu abogado(?: o abogada)?\b/g, 'un abogado de Juris'],
  [/\bYour lawyer\b/g, 'A Juris lawyer'],
  [/\byour lawyer\b/g, 'a Juris lawyer'],
  [/Ihrer Anwältin oder Ihrem Anwalt/g, 'dem Juris-Anwaltsteam'],
  // German: capital "Das" where a sentence starts, "das" inside one.
  [/(^|[.!?]\s+|>\s*)Ihre Anwältin oder Ihre?n? Anwalt/g, '$1Das Juris-Anwaltsteam'],
  [/Ihre Anwältin oder Ihre?n? Anwalt/g, 'das Juris-Anwaltsteam'],
];

function preHire(text) {
  let s = String(text == null ? '' : text);
  for (const [re, to] of RULES) s = s.replace(re, to);
  return s;
}

// The same for an { es, en, de } trio.
const preHireAll = (x) => (x ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'string' ? preHire(v) : v])) : x);

module.exports = { preHire, preHireAll };
