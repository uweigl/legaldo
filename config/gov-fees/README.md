# What the State and third parties charge, per service

The firm's fee is on each service in `config/services.js`. What the client pays **on top** — government
taxes and fees (DGII, ONAPI, JCE, Migración, Registro de Títulos, courts…) and third-party costs
(notary, alguacil, publications, translators, surveyors) — lives here, one file per area, keyed by service id.
The service page, Leo and `/leo-pasos` show it, so a client knows the whole cost without asking.

Every amount needs a source: an official tariff, a law or resolution, or the official page that publishes it.
Never estimate an official fee without a source. When a cost is set by a private party (notary, surveyor),
give the legal tariff if one exists, or a range the firm stands behind and say so in `note`.

```js
'service-id': {
  checked: '2026-12',                 // when the amounts were last checked
  items: [{
    what: { es: 'Tasa de registro de marca', en: 'Trademark registration fee', de: 'Gebühr der Markeneintragung' },
    by: 'ONAPI',                       // who charges it
    kind: 'state',                     // 'state' (taxes, fees, stamps) or 'third' (notary, alguacil, publication…)
    dop: 5000,                         // a fixed amount in pesos, or
    pct: 3, of: { es: 'el valor del inmueble', en: 'the property value' },   // a percentage of something
    min: 0, max: 0,                    // optional bounds in pesos, or a range: dop: [1500, 3000]
    per: { es: 'por clase', en: 'per class' },   // optional
    when: { es: 'si hay hijos menores', en: 'if there are minor children' },   // optional: only in some cases
    until: '2026-12-31',               // optional: the last day it is charged, when a law already ends it; the row then hides itself
    src: { t: 'ONAPI, tasas vigentes', u: 'https://www.onapi.gob.do/…' },
  }],
  // or, when the service has no state or third-party costs at all:
  none: true, why: { es: '…', en: '…' },
  note: { es: '…', en: '…' },          // optional, shown under the list
}
```

A service without an entry still shows the old general note. `test/gov-fees.test.js` checks every entry.
Texts are in Spanish, English and German (`of` in German goes in the genitive: "des Werts…").
The notary's scale for contracts with a value is in `_notary.js`; use its `row` and `NOTE`.
An entry whose rows are only free (`dop: 0`) shows "Sin costo": if another fee is not known, give the rows a `when`
and name the missing fee in `note`.
