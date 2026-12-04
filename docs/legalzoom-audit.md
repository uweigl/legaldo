# Catalog audit against LegalZoom (US)

**Date:** 3 December 2026 (second pass).

**Method.** Second pass read LegalZoom's live pages directly: all-products, business formation, business operations, intellectual property, personal, marriage and divorce, attorneys, legal services, templates (840 templates in 14 categories) and tools. The first pass relied on search results only. Prices were not compared.

**Review needed.** Every Dominican equivalent, description, timeline and price in `config/services.js` was drafted by software and must be reviewed by the firm's lawyer before publication. The catalog now has 70 services in 8 areas.

## Covered: LegalZoom service → Dominican equivalent (service id)

| LegalZoom (US) | This firm (DR) | Status |
| --- | --- | --- |
| LLC formation | SRL (`srl`) | existed |
| C / S corporation | SAS or SA (`sas`) | added |
| Nonprofit, 501(c)(3) application | ASFL with tax-exemption registration (`asfl`) | added |
| Sole proprietorship | EIRL (`eirl`), persona física (`persona-fisica`) | existed / added |
| DBA, entity name check and reservation | Trade name search and registration at ONAPI (`nombre-comercial`) | added |
| EIN | RNC (`rnc`) | added |
| Operating agreement | Partners' agreement (`acuerdo-socios`) | added |
| Foreign qualification | Foreign company / branch registration (`sucursal`) | added |
| Registered agent, virtual mail address | Registered office and notice agent (`domicilio`) | added |
| Annual report, compliance calendar | Annual corporate compliance (`cumplimiento`) | existed, extended |
| Amendment, corporate changes | Bylaw amendments and company changes (`modificacion`) | added |
| Bylaws and resolutions, corporate minutes | Minutes and resolutions (`actas`) | added |
| Beneficial ownership report | Beneficial owner filing with DGII (`beneficiario-final`) | added |
| Certificate of good standing | Company certificates (`certificaciones`) | added |
| Business licenses | Permits and licenses (`licencias`) | added |
| Seller's permit / sales tax registration (unverified) | NCF / e-CF invoice authorization (`ncf`) | added |
| Payroll / employer setup | TSS and labor ministry registration (`empleador`) | added |
| Dissolution | Dissolution and liquidation (`disolucion`) | added |
| Trademark registration | ONAPI trademark (`marca`) | existed |
| Free trademark search | Trademark search (`busqueda-marca`, paid) | added |
| Trademark monitoring | Trademark monitoring (`vigilancia-marca`) | added |
| Trademark renewal / assignment / office actions | `marca-gestion` | added |
| Copyright registration | ONDA registration (`derecho-autor`) | added |
| Patent (provisional, utility, design) | Patent, utility model, industrial design (`patente`) | added |
| Contract templates, contract review | Contract drafting or review (`contrato`) | existed |
| Employment and contractor agreements | `laboral` | added |
| NDA | `confidencialidad` | added |
| Website terms and privacy policy | `terminos-web` | added |
| Promissory note, loan agreement | `pagare` | added |
| Bill of sale | Vehicle sale and transfer (`vehiculo`) | added |
| Demand letter | Demand letter and bailiff notice (`cobro`) | added |
| Property deed transfer | Purchase and title transfer (`compraventa`), family transfer (`donacion-inmueble`) | existed / added |
| Residential and commercial lease | `alquiler` | existed, extended |
| Eviction notice | Eviction and rent collection (`desalojo`) | added |
| Uncontested divorce | `divorcio` (plus `divorcio-contencioso`) | existed / added |
| Prenuptial agreement | Marital property regime (`regimen-matrimonial`) | added |
| Name change (unverified) | `cambio-nombre`, civil record correction (`actas-civil`) | added |
| Last will and testament | `testamento` | existed |
| Estate plan bundles | `plan-patrimonial` | added |
| Power of attorney | `poder` | existed |
| Living will / advance directive | `voluntad-anticipada` | added, see note 1 |
| Living trust | Fideicomiso under Law 189-11 (`fideicomiso`) | added, see note 2 |
| Probate (via attorney network) | `sucesion` | existed |
| Business attorney plan | `plan-negocio` | added |
| Personal attorney plan | `plan-personal` | added |

Also offered here with no LegalZoom counterpart: title due diligence (`titulo`), deslinde (`deslinde`), custody and child support (`hijos`).

Notes for the lawyer:

1. Advance directives have no dedicated statute in the DR that I could confirm; the service is described as a notarial declaration. Confirm it is something the firm wants to offer and how.
2. A Dominican fideicomiso requires an authorized fiduciary and is not a like-for-like substitute for a US revocable living trust. The entry is by quote and described as structuring.

## Second pass: added after reading the live site

| LegalZoom (US) | This firm (DR) |
| --- | --- |
| Entity conversion | Company conversion (`transformacion`) |
| Reinstatement | Regularization of an inactive or lapsed company (`regularizacion`) |
| Corporate supplies | Corporate records kit: registers, minute book, certificates, seal (`libros`) |
| Certified copies | Folded into `certificaciones` |
| LZ Books, tax | Tax advice and DGII representation (`fiscal`); bookkeeping and filings with partner accountants (`contabilidad`) |
| Patent search, professional patent drawings | `busqueda-patente`; drawings folded into `patente` |
| Templates: IP assignments, licenses, release forms | `cesion-pi` |
| Templates: letters of intent, MOUs, term sheets, joint ventures, distribution | `sociedad-jv` |
| Templates: business policies, employee handbook | `politicas-empresa` |
| Templates: offer, warning, termination and other employment letters | `cartas-laborales` |
| Templates: bills of sale (boats, equipment, animals) | `venta-bienes` |
| Templates: settlement, release, debt settlement | `acuerdo-transaccional` |
| Templates: affidavits | Notarized sworn statement (`declaracion-jurada`) |
| Templates: lease assignment, sublease, landlord consents, notices | `alquiler-gestion` |
| Templates: property management agreement | `admin-propiedad` |
| Templates: cohabitation agreement | `union-libre` |
| Virtual Mail (personal) | Mail address with scanning (`correspondencia`) |
| eSignature | Built into the portal: the lawyer marks a document as needing signature; the client signs by typing their name; a record keeps name, time, IP and file fingerprint |
| Entity Type Recommender (free tool) | Built: `/herramientas/tipo-de-empresa` |

Note for the lawyer on e-signature: it is a simple electronic signature tied to the client's password-protected account. Whether it suffices for a given document under Law 126-02, and which documents still need a notary or wet ink, is your call.

## Removed as US-only, with no Dominican equivalent

| LegalZoom offering | Reason |
| --- | --- |
| Initial report | A filing some US states require after formation; nothing comparable after a Dominican incorporation. |
| S-corp election and its deadline checker | A US federal tax status. |
| Franchise Tax Estimator | A US state tax. |
| Registered Agent Requirement Checker, DBA Requirement Checker, state filing previews, state LLC guides | Compare rules across US states; the DR has one national regime. |
| State-specific notices to pay rent or quit, state policies and affidavits | Per-state forms; the Dominican versions are covered by `desalojo`, `alquiler-gestion`, `politicas-empresa` and `declaracion-jurada`. |
| Business Credit (credit ladder) | Reports payments to US business credit bureaus. |
| Attorney directory | A network of independent US attorneys; this is a single firm. |

## Gaps not closed (owner decisions)

| LegalZoom offering | Why it is open |
| --- | --- |
| Self-serve template library with editor | **Built**: `/plantillas`, 323 Dominican templates. See "Template library coverage" below. |
| Non-legal business templates (proposals, quotes, invoices, receipts, business plans) | **Built** inside the template library (category *Propuestas, cotizaciones y facturas*). |
| Doc Assist AI (automated document review) | **Built, off by default**: `/herramientas/revisar-documento`. Enabling it (`AI_REVIEW=on` plus an API key) sends client text to Anthropic; that is your decision, and it is untested against the live API. |
| Subscription billing and card payments | Plans and yearly services are in the catalog, but charging and renewal are manual. |
| Bookkeeping delivery | Listed as `contabilidad`, but it depends on partner accountants you have yet to appoint. Remove it if you will not offer it. |
| Other free tools | **Built**: see "Free tools coverage" below. Name and trademark availability link to ONAPI's own search, since ONAPI offers no data feed. |
| Satisfaction guarantee page | A refund promise is a commercial and ethical decision for the firm; none is published. |
| Careers, press, partner and attorney-network pages | Corporate pages, not services; add when the firm needs them. |
| Business Advisory Plan | I could not read what distinguishes it from the Business Attorney Plan; only the two main plans are mirrored. |
| Partner products (banking, insurance, websites) | Third-party referrals; need commercial agreements. |
| Immigration | Not a LegalZoom line and excluded from this firm's launch scope. |

## Free tools coverage

| LegalZoom tool | Dominican equivalent |
| --- | --- |
| Business entity quiz | `/herramientas/tipo-de-empresa` (built earlier) |
| State formation requirements | `/herramientas/requisitos-constitucion` (SRL, EIRL, SAS, persona física, ASFL) |
| Business name generator, name availability search | `/herramientas/nombre-empresa`: ideas plus form rules; availability is checked at ONAPI |
| Trademark search, trademark class finder | `/herramientas/clase-marca`; the search itself is ONAPI's |
| Business health check | `/herramientas/salud-empresa` |
| Estate planning quiz | `/herramientas/plan-patrimonial` |
| Personal injury settlement calculator | Replaced by `/herramientas/prestaciones-laborales`, the calculation Dominican clients actually ask for |
| Operating agreement gap checker, single- vs multi-member decider | `/herramientas/estatutos-socios` |
| Corporate formalities gap checker | `/herramientas/formalidades-societarias` |
| Payroll tax registration checklist | `/herramientas/registro-empleador` (RNC, TSS, Ministry of Labour) |
| Bookkeeping health score | `/herramientas/salud-contable` |
| Business compliance check, compliance calendar | `/herramientas/calendario-cumplimiento` |
| EIN requirement checker | Guide `/guias/necesito-rnc` |
| Name generator pages by industry | Activity suggestions inside the name generator |
| Compare pages (formation, IP, estate planning) | Guides `srl-eirl-sas`, `proteger-propiedad-intelectual`, `testamento-poder-fideicomiso` |
| Business glossary | `/glosario` (44 Dominican terms) |
| About us, Security | `/nosotros`, `/seguridad` |
| Account: authorized contacts | *Mi cuenta* → people the firm may inform; the lawyer sees them in the client list |
| Articles and guides | `/guias` (nine guides) |
| Contact / call us | `/contacto` |

Removed as US-only: franchise tax estimator (state franchise taxes), S-corp election deadline calculator, 501(c)(3) eligibility checker, federal and state grant search.

## Template library coverage

Compared against the 420 templates listed on LegalZoom's templates page. Every listed template has a Dominican equivalent in `templates/` except those below.

**Removed as US-only (no Dominican equivalent)**

| LegalZoom templates | Why |
|---|---|
| State "Notice to pay rent or quit / Notice to quit" forms (about 30 states) | US state eviction statutes. Replaced by one Dominican rent demand letter (`intimacion-pago-alquiler`). |
| California / New York policy variants, California lien releases and waivers, state general affidavits | State-specific law. One Dominican version of each policy and one sworn statement (`declaracion-jurada`) are offered. |
| Pre- and post-adverse action disclosure letters | US Fair Credit Reporting Act procedure. |
| Quitclaim bill of sale | US concept; the Dominican sale contracts carry the Civil Code warranties. |
| Snow plowing and snow removal contracts | Not applicable in the Dominican Republic. |
| Series A / venture capital term sheets | Based on US preferred-stock practice; one general investment term sheet (`hoja-terminos`) is offered. |

**Merged**: variants that differ only by a choice are one template with a selector (exclusive / non-exclusive agency, fixed price / cost-plus construction, artwork / written-work copyright license, secured / unsecured notes via an optional collateral field, limited / unlimited guarantee via an optional cap). Clinical trial agreement is covered only by the general research and development contract and should be drafted by a lawyer.

**For the lawyer to check first**: employment termination letter (desahucio), fixed-term and domestic work contracts, non-compete (enforceability after employment), distribution and agency contracts (Law 173), security agreement (Law 45-20), commercial lease clause on *punto comercial*, cohabitation agreement, promissory notes, promise of sale of real estate, and the statutory references cited throughout.
