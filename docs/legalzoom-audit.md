# Catalog audit against LegalZoom (US)

**Date:** 3 December 2026.

**Method and limits.** legalzoom.com could not be opened from the build environment (blocked by its network policy), so this audit is based on search-engine results for LegalZoom's own pages (all-products, business, business-operations, personal, forms, tools) and its February 2026 annual report, not on a page-by-page read of the live site. Items marked "unverified" did not appear in those results. Prices were not compared.

**Review needed.** Every Dominican equivalent, description, timeline and price in `config/services.js` was drafted by software and must be reviewed by the firm's lawyer before publication.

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

## Gaps not closed (owner decisions)

| LegalZoom offering | Why it is open |
| --- | --- |
| Self-serve document templates / form library | Needs a document-assembly feature and lawyer-approved templates. Today every document is drafted by the lawyer. |
| Subscription billing | Plans and yearly services exist in the catalog, but renewal and charging are manual; no card payments. |
| Tax preparation and bookkeeping (LZ Tax, LZ Books) | Accounting, not legal work. Needs a partner accountant or an in-house decision. |
| Banking, insurance, website and other partner products | Third-party referrals; need commercial agreements. |
| Free tools (name generators, free trademark search) | The searches here are paid lawyer services; a free ONAPI lookup tool would need a data source. |
| Electronic signature | Not built. |
| Pet protection agreement, other niche forms (unverified) | Low demand; can be handled under "Something else". |
| Immigration | Not a core LegalZoom line and previously excluded from this firm's launch scope. |
