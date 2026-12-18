// Before hiring, the firm speaks of "un abogado de LeoDO" / "a LeoDO lawyer" / "das LeoDO-Anwaltsteam",
// never "su abogado" / "your lawyer" (CLAUDE.md, Wording). Texts written for a hired client pass through
// preHire() while the case is not hired yet, so one text serves both moments.
const RULES = [
  [/\bSu abogado(?: o abogada)?\b/g, 'Un abogado de LeoDO'],
  [/\bsu abogado(?: o abogada)?\b/g, 'un abogado de LeoDO'],
  [/\bYour lawyer\b/g, 'A LeoDO lawyer'],
  [/\byour lawyer\b/g, 'a LeoDO lawyer'],
  [/Ihrer Anwältin oder Ihrem Anwalt/g, 'dem LeoDO-Anwaltsteam'],
  // German: capital "Das" where a sentence starts, "das" inside one.
  [/(^|[.!?]\s+|>\s*)Ihre Anwältin oder Ihre?n? Anwalt/g, '$1Das LeoDO-Anwaltsteam'],
  [/Ihre Anwältin oder Ihre?n? Anwalt/g, 'das LeoDO-Anwaltsteam'],
];

function preHire(text) {
  let s = String(text == null ? '' : text);
  for (const [re, to] of RULES) s = s.replace(re, to);
  return s;
}

// The same for an { es, en, de } trio.
const preHireAll = (x) => (x ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'string' ? preHire(v) : v])) : x);

module.exports = { preHire, preHireAll };
