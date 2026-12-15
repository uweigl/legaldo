# Price review (December 2026)

The firm's policy: compete on convenience and quality, not on the lowest price. When in doubt, the fee is set
toward the upper part of what the market charges. Published fees never include government taxes and fees
(DGII, ONAPI, Registro Mercantil, Registro de Títulos, Migración and others); every service page says so.

All figures are proposals for the lawyer to confirm. The full list is in `docs/fee-schedule.md`
(regenerate it with `node scripts/fee-schedule.js`). Fees live in `config/services.js` (a service's own
price) and `config/fees.js` (fees by id, tiers by keyword, defaults by area).

## What the market charges, and where we now stand

Public sources on Dominican legal fees are thin: mostly price guides, law-firm blogs and expat forums, not an
official tariff. Ley 302-64 on lawyers' fees has minimums by act, but its peso figures date from 1964/1988.

| Service | Market (source) | Before | Now |
|---|---|---|---|
| Property purchase and transfer | Lawyer about 1–1.5% of the price, sometimes 1.5–2.5% with notary; US$2,000–3,000 on a US$200,000 property (Expat Focus, The LatinVestor, Dominican Today) | RD$45,000 flat | 1.5% of the price, minimum RD$60,000 |
| Other purchases and sales of a business or property (1.5% tier) | as above | 1.5%, no minimum | 1.5%, minimum RD$60,000 |
| Residency by investment, pension or income | Legal fees US$3,000–4,000 (relocation lawyer's blog); US$3,500–3,800 all-in including about US$800–1,100 government fees (expat.com forum quotes) | RD$45,000 | RD$175,000 (US$2,915) |
| Temporary residency, work permit, remote-work and religious residency | as above | RD$45,000 | RD$150,000 |
| Naturalization | no figure found; longer and harder than residency | RD$45,000 | RD$175,000 |
| Family reunification | no figure found | RD$45,000 | RD$120,000 |
| Renewal / permanent residency, re-entry permit, Venezuelan normalization | no figure found; less work than a first residency | RD$45,000 | RD$75,000 |
| Other immigration matters (tier and area default) | no figure found | RD$45,000 | RD$75,000 |
| SRL formation | Lawyer RD$25,000–65,000 (cuantomecuesta.com, 2026); RD$15,000–50,000 for bylaws and filings (other guides) | RD$35,000 | RD$50,000 |
| SAS / SA, EIRL, foreign branch | no separate figure; scaled from the SRL | 55,000 / 30,000 / 70,000 | 75,000 / 40,000 / 95,000 |
| Uncontested divorce | About RD$60,000 lawyer's fee (cuantomecuesta.com, 2026) | RD$35,000 | RD$75,000 |
| Trademark registration | US$650 first class (Igerent); US$899 legal fee (Trademark Elite); EUR 800 (Trademarkhost) | RD$12,000 (US$205) | RD$45,000 (US$750) |
| Monthly retainer for a business | RD$15,000–100,000 a month (cuantomecuesta.com, 2026) | RD$4,500 a month, unlimited 30-minute consultations | RD$15,000 a month |
| Personal and family plan | no figure found; one consultation costs RD$2,500 | RD$1,800 a month | RD$4,500 a month |
| Outsourced legal department | top of the retainer range above | RD$15,000 a month | RD$60,000 a month |
| Contingency (share of what is recovered) | Ley 302-64 art. 3: agreed share up to 30%; price guides show 30–40% for labour | 25% | 30% |
| Criminal defence | Serious matters RD$150,000–1,500,000+ (cuantomecuesta.com, 2026) | RD$150,000 | RD$200,000 |
| Consultation (30 minutes) | First hour RD$1,500–5,000 (cuantomecuesta.com, 2026) | RD$2,500 | unchanged: already at the top of the range per hour |

## Changes made on judgment (no public figure found)

- **Documents and contracts priced below the firm's own contract fee:** contract drafting RD$8,000 → 15,000; NDA 5,000 → 8,000; employment contracts 6,500 → 10,000; website terms 12,000 → 25,000; promissory note and vehicle sale 6,000 → 10,000; demand letter 5,000 → 8,000; joint venture 15,000 → 35,000; company policies 18,000 → 35,000; settlement 9,000 → 15,000; sworn statement 3,500 → 5,000; employment letters and sale of goods 4,500 → 8,000.
- **Real estate:** title search 15,000 → 25,000; lease 7,500 → 15,000; lease changes 5,000 → 10,000; property management contract 9,000 → 15,000; gift of property between relatives 35,000 → 60,000.
- **Company upkeep:** annual compliance 15,000 → 25,000 a year; registered address 18,000 → 24,000 a year; bylaw changes 18,000 → 25,000; minutes 6,000 → 8,500; certified copies 4,500 → 6,000; dissolution 45,000 → 75,000; conversion 30,000 → 50,000; reinstating an inactive company 20,000 → 35,000; partners' agreement 25,000 → 40,000.
- **IP:** trademark search 3,500 → 6,000; renewal, assignment or opposition 10,000 → 25,000; copyright registration and IP licences 9,000 → 15,000.
- **Family and estates:** prenuptial agreement 20,000 → 35,000; civil records 9,000 → 12,000; cohabitation agreement 12,000 → 20,000; will 15,000 → 30,000; full estate plan 30,000 → 75,000; power of attorney 6,000 → 8,500; advance directive 8,000 → 12,000. The registrations-and-family-procedures tier (estates, adoption, custody and others) 35,000 → 45,000.
- **Matters a keyword tier priced as a single document**, now priced as the project or dispute they are. Examples:
  - turning a business into a franchise: 18,000 → 75,000
  - startup investment round: 18,000 → 60,000
  - creditor negotiation, anti-corruption programme, AEO customs status: 15,000 or less → 95,000
  - DGII audit, collective bargaining, ending a distribution contract: 15,000 or less → 85,000
  - surrogacy and assisted reproduction agreements: 15,000 → 75,000
  - buying land held under a carta constancia: 8,500 → 60,000
  - collective trademarks: 8,500 → 45,000

  The full list is under "Matters whose name matched a document tier" in `config/fees.js`.
- **Plans that were priced wrongly:** an accompaniment to a signing was charged monthly (now RD$15,000 once); the legal health check was monthly (now RD$45,000 once); team training was monthly (now RD$35,000 per workshop); the outsourced compliance officer was a one-off RD$95,000 for ongoing work (now RD$45,000 a month).
- **Consultation by video call** was RD$12,000 while the same 30-minute consultation books at RD$2,500; it now uses the firm's consultation fee.

## For the lawyer to decide

- Every figure above, above all those changed on judgment.
- 30% contingency is the legal maximum under Ley 302-64; some lawyers stay below it for labour claims.
- 1.5% with a RD$60,000 minimum also applies to low-cost housing (`vivienda-bajo-costo`); a lower minimum may suit those buyers.
- Litigation per instance (RD$85,000), the highest courts and arbitration (RD$175,000) and company projects (RD$95,000) were left as they were: no public figure was found.

## Second pass

**No subscriptions for now.** Dominican clients prefer to pay for each matter, so the 21 services charged monthly or
yearly are no longer offered: the lawyer plans, the outsourced legal department and compliance officer,
bookkeeping, the registered office, trademark watch and the mail address. Their pages redirect to `/servicios`, and
cases opened under them still work (`allById` in `config/services.js`). The "Planes" area is now "Consultas y
acompañamiento": video and urgent consultations, second opinions, a lawyer at a signing, the legal health check
and team workshops, each paid once. Annual corporate compliance stays as a one-off for the year hired, with no
automatic renewal. The employee equity plan had been charged monthly by mistake; it is a one-off RD$75,000 project.

**What a fee covers is now stated**:
- per court stage for litigation, criminal defence and contested divorce; the service page explains that an appeal is hired separately
- per person for immigration
- per class for trademarks
- per document for certificates, apostilles and notarial acts
- per document of up to 3 pages for translations

These one-off units still pay in two halves; only monthly or yearly fees did not.

**Raised:**
- **Contested divorce:** RD$85,000 → RD$150,000 per stage. The market is RD$120,000–400,000+ (cuantomecuesta.com, April 2026).
- **Divorce when the spouse cannot be found:** RD$45,000 → RD$150,000.
- **Divorce for foreigners:** RD$45,000 → RD$75,000, the same as the uncontested divorce.
- **Company formations priced below the plain SRL:**
  - foreign company moving here: RD$35,000 → 95,000
  - foreign NGO: RD$45,000 → 75,000
  - family holding, cooperative, company abroad, online company abroad and associations: RD$35,000–45,000 → 60,000
  - professional company and formalizing a running business: RD$35,000 → 50,000
- **Estates, judgment, no public figure found:**
  - estate and heirs: RD$45,000 → 75,000
  - estates left undone for generations: RD$45,000 → 120,000
  - a deceased owner's property, executor, inherited business: RD$45,000 → 75,000
- **Workplace privacy advice:** RD$8,500 → RD$25,000. The certificate tier had priced it as one document.

**For the lawyer:** "Violencia intrafamiliar y órdenes de protección" serves victims but falls in the
criminal tier (RD$200,000 per stage); a lower fee for victims may be wanted. No change was made.

Added sources: cuantomecuesta.com, divorce (April 2026), https://cuantomecuesta.com/rd/divorcio/ (search-result
excerpt; the page could not be opened from this environment).

## Third pass

- **Divorces at the top of the market range**, since the firm does not focus on them:
  - uncontested, for foreigners, and never pronounced or registered: RD$80,000 (the price guide's uncontested range is about RD$60,000–78,000 all in)
  - contested: RD$400,000 per stage, and the same when the spouse cannot be found (the price guide's contested range is RD$120,000–400,000+)

  Partition after divorce and provisional measures keep the litigation fee of RD$85,000 per stage.
- **Third-party costs** (notary, process server, publications) are now named as separate next to every price, not only in the FAQ and the engagement terms.
- **Quotes can no longer undercut what is published.** On a percentage service the lawyer cannot send a fee below its published minimum. On a fixed-price service, charging less than the published price needs the "Charge less than the published price" box ticked.
- **Checked, no change:**
  - Dollar prices use a fixed RD$60 per US$ (`usdRate` in `config/firm.js`), changed only if the Central Bank rate moves more than 10% away (RD$54 or below, RD$66 or above). The rate was RD$62.79 at the end of 2025 (elCaribe, 29 Dec 2025).
  - The 323 document templates are free with an account but unpublished until the lawyer publishes them. Many overlap with paid services (NDAs, contracts, letters); decide which to publish with that in mind.
- **Minimum on shares of what is recovered:** 30% now carries a minimum of RD$35,000, and the lawyer cannot quote below it. The labour price guide shows RD$15,000–50,000 fixed on top of a 30–40% share, and Ley 302-64 says an agreed share may not fall below the law's minimum fee. Claims worth less than about RD$117,000 now pay more than 30%; a very small claim may not be worth bringing at this fee.

## Starting advance on recovery cases

Services charged as 30% of what is recovered now start with a RD$35,000 advance, credited toward the 30%:
- **When the case opens:** the advance is set automatically, so the client can hire at once. Leo asks for it as the starting payment, once the file is complete.
- **When money is recovered:** the lawyer records the amount (or 0) on the case page. The balance is 30% of that amount minus the advance, never below zero.
- **The client:** sees the breakdown in the portal and pays the balance the usual way. The email only says there is news on the case.

The published fee reads "30% de lo que se recupere; para empezar se pagan RD$35,000, a cuenta del 30%". The client's page and the engagement record say the advance is not returned if nothing is recovered: **the lawyer must confirm this term**.

## Sources

- Expat Focus, buying property in the Dominican Republic: https://www.expatfocus.com/dominican-republic/guide/dominican-republic-buying-property
- The LatinVestor, Santo Domingo property taxes and fees: https://thelatinvestor.com/blogs/news/santo-domingo-property-taxes-fees
- Dominican Today, Expats' Corner (13 Dec 2023): https://dominicantoday.com/?p=199479
- expat.com forum, legal fees on purchase: https://www.expat.com/en/forum/central-america/dominican-republic/700130-legal-fees-on-purchase.html
- expat.com forum, retirement visas: https://www.expat.com/en/forum/central-america/dominican-republic/1043477-retirement-visas.html
- expat.com forum, residency visa: https://www.expat.com/en/forum/central-america/dominican-republic/708285-residency-visa.html
- Dominican Republic real estate residency route (lawyer's blog): https://www.borderpilot.com/blog/dominican-republic-real-estate-residency-route
- cuantomecuesta.com, lawyers' fees, SRL formation and divorce (April 2026): https://cuantomecuesta.com/rd/abogado-honorarios/ · https://cuantomecuesta.com/rd/constitucion-empresa-srl-sas/ · https://cuantomecuesta.com/rd/divorcio/
- Igerent, trademark registration in the Dominican Republic: https://igerent.com/trademark-registration-dominican-republic
- Trademark Elite, Dominican Republic: https://www.trademarkelite.com/trademark/trademark-service/DO
- Ley 302 de 1964 sobre honorarios de los abogados (text): https://drlawyer.com/espanol/leyes/ley-302-de-1964-sobre-honorarios-de-los-abogados/

The figures from these pages were read from search-result excerpts; the pages themselves could not be opened from
this environment, so check them before quoting.
- elCaribe, dollar rate 29 Dec 2025: https://www.elcaribe.com.do/panorama/dinero/dolar-hoy-republica-dominicana-29-diciembre-2025/
