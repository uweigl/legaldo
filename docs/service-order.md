# Service order and catalogue audit

Internal working notes, not published on the site. `config/services.js` → `MOST_NEEDED` follows part 2b below (the proposed `planilla-personal` is left out until that service exists). Part 1 lists proposed new services and duplicates: **none of them is applied yet**; they wait for a lawyer to check the facts, documents and fees. Every figure was taken from a search extract of the linked page; read the original before any figure is used publicly. Replace the order with the firm's own case counts once there is traffic.

---



## How this was done, and its limits

- Catalogue: `config/services.js`, 695 entries (694 + `otro`). Every candidate gap was checked against ids, names, summaries and documents (a script over `name.es`, `summary.es`, `docs`) and against the everyday phrasings in `config/service-phrases.json` before being called a gap.
- `config/services.js` already holds `MOST_NEEDED` (top services per area) and a note that "No subscriptions for now: Dominican clients prefer to pay for each matter". A retainer ("iguala") was **not** treated as a gap for that reason. Refugee applications are left out on purpose (`NOT_OFFERED`).
- **Source caveat.** From this session, WebFetch could not open most Dominican pages: migracion.gob.do returned 403, and eldinero.com.do, eldia.com.do and observatorio.poderjudicial.gob.do did not resolve (they are outside the session's allowed network). Every figure below comes from the search engine's extract of the page named. The page itself was **not** opened. Read the official PDF before a figure goes on the site; the site's rule is "every fact has a source".
- No figure was made up. Where nothing was found, the table says so.

---

## Part 1. Gap audit

### Main finding

The catalogue is close to saturated. After checking names, summaries, documents and phrasings, **7 real gaps** remain, plus 2 rules to watch that are not in force yet. Most other "missing" needs are already covered under other wording. The aim of 10–30 gaps was not met because padding the list with near-duplicates would make the catalogue worse: Part 1c shows it already has about 30 duplicate or overlapping entries.

### 1a. Real gaps (proposed new services)

Fees in RD$. The comparison services are the nearest ones in `services.js`, and the suggested price rounds up from them, as asked.

**Done 2026-12-18:** all seven are in `config/services.js` at the suggested fees, with Spanish and English phrasings (and German words for solar in `public/js/leo-de.js`). Government fees shown only where a source was already on file: `compraventa-mejora` (notary's legalisation, Ley 140-15 art. 66) and `seguro-prestamo-fallecido` (acta de defunción, JCE). No fee is published for the MIVHED licence itself (not confirmed on an official page). Remittance wording (1c) added to `banco-reclamo` and `transferencia-error`. **For the lawyer:** review each new service's text, documents and fee.

#### G1. `licencia-construccion` (inmobiliario)
- **Name.** es: Licencia de construcción para su casa · en: Building permit for your home
- **Summary.** es: Planos, no objeción del ayuntamiento y licencia del Ministerio de Vivienda (MIVHED) para construir o ampliar su vivienda. · en: Plans, the town council's no-objection and the Ministry of Housing (MIVHED) licence to build or extend your home.
- **Why it is a gap.** The only service for this today is `operar/ambiental` ("Permisos ambientales, uso de suelo y construcción … para su proyecto"), which is written for businesses. Leo's phrasings already send "licencia de construcción en el ayuntamiento" there. `obra-paralizada` covers building without a permit *after* the fact. Homeowners, people in the diaspora building at home, and foreign villa buyers have no pre-construction service of their own.
- **Evidence of need.** MIVHED issued 1,531 building licences to private projects in 2024; 15.7% of them were for houses ([elDinero](https://eldinero.com.do/335786/gobierno-otorgo-1531-licencias-de-construccion-al-sector-privado-en-2024/)). It issued 1,122 between January and July 2026, 85% more than in the same months of 2025 ([El Nuevo Diario](https://elnuevodiario.com.do/mivhed-dice-que-emitio-1122-licencias-de-construccion-entre-enero-y-julio-un-85-mas-que-en-2025/)). MIVHED is working toward a 30-day objective for licences ([Presidencia](https://www.presidencia.gob.do/noticias/mivhed-avanza-hacia-licencias-de-construccion-en-un-plazo-objetivo-de-30-dias)).
- **Documents.** Certificado de título (or proof of rights over the land); cédula or passport; plans signed by a CODIA-registered architect or engineer; land survey (mensura or plano catastral); estimated budget; town council use-of-land letter if already obtained.
- **Government fees.** MIVHED's fixed fees reported in the press: licence duplicate RD$5,000, modification RD$8,500, renewal RD$5,700; low-cost housing licences are exempt ([CDN](https://cdn.com.do/economicas/mived-establece-nuevas-tasas-por-servicios/); also [Presidencia](https://presidencia.gob.do/noticias/mived-actualiza-tasas-de-servicios-para-fortalecer-las-inspecciones-de-edificaciones)). The fee for the licence itself (inmobiliario.do reports 0.1% of the appraised value above RD$6M) was **not** confirmed on an official page. Do not publish it until MIVHED's own tariff is read.
- **Time.** No reliable source; the 30 days is a target, not a measured time.
- **Suggested fee.** RD$45,000. Compare `ambiental` 45,000, `obra-paralizada` 45,000, `mejoras` 45,000.

#### G2. `paneles-solares` (inmobiliario; could sit in operar)
- **Name.** es: Paneles solares en su casa o negocio: interconexión y contrato con la distribuidora · en: Rooftop solar for your home or business: grid connection and contract with the power company
- **Summary.** es: Solicitud a la EDE, contrato de interconexión, revisión del contrato con el instalador y reclamaciones por créditos de energía. · en: Application to the distributor, interconnection agreement, review of the installer's contract and claims over energy credits.
- **Why it is a gap.** Current solar services are `energia` (utility-scale PPAs, RD$95,000), `telecom-energia` (selling power) and `antenas-vallas-solar` (renting your roof to a company). None covers a homeowner or shop putting panels on its own roof. A new rule makes this timely: SIE Resolución SIE-007-2026-REG (new Reglamento de Generación Distribuida). Applications are now digital, the distributor has 45 days to answer or the application counts as approved, and existing net-metering users have a 5-year transition ([Presidencia](https://presidencia.gob.do/noticias/superintendencia-de-electricidad-emite-nuevo-reglamento-de-generacion-distribuida-para); [elDinero](https://eldinero.com.do/352295/prosumidores-bajo-nuevas-reglas-sie-actualiza-reglamento-de-autogeneracion/)).
- **Evidence of need.** 14,763 customers installed panels under net metering from 2012 to 2023 ([elDinero](https://eldinero.com.do/?p=276998), search extract). Edesur alone had 5,029 such customers by February 2024 ([elDinero](https://eldinero.com.do/?p=283236), search extract).
- **Documents.** Latest electricity bill (NIC); cédula, or RNC for a business; title or lease with the owner's authorisation; installer's quote and contract; technical specification of the system.
- **Government fees.** None confirmed.
- **Time.** By rule, the distributor answers within 45 days (source above). The full process time has no source.
- **Suggested fee.** RD$40,000. Compare `antenas-vallas-solar` 40,000, `contrato-tecnologia` 45,000, `energia` 95,000.

#### G3. `planilla-personal` (operar)
- **Name.** es: Planilla del personal fijo (DGT-3) y cambios de personal (DGT-4) · en: Annual staff register (DGT-3) and staff changes (DGT-4)
- **Summary.** es: Registramos o renovamos su planilla en el SIRLA antes del 15 de enero y reportamos altas, bajas y cambios. · en: We file or renew your staff register on SIRLA before 15 January and report hires, exits and changes.
- **Why it is a gap.** `empleador` covers the first registration (RD$12,000) and `auditoria-laboral` is a RD$95,000 audit. Nothing covers the recurring yearly filing that every employer owes. Inspectors write up employers who miss it.
- **Evidence of need.** Renewed every year by 15 January under art. 15 of Reglamento 258-93, and first filed within 15 days of starting operations ([Presidencia](https://presidencia.gob.do/noticias/ministerio-de-trabajo-recuerda-empleadores-que-el-plazo-para-presentar-planilla-de); [Acento](https://acento.com.do/economia/que-es-la-planilla-del-personal-fijo-dgt-3-que-exige-el-ministerio-de-trabajo-9605458.html)). The January 2026 deadline was extended to 31 January ([Presidencia](https://presidencia.gob.do/noticias/ministerio-de-trabajo-extiende-plazo-para-registro-de-la-planilla-del-personal-fijo-dgt-3)). 43,115 companies and 68,859 establishments were registered in SIRLA in 2024 ([Ministerio de Trabajo, Memoria 2024](https://transparencia.mt.gob.do/images/docs/plan_estrategico/memorias-institucionales/2024/MEMORIA%20INSTITUCIONALcompleta%20(2)%20(1).pdf)).
- **Documents.** RNC and Registro Mercantil; employee list with cédula, position, salary and start date; SIRLA access or authorisation; latest TSS payroll.
- **Government fees.** None found. That the filing is free is likely but not confirmed.
- **Time.** No source for a duration. The legal deadline is 15 January.
- **Suggested fee.** RD$12,000. Compare `empleador` 12,000, `ncf` 7,500, `beneficiario-final` 7,500. Renewals already fit `src/renewals.js`.

#### G4. `naturalizacion-169-14` (migracion)
- **Name.** es: Naturalización especial de la Ley 169-14 (Grupo B) y documentos de sus hijos · en: Special naturalisation under Law 169-14 (Group B) and your children's documents
- **Summary.** es: Para nacidos en el país de padres extranjeros inscritos en el Libro de Extranjería: residencia, naturalización y actas de sus hijos. · en: For people born in the DR to foreign parents and entered in the foreigners' registry: residency, naturalisation and their children's records.
- **Why it is a gap.** `acta-cedula-suspendida` covers Group A (JCE-registered people whose records are questioned). `nacionalidad` covers ordinary naturalisation (RD$175,000). The Law 169-14 track (Libro de Extranjería, then permanent residency, then naturalisation two years later) has no service and the law is not named anywhere in the catalogue. Note: this concerns nationality and statelessness, not refugee status, so it does not conflict with `NOT_OFFERED`.
- **Evidence of need.** About 8,755–8,768 Group B applications, 7,159 approved by the Interior Ministry; by August 2020 more than 1,830 had applied for naturalisation ([Participación Ciudadana report](https://pciudadana.org/wp-content/uploads/2022/10/Informe-Ley-169-14-2.pdf); [UNHCR help page](https://help.unhcr.org/dominicanrepublic/preguntas-frecuentes/nacionalidad-naturalizacion/)). Law text: [Ley 169-14](https://transparencia.poderjudicial.gob.do/documentos/PDF/leyes/LEY_ley_no._169_14.pdf). For scale, ENI-2017 counted 277,046 people born in the DR to immigrant parents ([UNFPA summary](https://dominicanrepublic.unfpa.org/sites/default/files/pub-pdf/Resumen%20Ejecutivo%20ENI-2017_FINAL.pdf)).
- **Documents.** Ministry of Interior registration or approval; birth record from the Libro de Extranjería; residency card (if any); passport or ID; children's birth records.
- **Government fees.** None found.
- **Time.** No source.
- **Suggested fee.** RD$75,000. Compare `nacionalidad-descendencia` 75,000, `renuncia-recuperacion-nacionalidad` 75,000, `acta-cedula-suspendida` 35,000, `nacionalidad` 175,000.

#### G5. `compraventa-mejora` (inmobiliario)
- **Name.** es: Compra o venta de una casa o mejora sin título · en: Buying or selling a house or improvement without a land title
- **Summary.** es: Contrato notarial, verificación de quién tiene el derecho, cartas del ayuntamiento o de Bienes Nacionales y el camino para titular después. · en: Notarial contract, checking who holds the right, letters from the town council or Bienes Nacionales, and the route to a title afterwards.
- **Why it is a gap.** `compraventa` starts from a certificado de título (its first document). `titulacion-estado` is for the occupant seeking a title. `mejoras` registers construction on a title. `constancia-anotada-compra` covers land with a carta constancia. A plain sale of a house with no title of any kind (very common in barrios and in sales to diaspora relatives) has no service. Leo's phrasings show the need: "tengo una mejora en un terreno sin papeles".
- **Evidence of need.** A DGII study counted 1,064,677 titled homes at the end of 2019 and notes an undetermined number without title ([elDinero](https://eldinero.com.do/172873/cuantas-viviendas-con-titulo-hay-en-republica-dominicana/)); the 2022 census counted 3,689,348 occupied homes ([elDinero](https://eldinero.com.do/246510/solo-17600-viviendas-han-sido-aseguradas-voluntariamente/)). The State has delivered 173,540 titles since 2020 ([Presidencia](https://presidencia.gob.do/noticias/republica-dominicana-amplia-la-titulacion-de-terrenos-y-reduce-el-deficit-habitacional)). These figures do not give a percentage of untitled homes; none was found.
- **Documents.** Seller's and buyer's cédulas; any prior sale act or receipt; ayuntamiento or Bienes Nacionales letter or lease (if the land is public); photos and a sketch of the plot; neighbours' or junta de vecinos' declaration of possession.
- **Government fees.** Notary under Ley 140-15 art. 66: legalisation of signatures at least RD$2,000 (already sourced in `config/gov-fees/familia.js`: [Ley 140-15](https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf)). Any DGII transfer tax on an untitled improvement was not confirmed.
- **Time.** No source.
- **Suggested fee.** RD$45,000. Compare `venta-no-transferida` 40,000, `mejoras` 45,000, `constancia-anotada-compra` 60,000.

#### G6. `seguro-prestamo-fallecido` (patrimonio)
- **Name.** es: Seguro de vida del préstamo cuando fallece el deudor (desgravamen) · en: Loan life insurance when the borrower dies
- **Summary.** es: Reclamamos al banco y a la aseguradora que el seguro pague la hipoteca o el préstamo del fallecido, en vez de cobrárselo a la familia. · en: We claim from the bank and the insurer so the policy pays the deceased's mortgage or loan instead of the family.
- **Why it is a gap (partial).** `seguro-reclamo` (percentage) covers claims against insurers in general and `bienes-fallecido` covers accounts, insurance and pensions (RD$95,000). Neither mentions the most common post-death debt question. The words "desgravamen" or "seguro del préstamo" appear nowhere in the catalogue or the phrasings. If no new entry is wanted, at least add phrasings that send this to `seguro-reclamo`.
- **Evidence of need.** In Dominican banking, clients often wrongly assume every mortgage includes life cover that cancels the debt on death ([Acento](https://acento.com.do/economia/cuando-la-muerte-no-cancela-la-deuda-el-riesgo-oculto-en-algunos-prestamos-hipotecarios-9642068.html)). Bank policies pay on the death of the debtor or co-debtor ([APAP contract](https://www.apap.com.do/wp-content/uploads/2025/11/CONTRATO-VIDA-CREDITO-APAP.pdf)). The JCE recorded 43,913 deaths in 2024 ([elDinero](https://eldinero.com.do/309895/jce-registro-142171-nacimientos-y-43913-fallecimientos-en-2024/)).
- **Documents.** Death certificate; loan contract and statement; policy or certificate of insurance (the bank holds it); heirs' cédulas; letters already exchanged with the bank.
- **Government fees.** Acta de defunción RD$600 per certificate (JCE; already sourced in `config/gov-fees/familia.js`).
- **Time.** No source.
- **Suggested fee.** RD$45,000. Compare `impuesto-sucesoral` 45,000, `renuncia-herencia` 45,000, `beneficiarios` 12,000.

#### G7. `responsable-tributario` (operar; small)
- **Name.** es: Designación del responsable del cumplimiento tributario (Ley 25-24) · en: Appointing the company's tax compliance officer (Law 25-24)
- **Summary.** es: Acta de asamblea que lo designa y actualización del RNC ante la DGII. · en: Shareholders' resolution naming the officer and RNC update at the DGII.
- **Why it is a gap.** This is a new duty for every company: new companies at incorporation, existing companies at their next ordinary meeting ([DGII Aviso 21-24](https://www.dgii.gov.do/publicacionesOficiales/avisosInformativos/Documents/2024/Aviso%2021-24.pdf); [DGII infographic](https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/Infografias/8.%20Infograf%C3%ADa%20Registro%20Responsable%20del%20Cumplimiento%20OT.pdf); [KPMG](https://kpmg.com/kpmg-us/content/dam/kpmg/taxnewsflash/pdf/2024/12/tnf-dr-spanish-dec2-2024.pdf)). In practice it is `actas` plus an RNC update. A separate entry, or a line in `cumplimiento` and `actas`, lets Leo find it.
- **Documents.** RNC; current bylaws and list of partners; the chosen person's cédula.
- **Government fees.** None found.
- **Time.** No source.
- **Suggested fee.** RD$8,500. Compare `actas` 8,500, `beneficiario-final` 7,500.

### 1b. To watch (not proposed yet)

- **RENATUR registration for short-term rentals.** MITUR put out draft resolutions in July 2026 that would require every short-stay property to register before listing; MITUR cited about 56,000 non-hotel properties ([Diario Libre](https://diariolibre.com/economia/turismo/2026/07/21/proponen-registro-oficial-a-rentas-cortas-en-rd/3605417); [Revista Mercado](https://revistamercado.do/money-invest/daily-news/regulacion-de-rentas-cortas-en-republica-dominicana-claves-del-nuevo-marco-legal-y-fiscal/)). No adopted text was found. If it is adopted, extend `alquiler-vacacional` and `airbnb-condominio`, or add `registro-renatur` at about RD$15,000 (compare `registro-alquiler` 45,000, `nombre-comercial` 7,500).
- **Plates for motorcycles.** The DGII published a draft Norma General on motorcycles, and INTRANT, DGII and the Interior Ministry are working on plates for unplated motorcycles; over 50% of the 6.6M-vehicle fleet are motorcycles ([DGII draft](https://dgii.gov.do/publicacionesOficiales/foroContribuyentes/Documents/Borrador-Norma-General-Motocicletas.pdf); [Revista Mercado](https://revistamercado.do/nacional/solo-19000-motociclistas-tienen-licencia-en-rd-como-pueden-obtenerla-y-regularizarse/)). `vehiculo-tramites` and the phrasings already cover motorcycles. Revisit if the norm creates a separate regularisation procedure.

### 1c. Wording gaps: the service exists but people cannot find it

| Need (as people say it) | Existing service | Fix |
|---|---|---|
| Remittance lost, held or not delivered | `banco-reclamo`, `transferencia-error` | Add "remesa", "remesadora" to their phrasings (only `regulatorio-financiero` has them, for opening a remittance business) |
| "Desgravamen" / loan life insurance | `seguro-reclamo` | Phrasings (or G6) |
| Haitian workers' papers | `recurso-migratorio`, `trabajador-extranjero-derechos`, `trabajadores-temporeros` | Already in phrasings (15 hits); fine |
| Construction licence for a house | `ambiental` (business) | G1, or reword `ambiental` so it covers homes |
| Tax compliance officer (Law 25-24) | `actas` | G7, or a line in `actas` and `cumplimiento` |

### 1d. Duplicated or overlapping services

These pairs are near-identical. Several have **different prices for the same thing**, which a client can notice. The suggestion is the one to keep, using the existing `MERGED` map in `services.js`.

**Done 2026-12-18** (`MERGED` in `config/services.js`; old addresses and `/empezar?servicio=` links lead to the service kept; phrasings and the benchmark ids moved with them). 31 entries were retired. Where the prices differed, the higher one was kept, as the owner asked: `traspaso-inmueble-heredado` is now RD$75,000 (was 45,000; it absorbs `inmueble-fallecido`), `cedula-problemas` RD$85,000 (was 40,000; absorbs `cedula-jce`), `tutor-para-hijos` 45,000, `parceleros-iad` 45,000, `asistencia-turistas` 85,000 (absorbs `turistas-emergencia` and the 20,000 `emergencia-extranjero`). Three were fixed fee against percentage; kept as in the table: `fraude-inversiones` (RD$85,000, absorbs the 30% `estafa-inversion`), `muerte-por-accidente` (30%, absorbs the 85,000 `muerte-familiar`), `punto-comercial` (1.5%, absorbs the 95,000 `venta-negocio`). `trabajo-plataformas` was kept instead of `conductores-plataformas` because the search pages already named it canonical; `escrow` instead of `custodia-fondos` (broader). `courier-envios` went into `compras-internet`; `carga-reclamo` stays (cargo for businesses). Not merged, as different work: `fiscal` / `fiscalizacion-dgii`, `ganancia-capital` / `ganancia-capital-inmueble` (but note their 95,000 / 40,000 for a property sale), `derechos-datos` absorbed `habeas-data`. **For the lawyer:** confirm the raised prices and the three fixed-versus-percentage choices.

| Keep | Merge into it | Note |
|---|---|---|
| `conductores-plataformas` (trabajo, 35k) | `trabajo-plataformas` (35k) | Identical text |
| `prestamistas-usura` (85k) | `prestamo-usura` (85k) | Identical scope |
| `acoso-cobradores` (35k) | `cobros-abusivos` (35k) | Identical |
| `efectivo-retenido` (85k) | `efectivo-aduanas` (85k) | Identical |
| `vehiculo-financiado` (85k) | `incautacion-vehiculo` (85k) | Second is a subset |
| `registro-alquiler` (45k) | `alquiler-registro-deposito` (45k) | Identical |
| `certificacion-mipymes` (15k) | `mipymes-certificacion` (15k) | Identical |
| `fraude-inversiones` (85k) | `estafa-inversion` (30%) | **Price differs**: fixed vs 30% |
| `entidad-intervenida` (85k) | `entidad-en-liquidacion` (85k) | Identical; `cooperativa-socios` overlaps |
| `tutor-para-hijos` (patrimonio 45k) | `tutor-testamentario` (familia 40k) | **Price differs** |
| `asistencia-turistas` (85k) | `turistas-emergencia` (85k); `exterior/emergencia-extranjero` (20k) | Three entries; **20k vs 85k** |
| `retencion-clinica` (85k) | `clinicas-facturas` (85k) | Identical |
| `disputas-deportivas` (85k) | `sanciones-deportivas` (85k) | Identical |
| `muerte-por-accidente` (30%) | `muerte-familiar` (85k) | **Price differs** |
| `cedula-problemas` (familia 40k) | `reclamos/cedula-jce` (85k) | **Price differs**. Keep `migracion/acta-cedula-suspendida` (35k) separate for nationality challenges |
| `parceleros-iad` (45k) | `reforma-agraria` (40k) | **Price differs** |
| `revision-coercion` (200k) | `fianza-penal` (200k) | Identical |
| `nacimiento-hijo-extranjeros` (migracion 45k) | `familia/nacimiento-extranjeros` (45k) | Identical |
| `convenio-seguridad-social` (exterior 45k) | `trabajo/pension-convenio-internacional` (45k) | Identical |
| `demandado-pension` (85k) | `defensa-pension` (85k) | Identical |
| `acusado-violencia` (reclamos 200k) | `familia/defensa-violencia` (200k) | Identical |
| `licencia-armas` (operar 45k) | `reclamos/armas-fuego` (45k) | Identical |
| `traspaso-inmueble-heredado` (patrimonio 45k) | `inmobiliario/inmueble-fallecido` (75k) | **Same job, 45k vs 75k** |
| `custodia-fondos` (inmobiliario 45k) | `inversion/escrow` (45k) | Same; escrow is broader, so it could be kept instead |
| `exequatur-profesional` (operar 45k) | `exterior/titulo-extranjero-exequatur` (45k) | Same |
| `abuso-poder` (30%) | `exterior/rendicion-cuentas-apoderado` (30%) | Same; `reclamo-administrador` (30%) is the property variant and could stay |
| `fiador-garante` (reclamos 85k) | `contratos/fiador` (85k) | Overlap; the contratos one also covers "before signing" (that could be 12k advice) |
| `punto-comercial` (1.5%) | `inversion/venta-negocio` (95k) | **Same scope, fixed vs %** |
| `compras-internet` / `courier-envios` / `carga-reclamo` | – | Three overlapping; `courier-envios` is 30%, the others 85k |
| `derechos-datos` (85k) | `habeas-data` (85k) | Habeas data is the court action; could stay as a step |
| `ganancia-capital` (inversion 95k) | `inmobiliario/ganancia-capital-inmueble` (40k) | Overlap for property sales; **95k vs 40k** |
| `fiscal` (85k) | `fiscalizacion-dgii` (85k) | Overlap |

Overlaps that are not duplicates and can stay: `viaje-menor` (notarial permit) vs `permiso-judicial-menor` (court order); `familiar-detenido` (local) vs `detenidos-exterior` (abroad); `pension-exterior` (claimant) vs `pension-demandado-exterior` (defendant); `divorcio` vs `divorcio-extranjeros`.

---

## Part 2. Demand evidence

### 2a. Sourced figures

All figures are from the search engine's extract of the page linked. The page was not opened, so read the original before publishing.

| # | Figure | Year | Source | Supports |
|---|---|---|---|---|
| 1 | ONAPI received **64,680 trade-name** applications, **12,785 mixed-mark** applications, 1,635 signs (rótulos), 637 slogans (lemas), 105 emblems; 218 patents, 8 utility models, 40 designs | 2024 | [MINPRE memoria (ONAPI)](https://memorias.minpre.gob.do/api/documents/4134/download/) | `nombre-comercial` ≫ `marca`, `busqueda-marca`; `lema-rotulo`; `patente` low |
| 2 | The most-used Gob.do service is ONDA registration of musical works, theatre, lyrics and books | 2024–25 | [OGTIC infographic](https://ogtic.gob.do/wp-content/uploads/2026/02/Infografia-3_compressed-1.pdf) | `derecho-autor`, `musica-entretenimiento` |
| 3 | About 18,000 new companies registered across the 32 chambers of commerce, January–June | 2026 | [elDinero](https://eldinero.com.do/378354/ccpsd-18000-empresas-se-registraron-en-las-camaras-de-comercio-entre-enero-junio/) | `srl`, `eirl`, `sas`, `persona-fisica` |
| 4 | The Santo Domingo chamber processed more than 116,000 Registro Mercantil transactions | 2025 | [elDinero](https://eldinero.com.do/362824/camara-santo-domingo-reafirma-compromiso-de-facilitar-negocios-en-su-asamblea-anual/) | `cumplimiento`, `modificacion`, `actas`, `certificaciones` |
| 5 | 275,950 MIPYMES registered with the DGII (98.5% of all companies) | 2024 (stock) | [DGII Boletín MIPYMES 2024](https://dgii.gov.do/estadisticas/Boletin%20Mipymes/Bolet%C3%ADn-MIPYMES-2024.pdf) | operar area overall, `ncf`, `certificacion-mipymes` |
| 6 | 43,115 companies and 68,859 establishments registered in SIRLA; 165,098 new formal workers registered | 2024 | [Ministerio de Trabajo, Memoria 2024](https://transparencia.mt.gob.do/images/docs/plan_estrategico/memorias-institucionales/2024/MEMORIA%20INSTITUCIONALcompleta%20(2)%20(1).pdf) | `empleador`, G3 `planilla-personal`, `contrato-empleado`, `laboral` |
| 7 | **26,210 divorces** and **44,349 marriages** (ONE); divorces up 35.3% since 2014; mutual consent is the largest cause (JCE) | 2024 | [El Día](https://eldia.com.do/matrimonios-superan-los-44-mil-en-republica-dominicana/), [Acento](https://acento.com.do/actualidad/mutuo-consentimiento-es-la-mayor-causa-de-divorcios-en-rd-9495073.html) | `divorcio` > `divorcio-contencioso`; `matrimonio-civil`; `particion-divorcio`; `hijos` |
| 8 | JCE: 142,171 birth declarations and 43,913 deaths | 2024 | [elDinero](https://eldinero.com.do/309895/jce-registro-142171-nacimientos-y-43913-fallecimientos-en-2024/) | `actas-civil`, `paternidad`; deaths lead to `sucesion`, `traspaso-inmueble-heredado`, `bienes-fallecido`, `impuesto-sucesoral` |
| 9 | ONE: of 168,858 births recorded, **30,912 were late registrations** (JCE and ONE totals disagree) | 2024 | [elDinero](https://eldinero.com.do/323262/registros-de-nacimiento-de-la-jce-y-la-one-no-coinciden/) | `declaracion-tardia` |
| 10 | Registro Inmobiliario: 507,461 requests (Títulos and Mensuras); Registro de Títulos received 421,905 filings, issued **464,650 title certificates** and **184,972 certifications of legal status** | 2024 | [inmobiliario.do](https://inmobiliario.do/registro-inmobiliario-informa-que-atendio-mas-de-un-millon-de-usuarios-en-el-2024/), [Diario Libre](https://diariolibre.com/actualidad/nacional/2025/01/13/en-2024-registro-inmobiliario-atendio-a-mas-de-un-millon-de-usuarios/2966233) | `compraventa`, `certificacion-inmueble`, `titulo`, `hipoteca`, `deslinde` / `actualizacion-mensura`, `duplicado-titulo` |
| 11 | 1,432,352 homes are rented: 38.4% of households (Census 2022) | 2022 | [elDinero](https://eldinero.com.do/364309/el-42-5-de-las-familias-dominicanas-reside-en-viviendas-alquiladas/) | `alquiler`, `desalojo`, `inquilino`, `alquiler-gestion` |
| 12 | DGM: **63,585 residencies issued**, of which RT-9 (ordinary temporary) 19,381 and RP-1 (permanent) 3,135 | 2024 | [DGM, Residencias emitidas Q4](https://migracion.gob.do/transparencia/wp-content/uploads/2025/01/Residencias-emitidas-4to.-trimestre-1-1.pdf) | `residencia-temporal`, `residencia-renovacion`, `residencia-inversion`, `reunificacion`, `cedula-extranjero` |
| 13 | ENI-2017: 570,933 immigrants, of whom 497,825 were born in Haiti; 277,046 people born in the DR to immigrant parents | 2017 | [UNFPA, ENI-2017 summary](https://dominicanrepublic.unfpa.org/sites/default/files/pub-pdf/Resumen%20Ejecutivo%20ENI-2017_FINAL.pdf) | `recurso-migratorio`, `permiso-trabajo`, `trabajador-extranjero-derechos`, `nacimiento-hijo-extranjeros`, G4 |
| 14 | MIREX: 275,600 (one year) and 290,318 (the other year) apostille and legalisation services; the extract does not say which year is which (2022/2023) | 2022–23 | [MINPRE memoria (MIREX)](https://memorias.minpre.gob.do/api/documents/3800/download) | `apostilla`, `titulos-academicos`, `notarial`, `antecedentes` |
| 15 | 68,870 people born in the DR became US lawful permanent residents | FY2023 | [DHS Yearbook 2023, table 3](https://ohss.dhs.gov/topics/immigration/yearbook/2023) | `expediente-migratorio-exterior`, `actas-civil`, `antecedentes`, `apostilla`, `traduccion`, `solteria` |
| 16 | More than 9,000 Dominicans acquired Spanish nationality (exact number not in the extract) | 2024 | [El Día](https://eldia.com.do/mas-de-9-mil-dominicanos-obtienen-nacionalidad-espanola-en-2024/), [INE](https://ine.es/dyngs/Prensa/EANER2024.htm) | same as #15, plus `certificado-ley-dominicana`, `doble-nacionalidad` |
| 17 | Remittances of US$10,756.0M (+5.9%) | 2024 | [El Caribe (BCRD)](https://www.elcaribe.com.do/panorama/dinero/bcrd-informa-que-los-flujos-de-remesas-alcanzaron-los-us10756-0-millones-en-2024/) | Diaspora as a whole: `firma-desde-exterior`, `poder`, `admin-propiedad`, `bienes-a-nombre-tercero` |
| 18 | Pro Consumidor received more than 12,000 complaints (a record) | 2024 | [El Caribe](https://www.elcaribe.com.do/nacionales/pro-consumidor-destaca-logros-alcanzados-en-2024/) | `consumidor`, `compras-internet`, `servicios-publicos`, `vehiculo-defectuoso` |
| 19 | ProUsuario: 4,683 escalated banking claims January–September; RD$159.4M ordered refunded in 2024. Separate base: 241,004 claims to financial entities in the SB's Q4-2023 file (62,212 on credit cards) | 2024 / 2023 | [Presidencia](https://presidencia.gob.do/noticias/prousuario-dispone-devolver-rd-1163-millones-entre-enero-y-septiembre-de-2024), [SB statistics](https://www.sb.gob.do/media/uoyfnn0q/4-2-reclamaciones-atendidas-por-prousuario_desgen_2024_t4.pdf) | `banco-reclamo`, `buro-credito`, `cuenta-bloqueada`, `transferencia-error` |
| 20 | Road deaths 2,971 (INTRANT/OPSEVI); injured figures vary by source (136,828 in one report) | 2024 | [Acento](https://acento.com.do/economia/accidentes-de-transito-en-rd-una-crisis-de-seguridad-vial-con-alto-costo-humano-y-economico-9594292.html), [Diario Libre](https://diariolibre.com/actualidad/nacional/2026/01/13/muertes-y-heridos-por-accidentes-de-transito-se-redujeron-en-2025/3402456) | `accidente-transito`, `muerte-por-accidente`, `accidente-sin-seguro`, `seguro-reclamo` |
| 21 | Registered vehicle fleet 6,194,052; 384,916 more than in 2023 | 2024 | [DGII Parque Vehicular 2024](https://www.dgii.gov.do/estadisticas/parqueVehicular/1Informes%20Parque%20Vehicular/ParqueVehicular2024.pdf) | `vehiculo`, `vehiculo-tramites`, `importacion-vehiculo`, `compra-vehiculo-verificacion` |
| 22 | MIVHED: 1,531 private building licences | 2024 | see G1 | G1, `ambiental` |
| 23 | 14,763 net-metering customers, 2012–2023 | 2012–23 | see G2 | G2 |
| 24 | Ley 169-14 Group B: about 8,755 applications, 7,159 approved | 2015–2020 | see G4 | G4 |
| 25 | About 56,000 non-hotel tourist properties (MITUR) | 2026 | see 1b | `alquiler-vacacional`, `airbnb-condominio` |

**Searched, not found (no figure given):**
- Labour-benefit calculations or conciliations at the Ministerio de Trabajo.
- Court filings by subject for 2024. The [Poder Judicial annual report](https://observatorio.poderjudicial.gob.do/wp-content/uploads/2025/11/informe-avances-enero-diciembre-2024.pdf) has them, but its host could not be reached from this session.
- Number of criminal-record certificates issued by the PGR.
- Exact number of vehicle transfers (section 3 of the DGII report above has it).
- A MIREX 2024 apostille count.
- A national 2024 count of new companies.
- Percentage of homes without a title.

### 2b. Proposed top services per area

**F** = backed by a figure above (number in brackets). **J** = judgement. Changes from the current `MOST_NEEDED` are in bold.

- **formar.** `nombre-comercial` (F1: the largest single public volume found, 64,680), `srl` (F3), `persona-fisica` (F5, J), `rnc` (J), `eirl` (F3), `formalizacion-negocio` (J), `regimen-simplificado` (J), `asfl` (J). **Move `nombre-comercial` to first.**
- **operar.** `cumplimiento` (F4), `empleador` (F6), **`planilla-personal` (F6, new G3)**, `modificacion` (F4), `actas` (F4), `ncf` (F5), `certificaciones` (F4), `licencias` (J). `disolucion` moves out of the top 8 (J).
- **pi.** `marca` (F1), `busqueda-marca` (F1), **`derecho-autor` (F2; move up to 3rd)**, `marca-gestion` (J), **`lema-rotulo` (F1: 2,377 signs, slogans and emblems)**, `dominio` (J), `marca-objecion` (J). `software` drops (J).
- **contratos.** Judgement only, no figures found: `contrato`, `vehiculo` (F21 supports it indirectly), `pagare`, `cobro`, `laboral` (F6), `reconocimiento-deuda`, `declaracion-jurada`, `acuerdo-transaccional`.
- **inmobiliario.** `compraventa` (F10), **`certificacion-inmueble` (F10: 184,972 certifications; add)**, `alquiler` (F11), `titulo` (F10), `desalojo` (F11), `deslinde` (F10, Mensuras), `hipoteca` (F10), `duplicado-titulo` (J). Push `promesa-venta` to 9th (J). Consider `compraventa-mejora` (G5) once it exists.
- **familia.** `divorcio` (F7), `hijos` (F7, J), `actas-civil` (F8), **`declaracion-tardia` (F9: 30,912; move up)**, **`matrimonio-civil` (F7: 44,349; add)**, `viaje-menor` (J), `paternidad` (F8, J), `divorcio-contencioso` (F7: the minority type). `union-libre` drops (J).
- **patrimonio.** `sucesion` (F8: 43,913 deaths), `traspaso-inmueble-heredado` (F8/F10), `poder` (F17, J), `testamento` (J), `impuesto-sucesoral` (F8), `particion-amigable` (J), `bienes-fallecido` (F8). Unchanged.
- **migracion.** `residencia-temporal` (F12: 19,381 RT-9), `residencia-renovacion` (F12), `residencia-inversion` (F12, J), `permiso-trabajo` (F13, J), `recurso-migratorio` (F13; **add**), `nacionalidad-descendencia` (J), `cedula-extranjero` (F12), `matrimonio-extranjero` (J). `visa-turista-invitacion` drops (J).
- **trabajo.** No volume found. Judgement, with F6 for market size: `prestaciones-reclamo`, `despido-revision`, `salarios-atrasados`, `accidente-trabajo`, `empleador-no-paga-tss`, `acuerdo-salida`, `acoso-laboral`, `pension-afp`. Unchanged.
- **reclamos.** `accidente-transito` (F20), `consumidor` (F18), `banco-reclamo` (F19), `deudas` (J), `demanda-civil` (J), `defensa-penal` (J), `seguro-reclamo` (F20), `vecinos` (J). Order changed: banking moves up on the ProUsuario volume.
- **inversion.** `due-diligence` (J), **`alquiler-vacacional` (F25; move up)**, `impuestos-diaspora` (F17), `inversion-registro` (J), `confotur` (J), `cuenta-bancaria` (J), `impuestos-personales` (J). Weak evidence across the area.
- **exterior.** `apostilla` (F14), **`expediente-migratorio-exterior` (F15, F16; add, 2nd)**, `antecedentes` (F15), `documento-extranjero` (J), `traduccion` (F15), `firma-desde-exterior` (F17), `cedula-pasaporte` (J), `solteria` (J).
- **planes.** Judgement only: `consulta-inicial`, `consulta-urgente`, `segunda-opinion`, `chequeo-legal`, `acompanamiento-firma`.

When the firm has its own case counts, those should replace all of the above, as CLAUDE.md says.
