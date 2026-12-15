# Plan de posicionamiento en buscadores (SEO) de LegalDO

Documento de trabajo. Versión del 14 de diciembre de 2026.
Para: la Lic. Alanna Estrella Sanchez y quien lleve el mercadeo.
Acompaña a `docs/seo-audit.md`, que revisa página por página el sitio tal como está hoy.

**Cómo leerlo.** Las secciones 1, 7, 8 y 9 son las que requieren decisiones suyas. Las secciones 2 a 6 son el manual de trabajo.

**Tres advertencias antes de empezar.**

1. Este plan se escribió sin acceso a internet ni a herramientas de palabras clave. No conocemos el volumen de búsqueda de ninguna frase. Todo el mapa de la sección 2 es una **hipótesis** basada en cómo la gente suele buscar; hay que confirmarla con Google Search Console (datos reales del sitio) y con el Planificador de palabras clave de Google Ads (estimados por país).
2. Las reglas de Google, Bing y los directorios cambian. Lo que aquí se dice sobre ellas es lo que sabíamos al escribir; verifique la versión vigente antes de actuar, sobre todo en la sección 5.
3. Nada de lo que sigue promete posiciones ni clientes. El SEO de un sitio nuevo tarda meses, y en temas legales Google es especialmente exigente con quién firma el contenido.

**Qué se da por hecho.** Mientras se escribía este plan, el equipo técnico implementó: etiquetas de título y descripción por página, URL canónica y versión en inglés con `?hl=en`; datos estructurados; `sitemap.xml` y `robots.txt`; una página por servicio (`/servicios/:id`); una página por área (`/areas/:id`); 22 páginas por ciudad y por comunidad en el exterior (`/abogados/:slug`); 15 guías nuevas (24 en total); 50 preguntas frecuentes en `/preguntas`; un glosario de 104 términos; y mejoras de velocidad. Este plan cubre todo lo demás.

---

## 1. Objetivos y cómo se mide el éxito

### 1.1 Objetivos

| # | Objetivo | Por qué |
|---|---|---|
| 1 | Que Google y Bing indexen las páginas públicas en español y en inglés, sin duplicados ni páginas privadas | Sin esto no existe nada de lo demás |
| 2 | Aparecer para búsquedas **sin el nombre de la firma** sobre trámites concretos ("registrar marca ONAPI", "divorcio desde el exterior") | Ahí está la gente que todavía no la conoce |
| 3 | Convertir esas visitas en casos iniciados y consultas agendadas | El tráfico por sí solo no paga la oficina |
| 4 | Ser el resultado que aparece al buscar "LegalDO" y el nombre de la abogada | Quien oye de la firma por TikTok o por un conocido la busca por nombre para comprobar que es real |
| 5 | No arriesgar el exequátur ni la reputación por una táctica de mercadeo | Ver secciones 5.6, 6 y 8 |

### 1.2 Números, dónde se miran y cada cuánto

No se fijan metas numéricas todavía: no hay línea de base y el sitio aún no tiene dominio propio. La meta del primer mes es **tener la línea de base**. Las metas se fijan en la revisión del día 30.

| Número | Dónde se mira | Frecuencia |
|---|---|---|
| Páginas indexadas frente a páginas enviadas en el sitemap | Search Console → Indexación → Páginas | Semanal el primer mes; luego mensual |
| Páginas "Descubierta/Rastreada: actualmente sin indexar" y su motivo | Mismo informe | Mensual |
| Impresiones y clics de consultas **sin marca** (filtro: consulta no contiene "legaldo") | Search Console → Rendimiento | Mensual |
| Impresiones y clics de consultas **con marca** | Mismo informe, filtro inverso | Mensual |
| Posición media de 20 frases vigiladas (elegirlas del mapa de la sección 2, una o dos por área) | Search Console, filtrando por consulta | Mensual |
| Reparto por país: República Dominicana, Estados Unidos, España, Puerto Rico, Italia, Suiza | Search Console → Rendimiento → Países | Mensual |
| Reparto por idioma: URL con `?hl=en` frente al resto | Search Console → filtro de página "contiene hl=en" | Mensual |
| Páginas con muchas impresiones y CTR bajo (título o descripción que no convence) | Search Console → Rendimiento → Páginas | Mensual |
| Core Web Vitals en móvil | Search Console → Experiencia (tarda en tener datos; mientras tanto PageSpeed Insights a mano) | Trimestral |
| Casos iniciados, consultas agendadas, cuentas creadas | Oficina Digital (`/admin`): ya están en la base de datos | Mensual |
| De dónde vino cada cliente | Hoy no se registra. Propuesta: una pregunta opcional "¿Cómo nos encontró?" en el formulario de inicio (Google, TikTok, un conocido, otro). Es una pregunta directa, no un rastreador | Mensual |
| Búsquedas internas sin resultado | El sitio ya guarda solo las palabras buscadas (ver `/seguridad`). Son ideas de contenido gratis | Mensual |
| Vistas, llamadas y clics del Perfil de Negocio de Google, si llega a tenerlo (sección 5.1) | Panel del Perfil de Negocio | Mensual |
| Enlaces desde otros sitios | Search Console → Enlaces | Trimestral |
| Lo mismo en Bing | Bing Webmaster Tools | Trimestral |

**Regla de lectura.** El número que importa es el de casos y consultas. Si las impresiones suben y los casos no, el problema está en la página (precio, claridad, confianza), no en el SEO.

**Una hora al mes.** Primera semana de cada mes: abrir Search Console, copiar los números a una hoja con una fila por mes, anotar tres cosas que cambiaron y una decisión. Sin esa hora, este plan no sirve.

---

## 2. Quién busca y qué busca

### 2.1 Públicos

| Público | Dónde está | Idioma | Cómo busca | Qué necesita ver para confiar |
|---|---|---|---|---|
| Personas en el país | Santo Domingo, Santiago y el resto | Español | Por trámite y por problema: "cuánto me toca de prestaciones", "cómo divorciarme". Casi siempre desde el celular | Precio, matrícula del CARD, cómo se paga, que haya una persona real |
| Diáspora dominicana | Estados Unidos (Nueva York, Nueva Jersey, Massachusetts, Florida, Pensilvania), España, Puerto Rico, Italia, Suiza | Español sobre todo; la segunda generación mezcla inglés | Por trámite "desde aquí": "poder para vender casa en Santo Domingo desde Nueva York", "herencia en República Dominicana". Busca alguien de confianza porque no puede ir | Que todo se hace a distancia, cómo se firma, horario en su zona, pago en dólares o euros |
| Inversionistas y retirados extranjeros | Estados Unidos, Canadá, Europa | Inglés (y algo de francés, alemán, italiano, que el sitio no cubre) | "Dominican Republic residency by investment", "buy property in Punta Cana lawyer" | Inglés correcto, proceso paso a paso, verificación de título, honestidad sobre plazos |
| Pequeños negocios | En el país; también dominicanos fuera que abren negocio aquí | Español | "constituir SRL", "registrar marca", "RNC", "contrato de trabajo modelo" | Precio fijo, plazo, lista de documentos, herramientas gratuitas |

Dos consecuencias prácticas:

- **La diáspora busca en español desde otro país.** Google decide qué mostrar por idioma y por tema, no solo por ubicación. Las páginas en español deben decir expresamente que el trámite se hace desde el exterior; las páginas por comunidad (`/abogados/...`) existen para eso.
- **El inglés es para extranjeros, no para la diáspora.** Las páginas en inglés que más importan son inversión, inmobiliario, migración y patrimonio. No hace falta el mismo esfuerzo en inglés para derechos del trabajador o reclamaciones de consumo.

### 2.2 Cómo leer el mapa de palabras clave

- **Intención.** `I` = informativa (quiere entender; llega a una guía, herramienta, glosario o pregunta frecuente). `C` = quiere contratar (busca abogado, precio o "hacer" el trámite; llega a una página de servicio, de área o de lugar).
- **Página destino.** Una sola por frase. Si dos páginas compiten por la misma frase, ninguna gana (sección 3.4).
- **Inglés.** La página destino es la misma URL con `?hl=en`.
- **Guías.** Cuando la guía existe se da su dirección (hay 24 en `config/guides.js`). "Guía nueva" significa que todavía no existe y hay que escribirla.
- **Lugares.** Las páginas de lugar están en `config/places.js`. Hoy son 22: diez del país (Santo Domingo, Santiago, Punta Cana, La Romana, Puerto Plata, San Pedro de Macorís, San Francisco de Macorís, La Vega, Higüey, Las Terrenas-Samaná) y doce del exterior (Nueva York, Nueva Jersey, Boston-Massachusetts, Miami-Florida, Pensilvania, Puerto Rico, Madrid, Barcelona, Italia, Suiza, Canadá y una general, `/abogados/exterior`).
- **Volúmenes: desconocidos.** Marque en Search Console, a los 60 y 90 días, cuáles de estas frases generan impresiones, y descarte o reemplace las que no.
- **Variantes.** La gente escribe "RD", "Rep. Dom.", "República Dominicana", "Santo Domingo" y a veces "dominicana" a secas. No hace falta una página por variante: basta usar el nombre completo en el título y alguna variante natural en el texto.

### 2.3 Crear su empresa (`/areas/formar`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo constituir una empresa en República Dominicana | I | `/guias/constituir-srl` |
| pasos para constituir una SRL | I | `/guias/constituir-srl` |
| requisitos para constituir una SRL | I | `/herramientas/requisitos-constitucion` |
| cuánto cuesta constituir una SRL en República Dominicana | C | `/servicios/srl` |
| abogado para constituir empresa | C | `/areas/formar` |
| diferencia entre SRL y EIRL | I | `/guias/srl-eirl-sas` |
| persona física o empresa: qué me conviene | I | `/guias/persona-fisica-eirl-o-srl` |
| qué tipo de empresa me conviene | I | `/herramientas/tipo-de-empresa` |
| constituir SAS República Dominicana | C | `/servicios/sas` |
| constituir EIRL | C | `/servicios/eirl` |
| registrar nombre comercial ONAPI | C | `/servicios/nombre-comercial` |
| verificar nombre de empresa | I | `/herramientas/nombre-empresa` |
| cómo sacar el RNC de una empresa | I | `/guias/necesito-rnc` |
| cómo crear una fundación (ASFL) | C | `/servicios/asfl` |
| registrar empresa extranjera en República Dominicana | C | `/servicios/sucursal` |
| acuerdo de socios | C | `/servicios/acuerdo-socios` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| how to start a business in the Dominican Republic | I | `/guias/constituir-srl?hl=en` |
| Dominican Republic company formation lawyer | C | `/areas/formar?hl=en` |
| Dominican Republic SRL (LLC) formation cost | C | `/servicios/srl?hl=en` |
| SRL vs SAS Dominican Republic | I | `/guias/srl-eirl-sas?hl=en` |
| register a foreign company branch in the Dominican Republic | C | `/servicios/sucursal?hl=en` |
| Dominican Republic RNC tax ID number | I | `/guias/necesito-rnc?hl=en` |

### 2.4 Operar y cumplir (`/areas/operar`)

| Frase en español | Int. | Página destino |
|---|---|---|
| renovar registro mercantil | C | `/servicios/cumplimiento` |
| obligaciones anuales de una SRL | I | `/herramientas/calendario-cumplimiento` |
| calendario de obligaciones DGII y TSS | I | `/herramientas/calendario-cumplimiento` |
| modificar estatutos de una SRL | C | `/servicios/modificacion` |
| acta de asamblea SRL | C | `/servicios/actas` (y la plantilla correspondiente en `/plantillas` si está publicada) |
| declaración de beneficiario final | C | `/servicios/beneficiario-final` |
| cómo cerrar una empresa en República Dominicana | I | Guía nueva; servicio `/servicios/disolucion` |
| disolución de SRL costo | C | `/servicios/disolucion` |
| registrar empresa en la TSS | I | `/herramientas/registro-empleador` |
| registro de empleador Ministerio de Trabajo | C | `/servicios/empleador` |
| solicitar comprobantes fiscales NCF | C | `/servicios/ncf` |
| empresa inactiva cómo regularizarla | C | `/servicios/regularizacion` |
| domicilio social para empresa | C | `/servicios/domicilio` |
| está en orden mi empresa (revisión legal) | I | `/herramientas/salud-empresa` |
| registro de proveedor del Estado | C | `/servicios/proveedor-estado` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| Dominican Republic company annual compliance | C | `/servicios/cumplimiento?hl=en` |
| registered office / registered agent Dominican Republic | C | `/servicios/domicilio?hl=en` |
| dissolve a company in the Dominican Republic | C | `/servicios/disolucion?hl=en` |
| Dominican Republic beneficial owner filing | C | `/servicios/beneficiario-final?hl=en` |
| Dominican Republic corporate compliance calendar | I | `/herramientas/calendario-cumplimiento?hl=en` |

### 2.5 Marcas y propiedad intelectual (`/areas/pi`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo registrar una marca en República Dominicana | I | `/guias/registrar-marca` |
| registrar marca ONAPI | C | `/servicios/marca` |
| cuánto cuesta registrar una marca | C | `/servicios/marca` |
| buscar si una marca está registrada | C | `/servicios/busqueda-marca` |
| clases de marca (clasificación de Niza) | I | `/herramientas/clase-marca` |
| diferencia entre marca y nombre comercial | I | `/guias/proteger-propiedad-intelectual` |
| renovar marca ONAPI | C | `/servicios/marca-gestion` |
| oposición a registro de marca | C | `/servicios/marca-gestion` |
| registrar derecho de autor ONDA | C | `/servicios/derecho-autor` |
| registrar una canción / un libro | I | `/guias/proteger-propiedad-intelectual` |
| patentar un invento en República Dominicana | C | `/servicios/patente` |
| me copiaron mi marca qué hago | I | Guía nueva; servicio `/servicios/vigilancia-marca` |
| abogado de marcas | C | `/areas/pi` |
| proteger una app o software | C | `/servicios/software` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| trademark registration Dominican Republic | C | `/servicios/marca?hl=en` |
| how to register a trademark in the Dominican Republic (ONAPI) | I | `/guias/registrar-marca?hl=en` |
| Dominican Republic trademark search | C | `/servicios/busqueda-marca?hl=en` |
| Dominican Republic trademark attorney | C | `/areas/pi?hl=en` |
| copyright registration Dominican Republic | C | `/servicios/derecho-autor?hl=en` |

### 2.6 Contratos y cobros (`/areas/contratos`)

| Frase en español | Int. | Página destino |
|---|---|---|
| abogado para revisar contrato | C | `/servicios/contrato` |
| cuánto cuesta redactar un contrato | C | `/servicios/contrato` |
| modelo de contrato de trabajo República Dominicana | I | Plantilla en `/plantillas` (si está publicada); servicio `/servicios/laboral` |
| contrato de servicios profesionales / independientes | I | Plantilla; servicio `/servicios/laboral` |
| acuerdo de confidencialidad modelo | I | Plantilla; servicio `/servicios/confidencialidad` |
| pagaré notarial | C | `/servicios/pagare` |
| cómo cobrar una deuda | I | Guía nueva; servicio `/servicios/cobro` |
| carta de cobro / intimación de pago | C | `/servicios/cobro` |
| traspaso de vehículo | C | `/servicios/vehiculo` |
| declaración jurada notarial | C | `/servicios/declaracion-jurada` |
| términos y condiciones para página web | C | `/servicios/terminos-web` |
| reglamento interno de trabajo | C | `/servicios/politicas-empresa` |
| contrato de franquicia | C | `/servicios/franquicia` |
| trabajar remoto para empresa extranjera desde República Dominicana | I | Guía nueva; servicio `/servicios/freelance-exterior` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| contract lawyer Dominican Republic | C | `/areas/contratos?hl=en` |
| contract review Dominican Republic | C | `/servicios/contrato?hl=en` |
| debt collection Dominican Republic | C | `/servicios/cobro?hl=en` |
| Dominican Republic employment contract | I | `/servicios/laboral?hl=en` |
| hire a remote worker / contractor in the Dominican Republic | I | `/servicios/freelance-exterior?hl=en` |

Nota: las plantillas son, probablemente, la mayor fuente de búsquedas informativas de esta área ("modelo de…", "formato de…"). Solo existen para Google cuando la abogada las aprueba y publica. Ver sección 8.4.

### 2.7 Inmobiliario (`/areas/inmobiliario`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo comprar una casa en República Dominicana desde el extranjero | I | `/guias/comprar-propiedad` |
| abogado inmobiliario | C | `/areas/inmobiliario` |
| verificar título de propiedad | C | `/servicios/titulo` |
| cómo saber si un terreno tiene título | I | `/guias/investigacion-de-titulo` |
| transferencia de título de propiedad costo | C | `/servicios/compraventa` |
| qué es el deslinde | I | `/guias/deslinde` (y el término en `/glosario`) |
| contrato de alquiler | I | `/guias/alquilar-con-seguridad`; plantilla; servicio `/servicios/alquiler` |
| cómo desalojar a un inquilino | I | `/guias/desalojo-por-falta-de-pago` |
| devolución de depósito de alquiler | I | `/servicios/inquilino` |
| promesa de venta | C | `/servicios/promesa-venta` (la explicación, en `/guias/promesa-de-venta`) |
| traspasar una casa a un hijo | C | `/servicios/donacion-inmueble` |
| se me perdió el título de propiedad | C | `/servicios/duplicado-titulo` |
| vender propiedad en República Dominicana desde Estados Unidos | C | `/abogados/nueva-york` y páginas hermanas; servicio `/servicios/compraventa` |
| abogado inmobiliario Punta Cana | C | `/abogados/punta-cana` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| buying property in the Dominican Republic as a foreigner | I | `/guias/comprar-propiedad?hl=en` |
| Dominican Republic real estate lawyer | C | `/areas/inmobiliario?hl=en` |
| title search Dominican Republic | C | `/servicios/titulo?hl=en` |
| real estate attorney Punta Cana | C | `/abogados/punta-cana?hl=en` |
| Dominican Republic property closing costs and transfer | I | `/guias/comprar-propiedad?hl=en` |
| what is deslinde in the Dominican Republic | I | `/guias/deslinde?hl=en` |
| can foreigners own property in the Dominican Republic | I | `/preguntas?hl=en` y la guía |

### 2.8 Familia y estado civil (`/areas/familia`)

| Frase en español | Int. | Página destino |
|---|---|---|
| divorcio por mutuo consentimiento República Dominicana | I | `/guias/divorcio-mutuo` |
| cuánto cuesta un divorcio | C | `/servicios/divorcio` |
| divorcio desde el extranjero / divorciarse sin viajar | C | `/servicios/divorcio` y `/abogados/exterior` |
| cuánto tarda un divorcio | I | `/guias/divorcio-mutuo` |
| abogado de divorcio | C | `/areas/familia` |
| pensión alimenticia cómo se pide | I | `/guias/pension-alimenticia` |
| guarda de los hijos | C | `/servicios/hijos` |
| permiso de viaje para menores | C | `/servicios/viaje-menor` (la explicación, en `/guias/permiso-de-viaje-para-menores`) |
| rectificación de acta de nacimiento | C | `/servicios/actas-civil` |
| cómo sacar acta de nacimiento desde el exterior | I | `/servicios/actas-civil` |
| cambio de nombre | C | `/servicios/cambio-nombre` |
| declaración tardía de nacimiento | C | `/servicios/declaracion-tardia` |
| reconocimiento de paternidad | C | `/servicios/paternidad` |
| separación de bienes / capitulaciones | C | `/servicios/regimen-matrimonial` |
| unión libre derechos | I | Guía nueva; servicio `/servicios/union-libre` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| divorce in the Dominican Republic | I | `/guias/divorcio-mutuo?hl=en` |
| Dominican Republic divorce lawyer | C | `/areas/familia?hl=en` |
| Dominican Republic mutual consent divorce cost | C | `/servicios/divorcio?hl=en` |
| Dominican birth certificate correction | C | `/servicios/actas-civil?hl=en` |
| minor travel consent Dominican Republic | C | `/servicios/viaje-menor?hl=en` |

Cuidado: violencia intrafamiliar (`/servicios/violencia`) no se trabaja como palabra clave comercial. Esa página debe dar primero la información de ayuda inmediata y no medirse por conversiones.

### 2.9 Herencias y patrimonio (`/areas/patrimonio`)

| Frase en español | Int. | Página destino |
|---|---|---|
| qué hacer cuando fallece un familiar con bienes en República Dominicana | I | `/guias/herencia` |
| cómo se reparte una herencia | I | `/guias/herencia` |
| determinación de herederos | C | `/servicios/sucesion` |
| abogado de herencias / sucesiones | C | `/areas/patrimonio` |
| herencia en República Dominicana desde Estados Unidos | C | `/abogados/nueva-york` y páginas hermanas; servicio `/servicios/sucesion` |
| impuesto sucesoral | I | Guía nueva; servicio `/servicios/impuesto-sucesoral` |
| cómo hacer un testamento | I | `/guias/como-hacer-un-testamento` |
| testamento, poder o fideicomiso: cuál necesito | I | `/guias/testamento-poder-fideicomiso` |
| cuánto cuesta un testamento | C | `/servicios/testamento` |
| poder notarial desde el extranjero / poder consular | C | `/servicios/poder` |
| cómo hacer un poder para vender una casa estando fuera | I | `/guias/poder-desde-el-exterior` |
| renunciar a una herencia | C | `/servicios/renuncia-herencia` |
| cuenta bancaria de un fallecido | C | `/servicios/bienes-fallecido` |
| fideicomiso | I | `/guias/testamento-poder-fideicomiso`; servicio `/servicios/fideicomiso` |
| tengo mis papeles en orden (revisión patrimonial) | I | `/herramientas/plan-patrimonial` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| inheritance law Dominican Republic | I | `/guias/herencia?hl=en` |
| inherit property in the Dominican Republic | I | `/guias/herencia?hl=en` |
| Dominican Republic probate / estate lawyer | C | `/areas/patrimonio?hl=en` |
| power of attorney Dominican Republic | C | `/servicios/poder?hl=en` |
| how to sign a power of attorney for the Dominican Republic from abroad | I | `/guias/poder-desde-el-exterior?hl=en` |
| will for Dominican Republic property | C | `/servicios/testamento?hl=en` |
| Dominican Republic inheritance tax | I | Guía nueva `?hl=en` |

Esta es, por hipótesis, el área con mejor encaje entre lo que la diáspora necesita y lo que una oficina digital puede hacer. Prioridad alta.

### 2.10 Migración y ciudadanía (`/areas/migracion`)

| Frase en español | Int. | Página destino |
|---|---|---|
| nacionalidad dominicana para hijos nacidos en el exterior | C | `/servicios/nacionalidad-descendencia` |
| cómo declarar a un hijo nacido en el extranjero | I | `/guias/nacionalidad-hijos-en-el-exterior` |
| requisitos residencia dominicana | I | `/guias/residencia-para-extranjeros` |
| residencia por inversión República Dominicana | C | `/servicios/residencia-inversion` |
| residencia para pensionados | C | `/servicios/residencia-inversion` |
| renovar residencia dominicana | C | `/servicios/residencia-renovacion` |
| nacionalidad dominicana por matrimonio | C | `/servicios/nacionalidad` |
| casarse con extranjero en República Dominicana | I | `/servicios/matrimonio-extranjero` |
| transcribir matrimonio celebrado en el extranjero | C | `/servicios/matrimonio-extranjero` |
| permiso de trabajo para extranjeros | C | `/servicios/permiso-trabajo` |
| residencia para esposo extranjero | C | `/servicios/reunificacion` |
| abogado de migración | C | `/areas/migracion` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| Dominican Republic residency requirements | I | `/guias/residencia-para-extranjeros?hl=en` |
| Dominican Republic residency by investment | C | `/servicios/residencia-inversion?hl=en` |
| retire in the Dominican Republic visa (pensionado) | C | `/servicios/residencia-inversion?hl=en` |
| Dominican citizenship by descent | C | `/servicios/nacionalidad-descendencia?hl=en` |
| Dominican Republic immigration lawyer | C | `/areas/migracion?hl=en` |
| Dominican Republic work permit | C | `/servicios/permiso-trabajo?hl=en` |
| marry a Dominican citizen requirements | I | `/servicios/matrimonio-extranjero?hl=en` |

Importante: la firma ejerce derecho dominicano. No debe posicionarse para "visa americana", "residencia en Estados Unidos" ni "abogado de inmigración en Nueva York". Son servicios que no presta y, en otros países, ejercer sin licencia es una infracción. Las páginas de la diáspora deben decirlo.

### 2.11 Derechos del trabajador (`/areas/trabajo`)

| Frase en español | Int. | Página destino |
|---|---|---|
| calculadora de prestaciones laborales | I | `/herramientas/prestaciones-laborales` |
| cuánto me toca de liquidación | I | `/herramientas/prestaciones-laborales` |
| cómo calcular preaviso y cesantía | I | `/herramientas/prestaciones-laborales` |
| diferencia entre despido, desahucio y dimisión | I | `/guias/prestaciones-por-despido` y `/glosario` |
| me despidieron qué hago | I | `/guias/prestaciones-por-despido`; servicio `/servicios/despido-revision` |
| no me quieren pagar mis prestaciones | C | `/servicios/prestaciones-reclamo` |
| abogado laboral | C | `/areas/trabajo` |
| demanda laboral | C | `/servicios/demanda-laboral` |
| derechos de la trabajadora doméstica | I | `/servicios/trabajo-domestico` |
| accidente de trabajo qué me corresponde | I | `/servicios/accidente-trabajo` |
| acoso laboral qué hacer | I | `/servicios/acoso-laboral` |
| cómo retirar fondos de la AFP | I | `/servicios/pension-afp` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| Dominican Republic severance pay calculator | I | `/herramientas/prestaciones-laborales?hl=en` |
| Dominican Republic labor law termination | I | `/guias/prestaciones-por-despido?hl=en` |
| employment lawyer Dominican Republic | C | `/areas/trabajo?hl=en` |
| Dominican Republic employee rights | I | `/areas/trabajo?hl=en` |

La calculadora es, por hipótesis, la página con más búsquedas informativas de todo el sitio. Merece el mejor título, la mejor descripción y enlaces desde todas las páginas laborales.

### 2.12 Reclamaciones y litigios (`/areas/reclamos`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo reclamar en Pro Consumidor | I | Guía nueva; servicio `/servicios/consumidor` |
| el seguro no me quiere pagar | C | `/servicios/seguro-reclamo` |
| qué hacer después de un accidente de tránsito | I | Guía nueva; servicio `/servicios/accidente-transito` |
| me demandaron qué hago | I | `/servicios/defensa-demanda` |
| me llegó un acto de alguacil | I | `/guias/acto-de-alguacil` |
| cómo salir del buró de crédito | I | `/servicios/buro-credito` |
| negociar deuda con el banco | C | `/servicios/deudas` |
| retiro de ficha | C | `/servicios/retiro-ficha` |
| reclamar a la ARS | C | `/servicios/ars-reclamo` |
| reclamación por factura de luz | I | `/servicios/servicios-publicos` |
| me estafaron por internet | I | `/servicios/delitos-digitales` |
| problemas con el condominio o un vecino | I | `/servicios/vecinos` |
| abogado para demanda civil | C | `/servicios/demanda-civil` |
| mediación y arbitraje | C | `/servicios/mediacion` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| litigation lawyer Dominican Republic | C | `/areas/reclamos?hl=en` |
| sue someone in the Dominican Republic | I | `/servicios/demanda-civil?hl=en` |
| car accident in the Dominican Republic what to do | I | `/servicios/accidente-transito?hl=en` |
| enforce a judgment in the Dominican Republic | C | `/servicios/ejecucion?hl=en` |

Es el área más grande del catálogo (139 fichas al cierre) y la más alejada de lo que una oficina digital resuelve sin presencia. No invierta en ella hasta que la abogada decida cuáles atiende (sección 8.3).

### 2.13 Inversión extranjera y turismo (`/areas/inversion`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo invertir en República Dominicana | I | Guía nueva; `/areas/inversion` |
| registro de inversión extranjera | C | `/servicios/inversion-registro` |
| CONFOTUR qué es y beneficios | I | `/glosario` y `/servicios/confotur` |
| abrir cuenta bancaria siendo extranjero / no residente | C | `/servicios/cuenta-bancaria` |
| requisitos para alquiler vacacional (Airbnb) | I | Guía nueva; servicio `/servicios/alquiler-vacacional` |
| comprar un negocio en República Dominicana | C | `/servicios/compra-empresa` |
| debida diligencia legal | C | `/servicios/due-diligence` |
| instalar empresa en zona franca | C | `/servicios/zona-franca` |
| impuestos sobre propiedad (IPI) | I | `/servicios/impuestos-personales` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| investing in the Dominican Republic | I | `/areas/inversion?hl=en` |
| Dominican Republic foreign investment lawyer | C | `/areas/inversion?hl=en` |
| CONFOTUR tax exemption | I | `/servicios/confotur?hl=en` |
| open a bank account in the Dominican Republic as a foreigner | C | `/servicios/cuenta-bancaria?hl=en` |
| Airbnb / short-term rental rules Dominican Republic | I | `/servicios/alquiler-vacacional?hl=en` |
| buy a business in the Dominican Republic | C | `/servicios/compra-empresa?hl=en` |
| Dominican Republic property taxes for foreigners | I | `/servicios/impuestos-personales?hl=en` |
| legal due diligence Dominican Republic | C | `/servicios/due-diligence?hl=en` |

Aquí el inglés pesa más que el español. Es el área donde una traducción floja cuesta más clientes.

### 2.14 Documentos y trámites a distancia (`/areas/exterior`)

| Frase en español | Int. | Página destino |
|---|---|---|
| cómo apostillar un documento dominicano | I | `/guias/apostillar-documentos-dominicanos` |
| apostillar acta de nacimiento dominicana desde el exterior | C | `/servicios/apostilla` |
| legalizar documento extranjero para usar en República Dominicana | C | `/servicios/documento-extranjero` |
| traducción legal por intérprete judicial | C | `/servicios/traduccion` |
| certificado de no antecedentes penales desde el exterior | C | `/servicios/antecedentes` |
| certificado de soltería | C | `/servicios/solteria` |
| homologar divorcio extranjero (exequátur) | C | `/servicios/exequatur` |
| legalizar título universitario | C | `/servicios/titulos-academicos` |
| registrar defunción ocurrida en el extranjero | C | `/servicios/defuncion-exterior` |
| fe de vida para pensionados | C | `/servicios/fe-de-vida` |
| regresar a vivir a República Dominicana con mudanza y vehículo | I | `/servicios/retorno` |
| alguien que me haga un trámite en Santo Domingo | C | `/servicios/gestion-oficina` |
| abogado dominicano en Nueva York / Madrid / … | C | `/abogados/nueva-york`, `/abogados/madrid` y las demás páginas de comunidad |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| apostille Dominican Republic documents | C | `/servicios/apostilla?hl=en` (how-to: `/guias/apostillar-documentos-dominicanos?hl=en`) |
| Dominican Republic police clearance certificate from abroad | C | `/servicios/antecedentes?hl=en` |
| get a Dominican birth certificate from the US | C | `/servicios/actas-civil?hl=en` |
| certified legal translation Dominican Republic | C | `/servicios/traduccion?hl=en` |
| recognize a foreign divorce in the Dominican Republic | C | `/servicios/exequatur?hl=en` |

"Abogado dominicano en Nueva York" es una frase delicada: la respuesta honesta es "una abogada en República Dominicana que le atiende a distancia, para asuntos dominicanos". El título y el primer párrafo de esas páginas deben decirlo así.

### 2.15 Planes y suscripciones (`/areas/planes`)

Área de poca búsqueda directa. Casi nadie busca "plan de abogado" antes de conocer la firma; estas páginas convierten visitas que llegaron por otra cosa.

| Frase en español | Int. | Página destino |
|---|---|---|
| abogado por suscripción / iguala mensual | C | `/servicios/plan-negocio` |
| abogado para mi negocio precio mensual | C | `/servicios/plan-negocio` |
| asesoría legal para pymes | C | `/servicios/plan-negocio` |
| consulta legal en línea | C | `/servicios/plan-personal` (y la página de agendar consulta) |
| abogado en línea República Dominicana | C | Inicio (`/`) |
| abogado de familia por suscripción | C | `/servicios/plan-personal` |
| segunda opinión legal | C | `/servicios/segunda-opinion` |
| dirección para recibir correspondencia | C | `/servicios/correspondencia` |

| Frase en inglés | Int. | Página destino |
|---|---|---|
| online lawyer Dominican Republic | C | `/?hl=en` |
| English-speaking lawyer Dominican Republic | C | `/nosotros?hl=en` |
| legal retainer plan for small business Dominican Republic | C | `/servicios/plan-negocio?hl=en` |
| legal second opinion Dominican Republic | C | `/servicios/segunda-opinion?hl=en` |

"English-speaking lawyer" solo debe trabajarse si la abogada atiende en inglés con soltura. Si la atención en inglés es por escrito o con apoyo, dígalo.

### 2.16 Búsquedas de marca

| Frase | Página destino |
|---|---|
| legaldo, legal do, legaldo abogados | Inicio |
| nombre de la abogada | `/nosotros` |
| legaldo opiniones, legaldo es confiable, legaldo estafa | `/nosotros` y `/seguridad`: matrícula, cómo verificarla, cómo se paga |
| legaldo precios | `/servicios` |
| verificar documento legaldo | `/verificar` |

La gente busca "¿es confiable?" de cualquier firma que solo existe en internet. Conviene que la respuesta la dé el propio sitio con hechos comprobables (matrícula del CARD, RNC, cómo verificar un documento firmado), no con adjetivos.

---

## 3. Arquitectura del sitio y reglas de enlaces internos

### 3.1 Niveles

```
Inicio
├── /servicios (catálogo) ── /areas/:id (13) ── /servicios/:id (una por servicio)
├── /guias ── /guias/:id
├── /herramientas ── /herramientas/:id
├── /preguntas
├── /glosario
├── /plantillas ── /plantillas/:id (solo las publicadas)
├── /abogados/:slug (ciudades del país y comunidades en el exterior)
└── /nosotros, /seguridad, /contacto, /verificar, /privacidad, /terminos
```

Toda página pública debe estar a tres clics o menos del inicio.

### 3.2 Qué página manda en cada tipo de búsqueda

| Tipo de página | Para qué búsqueda | Qué no debe intentar |
|---|---|---|
| Servicio `/servicios/:id` | Contratar un trámite concreto: precio, plazo, documentos | Explicar la ley a fondo (eso es la guía) |
| Área `/areas/:id` | "Abogado de [materia]"; ordenar los servicios del área | Repetir el texto de cada servicio |
| Guía `/guias/:id` | "Cómo…", "qué pasa si…", "diferencia entre…" | Vender en cada párrafo |
| Herramienta | "Calculadora…", "requisitos…", "qué tipo de…" | |
| Preguntas `/preguntas` | Dudas cortas, de una respuesta | Sustituir a una guía |
| Glosario | "Qué es [término]" | |
| Lugar `/abogados/:slug` | "Abogado en [ciudad]", "abogado dominicano en [país]" | Ser la misma página con otro nombre de ciudad (sección 8.4) |
| Plantilla | "Modelo de…", "formato de…" | |

### 3.3 Reglas de enlaces (para quien escriba o programe)

1. **Guía → servicio.** Cada guía enlaza al servicio que resuelve el problema, en el texto y al final. Como máximo tres servicios.
2. **Servicio → guía, herramienta y área.** Cada servicio enlaza a su área, a la guía que lo explica (si existe), a la herramienta relacionada (si existe) y a dos o tres servicios que suelen contratarse junto con él.
3. **Área → todos sus servicios y sus guías.** El área es el índice. Cada servicio debe recibir, como mínimo, el enlace de su área y el del catálogo.
4. **Lugar → áreas y servicios relevantes para ese lugar.** No a todos: de cinco a ocho. La página de Nueva York enlaza a herencias, poderes, inmuebles, actas y nacionalidad de hijos; la de Punta Cana (si existe), a inmobiliario e inversión.
5. **Glosario y preguntas → la página que profundiza.** Cada término o respuesta enlaza a una guía o a un servicio. A la inversa, la primera vez que una guía usa un término técnico, enlaza al glosario.
6. **Texto del enlace descriptivo.** "Registro de marca en ONAPI", no "haga clic aquí" ni "más información". El texto del enlace le dice a Google de qué trata la página destino.
7. **Un solo destino por intención.** Si "registrar marca" enlaza unas veces a la guía y otras al servicio con el mismo texto, se diluye. Regla: "cómo registrar…" va a la guía; "registro de marca" y el precio van al servicio.
8. **Migas de pan** (Inicio › Servicios › Área › Servicio) en servicios, áreas, guías y lugares, visibles y en datos estructurados.
9. **Nada huérfano.** Ninguna página pública debe existir solo en el sitemap. La auditoría (`docs/seo-audit.md`) lista las que hoy no reciben enlaces.
10. **Páginas privadas y de cuenta fuera.** `/portal`, `/admin`, `/cuenta`, `/ingresar`, `/registro`, `/recuperar` y las direcciones con parámetros (`/empezar?servicio=…`, `/ingresar?next=…`) no deben indexarse ni figurar en el sitemap.
11. **Inglés.** Dentro de una página servida con `?hl=en`, los enlaces internos deben conservar `?hl=en`. Googlebot no guarda cookies: si el enlace no lleva el parámetro, al seguirlo recibe la versión en español y la versión inglesa queda sin enlaces internos.
12. **Pie de página.** Enlaces fijos a las 13 áreas, guías, herramientas, preguntas, glosario y a las páginas de lugar principales. No a los cientos de servicios del catálogo.

### 3.4 Evitar que las páginas compitan entre sí

Casos concretos que ya existen o van a existir:

| Tema | Páginas que se parecen | Cómo se reparten |
|---|---|---|
| Constituir SRL | `/servicios/srl`, `/guias/constituir-srl`, `/herramientas/requisitos-constitucion`, `/areas/formar` | Servicio: precio y contratación. Guía: pasos. Herramienta: lista de requisitos. Área: abogado de empresas. Títulos distintos; ninguno repite "Cómo constituir una SRL" salvo la guía |
| Marca | `/servicios/marca`, `/servicios/busqueda-marca`, `/guias/registrar-marca`, `/guias/proteger-propiedad-intelectual` | La segunda guía trata la diferencia entre figuras, no el trámite |
| Divorcio | `/servicios/divorcio`, `/servicios/divorcio-contencioso`, `/guias/divorcio-mutuo` | El contencioso no usa "mutuo consentimiento" en título ni descripción |
| Testamento y poder | `/servicios/testamento`, `/servicios/poder`, `/servicios/plan-patrimonial`, `/guias/testamento-poder-fideicomiso` | La guía compara; cada servicio vende lo suyo |
| Preguntas frecuentes | Las del inicio, las de `/preguntas`, las de cada servicio | Una pregunta vive en un solo sitio con su respuesta completa; los demás enlazan |

---

## 4. Calendario de contenido (12 semanas) y reglas de redacción

### 4.1 Supuestos

- **Las 24 guías ya están publicadas y ninguna ha sido revisada por la abogada.** Nueve son las originales (cortas, de 150 a 230 palabras) y quince se redactaron durante este trabajo (de 390 a 510 palabras). Todas fueron escritas con ayuda de software, desde conocimiento general y sin acceso a las fuentes oficiales. Hoy son indexables y están en el sitemap.
- Decisión que le corresponde a la abogada: mantenerlas visibles mientras las revisa, o dejar sin indexar (o despublicar) las que aún no haya leído. Lo prudente en un sitio legal es lo segundo; requiere un campo "revisada" en `config/guides.js` (pedido al equipo técnico). En cualquier caso, **el calendario es, ante todo, el orden de revisión.**
- Una sola abogada revisa todo. Revisar una guía ya redactada toma de 30 a 45 minutos; ampliar una de las originales, algo más. El calendario supone **tres revisiones por semana durante ocho semanas** y luego **dos guías nuevas por semana**. Si un mes solo puede con la mitad, el calendario se alarga; no se salta la revisión.
- Orden de prioridad: (1) trámites sencillos y de precio fijo, que el cliente puede contratar sin cotización; (2) necesidades de la diáspora, donde una oficina digital tiene ventaja real; (3) temas que alimentan una herramienta gratuita; (4) lo demás.
- Los precios que el calendario menciona son los del catálogo, que siguen pendientes de validación (sección 8.3). Antes de publicar una guía revisada, la abogada valida también el precio del servicio al que enlaza.
- "Ampliar" significa llevar la guía a la estructura de la sección 4.3, no añadir relleno.

### 4.2 Semana a semana

| Sem. | Qué se revisa o se escribe | Por qué ahora |
|---|---|---|
| 1 | Revisar y ampliar `/guias/herencia` y `/guias/comprar-propiedad`. Revisar `/guias/poder-desde-el-exterior` | Lo que más sirve a la diáspora y a extranjeros. El poder es la puerta de casi todo trámite a distancia y su servicio tiene precio |
| 2 | Revisar y ampliar `/guias/divorcio-mutuo` y `/guias/testamento-poder-fideicomiso`. Revisar `/guias/como-hacer-un-testamento` | Servicios con precio publicado: divorcio, testamento, plan patrimonial |
| 3 | Revisar y ampliar `/guias/constituir-srl` y `/guias/srl-eirl-sas`. Revisar `/guias/persona-fisica-eirl-o-srl` | Los servicios de negocios más contratables, todos con precio. Cuidar que las tres guías no se pisen (sección 3.4) |
| 4 | Revisar y ampliar `/guias/registrar-marca`, `/guias/proteger-propiedad-intelectual` y `/guias/necesito-rnc` | Se termina de validar lo original. Marca y RNC tienen precio |
| 5 | Revisar `/guias/investigacion-de-titulo`, `/guias/promesa-de-venta` y `/guias/deslinde` | Área inmobiliaria, en español e inglés. La investigación de título tiene precio |
| 6 | Revisar `/guias/prestaciones-por-despido` junto con los supuestos de la calculadora de prestaciones. Revisar `/guias/nacionalidad-hijos-en-el-exterior` y `/guias/apostillar-documentos-dominicanos` | La calculadora es la herramienta con más búsqueda probable. Las otras dos son trámites típicos de la diáspora validar esta semana el precio de sus servicios |
| 7 | Revisar `/guias/residencia-para-extranjeros` (con especial cuidado en la versión en inglés), `/guias/alquilar-con-seguridad` y `/guias/desalojo-por-falta-de-pago` | Extranjeros y retirados; alquileres |
| 8 | Revisar `/guias/pension-alimenticia`, `/guias/permiso-de-viaje-para-menores` y `/guias/acto-de-alguacil` | Familia y reclamaciones. Revisar la guía solo si la abogada confirma que atiende el servicio; si no, se retira |
| 9 | Nueva: "Impuesto sucesoral: quién lo paga y cuándo". Nueva: "Divorcio cuando uno de los dos vive fuera del país" | Completan los dos grupos más fuertes para la diáspora: herencias y divorcio |
| 10 | Nueva: "Cerrar una empresa: disolución y liquidación paso a paso". Nueva: "Obligaciones anuales de una SRL" (enlazada al calendario de cumplimiento) | Negocios ya constituidos; servicios con precio (disolución, cumplimiento anual) |
| 11 | Nueva: "Alquiler vacacional: lo que debe tener en regla". Nueva: "Cómo cobrar una deuda: de la carta a la demanda" | Inversión (inglés importante) y contratos (carta de cobro, con precio) |
| 12 | Revisión con datos: abrir Search Console, ver qué guías tienen impresiones y cuáles no. Ajustar títulos y descripciones de las tres con más impresiones. Planificar el trimestre siguiente | Lo escrito a ciegas se corrige con datos reales |

Temas en reserva para el trimestre siguiente, según lo que muestre Search Console y las búsquedas internas sin resultado: reclamación en Pro Consumidor, qué hacer tras un accidente de tránsito, unión libre, trabajo remoto para empresas del exterior, regreso al país, "me copiaron la marca", cómo invertir en el país.

### 4.3 Reglas para escribir una guía

1. **Una guía, una pregunta.** El título es la pregunta tal como la escribiría el cliente. La respuesta corta va en el primer párrafo.
2. **Estructura fija.** Respuesta corta; a quién le aplica; pasos numerados; documentos; cuánto tarda y de qué depende; cuánto cuesta (solo si el precio está en `config/services.js`; si no, "por cotización"); errores frecuentes; cuándo necesita un abogado y cuándo no; servicio relacionado.
3. **Extensión.** La necesaria para responder. Como referencia, de 700 a 1,500 palabras. Hoy las nueve guías originales tienen entre 150 y 230 palabras y las quince nuevas entre 390 y 510: es poco para competir. No se rellena para llegar a un número.
4. **Fuentes.** Cada afirmación legal lleva su base: ley y artículo, o la institución que lo exige (ONAPI, DGII, JCE, Jurisdicción Inmobiliaria, Ministerio de Trabajo, Dirección General de Migración). Enlace al sitio oficial cuando exista. Si no se puede citar la fuente, la afirmación no se publica.
5. **Cifras que cambian.** Tasas oficiales, impuestos, plazos administrativos y salarios mínimos se escriben con la fecha en que se verificaron ("a diciembre de 2026") y se listan en una hoja de "cifras por revisar".
6. **Revisión.** Ninguna guía se publica sin revisión de la abogada. La guía muestra: "Revisado por [nombre], abogada, matrícula CARD [número], el [fecha]". Es exactamente lo que Google pide ver en temas legales, y además es verdad.
7. **Fechas.** Cada guía lleva fecha de publicación y de última revisión, visibles y en los datos estructurados. La fecha solo se cambia cuando hubo una revisión real del contenido.
8. **Ciclo de actualización.** Toda guía se relee una vez al año. Se revisan de inmediato las afectadas cuando cambie una ley, una tasa o un procedimiento.
9. **Tono.** Español claro, de "usted", sin latinismos sin explicar. Términos técnicos enlazados al glosario.
10. **Lo que no va.** Promesas de resultado, "garantizado", "el mejor", "el más rápido", plazos presentados como seguros, casos de clientes (ni siquiera anonimizados sin permiso escrito), urgencia artificial.
11. **Aviso.** Toda guía cierra diciendo que es información general y no sustituye el consejo sobre un caso concreto.
12. **Inglés.** Se traduce después de aprobada la versión en español, no antes. La traducción la lee alguien con buen inglés jurídico. Los nombres de instituciones se dejan en español con una explicación breve la primera vez.
13. **Uso de inteligencia artificial.** Puede ayudar a redactar borradores. La responsabilidad profesional por lo publicado es de la abogada; por eso la regla 6 no tiene excepciones.

### 4.4 Lista de control antes de publicar

- [ ] Título de menos de 60 caracteres, con la frase que buscaría el cliente
- [ ] Descripción de 120 a 155 caracteres que dice qué va a encontrar
- [ ] Un solo encabezado principal (h1)
- [ ] Cada afirmación legal con su fuente
- [ ] Ningún precio que no esté en el catálogo
- [ ] Enlace al servicio, al glosario y al menos a otra guía
- [ ] Nombre, matrícula y fecha de revisión
- [ ] Versión en inglés leída por una persona
- [ ] Probada en un celular

---

## 5. Presencia local y fuera del sitio

### 5.1 Perfil de Negocio de Google (Google Business Profile)

**Primero, la pregunta de si corresponde.** Según las directrices de Google tal como las conocemos, un perfil es para negocios que tienen **contacto en persona** con clientes, en un local o yendo a donde está el cliente. Los negocios que operan solo por internet no cumplen el requisito. Una oficina "100% digital" está, por definición, en el límite.

- Si la abogada **sí se reúne en persona** con clientes alguna vez (firmas ante notario, audiencias, visitas a clientes o a sus negocios), puede registrarse como **negocio de área de servicio**: atiende en el territorio del cliente y no muestra dirección.
- Si **nunca** hay contacto en persona, lo honesto es no crear el perfil. Un perfil que incumple las directrices puede ser suspendido, y una suspensión deja peor que no haber tenido perfil.

Esta decisión es de la abogada. Lea las directrices vigentes ("Directrices para representar su empresa en Google") antes de decidir.

**Si corresponde, qué se permite y qué no:**

| Permitido | No permitido |
|---|---|
| Ocultar la dirección y declarar áreas de servicio (ciudades o provincias; hay un máximo, que recordamos en 20) | Poner como dirección un coworking sin personal propio, una oficina virtual, un apartado postal o la casa de un familiar donde no se trabaja |
| Dar a Google una dirección real para la verificación (no se publica). Hoy la verificación suele ser por video | Declarar como área de servicio Nueva York, Madrid o cualquier lugar donde no se atiende en persona. Las áreas deben quedar a una distancia razonable de la base (Google habla de unas dos horas de trayecto) |
| Nombre real: "LegalDO" o "LegalDO, Lic. Alanna Estrella Sanchez", tal como figura en sus documentos y su sitio | Añadir palabras clave al nombre: "LegalDO Abogados Divorcios Herencias Santo Domingo" |
| Un perfil para la firma. Google permite además un perfil del profesional en ciertos casos; con una sola abogada, uno basta | Varios perfiles para aparentar varias sedes |
| Pedir reseñas a clientes reales (sección 6) | Reseñas de familiares, empleados o a cambio de descuentos |

**Qué llenar:**

- **Categoría principal:** la que mejor describa la práctica; "Abogado" o la variante disponible. Categorías secundarias solo de áreas que realmente atiende (por ejemplo, abogado de familia, abogado inmobiliario, abogado de inmigración).
- **Áreas de servicio:** donde de verdad puede atender en persona.
- **Horario:** el de atención real. La oficina digital recibe casos a cualquier hora, pero el horario del perfil es el de las personas (hoy, citas de lunes a viernes de 9 a 5, hora dominicana). No ponga "abierto 24 horas".
- **Teléfono y WhatsApp:** los reales. Hoy `config/firm.js` tiene marcadores de posición; no cree el perfil hasta tener el número definitivo.
- **Sitio web:** el dominio propio (sección 7.1), no la dirección de onrender.com.
- **Enlace de citas:** la página de agendar consulta.
- **Servicios:** los principales, con los mismos nombres y precios que en el sitio.
- **Descripción (hasta 750 caracteres):** qué hace, para quién, que atiende a distancia a dominicanos en el exterior, idiomas. Sin promesas.
- **Atributos:** citas en línea e idiomas, los que apliquen y estén disponibles.
- **Fotos:** retrato real de la abogada, logotipo y capturas del portal. No fotos de archivo de oficinas que no existen.
- **Publicaciones:** una al mes enlazando a una guía nueva es suficiente.
- **Preguntas y respuestas:** revisarlas; cualquiera puede preguntar y cualquiera puede responder.

**Coherencia de datos.** El nombre, el teléfono y la localidad deben escribirse exactamente igual en el sitio, el perfil, Bing, los directorios y las redes. Las diferencias pequeñas ("LegalDO" frente a "Legal DO, SRL") restan.

### 5.2 Bing Places

Mismo criterio y mismos datos. Bing permitía importar el perfil desde Google y ocultar la dirección; verifíquelo al registrarse. Bing importa más de lo que parece: alimenta a otros buscadores y asistentes, y una parte de los usuarios de computadoras de oficina en Estados Unidos lo usa por defecto.

### 5.3 Apple Business Connect

Gratuito. Controla cómo aparece la firma en Apple Maps. Buena parte de la diáspora en Estados Unidos usa iPhone. Aplican las mismas dudas sobre negocios sin local: revise sus requisitos.

### 5.4 Directorios y listados a considerar

Se nombran categorías, no sitios concretos, porque no pudimos verificar cuáles existen hoy ni en qué condiciones. Para cada candidato: comprobar que es real, que lo mantiene alguien, que permite un enlace al sitio y que los datos se pueden corregir después.

| Categoría | Qué buscar | Prioridad |
|---|---|---|
| Colegio de Abogados de la República Dominicana (CARD) | Si tiene directorio público de matriculados, que su registro esté correcto y, si lo admite, con el sitio web | Alta: es la fuente que un cliente desconfiado va a consultar |
| Poder Judicial y registros oficiales de abogados o notarios | Que su nombre figure correctamente donde sea consultable | Alta |
| Cámara de Comercio y Producción de su provincia | Directorio de socios, si la firma está constituida y afiliada | Media |
| Cámaras de comercio binacionales (dominico-americana, dominico-española, dominico-italiana, dominico-suiza y similares) | Membresía y directorio; charlas para socios | Media-alta para inversión y diáspora |
| Consulados dominicanos | Algunos consulados y embajadas extranjeras en el país publican listas de abogados locales para sus ciudadanos. Preguntar cómo se entra | Alta para extranjeros; es un enlace de mucha confianza |
| Directorios internacionales de abogados | Los generales, con perfil gratuito. Desconfiar de los que cobran por "premios" o "rankings" | Media |
| Directorios de negocios dominicanos | Páginas amarillas y guías comerciales que sigan activas | Baja-media |
| Directorios y medios de la diáspora | Guías de negocios dominicanos en Nueva York, Nueva Jersey, Massachusetts, Florida, Madrid, Barcelona, Puerto Rico, Italia y Suiza | Media |
| Asociaciones de dominicanos en el exterior | Clubes, federaciones, asociaciones de profesionales | Media: más por relación que por enlace |
| Asociaciones de expatriados y retirados en el país | Grupos y foros de extranjeros residentes | Media para inversión y migración. Participar respondiendo, no anunciando |
| Perfiles profesionales | LinkedIn de la abogada y de la firma, con enlace al sitio | Alta: suele aparecer al buscar su nombre |
| Redes | TikTok (ya hay un anuncio preparado en `marketing/tiktok`), Instagram, YouTube. El enlace del perfil debe ir al dominio propio | Alta para marca; no cuentan como enlaces, pero generan búsquedas por nombre |

### 5.5 Ideas honestas para conseguir enlaces

Un enlace vale cuando alguien lo pone porque la página le sirve a su lector. Lo que LegalDO tiene para ofrecer:

1. **Las herramientas gratuitas.** Son lo más enlazable del sitio: calculadora de prestaciones, buscador de clase de marca, calendario de obligaciones, guía de tipo de empresa. A quién ofrecerlas: medios y blogs de recursos humanos, contadores, asociaciones de pymes, programas de emprendimiento de universidades, incubadoras, páginas de recursos de cámaras de comercio. El mensaje es corto: "hicimos esta calculadora, es gratuita y no guarda datos; quizá le sirva a sus lectores".
2. **Explicaciones para medios de la diáspora.** Artículos firmados por la abogada sobre preguntas recurrentes: qué pasa con la casa de mamá en Santo Domingo, cómo dar un poder sin viajar, cómo declarar a un hijo nacido fuera. Periódicos, radios y portales comunitarios dominicanos en Estados Unidos y España suelen necesitar contenido útil. Se entrega un texto original, distinto del que está en el sitio, con una línea de autora y un enlace.
3. **Cámaras de comercio y gremios.** Charlas o seminarios en línea para socios (cómo proteger una marca, obligaciones anuales de una SRL). La cámara los anuncia en su sitio con enlace.
4. **Universidades y programas de emprendimiento.** Una clase invitada, o las herramientas como recurso de un curso.
5. **Fuente para periodistas.** Cuando haya un cambio legal que afecte a mucha gente, una explicación breve y clara enviada a periodistas que cubren economía o diáspora. Con el tiempo la llaman.
6. **El calendario de cumplimiento.** Si se mantiene al día, contadores y gestores lo enlazan cada año.
7. **Instituciones con las que trabaja.** Si alguna entidad publica listas de profesionales o proveedores, estar en ellas.
8. **Lo que ya existe.** Buscar de vez en cuando menciones de "LegalDO" sin enlace y pedir con cortesía que lo añadan.

Ritmo realista: dos o tres gestiones de este tipo al mes. Diez enlaces buenos en un año valen más que mil malos.

### 5.6 Lo que NO se hace, y por qué

| Práctica | Por qué no |
|---|---|
| Comprar enlaces, paquetes de "backlinks" o artículos patrocinados sin marcar | Viola las políticas de Google sobre spam de enlaces. En el mejor caso no cuentan; en el peor, una acción manual hunde el sitio. Para una firma nueva no hay historial que la proteja |
| Intercambios masivos de enlaces o redes de blogs | Lo mismo |
| Reseñas falsas, de familiares, compradas o a cambio de un descuento | Viola las normas de Google, puede constituir publicidad engañosa y, para una abogada, es una falta de probidad que puede tener consecuencias disciplinarias. Además se nota |
| Filtrar reseñas (pedir opinión primero y mandar a Google solo a los contentos) | Prohibido expresamente por Google |
| Páginas puerta: cien páginas "abogado en [pueblo]" con el mismo texto | Google las trata como spam. Las páginas de lugar solo se justifican si cada una dice algo propio (sección 8.4) |
| Direcciones falsas u oficinas virtuales para aparecer en el mapa | Suspensión del perfil, y contradice que la firma no tiene oficina física |
| Texto oculto, relleno de palabras clave, listas de ciudades al pie | No funciona desde hace años y da mala imagen |
| Publicar en masa texto generado automáticamente sin revisión | En materia legal, un error publicado es un problema profesional antes que un problema de SEO |
| Marcar con datos estructurados cosas que no están en la página (reseñas, precios, valoraciones) | Acción manual de Google, y contradice la regla de honestidad de la firma |
| Copiar guías de otros despachos o de sitios oficiales | Contenido duplicado y posible infracción de derechos de autor |
| Usar nombres de competidores en títulos o anuncios | Riesgo legal y de imagen |
| Prometer posiciones ("primeros en Google en 30 días"), o contratar a quien lo prometa | Nadie puede garantizarlo. Quien lo promete suele usar las prácticas de esta tabla |

---

## 6. Reseñas

### 6.1 Antes de pedir la primera: puntos que la abogada debe despejar

1. **Normas de publicidad y ética profesional.** Revisar el Código de Ética del Profesional del Derecho y las normas del CARD vigentes sobre publicidad, captación de clientes y uso de testimonios. No afirmamos aquí qué permiten; es una verificación que le corresponde a ella antes de pedir o mostrar reseñas.
2. **Secreto profesional.** El solo hecho de que alguien sea cliente es confidencial. Una reseña pública lo revela, y lo revela el cliente, no la firma; aun así, la invitación debe advertírselo.
3. **Responder reseñas sin romper el secreto.** Al contestar, la firma no puede confirmar que la persona es cliente ni dar un solo dato del caso, ni siquiera para defenderse de una reseña injusta. Respuesta tipo para una crítica: "Gracias por escribir. Por confidencialidad no comentamos asuntos de clientes en público. Le invitamos a escribirnos por el portal o a [correo] para atenderle."
4. **Materias sensibles.** En divorcios, violencia intrafamiliar, penal, menores, deudas y migración, no pedir reseña pública salvo que el cliente lo proponga por su cuenta.
5. **Reseñas en el propio sitio.** Si algún día se publican testimonios en el sitio: consentimiento escrito y revocable, texto exacto del cliente, solo inicial o nombre de pila si así lo prefiere, y ninguna estrella en datos estructurados (Google no muestra estrellas de reseñas que un negocio publica sobre sí mismo, y marcarlas va contra sus directrices).
6. **Datos personales.** Guardar el consentimiento. Borrar el testimonio si el cliente lo pide.

### 6.2 Cómo pedirlas

- **A quién.** A clientes reales cuyo asunto ya terminó. A todos por igual, no solo a los que se sabe contentos.
- **Cuándo.** Al cerrar el caso, una sola vez. Sin recordatorios insistentes.
- **Cómo.** Un mensaje en el portal o un correo breve, con el enlace directo al formulario de reseña del Perfil de Negocio.
- **Qué decir.** Que es voluntario; que la reseña es pública y dejará ver que fue cliente; que no necesita contar su caso; que puede hablar del trato, la claridad y los tiempos.
- **Qué no ofrecer.** Nada a cambio: ni descuento, ni regalo, ni sorteo.
- **Qué no hacer.** Escribirla por el cliente, sugerirle el texto o la puntuación, pedirla desde un dispositivo de la firma, o pedirla mientras el caso está abierto (podría sentirse obligado).

Texto sugerido, para que la abogada lo ajuste:

> Su caso ha concluido. Gracias por confiar en nosotros. Si desea ayudar a otras personas a decidir, puede dejar una opinión en Google: [enlace]. Es completamente voluntario. Tenga presente que la opinión es pública y mostrará que fue cliente de la firma; no hace falta que cuente de qué trató su asunto. No ofrecemos nada a cambio y su opinión, sea cual sea, es bienvenida.

### 6.3 Expectativas

Las reseñas llegarán despacio; es lo normal en una firma nueva y en servicios legales. Pocas y verdaderas son mejores que muchas y sospechosas. Mientras tanto, la confianza se construye con lo comprobable: matrícula, precios publicados, verificación de documentos y política de seguridad. El sitio no debe mostrar hoy ninguna valoración, cifra de clientes ni testimonio, porque no los hay.

---

## 7. Lista de puesta en marcha que solo una persona puede hacer

### 7.1 Dominio propio (la limitación más grande que tiene hoy el sitio)

El sitio vive en una dirección de `onrender.com`. Es la dirección gratuita que presta el proveedor de alojamiento. Mientras siga ahí, casi todo lo demás de este plan rinde a medias. Por qué:

1. **No es suya.** Todo lo que el sitio acumule (enlaces, historial, confianza) queda atado a una dirección que pertenece a otra empresa. Si cambia de proveedor, de plan o de nombre de servicio, la dirección desaparece y solo podrá redirigirla mientras mantenga aquel servicio activo.
2. **Confianza.** Una firma de abogados que pide documentos y pagos desde `algo.onrender.com` parece provisional. Los estafadores también usan subdominios gratuitos, y sus clientes lo saben. Afecta a cuántos hacen clic en el resultado y a cuántos terminan el formulario.
3. **Marca.** La gente buscará "LegalDO". Lo natural es que exista un dominio con ese nombre. Si no lo registra la firma, puede registrarlo otro.
4. **Correo.** `contacto@sudominio` requiere el dominio. Un correo gratuito resta credibilidad y complica la entrega de avisos del portal.
5. **Herramientas.** La "propiedad de dominio" de Search Console, que agrupa todas las variantes del sitio, exige controlar el DNS. Con onrender.com solo podrá verificar por prefijo de URL.
6. **Perfil de Negocio, directorios y redes.** Todos piden el sitio web. Lo que hoy se registre con la dirección provisional habrá que cambiarlo después, uno por uno.
7. **Vecindario.** En un dominio compartido conviven miles de proyectos, algunos abusivos. No hay motivo para cargar con eso.

**Además, el plan gratuito.** `render.yaml` indica plan gratuito. Según sus propios comentarios, el disco se borra en cada reinicio (cuentas, casos y documentos no sobreviven). Los planes gratuitos de este tipo además suelen "dormir" el servicio cuando no hay visitas, y la primera visita siguiente espera muchos segundos. Para Google, eso es un sitio lento o caído. **Antes de invertir una hora en SEO: plan de pago con disco persistente.**

**Qué hacer:**

- [ ] Elegir el dominio. Opciones: un `.do` (señala con claridad que es dominicano; se gestiona ante el registro nacional de dominios `.do`) o un `.com` (más familiar fuera del país). Si el presupuesto lo permite, registrar ambos, usar uno como principal y redirigir el otro. No pudimos comprobar disponibilidad.
- [ ] Antes de pagar, comprobar en ONAPI que "LegalDO" puede registrarse como nombre comercial y marca, y que no choca con signos ajenos. Un cambio de nombre posterior echaría a perder el trabajo de posicionamiento.
- [ ] Registrar el dominio **a nombre de la abogada o de la firma**, con un correo que controle ella. No a nombre del programador ni de una agencia.
- [ ] Activar renovación automática y verificación en dos pasos en la cuenta del registrador.
- [ ] Conectar el dominio al alojamiento (dominio personalizado y certificado HTTPS).
- [ ] Decidir una sola forma canónica (con o sin `www`) y redirigir la otra con redirección permanente (301).
- [ ] Definir la variable `BASE_URL` con la dirección definitiva. De ella salen los enlaces de los correos y deben salir las URL canónicas, el sitemap y los datos estructurados. Si se queda en la dirección provisional, todo el trabajo técnico apuntará al sitio equivocado.
- [ ] Redirigir con 301 la dirección de onrender.com al dominio nuevo, página por página, o como mínimo impedir que se indexe.
- [ ] Crear el correo con el dominio y configurar SPF, DKIM y DMARC para que los avisos del portal no caigan en spam.
- [ ] Sustituir los marcadores de posición de `config/firm.js`: matrícula del CARD, RNC, teléfono, WhatsApp, correo y datos bancarios. Hasta entonces el sitio oculta esos datos, y sin teléfono ni matrícula visibles la confianza (de las personas y de Google) es menor.

### 7.2 Google Search Console

- [ ] Crear la cuenta con un correo de la firma, no personal de un tercero.
- [ ] Añadir una **propiedad de dominio** y verificarla con el registro TXT en el DNS.
- [ ] Enviar el sitemap: `https://sudominio/sitemap.xml`.
- [ ] Con "Inspección de URL", pedir la indexación del inicio, `/servicios`, las 13 áreas y las 5 guías principales. El resto llegará por el sitemap.
- [ ] A la semana, revisar el informe de Páginas: qué no se indexa y por qué.
- [ ] Comprobar que no aparecen `/portal`, `/admin`, `/ingresar?next=…` ni `/empezar?servicio=…`.
- [ ] Revisar "Segmentación internacional / hreflang" (o inspeccionar una URL con `?hl=en`) para confirmar que Google entiende las dos versiones.
- [ ] Dar acceso a quien lleve el mercadeo como usuario, no compartiendo la contraseña.

### 7.3 Bing Webmaster Tools

- [ ] Crear la cuenta y verificar (permite importar desde Search Console).
- [ ] Enviar el mismo sitemap.
- [ ] Considerar IndexNow más adelante (aviso automático a Bing cuando se publica una página). Requiere un pequeño desarrollo.

### 7.4 Analítica coherente con la promesa de "sin rastreadores"

`/seguridad` dice: "Este sitio no usa publicidad, redes de seguimiento ni programas de terceros". La política de seguridad del sitio (CSP) además bloquea técnicamente los programas de terceros. Esa promesa es un argumento de venta para un despacho; no conviene romperla por una gráfica.

| Opción | Compatible con la promesa | Qué da | Recomendación |
|---|---|---|---|
| Search Console y Bing Webmaster | Sí. No se instala nada en el sitio; los datos los recoge el buscador en sus propias páginas | Búsquedas, impresiones, clics, países, páginas | **Usar desde el día 1.** Cubre casi todo lo que este plan necesita |
| Datos propios del sistema | Sí | Casos iniciados, consultas, servicio elegido, país del cliente, búsquedas internas sin resultado | **Usar.** Añadir la pregunta "¿Cómo nos encontró?" |
| Conteo propio de visitas en el servidor: páginas vistas por día y sitio de procedencia, agregados, sin cookies, sin guardar direcciones IP ni perfiles | Sí, si se describe en `/seguridad` y en la política de privacidad | Qué páginas se leen y de dónde llega la gente | Opcional. Requiere desarrollo. Es lo único que añadiríamos |
| Analítica "respetuosa" alojada por un tercero | No tal como está redactada la promesa (es un programa de terceros) y la CSP lo bloquea | Panel cómodo | No, salvo que se aloje en el propio servidor y se reescriba la promesa |
| Google Analytics, píxel de Meta o de TikTok | No | Mucho detalle, remarketing | **No.** Contradice lo publicado. Si algún día se decide usarlos, primero se cambia el texto de `/seguridad` y la política de privacidad, y se pide consentimiento donde la ley lo exija |

Consecuencia para la publicidad: sin píxeles, las campañas en TikTok o Google no medirán conversiones por sí solas. Alternativa honesta: enlaces de campaña con una marca (`?ref=tiktok`) que el servidor cuente de forma agregada, y la pregunta "¿Cómo nos encontró?".

### 7.5 Imagen para redes (1200 × 630)

Cuando alguien comparte un enlace por WhatsApp, Facebook, LinkedIn o X, se muestra una imagen. Hoy el sitio no define ninguna, y el logotipo es un SVG, que esas plataformas no aceptan.

- [ ] Encargar o preparar una imagen de 1200 × 630 píxeles, en PNG o JPG, de menos de 300 KB aproximadamente.
- [ ] Contenido: logotipo, la frase de posicionamiento (ver 8.2 antes de fijarla) y los colores de la marca. Texto grande, legible en un celular, lejos de los bordes.
- [ ] Sin fotos de archivo, sin sellos, premios ni cifras.
- [ ] Guardarla en `public/img/` (por ejemplo `public/img/social.png`) y avisar al equipo técnico para que la conecte a las etiquetas `og:image` y `twitter:image`.
- [ ] Probar el resultado pegando un enlace en WhatsApp y en la herramienta de inspección de publicaciones de LinkedIn.
- [ ] Opcional, más adelante: una versión en inglés y una por área.

### 7.6 Otras tareas humanas

- [ ] Retrato real de la abogada (`public/img/abogada.jpg`). Una persona visible, con nombre y matrícula, es el mayor factor de confianza del sitio.
- [ ] Confirmar, servicio por servicio, cuáles del catálogo se ofrecen de verdad y a qué precio (sección 8.3).
- [ ] Aprobar las plantillas que se quieran públicas (sección 8.4).
- [ ] Leer y aprobar las guías en el orden de la sección 4.2.
- [ ] Crear los perfiles de la sección 5 con datos idénticos.
- [ ] Reservar la hora mensual de la sección 1.2.

---

## 8. Riesgos

### 8.1 Normas de publicidad para abogados

- **República Dominicana.** La abogada debe contrastar este plan con el Código de Ética del Profesional del Derecho y con las normas vigentes del CARD sobre publicidad y captación de clientes. Nosotros no las interpretamos. Puntos que suelen ser delicados en cualquier jurisdicción: promesas de resultado, comparaciones con colegas, autoelogio, testimonios, captación directa de personas en situación vulnerable y uso de títulos de especialista.
- **Otros países.** Las páginas para la diáspora se leen en Estados Unidos, España, Italia y Suiza. La firma solo ejerce derecho dominicano. Cada una de esas páginas debe decirlo en el primer párrafo: asuntos dominicanos, atendidos desde República Dominicana, sin asesoría sobre el derecho del país donde vive el lector. Algunos estados de Estados Unidos regulan con detalle la publicidad de abogados dirigida a sus residentes; una frase clara de alcance reduce el riesgo, pero conviene que la abogada lo valore.
- **Palabras a evitar en títulos y descripciones:** "el mejor", "número 1", "garantizado", "especialista" (si no hay una acreditación que lo respalde), "gane su caso", "rápido y seguro".
- **Precios.** Un precio publicado es una oferta. Deben coincidir en el sitio, los datos estructurados, el Perfil de Negocio y los anuncios, y decir qué incluyen y qué no (tasas oficiales, impuestos).
- **Consumidor.** La publicidad engañosa también es materia de protección al consumidor, además de la ética profesional.

### 8.2 La frase "la primera oficina de abogados 100% digital de la República Dominicana"

Al cierre de este plan ya no está en el título ni en la descripción que ven los buscadores (ahora dicen "100% en línea" y "100% digital", sin "primera"). Sigue en la página de inicio, en `/nosotros`, en el pie de todas las páginas, en las páginas de lugar, en los datos estructurados de cada página (campo `slogan`) y en el anuncio de TikTok. Es una **afirmación de hecho** y es comparativa. El propio `config/firm.js` lo advierte: mantenerla solo mientras sea verdad y la firma pueda sostenerla.

Riesgos:

- **Hay que poder probarla.** "Primera" exige haber comprobado que no existía otra antes; un colega puede discutirlo ante el Colegio o en público. Guardar la evidencia de esa comprobación (qué se buscó, cuándo).
- **"100% digital" y "100% en línea" deben ser literales.** Muchos trámites dominicanos exigen firmas ante notario, legalizaciones, comparecencias o documentos originales. Si el cliente a veces debe firmar en papel o enviar originales, la frase es discutible. Vale lo mismo para el horario: "abierta 24/7" es cierto para recibir casos, no para que una persona responda.
- **Caduca.** Aunque hoy sea cierta, "primera" envejece: en dos años será un dato histórico y no una ventaja.
- **SEO.** Nadie busca "primera oficina digital". No aporta posicionamiento; solo aporta riesgo.
- **"Abogados", en plural.** El título de inicio y varias descripciones dicen "abogados" y "oficina de abogados". Hoy la firma es una abogada. Es la forma en que la gente busca, pero el texto visible debe dejar claro quién atiende.

Recomendación: que la abogada decida si la mantiene como lema de marca. Si decide retirarla, hay que quitarla también del pie, de las páginas de lugar y del campo `slogan` de los datos estructurados (pedido al equipo técnico). Alternativa sin riesgo: describir lo que se hace ("Abogada dominicana colegiada. Precios publicados, firma electrónica y seguimiento de su caso en línea, desde cualquier país"). Si se mantiene, que quede en la página de inicio y en `/nosotros`, acompañada de una explicación de qué significa.

### 8.3 Un catálogo enorme, redactado por software y pendiente de confirmación

El catálogo cambió tres veces mientras se escribía este plan. Conviene ver la serie:

| Momento (14-15 de diciembre de 2026) | Servicios | Con precio | Sin precio |
|---|---|---|---|
| Al empezar | 172 | 58 | 114 |
| A media tarea | 276 | 58 | 218 |
| Al cierre | **716** | **665** | 51 |

(Sin contar la ficha genérica "Otro asunto".) Hay una página por servicio: al cierre son 716 páginas, todas indexables y todas en el sitemap. El catálogo solo de reclamaciones y litigios tiene 139 fichas; el de operar y cumplir, 107.

Según el `README.md` del proyecto, **todos los honorarios son marcadores de posición** hasta que la abogada los confirme. Es decir: hoy el sitio publicaría 665 precios y 716 ofertas de servicio que ninguna persona ha validado.

Riesgos:

- **Anunciar lo que no se ofrece.** Cada página indexada es una oferta pública. Una sola abogada con 716 servicios, que incluyen defensa penal, responsabilidad médica, regulación financiera, zona franca, aduanas, patentes y concesiones, invita a la pregunta de si de verdad atiende todo eso. Es un riesgo ético antes que de SEO.
- **Precios sin validar.** Un precio publicado es una oferta que el cliente puede aceptar en el portal sin cotización. Un precio equivocado, o uno que Google muestre en sus resultados a través de los datos estructurados, es un problema real.
- **Páginas casi iguales.** La auditoría midió el texto de las 716 páginas: 678 comparten al menos el 60 % de sus frases con otra página de servicio, y 117 al menos el 80 %. Lo propio de cada ficha es un resumen, un precio y una lista de documentos; el resto es texto común. Para Google eso es contenido repetido a gran escala, y puede bajar la valoración del sitio entero.
- **Dilución.** Con 716 páginas de servicio frente a 24 guías y 12 herramientas, casi todo lo que Google rastree será lo menos valioso del sitio.
- **Peso.** La página `/servicios` pesa 1.2 MB de HTML y `/empezar` 0.8 MB (unos 140 KB y 120 KB ya comprimidas), porque cargan el catálogo entero. En un celular modesto, eso se nota.

Recomendación:

1. La abogada marca cada servicio como **confirmado** o **pendiente**. Hace falta un campo en el catálogo para eso (pedido al equipo técnico).
2. Solo los confirmados se indexan y entran al sitemap. Los pendientes pueden seguir en el buscador interno, pero su página lleva `noindex` y no muestra precio hasta la confirmación.
3. Empezar con un núcleo pequeño: los 40 a 60 servicios que la abogada atiende de verdad y conoce bien. Un sitio de 60 fichas sólidas posiciona mejor que uno de 716 repetidas.
4. Cada ficha confirmada necesita contenido propio: pasos del trámite, qué incluye y qué no incluye el precio, de qué depende el plazo, dos o tres preguntas específicas.
5. Los servicios muy parecidos entre sí (por ejemplo, los distintos "planes" por tipo de cliente) se funden en una sola página con variantes.
6. Prioridad para la diáspora: apostilla, poder consular, actas, antecedentes y nacionalidad de hijos. Validar esos precios tendría más efecto que cualquier táctica de este plan.

### 8.4 Páginas delgadas o duplicadas

| Dónde | Riesgo | Qué hacer |
|---|---|---|
| Páginas de lugar `/abogados/:slug` | Mismo texto con otra ciudad: páginas puerta | Cada una con contenido propio: qué trámites piden más desde allí, diferencia horaria, consulado o registro que corresponde, cómo se firma desde ese país, moneda de pago. Si no hay nada propio que decir de un lugar, esa página no se crea. Mejor 8 buenas que 40 clonadas. No inventar oficinas, direcciones ni teléfonos locales |
| Páginas de servicio | 716 fichas con texto en gran parte común (8.3) | Indexar solo las confirmadas; añadir a cada una preguntas propias y pasos; fundir las casi idénticas |
| Plantillas (323) | Cada plantilla genera además direcciones `/ingresar?next=…` y `/registro?next=…`. Si la página pública solo muestra un formulario, es delgada. En producción solo existen las aprobadas | Indexar la plantilla solo si su página explica para qué sirve, cuándo usarla y qué incluye. Las direcciones con parámetros, fuera del índice. Decidir si las plantillas son un producto que se quiere posicionar; si sí, es un proyecto de contenido aparte |
| Direcciones con parámetros | `/empezar?servicio=…` (una por servicio), `/servicios?…`, `/lang/en?next=…` multiplican las URL | URL canónica a la versión sin parámetros, o `noindex`; el cambio de idioma no debe ser un enlace rastreable (ver auditoría) |
| Preguntas repetidas en varias páginas | Texto duplicado | Una respuesta completa en un solo lugar |
| Descripción idéntica en todas las páginas | Era así al empezar (360 páginas con la misma descripción). Corregido: en el último rastreo no hay descripciones repetidas | Mantenerlo al añadir páginas |
| Guías cortas | Las nueve guías originales tienen entre 150 y 230 palabras de contenido; las quince nuevas, entre 390 y 510 | Ampliar las originales al revisarlas (sección 4.2) |
| Glosario | Una sola página larga está bien; páginas de una línea por término no | No crear una página por término salvo que tenga contenido propio |

### 8.5 Indexación en dos idiomas

- **Punto de partida.** El sitio elegía el idioma por cookie o por el idioma del navegador, en la misma dirección. Googlebot no envía ni lo uno ni lo otro, así que veía solo español: la versión en inglés no existía para los buscadores. La solución en curso es `?hl=en`.
- **Riesgos de esa solución**, a comprobar en Search Console:
  - La versión `?hl=en` debe declararse canónica de sí misma. Si apunta a la versión en español, el inglés no se indexa.
  - Las etiquetas hreflang deben ser recíprocas (cada versión nombra a la otra y a sí misma) e incluir `x-default`.
  - Los enlaces internos dentro de la versión inglesa deben conservar `?hl=en` (regla 11 de la sección 3.3).
  - El sitemap debe listar ambas versiones.
  - La dirección sin parámetro debe responder siempre en español a quien no tiene cookie, para que una misma URL no muestre idiomas distintos a Google y a la gente.
  - Los parámetros son una señal más débil que una carpeta (`/en/…`). Si a los 90 días el inglés no se indexa bien, valorar pasar a `/en/`. Es un cambio técnico mayor; no hacerlo antes de tener datos.
- **Calidad del inglés.** Un inglés traducido a medias perjudica más que no tenerlo. Prioridad de revisión humana: inversión, inmobiliario, migración, patrimonio, inicio y `/nosotros`.
- **Contenido solo en español.** Los documentos de las plantillas se generan en español. Las páginas en inglés deben decirlo.
- **Otros idiomas.** Italiano, francés o alemán solo si hay quien atienda en ese idioma. Una página traducida que termina en un formulario que nadie puede atender es una promesa incumplida.

### 8.6 Otros riesgos

- **Dependencia de una persona.** Si la abogada no puede revisar contenido, el calendario se detiene. Es preferible publicar menos que publicar sin revisar.
- **Contenido legal desactualizado.** Una guía con una tasa vieja genera reclamos. Ver reglas 5 y 8 de la sección 4.3.
- **Marcadores de posición.** `config/firm.js` todavía tiene teléfono, correo, matrícula, RNC y banco de ejemplo. El sitio los oculta, pero no puede lanzarse al público así. Ninguno debe llegar a datos estructurados ni a un directorio.
- **Caché.** El servidor envía hoy `Cache-Control: no-store` en todas las páginas, también en las públicas. Protege las privadas, pero hace más lentas las públicas. Es un asunto de rendimiento (equipo técnico).
- **Sonidos.** El sitio emite sonidos de interfaz sin interruptor propio. No afecta a Google; sí puede afectar a quien lo abre en una oficina. Conviene vigilarlo en los comentarios de usuarios.
- **Expectativas.** Un sitio nuevo en un dominio nuevo suele tardar de tres a seis meses en ver tráfico orgánico apreciable, y más en frases disputadas. TikTok, las referencias y el boca a boca traerán clientes antes.

---

## 9. Lista priorizada a 30, 60 y 90 días

Leyenda de responsable: **A** = abogada; **M** = mercadeo; **T** = equipo técnico.

### Días 1 a 30: cimientos

| # | Tarea | Resp. |
|---|---|---|
| 1 | Pasar el alojamiento a un plan de pago con disco persistente | A / T |
| 2 | Comprobar el nombre en ONAPI; registrar el dominio a nombre de la firma; conectarlo; fijar `BASE_URL`; redirigir la dirección de onrender.com | A / T |
| 3 | Sustituir los marcadores de posición de `config/firm.js` (matrícula, RNC, teléfono, WhatsApp, correo, banco) | A |
| 4 | Decidir sobre la frase "la primera oficina de abogados 100% digital" (8.2) | A |
| 5 | Revisar las normas de publicidad del CARD y anotar qué limita de este plan (8.1) | A |
| 6 | Marcar cada servicio como confirmado o pendiente y validar sus precios, empezando por un núcleo de 40 a 60 y por los de diáspora (8.3) | A |
| 7 | Aplicar `noindex` a los servicios pendientes y sacarlos del sitemap | T |
| 8 | Corregir lo que la auditoría marca como prioridad alta | T |
| 9 | Search Console y Bing Webmaster: verificar, enviar sitemap, pedir indexación de las páginas principales | M |
| 10 | Imagen social de 1200 × 630 y retrato de la abogada | M / A |
| 11 | Correo con dominio propio, con SPF, DKIM y DMARC | T |
| 12 | Decidir si las guías sin revisar siguen visibles; revisar las seis primeras (semanas 1 y 2 del calendario) | A |
| 13 | Añadir "¿Cómo nos encontró?" al formulario de inicio | T |
| 14 | LinkedIn de la abogada y de la firma; enlace del perfil de TikTok al dominio propio | M |
| 15 | Día 30: anotar la línea de base y fijar metas para el día 90 | M / A |

### Días 31 a 60: contenido y presencia

| # | Tarea | Resp. |
|---|---|---|
| 16 | Semanas 3 a 8 del calendario: terminar de revisar las 24 guías existentes | A / M |
| 17 | Decidir si corresponde un Perfil de Negocio de Google (5.1). Si sí: crearlo, verificarlo y completarlo. Luego Bing Places y Apple | A / M |
| 18 | Comprobar el registro en el CARD y en los listados oficiales | A |
| 19 | Consultar a consulados y embajadas cómo entrar en sus listas de abogados | M |
| 20 | Afiliación a una cámara de comercio (provincial o binacional) | A |
| 21 | Ofrecer la calculadora de prestaciones y el calendario de cumplimiento a diez sitios que podrían enlazarlos | M |
| 22 | Revisar en Search Console qué no se indexó y por qué; corregir | M / T |
| 23 | Comprobar la indexación de la versión en inglés (8.5) | M / T |
| 24 | Revisión humana del inglés de inicio, `/nosotros`, inversión, inmobiliario, migración y patrimonio | M |
| 25 | Revisar las páginas de lugar: eliminar o dejar sin indexar las que no tengan contenido propio | A / M |
| 26 | Aprobar el texto de la invitación a reseñas (6.2) y empezar a enviarla al cerrar casos, si las normas lo permiten | A |

### Días 61 a 90: ajustar con datos

| # | Tarea | Resp. |
|---|---|---|
| 27 | Semanas 9 a 12 del calendario: seis guías nuevas y la revisión con datos | A / M |
| 28 | Con datos de Search Console: reescribir títulos y descripciones de páginas con muchas impresiones y pocos clics | M |
| 29 | Tachar del mapa de la sección 2 las frases sin impresiones; añadir las que aparezcan y no se habían previsto | M |
| 30 | Primer artículo firmado en un medio de la diáspora; primera charla para una cámara o gremio | A / M |
| 31 | Ampliar las cinco páginas de servicio con más impresiones: pasos, preguntas propias, qué incluye el precio | A / M |
| 32 | Decidir sobre las plantillas: cuáles se aprueban y si se trabajan como contenido para buscadores | A |
| 33 | Decidir, con datos, si el inglés se queda en `?hl=en` o se pasa a `/en/` | T / A |
| 34 | Volver a ejecutar la auditoría técnica sobre el dominio definitivo | T |
| 35 | Día 90: comparar con la línea de base; plan del trimestre siguiente | A / M |

### Si solo se pueden hacer cinco cosas

1. Dominio propio y plan de pago.
2. Datos reales de la firma: matrícula, teléfono y retrato.
3. Confirmar el catálogo y sus precios, e indexar solo lo confirmado.
4. Search Console con el sitemap enviado.
5. Que la abogada revise y firme con fecha cada guía antes de publicarla.
