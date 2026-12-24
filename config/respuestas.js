// What was chosen by reading, question by question, for the pages of /respuestas (src/answers.js). The key is the address
// of the question. Without an entry the page follows the rules: the articles the answer names, the law's first service.
//   art: the articles of its own law that answer it, read in the official text we host (never one a later law changed);
//        it goes before the ones the answer names, and [] shows none (the one named is another law's)
//   svc: the service that fits it best (null: none; the page then offers to tell us the case)
//   part: how the heading (es) of the part of the law's explanation to show begins, where the closest words mislead; null: none
module.exports = {
  // constitucion-dominicana
  'cual-es-la-constitucion-vigente-en-republica-dominicana': { svc: null },
  'cuanto-tiempo-me-pueden-tener-detenido-sin-ver-a-un-juez': { svc: 'habeas-corpus' },
  'cuantas-veces-puede-reelegirse-el-presidente-segun-la-constitucion-de-2024': { svc: null },
  'la-constitucion-protege-la-union-libre': { svc: 'union-libre' },
  'puede-la-policia-entrar-a-mi-casa-o-revisar-mi-celular': { svc: 'abuso-policial' },
  'me-pueden-meter-preso-por-una-deuda': { art: ['40'], svc: 'deudas' },
  // codigo-civil
  'que-dice-el-articulo-1382-del-codigo-civil-dominicano': { art: ['1382'], svc: 'responsabilidad-civil' },
  'la-esposa-hereda-al-esposo-en-republica-dominicana': { art: ['1474'], svc: 'conyuge-sobreviviente' },
  'un-testamento-escrito-a-mano-es-valido': { svc: 'testamento' },
  'puedo-vender-un-bien-del-matrimonio-sin-la-firma-de-mi-pareja': { svc: 'inmueble-pareja' },
  'tengo-derecho-a-paso-si-mi-finca-no-tiene-salida-al-camino': { svc: 'servidumbre' },
  'en-cuanto-tiempo-prescribe-una-deuda': { svc: 'prescripcion-deuda' },
  // codigo-de-comercio
  'el-codigo-de-comercio-dominicano-sigue-vigente': { svc: 'consulta-inicial' },
  'que-es-un-acto-de-comercio-segun-el-codigo-de-comercio': { svc: 'consulta-inicial' },
  'que-ley-regula-las-quiebras-hoy-en-republica-dominicana': { svc: 'reestructuracion' },
  'cuanto-tiempo-hay-que-guardar-los-libros-de-contabilidad': { svc: 'libros' },
  // codigo-de-procedimiento-civil
  'cual-es-el-plazo-para-apelar-una-sentencia-civil-en-republica-dominicana': { art: ['443'], svc: 'apelacion' },
  'que-hago-si-me-llega-un-acto-de-alguacil': { svc: 'acto-alguacil' },
  'que-bienes-no-se-pueden-embargar': { svc: 'levantamiento-embargo' },
  'que-es-el-embargo-retentivo': { svc: 'levantamiento-embargo' },
  'cuanto-tiempo-hay-para-recurrir-en-casacion': { svc: 'apelacion' },
  'que-es-un-referimiento': { art: [], svc: 'referimiento' },
  // ley-30-26-medidas-fiscales
  'cuando-empieza-la-nueva-escala-del-impuesto-sobre-la-renta': { svc: 'impuestos-personales' },
  'me-quitan-impuesto-del-preaviso-y-la-cesantia': { svc: 'prestaciones-reclamo' },
  'subio-el-impuesto-por-traspasar-una-casa': { svc: 'ganancia-capital-inmueble' },
  'me-conviene-esperar-a-2027-para-formar-mi-compania': { svc: 'srl' },
  'la-leche-el-agua-y-la-pasta-ya-no-pagan-itbis-por-esta-ley': { svc: null },
  // ley-47-25-contrataciones-publicas
  'que-ley-sustituyo-a-la-ley-340-06-de-compras-y-contrataciones': { art: ['247'] },
  'cuanto-es-la-garantia-de-fiel-cumplimiento-en-contrataciones-publicas': { svc: 'fianzas-garantias-bancarias' },
  'como-impugno-una-licitacion': { art: ['204', '207'], svc: 'licitacion-impugnacion' },
  'en-cuanto-tiempo-me-tiene-que-pagar-el-estado': { art: ['148'], svc: 'ejecucion-contrato-estado' },
  // ley-74-25-codigo-penal
  'es-delito-meterse-en-un-terreno-ajeno': { svc: 'invasion' },
  // ley-82-25-bien-de-familia
  'que-significa-que-mi-titulo-diga-bien-de-familia': { svc: 'bien-de-familia' },
  'como-quito-el-bien-de-familia-de-mi-casa': { art: ['24'], svc: 'bien-de-familia' },
  'me-pueden-embargar-la-casa-si-es-bien-de-familia': { art: ['20'], svc: 'bien-de-familia' },
  'los-terrenos-del-plan-nacional-de-titulacion-son-bien-de-familia': { art: ['14'] },
  'cuanto-cuesta-constituir-un-bien-de-familia': { art: ['26'], svc: 'bien-de-familia' },
  'murio-el-dueno-de-una-casa-que-es-bien-de-familia-que-hacemos': { art: ['20'], svc: 'bien-de-familia' },
  // ley-85-25-alquileres
  'cuantos-meses-de-deposito-me-pueden-cobrar-por-un-apartamento': { art: ['13'] },
  'todavia-hay-que-depositar-en-el-banco-agricola': { art: ['15'], svc: 'registro-alquiler' },
  'cuanto-tiempo-de-aviso-me-tienen-que-dar-para-desalojarme': { art: ['31'], svc: 'inquilino' },
  'existe-todavia-el-control-de-alquileres': { art: ['57'], svc: 'inquilino' },
  'me-pueden-subir-el-alquiler-cuando-el-dueno-quiera': { art: ['8'], svc: 'inquilino' },
  'que-pasa-con-el-contrato-si-se-muere-el-inquilino': { art: ['11'], svc: 'inquilino' },
  // ley-97-25-codigo-procesal-penal
  'cuanto-tiempo-puede-durar-la-prision-preventiva': { svc: 'revision-coercion' },
  'que-diferencia-hay-entre-denuncia-y-querella': { svc: 'querella' },
  'me-pueden-apresar-por-difamacion': { svc: 'difamacion-injuria' },
  'cuanto-tiempo-tengo-para-apelar-una-sentencia-penal': { svc: 'apelacion' },
  // ley-18-24-camara-de-cuentas
  'que-hace-la-camara-de-cuentas': { svc: null },
  'como-denuncio-un-mal-uso-del-dinero-publico': { art: ['57'], svc: 'querella' },
  'la-ley-10-04-de-la-camara-de-cuentas-sigue-vigente': { svc: null },
  'quien-elige-a-los-miembros-de-la-camara-de-cuentas': { art: ['16'], svc: null },
  // ley-2-23-casacion
  'cual-es-el-plazo-para-recurrir-en-casacion-en-republica-dominicana': { art: ['14'] },
  'cual-es-la-cuantia-minima-para-la-casacion': { art: ['11'] },
  'la-casacion-suspende-la-ejecucion-de-la-sentencia': { art: ['27'] },
  'se-puede-recurrir-una-sentencia-de-la-suprema-corte-en-casacion': { art: ['7'] },
  // ley-20-23-regimen-electoral
  'a-que-hora-abren-y-cierran-los-colegios-electorales': { art: ['236'], svc: null },
  'puedo-votar-con-la-cedula-vencida-o-sin-cedula': { art: ['241'] },
  'me-tienen-que-dar-el-dia-libre-en-el-trabajo-para-votar': { art: ['229'], svc: 'denuncia-ministerio-trabajo' },
  'que-ley-sustituyo-a-la-ley-15-19': { art: ['341'], svc: null },
  'puedo-votar-desde-el-extranjero': { art: ['110'], svc: 'cedula-pasaporte' },
  'cuando-se-cambia-la-cedula-despues-de-casarse': { art: ['80'] },
  // ley-22-23-deteccion-auditiva
  'es-obligatoria-la-prueba-del-oido-al-recien-nacido': { art: ['4'] },
  'mi-ars-cubre-la-prueba': { art: ['10'] },
  'el-estado-da-audifonos-gratis': { art: ['6'], svc: 'discapacidad' },
  'a-mi-bebe-no-le-hicieron-la-prueba-que-hago': { art: ['5'], svc: 'amparo-salud' },
  // ley-34-23-autismo
  'los-padres-de-ninos-con-autismo-tienen-permiso-en-el-trabajo': { svc: 'denuncia-ministerio-trabajo' },
  'que-hago-si-un-colegio-no-acepta-a-mi-hijo-con-autismo': { svc: 'educacion-reclamo' },
  'las-personas-con-autismo-tienen-fila-preferente': { art: ['47'] },
  // ley-4-23-actos-del-estado-civil
  'como-hago-un-cambio-de-nombre': { svc: 'cambio-nombre' },
  'cuantos-dias-tengo-para-declarar-a-un-recien-nacido': { art: ['73'], svc: 'actas-civil' },
  'como-se-hace-una-declaracion-tardia-de-nacimiento': { art: ['89'] },
  'donde-corrijo-un-error-en-mi-acta-de-nacimiento': { art: ['191'], svc: 'actas-civil' },
  'que-ley-reemplazo-a-la-ley-659': { art: ['220'], svc: 'actas-civil' },
  // ley-43-23-lengua-de-senas
  'la-lengua-de-senas-es-oficial-en-republica-dominicana': { art: ['4'] },
  'el-hospital-publico-me-tiene-que-dar-un-interprete': { art: ['13'] },
  'donde-puedo-aprender-lengua-de-senas': { art: ['11'] },
  'llevo-anos-de-interprete-puedo-seguir': { art: ['14'] },
  // ley-61-23-robo-de-ganado
  'que-significa-abigeato': { art: ['3'] },
  'cuantos-anos-de-carcel-dan-por-robar-una-vaca': { art: ['5', '6'] },
  'que-pasa-si-compre-un-animal-robado-sin-saberlo': { art: ['4'], svc: 'defensa-penal' },
  'que-necesito-para-transportar-ganado': { art: ['4'], svc: 'agro' },
  'me-pagan-la-cerca-que-rompieron': { art: ['7'] },
  'puedo-matar-un-animal-ajeno-que-se-metio-en-mi-conuco': { art: ['4'], svc: 'agro' },
  // ley-339-22-justicia-digital
  'que-es-el-buzon-judicial-digital': { art: ['10'], svc: 'consulta-inicial' },
  'es-obligatorio-hacer-los-tramites-judiciales-por-internet': { svc: 'consulta-inicial' },
  'una-sentencia-firmada-digitalmente-es-valida': { art: ['6'] },
  'hay-audiencias-virtuales-en-casos-penales': { svc: 'victimas' },
  // ley-340-22-extincion-de-dominio
  'que-es-la-extincion-de-dominio-en-republica-dominicana': { art: [] },
  'me-pueden-quitar-una-casa-que-compre-sin-saber-de-donde-venia': { art: ['68'] },
  'una-persona-comun-puede-comprar-en-las-subastas-del-incabide': { svc: null },
  'puedo-denunciar-un-bien-del-narcotrafico-sin-que-sepan-quien-soy': { svc: null },
  // ley-342-22-primera-infancia
  'hasta-que-edad-reciben-a-un-nino-en-un-caipi': { svc: null },
  'cual-es-la-diferencia-entre-caipi-y-cafi': { svc: null },
  'pueden-rechazar-a-mi-nino-por-tener-una-discapacidad': { art: ['22'], svc: 'discapacidad' },
  // ley-368-22-ordenamiento-territorial
  'que-es-la-ley-368-22': { svc: 'municipal' },
  'quien-da-el-permiso-de-uso-de-suelo-el-alcalde-o-los-regidores': { svc: 'municipal' },
  'la-ley-368-22-derogo-la-ley-6232': { svc: 'municipal' },
  'cual-es-el-reglamento-de-la-ley-368-22': { svc: 'municipal' },
  'la-alcaldia-no-me-contesta-puedo-empezar-a-construir': { svc: 'licencia-construccion' },
  'valen-todavia-los-permisos-que-dieron-los-regidores': { svc: 'licencia-construccion' },
  // ley-1-21-matrimonio-infantil
  'a-que-edad-se-puede-casar-uno-en-republica-dominicana': { art: ['3'], svc: 'matrimonio-civil' },
  'puede-casarse-un-menor-con-permiso-de-los-padres': { art: ['3'], svc: 'matrimonio-civil' },
  'cuando-entro-en-vigor-la-ley-contra-el-matrimonio-infantil': { art: ['10'] },
  'se-puede-inscribir-aqui-un-matrimonio-de-menores-hecho-en-otro-pais': { art: ['4'], svc: 'matrimonio-extranjero' },
  'quien-puede-oponerse-a-una-boda': { art: ['8'], svc: 'matrimonio-civil' },
  // ley-113-21-sistema-penitenciario
  'que-necesito-para-visitar-a-un-familiar-preso': { art: ['103'], svc: 'familiar-detenido' },
  'mi-familiar-esta-enfermo-en-la-carcel-y-no-lo-atienden-que-hago': { svc: 'amparo-salud' },
  'puede-salir-al-entierro-de-su-mama': { art: ['111'] },
  'donde-se-queja-una-persona-presa': { svc: 'queja-funcionarios' },
  // ley-12-21-zona-fronteriza
  'que-provincias-estan-en-la-zona-fronteriza-con-incentivos': { svc: 'incentivos-sectoriales' },
  'la-ley-28-01-sigue-vigente': { art: ['21'], svc: 'incentivos-sectoriales' },
  'una-persona-fisica-puede-acogerse-a-la-ley-12-21': { svc: 'incentivos-sectoriales' },
  'cuantos-empleados-de-la-zona-debe-tener-la-empresa': { art: ['15'], svc: 'incentivos-sectoriales' },
  'que-hago-si-el-consejo-me-niega-la-clasificacion': { art: ['19'], svc: 'recurso-administrativo' },
  'que-cambio-con-la-reforma-de-impuestos-de-2026': { svc: 'incentivos-sectoriales' },
  // ley-160-21-vivienda
  'donde-se-saca-la-licencia-de-construccion-en-republica-dominicana': { art: ['12'] },
  'el-mivhed-da-el-permiso-de-uso-de-suelo': { art: ['13'], svc: 'municipal' },
  'que-paso-con-el-invi': { art: ['92'], svc: 'vivienda-estado' },
  'como-se-si-un-supervisor-o-gestor-esta-autorizado': { svc: 'construccion' },
  'que-es-el-codigo-de-construccion-de-2026': { svc: 'construccion' },
  'como-me-anoto-para-un-apartamento-del-gobierno': { art: ['68'], svc: 'vivienda-estado' },
  // ley-167-21-mejora-regulatoria
  'que-hago-si-una-oficina-publica-me-pide-papeles-que-no-estan-en-ninguna-lista': { art: ['40'] },
  'cuantos-dias-tengo-para-completar-una-solicitud-incompleta': { art: ['20'] },
  // ley-168-21-aduanas
  'cuanto-dinero-puedo-traer-sin-declarar': { svc: 'efectivo-retenido' },
  'los-regalos-de-navidad-pagan-impuestos': { svc: 'compras-internet' },
  'mi-paquete-esta-retenido-en-la-aduana-que-hago': { svc: 'mercancia-retenida' },
  'hasta-cuanto-puedo-comprar-por-internet-sin-pagar-impuestos': { svc: 'compras-internet' },
  // ley-225-20-residuos-solidos
  'es-delito-quemar-basura-en-republica-dominicana': { svc: 'cumplimiento-ambiental' },
  'quien-es-responsable-de-recoger-la-basura': { art: ['16'] },
  'es-obligatorio-separar-la-basura-en-la-casa': { art: ['82'], svc: null },
  'que-es-la-contribucion-especial-de-residuos-solidos': { svc: 'fiscal' },
  'estan-prohibidas-las-fundas-plasticas-gratis-en-los-supermercados': { svc: null },
  // ley-45-20-garantias-mobiliarias
  'puedo-usar-mi-cosecha-o-mi-ganado-para-pedir-un-prestamo': { art: ['7'] },
  'que-es-el-segm': { art: ['49'] },
  'me-pueden-quitar-el-vehiculo-si-me-atraso': { art: ['88'], svc: 'vehiculo-financiado' },
  'sigue-existiendo-la-prenda-agricola-sin-desapoderamiento': { art: ['131'] },
  'y-si-venden-mi-motor-por-mas-de-lo-que-yo-debia': { art: ['104'], svc: 'vehiculo-financiado' },
  // ley-16-19-prohibicion-de-la-hookah
  'es-ilegal-tener-una-hookah-en-mi-casa': { art: ['3'], svc: null },
  'se-puede-fumar-hookah-en-una-terraza-abierta': { art: ['3'] },
  'de-cuanto-es-la-multa-por-fumar-hookah': { art: ['5'] },
  'esta-ley-prohibe-tambien-los-vapes': { art: ['1'], svc: null },
  // ley-17-19-comercio-ilicito-y-contrabando
  'donde-denuncio-alcohol-adulterado': { art: ['14'], svc: 'consumidor' },
  'me-pueden-meter-preso-por-comprar-cigarrillos-de-contrabando': { art: ['34'], svc: 'defensa-penal' },
  'puedo-vender-medicinas-por-internet': { svc: 'registro-sanitario' },
  'me-cerraron-el-negocio-que-puedo-hacer': { art: ['46'], svc: 'recurso-administrativo' },
  'cuanto-tiempo-tienen-para-perseguir-estos-delitos': { art: ['54'], svc: 'defensa-penal' },
  'que-pena-tiene-vender-alcohol-adulterado': { svc: 'defensa-penal' },
  // ley-192-19-fotos-de-fallecidos-y-accidentados
  'es-delito-compartir-fotos-de-un-accidente-por-whatsapp': { art: ['17'], svc: 'difamacion-injuria' },
  'publicaron-el-video-de-mi-familiar-muerto-que-hago': { art: ['17'], svc: 'retiro-contenido' },
  'quien-puede-demandar-por-la-imagen-de-una-persona-fallecida': { art: ['8'], svc: 'responsabilidad-civil' },
  'los-periodicos-pueden-publicar-fotos-de-muertos': { art: ['14'] },
  // ley-3-19-colegio-de-abogados
  'como-verifico-si-un-abogado-esta-colegiado-en-republica-dominicana': { svc: 'verificacion-persona-empresa' },
  'es-delito-hacerse-pasar-por-abogado': { svc: 'querella' },
  'que-necesita-un-abogado-para-ejercer-en-el-pais': { svc: 'exequatur-profesional' },
  // ley-397-19-riesgos-laborales-idoppril
  'la-arl-y-el-idoppril-son-lo-mismo': { art: ['40'] },
  'cuanto-tiempo-tengo-para-reclamar-un-accidente-de-trabajo': { art: ['22'] },
  'que-paso-con-el-seguro-social-idss': { art: ['36'] },
  // ley-33-18-partidos-politicos
  'como-renuncio-a-un-partido-politico': { art: ['7'] },
  'puedo-estar-afiliado-a-dos-partidos': { art: ['7'] },
  'que-diferencia-hay-entre-un-partido-una-agrupacion-y-un-movimiento-politico': { art: ['3'] },
  'me-pueden-expulsar-de-un-partido-sin-escucharme': { art: ['31'] },
  'quien-vigila-el-dinero-de-los-partidos': { art: ['66'] },
  'cuando-son-las-primarias-de-los-partidos': { art: ['46'] },
  // ley-44-18-pago-por-servicios-ambientales
  'me-pueden-pagar-por-cuidar-el-bosque-de-mi-finca': { art: ['7'] },
  'necesito-tener-titulo-de-la-tierra-para-cobrar': { art: ['7'], svc: 'titulo' },
  // ley-57-18-forestal
  'cual-es-la-multa-por-cortar-arboles-sin-permiso': { svc: 'ambiental-litigio' },
  'que-pasa-si-me-paran-con-madera-sin-papeles': { art: ['67', '63'], svc: 'defensa-penal' },
  // ley-155-17-lavado-de-activos
  'por-que-el-banco-me-pide-justificar-un-deposito': { svc: 'origen-fondos' },
  'desde-que-monto-en-efectivo-reporta-el-banco': { svc: 'origen-fondos' },
  'cuanto-dinero-puedo-llevar-al-viajar-sin-declarar': { svc: 'efectivo-retenido' },
  // ley-184-17-sistema-9-1-1
  'puedo-ponerle-sirena-o-luces-del-9-1-1-a-mi-carro': { svc: 'defensa-penal' },
  'cuanto-cuesta-llamar-al-9-1-1': { svc: null },
  'que-pasa-si-mi-hijo-llama-al-9-1-1-jugando': { svc: null },
  'como-consigo-el-video-de-una-camara-del-9-1-1': { art: ['41'], svc: 'derechos-datos' },
  'puedo-poner-una-camara-que-mire-a-la-calle': { art: ['40'], svc: 'derechos-datos' },
  'donde-me-quejo-si-el-9-1-1-me-atendio-mal': { svc: 'queja-funcionarios' },
  // ley-249-17-mercado-de-valores
  'que-ley-regula-el-mercado-de-valores-en-republica-dominicana': { art: ['358'] },
  'como-se-si-una-inversion-esta-autorizada-en-rd': { art: ['48'], svc: 'fraude-inversiones' },
  'que-es-la-simv': { art: ['7'] },
  'un-fondo-de-inversion-autorizado-me-garantiza-ganancias': { art: ['53'] },
  'que-hago-si-perdi-dinero-en-una-piramide': { svc: 'fraude-inversiones' },
  // ley-63-17-movilidad-y-transito
  'cuantas-personas-pueden-ir-en-un-motor': { art: ['78'] },
  'cuanto-tiempo-tengo-para-pagar-una-multa-de-la-digesett': { art: ['295'] },
  'cuanto-alcohol-puedo-tener-para-manejar': { art: ['258'] },
  'cada-cuanto-se-renueva-la-licencia-de-conducir': { art: ['208'], svc: 'licencia-conducir' },
  'necesito-permiso-para-dar-motoconcho': { art: ['75', '76'], svc: 'transporte-permisos' },
  // ley-589-16-seguridad-alimentaria
  'que-es-la-seguridad-alimentaria': { art: ['5'], svc: null },
  'que-es-el-conassan': { art: ['12'], svc: null },
  'tengo-derecho-a-ayuda-con-comida-si-no-tengo-trabajo': { art: ['6'] },
  'que-puedo-hacer-si-me-niegan-una-ayuda-alimentaria-que-me-toca': { art: ['54'] },
  'cuando-es-el-dia-mundial-de-la-alimentacion': { art: ['56'], svc: null },
  'que-es-un-producto-sensible': { svc: null },
  // ley-590-16-policia
  'un-policia-me-puede-detener-sin-orden-de-un-juez': { svc: 'habeas-corpus' },
  // ley-630-16-consulados-y-servicio-exterior
  'puedo-hacer-un-poder-en-el-consulado': { svc: 'poder', part: '¿Cómo firmo un poder' },
  'que-hago-si-mi-familiar-esta-preso-en-otro-pais': { svc: 'detenidos-exterior' },
  'donde-se-apostilla-un-documento-dominicano': { svc: 'apostilla' },
  'puedo-registrar-en-el-consulado-a-mi-hijo-nacido-fuera': { svc: 'nacionalidad-descendencia', part: '¿Qué papeles puedo' },
  // ley-631-16-armas
  'que-edad-hay-que-tener-para-sacar-licencia-de-armas-en-republica-dominicana': { art: ['23'] },
  'cual-es-la-pena-por-porte-ilegal-de-arma': { svc: 'defensa-penal' },
  'puedo-andar-con-machete': { svc: 'defensa-penal' },
  // ley-688-16-emprendimiento
  'cuanto-tiempo-no-se-paga-la-pension-en-la-tss-al-formalizar-una-empresa': { art: ['24'] },
  'que-es-el-fondo-confie-y-quien-puede-pedirlo': { art: ['18'], svc: 'inversion-startup' },
  'que-es-rd-emprende': { art: ['6'], svc: 'inversion-startup' },
  // ley-140-15-notariado
  'que-requisitos-hay-para-ser-notario-en-republica-dominicana': { svc: null },
  'puedo-notarizar-un-documento-si-vivo-fuera-del-pais': { svc: 'firma-desde-exterior' },
  'donde-me-quejo-de-un-notario': { svc: 'reclamo-profesional' },
  // ley-141-15-reestructuracion-y-liquidacion
  'que-pasa-con-los-empleados-si-la-empresa-se-liquida': { svc: 'cierre-empresa-trabajadores' },
  'una-persona-que-no-es-comerciante-puede-usar-esta-ley': { svc: 'deudas' },
  // ley-150-14-catastro-nacional
  'el-papel-del-catastro-sirve-como-titulo': { art: ['33'], svc: 'titulo' },
  'puedo-declarar-mi-casa-si-no-tengo-titulo': { art: ['14', '47'] },
  'necesito-el-papel-del-catastro-para-desalojar-a-un-inquilino': { art: ['35'], svc: 'desalojo' },
  'cual-es-la-diferencia-entre-el-catastro-y-mensuras-catastrales': { svc: 'deslinde' },
  'me-ponen-una-multa-si-no-declaro-mi-inmueble': { art: ['23', '35'], svc: null },
  // ley-169-14-regimen-especial
  'que-es-el-grupo-a-de-la-ley-169-14': { art: ['1'] },
  'que-es-el-grupo-b-de-la-ley-169-14': { art: ['1'] },
  // ley-310-14-correos-basura-spam
  'es-ilegal-mandar-publicidad-por-correo-sin-permiso-en-republica-dominicana': { art: ['7'] },
  'como-hago-para-que-una-empresa-deje-de-mandarme-mensajes': { art: ['10'], svc: 'derechos-datos' },
  'donde-denuncio-el-spam': { art: ['12'], svc: 'derechos-datos' },
  'tengo-un-negocio-que-debo-hacer-para-mandar-ofertas-por-correo': { art: ['4'] },
  'puede-una-empresa-vender-una-lista-con-mi-correo': { svc: 'derechos-datos' },
  // ley-311-14-declaracion-jurada
  'que-funcionarios-estan-obligados-a-presentar-declaracion-jurada': { art: ['2'] },
  'cual-es-el-plazo-para-presentar-la-declaracion-jurada-de-patrimonio': { art: ['5', '6'] },
  'donde-se-presenta-la-declaracion-jurada': { art: ['13'] },
  'que-pasa-si-un-funcionario-no-presenta-su-declaracion-jurada': { art: ['14'], svc: 'queja-funcionarios' },
  'las-declaraciones-juradas-son-publicas': { art: ['22'], svc: 'acceso-informacion' },
  // ley-544-14-derecho-internacional-privado
  'mi-matrimonio-en-estados-unidos-vale-en-la-republica-dominicana': { svc: 'matrimonio-extranjero' },
  'que-ley-se-aplica-a-la-herencia-de-alguien-que-vivia-fuera-y-tenia-casa-aqui': { svc: 'sucesion-internacional' },
  'tengo-que-traducir-los-documentos-de-afuera': { svc: 'documento-extranjero' },
  'puedo-divorciarme-en-el-pais-si-vivo-fuera': { svc: 'divorcio-extranjeros' },
  // ley-103-13-vehiculos-electricos-e-hibridos
  'cuanto-se-paga-por-traer-un-carro-electrico-a-republica-dominicana': { art: ['3'], part: '¿Qué me rebaja' },
  'aduanas-me-nego-la-rebaja-que-hago': { svc: 'aduanas', part: '¿Qué papeles pide' },
  // ley-107-13-derechos-ante-la-administracion
  'cuanto-tiempo-tiene-una-institucion-publica-para-responder-mi-solicitud': { art: ['20'] },
  'tengo-que-agotar-el-recurso-administrativo-antes-de-ir-al-tribunal': { art: ['51'] },
  'que-es-el-recurso-de-reconsideracion-y-el-recurso-jerarquico': { art: ['53'] },
  'puedo-demandar-al-estado-por-danos': { art: ['60'], svc: 'responsabilidad-estado' },
  'me-pueden-pedir-otra-vez-un-documento-que-ya-entregue': { art: ['56'] },
  // ley-139-13-fuerzas-armadas
  'cuales-son-los-requisitos-para-entrar-al-ejercito': { art: ['97'], svc: null },
  'cuanto-tiempo-hay-que-servir-si-entro-como-soldado': { art: ['98'], svc: null },
  'con-cuantos-anos-de-servicio-se-puede-retirar-un-militar': { art: ['155'] },
  'cuantos-dias-de-vacaciones-tiene-un-militar': { art: ['216'] },
  'me-separaron-de-las-fuerzas-armadas-puedo-pedir-que-me-reintegren': { art: ['109', '111'] },
  // ley-172-13-proteccion-de-datos
  'cuantas-veces-al-ano-puedo-ver-gratis-mi-reporte-de-credito': { art: ['11'] },
  'cuanto-tiempo-dura-una-deuda-en-el-buro-de-credito-en-republica-dominicana': { art: ['64'] },
  'como-saco-mi-nombre-del-buro-si-ya-pague': { art: ['25'] },
  'me-pueden-poner-en-el-buro-por-la-deuda-de-alguien-de-quien-fui-fiador': { art: ['68'] },
  'que-es-una-accion-de-habeas-data': { art: ['17', '21'], svc: 'derechos-datos' },
  'es-delito-usar-mi-cedula-o-mis-datos-sin-mi-permiso': { svc: 'suplantacion-identidad' },
  // ley-5-13-discapacidad
  'como-saco-el-certificado-de-discapacidad-en-republica-dominicana': { art: ['8'] },
  'cuantos-empleados-con-discapacidad-debe-tener-una-empresa': { art: ['14'], svc: 'auditoria-laboral' },
  'puedo-traer-un-carro-exonerado-por-discapacidad': { art: ['20'] },
  'cual-es-la-multa-por-parquearse-en-un-espacio-para-personas-con-discapacidad': { art: ['142'] },
  // ley-247-12-administracion-publica
  'que-es-la-ley-247-12': { art: ['1'] },
  'cuantos-viceministerios-puede-tener-un-ministerio': { svc: null },
  // ley-248-12-proteccion-animal
  'cual-es-la-pena-por-maltrato-animal-en-republica-dominicana': { art: ['65'], svc: 'animales-mascotas' },
  'cuanto-peso-puede-cargar-un-burro-o-un-caballo-segun-la-ley': { art: ['23'], svc: 'animales-mascotas' },
  'abandonar-un-perro-es-delito': { art: ['66'], svc: 'animales-mascotas' },
  'quien-puede-denunciar-el-maltrato-animal': { art: ['74'], svc: 'animales-mascotas' },
  'quien-recoge-a-un-perro-abandonado-o-enfermo-en-la-calle': { svc: 'animales-mascotas' },
  'es-ilegal-tener-un-perro-amarrado-o-encerrado': { svc: 'animales-mascotas' },
  // ley-253-12-fortalecimiento-recaudatorio
  'cuanto-me-retiene-el-banco-de-los-intereses': { svc: 'impuestos-personales' },
  'cuanto-se-retiene-a-un-alquiler-en-2026': { svc: 'impuestos-personales' },
  'las-compras-por-internet-de-menos-de-us-200-pagan-impuestos': { svc: 'compras-internet' },
  'cuanto-se-le-quita-a-un-premio-de-loteria-o-de-banca': { svc: 'impuestos-personales' },
  // ley-133-11-ministerio-publico
  'que-hace-el-ministerio-publico-en-republica-dominicana': { art: ['26'] },
  'el-fiscal-tiene-que-informarme-como-va-mi-denuncia': { art: ['16'], svc: 'victimas' },
  'quien-nombra-al-procurador-general-de-la-republica': { svc: null },
  'donde-se-saca-el-certificado-de-no-antecedentes-penales': { art: ['26'], svc: 'antecedentes' },
  'que-hago-si-el-fiscal-archiva-mi-caso': { svc: 'querella-archivada' },
  // ley-135-11-vih-sida
  'me-pueden-negar-la-atencion-en-una-clinica-por-tener-vih': { svc: 'amparo-salud' },
  'me-pueden-hacer-la-prueba-del-vih-sin-mi-permiso': { svc: 'querella' },
  'me-pueden-pedir-la-prueba-del-vih-para-un-trabajo-en-republica-dominicana': { art: ['6'], svc: 'privacidad-trabajo' },
  'me-pueden-despedir-por-tener-vih': { art: ['90'] },
  'tengo-que-decirle-a-mi-jefe-que-tengo-vih': { art: ['13'], svc: 'privacidad-trabajo' },
  'que-hago-si-tuve-una-exposicion-al-vih': { art: ['59'], svc: 'negligencia-medica' },
  // ley-137-11-tribunal-constitucional
  'cuanto-cuesta-poner-un-amparo': { art: ['66'] },
  'cuanto-tiempo-hay-para-recurrir-una-sentencia-de-amparo': { art: ['95'], svc: 'apelacion' },
  'puedo-llevar-una-sentencia-de-la-suprema-corte-al-tribunal-constitucional': { svc: 'apelacion' },
  // ley-189-11-mercado-hipotecario-y-fideicomiso
  'cual-es-el-tope-de-la-vivienda-de-bajo-costo-en-2026': { art: ['129'] },
  'es-seguro-comprar-un-apartamento-en-planos-con-fideicomiso': { svc: 'proyecto-inmobiliario' },
  'en-cuanto-tiempo-el-banco-puede-embargar-mi-casa-si-no-pago': { art: ['153'], svc: 'ejecucion-hipotecaria' },
  'es-verdad-que-va-a-bajar-el-impuesto-por-registrar-una-hipoteca': { svc: 'hipoteca' },
  // ley-198-11-matrimonios-religiosos
  'tengo-que-casarme-tambien-por-lo-civil': { art: ['5', '7'], part: '¿Qué cambió' },
  'como-se-si-mi-matrimonio-por-la-iglesia-esta-inscrito': { art: ['5'], svc: 'actas-civil', part: '¿Quién lleva el acta' },
  'que-necesita-mi-iglesia-para-poder-casar': { art: ['3'], svc: 'iglesias' },
  'nos-casamos-por-la-iglesia-en-otro-pais-vale-aqui': { svc: 'matrimonio-extranjero', part: null },
  // ley-157-09-seguro-agropecuario
  'que-cubre-el-seguro-agropecuario-en-republica-dominicana': { art: ['4'], svc: 'seguros-contratos' },
  'el-gobierno-paga-parte-del-seguro-agricola': { art: ['6'], svc: 'seguros-contratos' },
  'es-obligatorio-el-seguro-para-un-prestamo-del-banco-agricola': { art: ['26'], svc: 'agro' },
  'que-es-la-digera': { svc: 'seguros-contratos' },
  'puedo-asegurar-solo-una-parte-de-mis-animales': { art: ['9'], svc: 'seguros-contratos' },
  // ley-179-09-gastos-educativos
  'cuando-me-devuelven-el-dinero': { svc: 'reembolso-impuestos' },
  'se-me-paso-febrero-que-hago': { art: ['4'] },
  // ley-41-08-funcion-publica
  'cuantos-dias-de-vacaciones-tiene-un-empleado-publico': { art: ['53'], svc: 'servidor-publico' },
  'a-un-empleado-publico-le-pagan-prestaciones': { art: ['60'], svc: 'servidor-publico' },
  'que-es-un-empleado-de-carrera-administrativa': { art: ['18'], svc: 'carrera-administrativa' },
  'cuanto-tiempo-tengo-para-reclamar-si-me-destituyen-del-estado': { art: ['73'], svc: 'servidor-publico' },
  'me-pueden-botar-del-estado-sin-darme-explicacion': { art: ['94'], svc: 'servidor-publico' },
  // ley-42-08-defensa-de-la-competencia
  'donde-denuncio-un-acuerdo-de-precios': { svc: 'libre-competencia' },
  // ley-479-08-sociedades-comerciales
  'cual-es-la-diferencia-entre-una-srl-y-una-eirl': { art: ['89', '450'] },
  'que-es-una-sas-y-para-quien-es': { svc: 'sas' },
  'puedo-venderle-mi-parte-de-la-srl-a-alguien-de-afuera': { svc: 'salida-socios' },
  // ley-488-08-mipymes
  'cuanto-cuesta-el-certificado-mipyme': { svc: 'certificacion-mipymes' },
  'que-porcentaje-de-las-compras-del-estado-es-para-mipymes': { svc: 'certificacion-mipymes' },
  'un-negocio-informal-puede-ser-mipyme': { svc: 'certificacion-mipymes' },
  'una-microempresa-paga-anticipos-del-impuesto-sobre-la-renta': { svc: 'anticipos-activos' },
  // ley-489-08-arbitraje-comercial
  'necesito-abogado-para-un-arbitraje': { art: ['28'] },
  'cuantos-arbitros-decide-mi-caso': { art: ['14'] },
  'puedo-usar-en-el-pais-un-laudo-dictado-en-otro-pais': { art: ['42'], svc: 'exequatur' },
  'que-pasa-si-me-demandan-en-el-tribunal-y-el-contrato-tenia-clausula-arbitral': { art: ['12'] },
  // ley-492-08-venta-y-traspaso-de-vehiculos
  'vendi-mi-carro-y-no-lo-han-traspasado-que-hago': { art: ['1'], svc: 'vehiculo-tramites' },
  'que-pasa-si-choca-un-carro-que-ya-vendi': { art: ['5'], svc: 'vehiculo-tramites' },
  'puedo-hacer-el-descargo-sin-el-contrato-de-venta': { svc: 'vehiculo-tramites' },
  'se-puede-traspasar-un-vehiculo-si-hay-multas-de-transito-sin-pagar': { svc: 'vehiculo-tramites' },
  // ley-502-08-libro-y-bibliotecas
  'los-libros-pagan-itbis-en-republica-dominicana': { art: ['17'], svc: null },
  'los-libros-que-compro-por-internet-pagan-aduanas': { svc: null },
  'me-pueden-cobrar-por-entrar-o-leer-en-una-biblioteca-publica': { svc: null },
  'que-hago-si-en-mi-municipio-no-hay-biblioteca': { art: ['43'], svc: 'municipal' },
  'tengo-que-pagar-impuestos-por-lo-que-gano-con-mi-libro': { svc: 'impuestos-personales' },
  // ley-13-07-tribunal-contencioso
  'tengo-que-agotar-la-via-administrativa-antes-de-demandar': { art: ['4'] },
  'que-es-una-medida-cautelar-contra-el-estado': { art: ['7'] },
  // ley-171-07-jubilados-y-rentistas
  'cuanto-necesito-para-la-residencia-de-jubilado-en-republica-dominicana': { art: ['3'] },
  'cuanto-necesita-un-rentista': { art: ['3'] },
  'mi-pension-paga-impuesto-sobre-la-renta-en-el-pais': { svc: 'impuestos-pensionados' },
  'que-cambio-con-la-reforma-de-impuestos-de-2026-171-07': { svc: 'impuestos-pensionados' },
  // ley-173-07-eficiencia-recaudatoria
  'cuanto-es-el-impuesto-de-transferencia-inmobiliaria-en-2026': { art: ['20'] },
  'compre-hace-anos-y-nunca-hice-el-traspaso-todavia-puedo': { art: ['20'], svc: 'venta-no-transferida', part: '¿Cuánto tiempo tengo' },
  'pago-el-3-si-compro-con-prestamo-del-banco': { svc: 'prestamo-hipotecario' },
  'el-que-vende-tambien-paga-algo': { svc: 'ganancia-capital-inmueble', part: '¿Qué se paga al comprar' },
  // ley-176-07-municipios
  'que-servicios-tiene-que-dar-el-ayuntamiento': { art: ['19'] },
  'que-es-una-junta-de-distrito-municipal': { art: ['80'], svc: null },
  'como-funciona-el-presupuesto-participativo-municipal': { art: ['247'] },
  'como-reclamo-una-decision-del-ayuntamiento': { art: ['138'] },
  'puedo-pedirle-informacion-al-ayuntamiento': { art: ['225'], svc: 'acceso-informacion' },
  'quien-sustituye-al-alcalde-si-renuncia-o-fallece': { svc: null },
  // ley-218-07-declaracion-tardia
  'declararon-a-mi-hijo-con-la-amnistia-su-acta-vale-igual': { svc: 'actas-civil' },
  // ley-392-07-proindustria
  'como-se-califica-una-fabrica-en-proindustria': { art: ['42'] },
  'que-cambio-con-la-reforma-de-impuestos-de-2026-392-07': { svc: 'incentivos-sectoriales' },
  // ley-53-07-alta-tecnologia
  'que-hago-si-me-hackearon-el-whatsapp': { art: ['6'] },
  'es-delito-publicar-fotos-intimas-de-otra-persona': { svc: 'imagenes-intimas' },
  'donde-se-denuncia-una-estafa-por-internet-en-republica-dominicana': { art: ['15'] },
  'insultar-a-alguien-en-redes-sociales-es-delito': { svc: 'difamacion-injuria' },
  'que-pena-tiene-hacerse-pasar-por-otra-persona-en-internet': { svc: 'suplantacion-identidad' },
  // ley-57-07-energias-renovables
  'los-paneles-solares-pagan-impuestos-en-republica-dominicana': { art: ['9'], svc: 'paneles-solares' },
  'cuanto-es-el-credito-fiscal-por-instalar-paneles-solares': { svc: 'paneles-solares' },
  'puedo-vender-a-la-red-la-luz-que-me-sobra': { art: ['20'], svc: 'paneles-solares' },
  'cuanto-tarda-la-distribuidora-en-aprobar-mis-paneles-solares': { svc: 'paneles-solares' },
  'cuanto-me-pagan-por-la-energia-solar-que-le-mando-a-la-red': { svc: 'paneles-solares' },
  // ley-12-06-salud-mental
  'pueden-internar-a-un-familiar-en-un-psiquiatrico-contra-su-voluntad': { svc: 'salud-mental' },
  'como-sale-alguien-que-esta-internado-contra-su-voluntad': { svc: 'salud-mental' },
  'puedo-ver-mi-historial-de-psiquiatria-o-psicologia': { svc: 'expediente-clinico' },
  'que-dice-la-ley-12-06-de-salud-mental': { svc: 'salud-mental' },
  'hay-una-ley-nueva-de-salud-mental-en-republica-dominicana': { art: [], svc: 'salud-mental' },
  'cuando-es-el-dia-nacional-de-la-salud-mental': { svc: null },
  // ley-491-06-aviacion-civil
  'que-diferencia-hay-entre-el-idac-y-la-jac': { svc: null },
  'donde-pongo-una-queja-contra-una-linea-aerea': { art: ['293'] },
  'cuanto-se-paga-de-tasa-de-salida-del-aeropuerto': { svc: null },
  // ley-108-05-registro-inmobiliario
  'la-carta-de-venta-sirve-como-titulo-de-propiedad': { art: ['91'], svc: 'compraventa-mejora' },
  'que-es-el-saneamiento-de-un-terreno': { art: ['21'], svc: 'deslinde' },
  'que-es-un-deslinde': { svc: 'deslinde' },
  'todavia-dan-constancias-anotadas': { art: ['129'], svc: 'constancia-anotada-compra' },
  'como-saco-a-un-intruso-de-mi-finca-con-titulo': { art: ['48'], svc: 'invasion' },
  'tengo-que-pagar-impuesto-por-la-ganancia-si-vendo-mi-casa': { svc: 'ganancia-capital-inmueble' },
  // ley-122-05-asociaciones-sin-fines-de-lucro
  'una-junta-de-vecinos-o-un-club-tambien-tiene-que-incorporarse': { svc: 'asociacion-residencial' },
  'mi-asociacion-tiene-que-declarar-a-la-dgii-si-no-gana-dinero': { svc: 'asfl-cumplimiento' },
  'necesito-un-contador-para-los-estados-financieros': { svc: 'asfl-cumplimiento' },
  'que-pasa-si-no-me-contestan-la-solicitud-de-incorporacion': { art: ['5'] },
  // ley-356-05-deportes
  'me-pueden-botar-del-trabajo-por-ir-a-competir-con-la-seleccion-nacional': { svc: 'despido-revision' },
  'como-registro-un-club-deportivo-en-republica-dominicana': { art: ['51'], svc: 'clubes-deportivos' },
  'que-es-el-miderec': { svc: null },
  'un-nino-puede-firmar-como-pelotero-profesional': { art: ['9'] },
  'quien-resuelve-un-pleito-con-mi-federacion': { art: ['135'], svc: 'disputas-deportivas' },
  // ley-358-05-proteccion-al-consumidor
  'puedo-devolver-algo-que-compre-por-internet': { svc: 'compras-internet' },
  // ley-200-04-acceso-a-la-informacion
  'cuantos-dias-tiene-una-institucion-para-responder-una-solicitud-de-informacion': { art: ['8'] },
  'tengo-que-decir-para-que-quiero-la-informacion': { art: ['7'] },
  'cuanto-cuesta-pedir-informacion-al-estado': { art: ['14'] },
  'que-hago-si-no-me-responden-la-solicitud': { art: ['28'] },
  'puedo-pedir-informacion-a-un-ayuntamiento-o-junta-de-distrito': { art: ['4'] },
  // ley-202-04-areas-protegidas
  'cual-es-la-multa-por-danar-un-area-protegida': { art: ['35'], svc: 'ambiental-litigio' },
  'puedo-comprar-un-terreno-dentro-de-un-parque-nacional': { art: ['9'], svc: 'terrenos-costa-areas-protegidas' },
  'quien-administra-las-areas-protegidas': { art: ['16'] },
  'puedo-convertir-mi-finca-en-reserva-privada': { art: ['12'] },
  // ley-277-04-defensa-publica
  'la-defensa-publica-lleva-casos-de-divorcio-o-de-tierras': { svc: 'consulta-inicial' },
  'puedo-quejarme-de-mi-defensor-publico': { svc: 'cambio-abogado' },
  'puedo-cambiar-el-defensor-publico-por-un-abogado-privado': { svc: 'cambio-abogado' },
  'soy-la-victima-y-no-puedo-pagar-abogado-me-ponen-uno': { svc: 'victimas' },
  // ley-285-04-migracion
  'cuales-son-los-tipos-de-residencia-en-republica-dominicana': { art: ['31'] },
  'cuanto-tiempo-hay-que-tener-la-residencia-temporal-para-pedir-la-permanente': { svc: 'residencia-renovacion' },
  'puedo-contratar-a-un-extranjero-sin-residencia': { svc: 'permiso-trabajo' },
  'que-es-el-permiso-de-reentrada': { svc: 'permiso-reentrada' },
  'soy-extranjera-y-mi-hijo-nacio-aqui-es-dominicano': { art: ['28'], svc: 'nacimiento-hijo-extranjeros' },
  // ley-287-04-ruidos
  'puede-el-ayuntamiento-permitir-mas-ruido-en-una-fiesta-del-pueblo': { svc: 'municipal' },
  // ley-307-04-pesca-y-acuicultura
  'necesito-licencia-para-pescar-en-republica-dominicana': { art: ['14'], svc: 'cumplimiento-ambiental' },
  'cuando-es-la-veda-de-la-langosta': { art: ['61'], svc: 'cumplimiento-ambiental' },
  'cuando-es-la-veda-del-lambi': { art: ['58', '59'], svc: 'cumplimiento-ambiental' },
  'que-multa-hay-por-pescar-con-veneno-o-explosivos': { art: ['63'], svc: 'cumplimiento-ambiental' },
  'que-es-el-codopesca': { art: ['3'], svc: 'cumplimiento-ambiental' },
  'que-multa-hay-por-pescar-sin-licencia': { art: ['82', '83'], svc: 'cumplimiento-ambiental' },
  // ley-136-03-codigo-de-ninos-ninas-y-adolescentes
  'donde-pongo-una-demanda-de-manutencion': { art: ['174'] },
  'cuanto-le-pueden-descontar-del-sueldo-por-pension': { art: ['187'], svc: 'demandado-pension' },
  'puede-el-papa-salir-del-pais-si-debe-la-pension': { art: ['182'] },
  'que-papel-necesita-un-nino-para-viajar-con-un-solo-padre': { art: ['204'], svc: 'viaje-menor' },
  'hasta-que-edad-se-paga-la-pension-alimenticia-de-los-hijos': { art: ['207'] },
  'los-abuelos-tienen-derecho-a-ver-a-sus-nietos': { art: ['9'], svc: 'visitas-abuelos' },
  // ley-137-03-trata-de-personas
  'cual-es-la-diferencia-entre-trata-de-personas-y-trafico-de-migrantes': { art: ['1'] },
  'castigan-a-la-victima-de-trata': { art: ['8', '9'] },
  // ley-126-02-comercio-electronico
  'un-contrato-por-whatsapp-o-correo-es-valido-en-republica-dominicana': { art: ['13'], svc: 'contrato' },
  'los-correos-sirven-como-prueba-en-un-juicio': { art: ['9'], svc: 'prueba-digital' },
  'la-firma-digital-vale-igual-que-la-firma-a-mano': { art: ['31'] },
  'quien-regula-la-firma-digital-en-el-pais': { art: ['56'] },
  'una-foto-de-mi-firma-pegada-en-un-pdf-es-una-firma-digital': { art: ['31'] },
  'puede-un-notario-firmar-en-digital': { svc: 'notarial' },
  // ley-146-02-seguros-y-fianzas
  'cual-es-la-multa-por-andar-sin-seguro': { svc: 'accidente-sin-seguro' },
  'puedo-demandar-solo-a-la-aseguradora-del-que-me-choco': { svc: 'accidente-transito' },
  // ley-147-02-gestion-de-riesgos
  'que-ley-regula-el-coe-en-republica-dominicana': { art: ['12'], svc: null },
  'quien-declara-una-zona-de-desastre': { art: ['23'], svc: null },
  'que-tiene-que-hacer-el-ayuntamiento-ante-los-desastres': { art: ['17'], svc: 'municipal' },
  'hay-ayuda-del-estado-despues-de-un-desastre': { art: ['20'], svc: 'responsabilidad-estado' },
  // ley-183-02-monetaria-y-financiera
  'cuanto-dinero-me-garantizan-si-un-banco-quiebra': { art: ['64'], svc: 'entidad-intervenida' },
  'puede-la-dgii-ver-mi-cuenta-de-banco': { art: ['56'], svc: 'fiscalizacion-dgii' },
  'que-pasa-con-una-cuenta-que-nadie-usa': { art: ['56'], svc: 'cuenta-inactiva' },
  'hay-un-tope-para-los-intereses-de-un-prestamo-en-republica-dominicana': { svc: 'revision-prestamo' },
  // ley-3-02-registro-mercantil
  'cual-es-la-multa-por-no-tener-registro-mercantil': { svc: 'regularizacion' },
  'que-hago-si-se-me-vencio-el-registro-mercantil': { art: ['12'], svc: 'regularizacion' },
  // ley-125-01-electricidad
  'cual-es-la-pena-por-fraude-electrico-en-una-casa': { svc: 'fraude-electrico' },
  'me-pueden-cortar-la-luz-por-un-acta-de-fraude': { svc: 'fraude-electrico' },
  // ley-139-01-educacion-superior
  'que-dice-la-ley-139-01': { svc: null },
  'quien-legaliza-los-titulos-universitarios-en-republica-dominicana': { art: ['39'], svc: 'titulos-academicos' },
  'cada-cuanto-se-evaluan-las-universidades': { art: ['71', '73'], svc: null },
  'que-pasa-con-los-estudiantes-si-cierran-una-universidad': { art: ['53'] },
  'como-se-revalida-un-titulo-del-extranjero': { svc: 'convalidacion-estudios' },
  // ley-158-01-turismo
  'que-es-confotur': { art: ['8'] },
  'si-compro-un-apartamento-en-un-proyecto-confotur-pago-impuesto-de-transferencia': { svc: 'confotur-comprador' },
  // ley-189-01-bienes-en-el-matrimonio
  'mi-esposo-puede-vender-la-casa-sin-mi-firma': { art: ['1'] },
  'que-bienes-son-de-los-dos-en-el-matrimonio': { svc: 'regimen-matrimonial' },
  'las-deudas-de-mi-pareja-tambien-son-mias': { svc: 'proteccion-bienes-conyuge' },
  'puedo-cambiar-la-separacion-de-bienes-despues-de-casado': { svc: 'regimen-matrimonial' },
  'vivimos-juntos-sin-casarnos-lo-que-compramos-es-de-los-dos': { svc: 'bienes-union-libre' },
  // ley-42-01-salud
  'que-dice-el-articulo-28-de-la-ley-42-01': { art: ['28'], svc: 'consulta-inicial' },
  'me-pueden-negar-una-emergencia-en-un-hospital': { svc: 'negligencia-medica' },
  'puedo-pedir-mi-expediente-medico': { art: ['28'] },
  'puedo-negarme-a-un-tratamiento': { art: ['28'], svc: 'salud-mental' },
  'los-extranjeros-tienen-derecho-a-la-salud-en-republica-dominicana': { svc: 'amparo-salud' },
  // ley-87-01-seguridad-social
  'a-que-edad-me-puedo-pensionar-en-republica-dominicana': { art: ['45'], svc: 'pension-afp' },
  'puedo-cambiarme-de-afp-o-de-ars': { art: ['4'], svc: 'pension-afp' },
  'quien-paga-la-seguridad-social-el-patron-o-el-empleado': { art: ['14'], svc: 'empleador' },
  'como-reclamo-el-dinero-de-la-afp-de-un-familiar-que-murio': { art: ['51'], svc: 'beneficiarios' },
  'cuanto-me-descuentan-del-sueldo-para-la-afp-y-la-ars': { svc: null },
  // ley-112-00-impuesto-a-los-combustibles
  'cuanto-impuesto-tiene-un-galon-de-gasolina-en-republica-dominicana': { svc: null },
  'quien-fija-el-precio-de-los-combustibles-cada-semana': { art: ['8'], svc: null },
  'el-gas-de-cocinar-paga-impuesto': { svc: null },
  // ley-20-00-propiedad-industrial
  'cuanto-dura-el-registro-de-una-marca-en-onapi': { svc: 'marca-gestion' },
  'cual-es-la-diferencia-entre-marca-y-nombre-comercial': { svc: 'marca' },
  'puedo-perder-mi-marca-si-no-la-uso': { svc: 'marca-cancelacion' },
  'cuanto-dura-una-patente-en-republica-dominicana': { svc: 'patente' },
  'se-puede-registrar-una-marca-por-internet': { svc: 'marca' },
  // ley-41-00-cultura
  'que-ley-creo-el-ministerio-de-cultura': { art: ['3'], svc: null },
  'como-consigo-una-beca-o-apoyo-del-ministerio-de-cultura-para-mi-proyecto': { art: ['36'] },
  'puedo-vender-o-sacar-del-pais-una-pieza-taina-o-una-antiguedad': { art: ['47'], svc: null },
  'que-es-el-patrimonio-cultural': { art: ['1'], svc: null },
  // ley-48-00-prohibido-fumar
  'es-obligatorio-el-letrero-de-no-fumar-en-mi-negocio': { part: 'Tengo un negocio' },
  'se-puede-fumar-en-un-restaurante-en-republica-dominicana': { art: ['1'], svc: null },
  'a-que-edad-se-puede-comprar-cigarrillos': { svc: null },
  'la-ley-48-00-habla-de-los-vapeadores': { svc: null },
  // ley-49-00-juventud
  'me-pueden-discriminar-en-el-trabajo-por-ser-joven': { svc: 'acoso-laboral' },
  // ley-64-00-medio-ambiente
  'cuanto-es-la-multa-por-un-dano-ambiental': { svc: 'ambiental-litigio' },
  'donde-denuncio-que-estan-contaminando-un-rio': { svc: 'ambiental-litigio' },
  'se-puede-ir-preso-por-danar-el-medio-ambiente': { art: ['183'], svc: 'ambiental-litigio' },
  // ley-65-00-derecho-de-autor
  'tengo-que-pagar-por-poner-musica-en-mi-negocio': { svc: 'musica-en-negocios' },
  'si-le-pago-a-un-disenador-por-mi-logo-de-quien-son-los-derechos': { svc: 'creativos-encargos' },
  'que-pena-tiene-la-pirateria-en-republica-dominicana': { svc: 'defensa-infraccion-pi' },
  'usaron-mi-foto-o-mi-cancion-sin-permiso-cuanto-puedo-reclamar': { svc: 'defensa-infraccion-pi' },
  // ley-86-00-tarifas-de-colegios-privados
  'donde-denuncio-el-aumento-de-un-colegio': { art: ['6'] },
  'la-ley-dice-cuanto-es-lo-maximo-que-puede-subir-un-colegio': { art: ['5'] },
  // ley-153-98-telecomunicaciones
  'cuantas-veces-y-a-que-hora-me-pueden-llamar-para-cobrarme-una-deuda': { svc: 'acoso-cobradores' },
  // ley-329-98-donacion-de-organos
  'es-legal-vender-un-rinon': { art: ['2'], svc: null },
  'puedo-donarle-un-rinon-a-un-amigo': { svc: null },
  'puede-un-menor-de-edad-donar': { svc: null },
  // ley-352-98-personas-envejecientes
  'que-descuentos-tienen-los-envejecientes-en-republica-dominicana': { art: ['46'] },
  'los-hijos-estan-obligados-a-mantener-a-sus-padres-mayores': { art: ['13'], svc: 'alimentos-padres' },
  'cuanto-dura-el-carnet-de-envejeciente': { art: ['2'] },
  'me-pueden-negar-un-trabajo-por-ser-mayor': { art: ['8'], svc: 'acoso-laboral' },
  // ley-139-97-dias-feriados
  'que-dias-feriados-se-mueven-al-lunes-en-republica-dominicana': { svc: null },
  'que-feriados-son-inamovibles': { svc: null },
  'se-cambia-el-feriado-de-duarte': { svc: null },
  'si-el-feriado-cae-sabado-o-domingo-me-dan-el-lunes': { svc: null },
  // ley-66-97-educacion
  'a-que-edad-es-obligatorio-ir-a-la-escuela': { art: ['35'] },
  'que-es-el-4-para-la-educacion': { svc: null },
  'la-ley-66-97-fue-derogada': { svc: null },
  // ley-16-95-inversion-extranjera
  'tengo-que-registrar-mi-inversion-si-soy-dominicano-y-vivo-fuera': { art: ['1'] },
  'puedo-mandar-mis-ganancias-a-mi-pais-sin-permiso': { svc: 'inversion-salida' },
  'un-extranjero-puede-comprar-una-casa-o-un-terreno-en-el-pais': { art: ['6'], svc: 'compra-extranjeros' },
  // ley-8-95-lactancia-materna
  'me-dan-tiempo-en-el-trabajo-para-llevar-al-bebe-al-pediatra': { svc: 'denuncia-ministerio-trabajo' },
  'pueden-regalar-leche-de-formula-en-el-hospital': { art: ['9'], svc: null },
  'hasta-que-edad-se-recomienda-dar-el-pecho': { art: ['2'], svc: null },
  'donde-me-quejo-si-no-me-dejan-amamantar-en-el-trabajo': { svc: 'denuncia-ministerio-trabajo' },
  // ley-11-92-codigo-tributario
  'cuanto-es-el-recargo-de-la-dgii-por-pagar-tarde-en-2026': { svc: 'regularizacion-fiscal' },
  'hasta-cuando-es-la-amnistia-fiscal-de-la-ley-30-26': { svc: 'regularizacion-fiscal' },
  'cuantos-anos-tiene-la-dgii-para-cobrarme': { art: ['21'], svc: 'prescripcion-fiscal' },
  'sacar-el-rnc-cuesta-dinero': { art: ['50'], svc: 'rnc' },
  'cuanto-me-cobran-de-impuesto-por-una-transferencia-bancaria': { svc: null },
  // ley-16-92-codigo-de-trabajo
  'me-pueden-botar-del-trabajo-si-estoy-embarazada': { svc: 'despido-revision' },
  'cuantas-horas-se-trabaja-por-ley': { art: ['147'], svc: 'salarios-atrasados' },
  'cuantos-dias-de-vacaciones-me-tocan-por-ley-en-republica-dominicana': { art: ['177'], svc: 'salarios-atrasados' },
  'cuando-se-paga-el-doble-sueldo': { art: ['219'], svc: 'salarios-atrasados' },
  'cual-es-la-diferencia-entre-desahucio-y-despido': { art: ['69'], svc: 'despido-revision' },
  'cuanto-tiempo-tengo-para-reclamar-mis-prestaciones': { art: ['702'] },
  'cuantas-semanas-de-licencia-tocan-por-un-parto-y-cuantos-dias-al-papa': { svc: 'maternidad' },
  // ley-8-92-cedula
  'a-que-edad-se-puede-sacar-la-cedula': { art: ['7'] },
  'me-pueden-retener-la-cedula': { svc: 'querella' },
  // ley-8-90-zonas-francas
  'que-impuestos-no-pagan-las-zonas-francas-en-republica-dominicana': { art: ['24'] },
  'los-trabajadores-de-zona-franca-tienen-los-mismos-derechos': { svc: 'prestaciones-reclamo' },
  'cuanto-tiempo-pueden-pagarme-como-aprendiz-en-zona-franca': { svc: 'salarios-atrasados' },
  'quien-da-el-permiso-para-instalarse-en-zona-franca': { art: ['16'] },
  // ley-18-88-impuesto-a-la-vivienda
  'cuando-se-paga-el-ipi': { art: ['7'] },
  'las-empresas-pagan-ipi': { art: ['1'] },
  'ya-vendi-la-casa-y-el-ipi-sigue-llegando-a-mi-nombre-que-hago': { svc: 'venta-no-transferida' },
  // ley-50-88-drogas
  'puedo-perder-mi-casa-si-alguien-vende-drogas-en-ella': { svc: 'bienes-incautados' },
  // ley-50-87-camaras-de-comercio
  'es-obligatorio-ser-miembro-de-la-camara-de-comercio': { art: ['2'], svc: 'persona-fisica' },
  'que-hace-la-camara-de-comercio-y-produccion': { svc: null },
  // ley-6-86-fondo-trabajadores-de-la-construccion
  'que-es-el-1-de-la-construccion-o-fopetcons': { art: ['1'], svc: 'construccion' },
  'tengo-que-retener-el-1-si-contrato-a-una-constructora': { art: ['2'], svc: 'construccion' },
  'quien-puede-recibir-pension-del-fondo-de-la-construccion': { art: ['11'] },
  'quien-cobra-el-1-la-dgii-o-la-tss': { svc: 'construccion' },
  // ley-379-81-pensiones-del-estado
  'cuales-son-los-requisitos-para-pensionarse-por-la-ley-379-81': { svc: 'pension-servidor-publico' },
  'la-ley-379-81-fue-derogada-por-la-ley-87-01': { svc: 'pension-servidor-publico' },
  'puedo-trabajar-en-el-estado-y-cobrar-la-pension-al-mismo-tiempo': { svc: 'pension-servidor-publico' },
  'que-reciben-la-viuda-y-los-hijos-cuando-muere-un-pensionado-del-estado': { svc: 'pension-servidor-publico' },
  'la-pension-del-estado-paga-impuestos': { svc: 'pension-servidor-publico' },
  'cuanto-por-ciento-del-sueldo-da-la-pension-del-estado': { svc: 'pension-servidor-publico' },
  // ley-116-80-infotep
  'cuanto-es-el-aporte-al-infotep': { art: ['24'] },
  'el-infotep-se-descuenta-del-sueldo-del-empleado': { art: ['24'] },
  'puedo-sacar-un-certificado-del-infotep-si-aprendi-el-oficio-por-mi-cuenta': { art: ['5'], svc: null },
  'tengo-que-haber-terminado-la-escuela-para-estudiar-en-el-infotep': { svc: null },
  // ley-146-71-mineria
  'una-minera-puede-entrar-a-mi-terreno': { svc: 'litis-tierras' },
  'que-pasa-si-alguien-saca-minerales-sin-permiso': { svc: 'ambiental-litigio' },
  // ley-208-71-pasaportes
  'puedo-viajar-solo-con-la-cedula': { art: ['1'] },
  'mi-pasaporte-se-mojo-todavia-sirve': { art: ['11'] },
  'me-pueden-quitar-el-pasaporte-por-una-deuda': { svc: 'recurso-administrativo' },
  'el-nombre-de-mi-acta-no-coincide-con-el-de-mi-cedula-que-hago': { svc: 'actas-civil' },
  'el-pasaporte-electronico-trae-alguna-ayuda-para-la-familia': { svc: 'repatriacion-restos' },
  // ley-127-64-cooperativas
  'quien-supervisa-a-las-cooperativas': { svc: 'cooperativa-operacion' },
  'si-la-cooperativa-quiebra-pierdo-mis-ahorros': { svc: 'cooperativa-socios' },
  'que-me-devuelven-si-me-salgo-de-la-cooperativa': { svc: 'cooperativa-socios' },
  // ley-1306-bis-divorcio
  'cuanto-tiempo-hay-para-pronunciar-el-divorcio': { svc: 'divorcio-no-registrado' },
  'la-mujer-debe-esperar-10-meses-para-casarse-otra-vez': { svc: 'matrimonio-civil' },
  'quien-decide-la-guarda-de-los-hijos-en-un-divorcio': { svc: 'cambio-guarda' },
  'como-se-reparten-los-bienes-al-divorciarse': { svc: 'particion-divorcio' },
  'mi-pareja-se-fue-de-la-casa-puedo-divorciarme': { svc: 'divorcio-conyuge-ausente' },
  // ley-1683-naturalizacion
  'cuantos-anos-necesito-para-naturalizarme-dominicano': { art: ['1'] },
  'que-es-la-naturalizacion-privilegiada': { art: ['20'] },
  'un-naturalizado-tiene-los-mismos-derechos-que-un-dominicano': { art: [] },
  // ley-173-agentes-importadores
  'que-es-la-ley-173-en-republica-dominicana': { art: ['3'], svc: 'terminacion-distribucion' },
  'como-se-calcula-la-indemnizacion-de-la-ley-173': { svc: 'terminacion-distribucion' },
  'la-ley-173-aplica-a-contratos-con-empresas-de-estados-unidos': { svc: 'terminacion-distribucion' },
  'puedo-reclamarle-tambien-al-nuevo-distribuidor': { art: ['6'], svc: 'terminacion-distribucion' },
  'que-hago-si-una-marca-me-quita-la-distribucion': { art: ['3'], svc: 'terminacion-distribucion' },
  // ley-1832-bienes-nacionales
  'como-compro-un-terreno-o-una-casa-del-estado': { art: ['17'] },
  'quien-firma-el-alquiler-de-un-local-del-estado': { art: ['17'], svc: 'consulta-inicial' },
  'que-pasa-con-los-bienes-de-una-persona-que-muere-sin-herederos': { art: ['19'], svc: 'acreedor-sucesion' },
  'desde-cuando-existe-la-direccion-general-de-bienes-nacionales': { art: ['1'], svc: null },
  'por-que-algunas-ventas-del-estado-tienen-que-ir-al-congreso': { svc: null },
  'puedo-hacerme-dueno-de-una-calle-o-un-area-verde-por-vivir-ahi-muchos-anos': { svc: null },
  // ley-2334-registro-de-actos
  'cuanto-cuesta-registrar-un-acto-en-la-conservaduria-de-hipotecas': { svc: 'reconocimiento-deuda' },
  'hay-que-registrar-el-contrato-de-alquiler': { svc: 'registro-alquiler' },
  // ley-2569-impuesto-sucesoral
  'cual-es-el-plazo-para-declarar-una-sucesion': { art: ['26'] },
  'que-pasa-si-no-pago-el-impuesto-sucesoral': { art: ['36'] },
  'cuanto-se-paga-por-una-donacion': { svc: 'donacion' },
  'puedo-sacar-del-banco-el-dinero-de-un-familiar-que-murio': { svc: 'bienes-fallecido' },
  // ley-302-honorarios-de-abogados
  'puedo-cambiar-de-abogado-sin-pagarle-al-anterior': { svc: 'cambio-abogado' },
  'un-abogado-puede-cobrar-mas-de-lo-que-dice-la-tarifa-de-la-ley-302': { svc: 'reclamo-profesional' },
  'el-contrato-de-cuota-litis-paga-impuestos': { svc: 'fiscal' },
  'cuanto-puede-cobrar-un-abogado-por-cuota-litis': { svc: 'reclamo-profesional' },
  // ley-3143-trabajo-realizado-y-no-pagado
  'que-hago-si-hice-un-trabajo-y-no-me-pagan': { svc: 'cobro' },
  'puedo-denunciar-a-un-maestro-de-obra-que-cobro-y-no-termino': { svc: 'querella' },
  // ley-344-expropiacion
  'puedo-llevar-mi-propio-tasador-al-tribunal': { art: ['5'] },
  // ley-387-casas-de-empeno
  'puede-la-compraventa-vender-mi-articulo': { art: ['4'] },
  'perdi-el-recibo-de-la-compraventa-que-hago': { art: ['2'] },
  // ley-4990-sanidad-vegetal
  'que-es-una-cuarentena-vegetal': { art: ['9'] },
  'por-que-suspendieron-la-exportacion-de-mango': { svc: 'comercio-internacional' },
  'puedo-traer-frutas-o-semillas-en-la-maleta': { art: ['1'], svc: null },
  'me-pagan-si-agricultura-destruye-mis-plantas-por-una-plaga': { art: ['21'] },
  // ley-5038-condominios
  'me-pueden-obligar-a-pagar-el-mantenimiento-si-no-vivo-en-el-apartamento': { art: ['4'], svc: 'administracion-condominio' },
  'que-pasa-si-debo-cuotas-de-mantenimiento-y-quiero-vender': { art: ['18'], svc: 'administracion-condominio' },
  'quien-nombra-al-administrador-del-condominio': { art: ['13'], svc: 'administracion-condominio' },
  'puedo-alquilar-mi-apartamento-sin-permiso-de-la-junta': { art: ['6'], svc: 'administracion-condominio' },
  'se-pueden-cambiar-los-porcentajes-de-la-cuota': { art: ['4'], svc: 'modificacion-condominio' },
  'como-quitamos-al-administrador-del-condominio': { art: ['12'], svc: 'administracion-condominio' },
  // ley-5778-autonomia-uasd
  'que-ley-le-dio-la-autonomia-a-la-uasd': { art: ['1'] },
  'que-significa-que-la-uasd-sea-autonoma': { art: ['1'] },
  'puede-entrar-la-policia-a-la-uasd': { art: ['2'] },
  'cuanto-dinero-le-tiene-que-dar-el-estado-a-la-uasd': { art: ['3'] },
  // ley-5852-dominio-de-aguas
  'que-es-el-indrhi': { svc: null },
  'puedo-sembrar-pegado-al-rio': { svc: 'ambiental' },
  'si-el-rio-pasa-por-mi-terreno-el-agua-es-mia': { svc: 'servidumbre' },
  // ley-5879-reforma-agraria
  'que-es-el-iad': { art: ['1'] },
  // ley-6132-expresion-del-pensamiento
  'que-articulos-de-la-ley-6132-anulo-el-tribunal-constitucional': { svc: 'defensa-periodistas' },
  'cuanto-tiempo-tengo-para-pedir-una-rectificacion-a-un-medio': { svc: 'rectificacion-medios' },
  // ley-6186-fomento-agricola
  'que-ley-rige-el-banco-agricola': { svc: null },
  'es-obligatorio-llevar-el-deposito-del-alquiler-al-banco-agricola': { svc: 'registro-alquiler' },
  'el-banco-agricola-me-pide-seguro-para-prestarme': { svc: 'agro' },
  // ley-6232-planeamiento-urbano
  'hace-falta-permiso-para-poner-un-letrero-en-mi-negocio': { art: ['8'], svc: 'licencias' },
  // ley-675-urbanizacion-y-ornato
  'cuantos-metros-hay-que-dejar-del-lindero-para-construir': { art: ['13'], svc: 'licencia-construccion' },
  'sigue-vigente-la-ley-675': { art: [] },
  'mi-vecino-puede-construir-pegado-a-mi-pared': { art: ['13'], svc: 'obra-vecina' },
  'que-altura-debe-tener-una-verja': { art: ['22'], svc: 'licencia-construccion' },
  'que-pasa-si-construyo-sin-licencia': { svc: 'obra-paralizada' },
  'que-pasa-si-el-ayuntamiento-declara-mi-casa-un-peligro-publico': { svc: 'municipal' },
  // ley-687-reglamentos-de-construccion
  'que-es-la-ley-687-de-1982': { svc: 'licencia-construccion' },
  'quien-aprueba-hoy-los-reglamentos-de-construccion-de-viviendas-y-edificios': { svc: 'licencia-construccion' },
  'donde-denuncio-una-obra-peligrosa-en-obras-publicas-o-en-el-mivhed': { svc: 'obra-vecina' },
  // ley-821-organizacion-judicial
  'cual-es-la-diferencia-entre-primera-instancia-y-corte-de-apelacion': { svc: 'apelacion' },
  'cuantos-jueces-juzgan-un-delito-grave': { svc: 'defensa-penal' },
  'la-justicia-es-gratis-en-republica-dominicana': { svc: 'consulta-inicial' },
  'hasta-cuanto-dinero-puedo-cobrar-en-el-juzgado-de-paz': { svc: 'cobro' },
  // ley-985-filiacion
  'un-hijo-de-afuera-hereda-igual-que-los-del-matrimonio': { svc: 'heredero-no-reconocido' },
  'reconoci-a-un-nino-y-no-es-mio-se-puede-anular': { art: ['5'] },
  // ley-483-venta-condicional-de-muebles
  'puedo-pasar-mi-motor-a-plazos-a-otra-persona': { part: '¿Y si lo vendo' },
  'cuantas-cuotas-tengo-que-deber-para-que-me-incauten-el-motor': { part: 'Me atrasé' },
  // ley-19-01-defensor-del-pueblo
  'puedo-quejarme-por-un-familiar-que-no-puede-ir': { art: ['19'] },
  // ley-10-91-colegio-de-periodistas
  'hay-que-tener-titulo-para-ser-periodista-en-republica-dominicana': { svc: null },
  'me-pueden-descontar-la-cuota-del-cdp-sin-ser-miembro': { svc: 'laboral' },
  'alquilo-un-espacio-en-la-radio-tengo-que-pagarle-al-cdp': { svc: 'contrato' },
  'el-colegio-puede-sancionar-a-un-periodista': { svc: 'colegios-profesionales' },
  // ley-111-exequatur-profesional
  'cuanto-cuesta-el-exequatur': { svc: 'exequatur-profesional' },
  'estudie-en-otro-pais-puedo-ejercer-aqui': { svc: 'convalidacion-estudios' },
  'como-se-si-un-profesional-tiene-exequatur': { svc: null },
  'un-tecnico-necesita-exequatur': { svc: 'exequatur-profesional' },
  'un-profesional-me-trato-muy-mal-que-hago': { svc: 'reclamo-profesional' },
  // ley-14-24-tamizaje-neonatal
  'la-prueba-del-talon-es-obligatoria-en-republica-dominicana': { svc: null },
  'el-seguro-cubre-el-tamizaje-neonatal': { svc: 'ars-reclamo' },
  'mi-bebe-nacio-en-la-casa-le-toca-la-prueba-del-talon': { svc: null },
  'que-hago-si-el-hospital-no-le-hizo-la-prueba-del-talon-a-mi-bebe': { svc: 'negligencia-medica' },
  // ley-2-25-prospectos-de-beisbol
  'a-que-edad-puede-firmar-un-prospecto-con-un-equipo-de-grandes-ligas': { svc: 'deportistas-artistas' },
  'los-jugadores-de-la-dsl-cobran-sueldo': { svc: 'deportistas-artistas' },
  'soltaron-a-mi-hijo-de-la-academia-le-tocan-prestaciones': { svc: 'deportistas-artistas' },
  'cuanto-puede-cobrar-el-entrenador-o-el-representante-de-un-prospecto-de-beisbol': { svc: 'deportistas-artistas' },
  'puede-el-equipo-obligarnos-a-ir-a-un-tribunal-de-estados-unidos': { svc: 'deportistas-artistas' },
  // ley-214-cementerios
  'puedo-vender-el-espacio-que-tenemos-en-el-cementerio': { svc: 'municipal' },
  'puede-el-ayuntamiento-quitarme-la-tumba': { svc: 'municipal' },
  'cuanto-cuesta-un-espacio-en-el-cementerio-municipal': { svc: null },
  'puedo-mover-los-restos-de-mi-papa-a-otro-cementerio': { svc: 'repatriacion-restos' },
  'mi-familiar-murio-fuera-lo-puedo-enterrar-aqui': { svc: 'repatriacion-restos' },
  // ley-25-26-alertas-rd
  'cuanto-tiempo-hay-que-esperar-para-reportar-a-una-persona-desaparecida-en-rd': { svc: null },
  'a-que-numero-llamo-si-alguien-desaparece': { svc: null },
  'buscan-tambien-a-un-extranjero-desaparecido-o-a-alguien-sin-papeles': { svc: null },
  'que-hago-si-se-llevaron-a-mi-hijo-para-otro-pais': { svc: 'restitucion-menores' },
  'puedo-dar-una-pista-de-un-desaparecido-sin-que-se-sepa-quien-soy': { svc: null },
  // ley-5096-estadistica-y-censos
  'el-censo-le-pasa-mis-datos-a-impuestos-internos-o-a-migracion': { svc: 'derechos-datos' },
  'como-se-que-es-del-censo-de-verdad': { svc: null },
  'cada-cuanto-hay-censo': { svc: null },
  'me-pagan-por-ayudar-en-el-censo': { svc: null },
  'me-llego-una-carta-pidiendo-datos-de-mi-empresa-la-ignoro': { svc: 'datos-personales' },
  // ley-6200-ejercicio-de-la-ingenieria
  'como-se-si-un-ingeniero-esta-en-el-codia': { svc: null },
  'necesito-un-ingeniero-para-ampliar-mi-casa': { svc: 'licencia-construccion' },
  'que-hago-si-el-que-hizo-mi-casa-no-era-ingeniero': { svc: 'construccion' },
  'el-agrimensor-tambien-tiene-que-estar-inscrito': { svc: 'deslinde' },
  // ley-84-99-exportaciones
  'como-recupero-los-impuestos-de-aduana-si-exporto-mi-producto': { svc: 'aduanas' },
  'que-es-la-admision-temporal': { svc: 'aduanas' },
  'me-devuelven-el-itbis-si-exporto': { svc: 'aduanas' },
  'necesito-una-compania-para-exportar': { svc: 'srl' },
  'que-pasa-si-no-exporto-a-tiempo-la-mercancia-que-entre-sin-pagar': { svc: 'aduanas' },
  // ley-305-playas-y-costas
  'las-playas-en-republica-dominicana-son-publicas': { svc: null },
  'pueden-cobrarme-por-entrar-a-la-playa': { svc: null },
  'a-cuantos-metros-del-mar-puedo-construir': { svc: 'ambiental' },
  'la-regla-de-los-60-metros-vale-tambien-para-los-rios': { svc: 'ambiental' },
  // ley-311-plaguicidas
  'puedo-comprar-plaguicida-suelto-o-en-una-botella': { svc: null },
  'que-hago-si-el-vecino-fumiga-y-me-cae-el-veneno': { svc: 'vecinos' },
  'como-se-si-un-plaguicida-esta-permitido': { svc: null },
  'que-necesito-para-abrir-una-tienda-agricola-que-venda-venenos': { svc: 'agroquimicos-veterinarios' },
  // ley-318-patrimonio-cultural
  'es-legal-tener-piezas-tainas-en-la-casa': { svc: 'consulta-inicial' },
  'puedo-usar-un-detector-de-metales-en-la-playa': { svc: null },
  'me-pagan-si-entrego-una-pieza-taina': { svc: null },
  'puedo-tumbar-una-casa-antigua-para-construir-otra': { art: ['11'], svc: 'licencia-construccion', part: 'Mi casa es antigua' },
  // ley-340-09-fuegos-artificiales
  'son-legales-los-fuegos-artificiales-en-republica-dominicana': { svc: 'espectaculos-permisos' },
  'puedo-traer-fuegos-artificiales-en-la-maleta': { svc: null },
  'mi-hijo-menor-tiro-un-cohete-y-dano-un-carro-quien-paga': { svc: 'responsabilidad-civil' },
  'van-a-quitar-la-ley-de-fuegos-artificiales': { svc: null },
  // ley-60-23-bienes-incautados
  'que-es-el-incabide': { svc: 'bienes-incautados' },
  'cuanto-tarda-la-devolucion-de-un-vehiculo-incautado': { svc: 'bienes-incautados' },
  'puede-la-policia-usar-mi-carro-incautado': { svc: 'bienes-incautados' },
  'se-siguen-acumulando-los-impuestos-del-bien-incautado': { svc: 'bienes-incautados' },
  'tengo-una-hipoteca-sobre-una-casa-incautada-pierdo-mi-dinero': { svc: 'bienes-incautados' },
  // ley-716-funciones-de-los-consules
  'sirve-aqui-un-poder-hecho-en-el-consulado': { svc: 'poder' },
  'puedo-ir-a-cualquier-consulado-dominicano': { svc: 'poder' },
  'un-consul-honorario-puede-hacer-mi-poder': { svc: 'poder' },
  'mi-hermano-murio-en-otro-pais-y-dejo-cosas-alla-que-hago': { svc: 'sucesion-internacional' },
  'para-firmar-en-el-consulado-los-testigos-tienen-que-ser-dominicanos': { svc: 'firma-desde-exterior' },
  // ley-86-26-juegos-de-azar
  'que-ley-regula-las-bancas-de-loteria-en-republica-dominicana': { svc: 'banca-loteria' },
  'a-que-hora-puede-abrir-un-casino': { svc: 'licencias' },
  'puede-un-colmado-tener-una-tragamonedas': { svc: 'licencias' },
  'abrieron-una-banca-al-lado-de-la-escuela-es-legal': { svc: 'municipal' },
  'me-negaron-o-cancelaron-la-licencia-de-la-banca-puedo-reclamar': { svc: 'recurso-administrativo' },
  // ley-5933-arrendamiento-rural
  'vale-un-contrato-de-arriendo-de-finca-hecho-de-palabra': { art: ['1'], svc: 'contrato' },
  'quien-aprueba-el-arrendamiento-de-un-terreno-agricola': { art: ['1'], svc: 'agro' },
  'me-pueden-embargar-la-finca-por-una-deuda-si-vivo-de-la-agricultura': { art: ['7'], svc: 'levantamiento-embargo' },
  'perdi-la-cosecha-y-no-puedo-pagar-el-prestamo-que-hago': { art: ['7'], svc: 'deudas', part: '¿Y si no cumplo' },
  'sembrar-a-medias-necesita-contrato': { art: ['2', '1'], svc: 'contrato' },
  // ley-487-pozos-y-aguas-subterraneas
  'necesito-permiso-para-hacer-un-pozo-en-el-patio-de-mi-casa': { art: ['3', '12'], svc: 'ambiental' },
  'que-hago-si-el-pozo-del-vecino-me-dejo-sin-agua': { art: ['20'], svc: 'vecinos' },
  'puedo-vender-agua-de-mi-pozo': { art: ['6', '7'], svc: 'licencias', part: '¿Pozo ordinario' },
  'cuanto-tarda-el-permiso-para-un-pozo': { art: ['7'], svc: 'ambiental', part: 'El permiso, paso' },
  'el-dueno-del-terreno-me-puede-impedir-llegar-a-mi-pozo': { art: ['22'], svc: 'servidumbre' },
  // ley-492-ciudad-colonial
  'puedo-remodelar-mi-casa-en-la-zona-colonial': { art: ['9', '14'], svc: 'licencia-construccion' },
  'como-se-si-mi-casa-es-monumento-nacional': { art: ['7', '25'], svc: 'compraventa', part: '¿Qué lugares cuida' },
  'que-beneficios-tiene-restaurar-una-casa-colonial': { art: [], svc: 'construccion' },
  'puedo-sacar-del-pais-un-mueble-antiguo-de-mi-familia': { art: ['21', '36'], svc: 'aduanas' },
  'el-estado-me-puede-quitar-una-casa-historica': { art: ['15', '16'], svc: 'expropiacion' },
  // ley-632-arboles-en-cabeceras-de-rios
  'a-que-distancia-de-un-nacimiento-de-agua-se-puede-cortar-un-arbol': { art: ['1'], svc: 'ambiental' },
  'puedo-cortar-arboles-en-mi-propia-finca-si-ahi-nace-un-arroyo': { art: ['1'], svc: 'ambiental', part: '¿Y si el terreno' },
  'donde-denuncio-que-estan-cortando-arboles-junto-a-un-rio': { svc: 'ambiental-litigio' },
  'me-pueden-quitar-el-camion-por-cargar-madera-cortada-en-la-cabecera-de-un-rio': { art: ['2'], svc: 'defensa-penal' },
  // ley-458-ropa-usada
  'es-legal-importar-pacas-de-ropa-usada-a-republica-dominicana': { art: ['1'], svc: 'aduanas', part: '¿Qué no puede entrar' },
  'puedo-llevar-ropa-usada-en-la-maleta-a-republica-dominicana': { art: ['2'], svc: null },
  'puedo-enviar-ropa-usada-como-donacion-a-una-iglesia-o-fundacion': { art: ['1'], svc: 'aduanas', part: '¿Por qué se prohibió' },
  'aduanas-me-retuvo-ropa-usada-que-hago': { art: ['3'], svc: 'mercancia-retenida', part: '¿Qué hace Aduanas' },
  // ley-126-80-cuota-parte (all its rules stand in article 1)
  'que-es-la-cuota-parte-en-una-finca-con-riego': { art: ['1'], svc: 'agro', part: '¿Cuánto hay que' },
  'el-estado-me-puede-quitar-tierra-por-hacer-un-canal': { art: ['1'], svc: 'expropiacion', part: 'Los pasos que' },
  'puedo-vender-mi-finca-si-van-a-construir-un-canal-de-riego': { art: ['1'], svc: 'venta-bienes', part: 'Los pasos que' },
  'voy-a-comprar-una-finca-con-riego-que-papel-pido': { art: [], svc: 'due-diligence-terreno', part: 'Limpiar el canal' },
  // ley-250-84-fondo-hoteleros
  'que-es-el-fondo-de-hoteleros-y-gastronomicos-que-me-descuentan': { art: ['2', '1'], svc: 'laboral' },
  'tengo-un-restaurante-pequeno-debo-aportar-al-fondo-de-los-empleados': { art: ['1'], svc: 'auditoria-laboral' },
  'tengo-derecho-a-una-pension-por-trabajar-en-un-hotel': { art: ['3', '10'], svc: 'pension-afp', part: '¿Para qué sirve' },
  'que-pasa-con-la-pension-de-un-camarero-si-muere': { art: ['12'], svc: 'pension-afp', part: '¿Para qué sirve' },
  // ley-61-13-voluntariado
  'me-pueden-tener-trabajando-como-voluntario-sin-pagarme': { art: ['6'], svc: 'falso-independiente', part: '¿Me llaman' },
  'a-un-voluntario-le-pagan-el-pasaje-y-la-comida': { art: ['9'], svc: null, part: '¿Quién paga' },
  'me-accidente-haciendo-un-voluntariado-quien-paga-el-medico': { art: ['9'], svc: 'accidente-empleador', part: '¿Y si me lastimo' },
  'hay-que-firmar-un-contrato-para-ser-voluntario-en-una-fundacion': { art: ['11', '12'], svc: 'asfl', part: '¿Qué debe' },
  'la-organizacion-me-tiene-que-dar-una-carta-por-mis-horas-de-voluntariado': { art: ['9'], svc: null, part: null },
  'necesito-permiso-del-ayuntamiento-para-limpiar-o-pintar-un-parque-con': { art: ['17'], svc: null, part: 'Tengo' },
  // ley-21-18-estados-de-excepcion
  'quien-puede-declarar-estado-de-emergencia-en-republica-dominicana': { art: ['18', '20'], svc: null, part: '¿Quién la declara' },
  'me-pueden-meter-preso-por-salir-en-un-toque-de-queda': { art: ['11'], svc: 'habeas-corpus', part: '¿Qué me pueden' },
  'que-derechos-no-se-pueden-suspender-en-un-estado-de-emergencia': { art: ['11'], svc: 'amparo', part: '¿Qué no' },
  'cuanto-tiempo-puede-durar-un-estado-de-emergencia-en-el-pais': { art: ['21', '28'], svc: null, part: '¿Cuánto dura' },
  'puede-la-policia-entrar-a-mi-casa-sin-orden-durante-una-emergencia-nacional': { art: ['11', '12'], svc: 'abuso-policial', part: '¿Qué me pueden' },
  'me-pueden-cerrar-el-negocio-por-un-estado-de-emergencia': { art: ['10', '16'], svc: 'responsabilidad-estado', part: null },
  // ley-210-19-simbolos-patrios
  'como-se-cuelga-la-bandera-dominicana-en-una-pared': { art: ['11', '12'], svc: null, part: '¿De qué' },
  'me-ponen-multa-si-no-cuelgo-la-bandera-dominicana-el-27-de-febrero': { art: ['6'], svc: null, part: '¿Qué días' },
  'puedo-poner-la-bandera-o-el-escudo-dominicano-en-el-logo-de-mi-empresa': { art: ['24', '28'], svc: 'marca', part: '¿Puedo usarla' },
  'es-legal-vender-camisetas-y-gorras-con-la-bandera-dominicana': { art: ['24', '25'], svc: 'publicidad-imagen', part: '¿Puedo usarla' },
  'se-aplaude-el-himno-nacional-dominicano-en-un-juego-de-pelota': { art: ['34', '35'], svc: null, part: '¿Qué hago cuando' },
  'soy-extranjero-puedo-poner-la-bandera-de-mi-pais-en-mi-casa-en-republica': { art: ['8'], svc: null, part: null },
  // ley-216-11-mercados-fronterizos
  'que-necesito-para-vender-en-el-mercado-de-dajabon': { art: ['19', '20'], svc: 'vendedores-espacio-publico', part: '¿Cómo saco' },
  'que-dias-abre-el-mercado-binacional-de-dajabon': { art: ['9'], svc: null, part: '¿Dónde hay' },
  'me-quitaron-el-puesto-en-el-mercado-fronterizo-cuanto-tiempo-tengo-para-reclamar': { art: ['27', '30'], svc: 'recurso-administrativo', part: 'Me revocaron' },
  'puedo-alquilar-o-traspasar-mi-puesto-del-mercado-de-la-frontera': { art: ['22', '23', '31'], svc: 'vendedores-espacio-publico', part: '¿Por qué me' },
  'un-vendedor-haitiano-con-licencia-del-mercado-puede-ir-a-otra-ciudad-dominicana': { art: ['41'], svc: null, part: null },
  // ley-38-24-clausula-de-conciencia
  'puede-un-periodista-renunciar-y-cobrar-prestaciones-en-republica-dominicana': { art: ['5', '8'], svc: 'defensa-periodistas', part: '¿En qué casos' },
  'vendieron-el-periodico-donde-trabajo-tengo-que-seguir-con-el-nuevo-dueno': { art: ['8'], svc: 'defensa-periodistas', part: '¿En qué casos' },
  'cuanto-cobra-un-periodista-que-se-va-por-la-clausula-de-conciencia': { art: ['5', '9'], svc: 'terminacion-contrato', part: '¿Cuánto dinero' },
  'la-clausula-de-conciencia-vale-para-periodistas-de-medios-del-estado': { art: ['6', '10'], svc: 'servidor-publico', part: '¿Y si trabajo' },
  'soy-periodista-independiente-y-facturo-por-nota-tengo-clausula-de-conciencia': { art: ['4'], svc: 'falso-independiente', part: null },
  // ley-136-15-iniciativa-popular
  'puede-un-ciudadano-comun-proponer-una-ley-al-congreso-dominicano': { art: ['4', '6'], svc: null, part: '¿Quién lleva' },
  'cuantas-firmas-se-necesitan-para-presentar-una-ley-en-republica-dominicana': { art: ['6'], svc: null, part: '¿Cuántas firmas' },
  'se-puede-bajar-un-impuesto-recogiendo-firmas-en-republica-dominicana': { art: ['8'], svc: null, part: '¿De qué puede' },
  'me-piden-la-cedula-para-firmar-por-una-ley-en-la-calle-es-normal': { art: ['16'], svc: null, part: '¿Cómo se recogen' },
  'la-junta-central-electoral-no-termina-de-validar-nuestras-firmas-que-hacemos': { art: ['19'], svc: 'amparo', part: '¿Quién revisa' },
  // ley-246-17-instituto-del-cafe
  'como-me-inscribo-como-productor-de-cafe-en-republica-dominicana': { art: ['22'], svc: 'agro', part: '¿Cómo me' },
  'donde-consigo-matas-de-cafe-resistentes-a-la-roya': { art: ['6', '22'], svc: null, part: '¿Qué ayuda' },
  'hay-ayuda-para-que-un-pequeno-caficultor-consiga-un-prestamo': { art: ['6'], svc: 'agro', part: '¿Qué ayuda' },
  'que-necesito-para-vender-mi-cafe-en-fundas-con-mi-propia-marca': { art: ['6'], svc: 'registro-sanitario', part: '¿Puedo vender' },
  // ley-166-12-calidad-y-medidas
  'donde-denuncio-una-bomba-de-gasolina-que-da-menos-de-lo-que-marca': { art: ['110', '111'], svc: 'consumidor', part: '¿Me dieron' },
  'que-significan-los-sellos-azul-amarillo-y-rojo-en-las-bombas-de-gasolina': { art: ['61'], svc: null, part: '¿Me dieron' },
  'tengo-un-colmado-debo-hacer-revisar-mi-balanza': { art: ['112'], svc: 'defensa-proconsumidor', part: '¿Y la balanza' },
  'es-obligatorio-cumplir-una-norma-nordom-para-vender-un-producto': { art: ['49', '90'], svc: 'registro-industrial', part: '¿Qué es' },
  'es-legal-vender-por-libras-y-no-por-kilos-en-republica-dominicana': { art: ['69'], svc: null, part: null },
  // ley-180-01-conaleche
  'hay-prestamos-baratos-para-ganaderos-de-leche-en-republica-dominicana': { art: ['7'], svc: 'agro', part: '¿Cómo es el' },
  'cuanto-le-pueden-descontar-a-un-ganadero-por-litro-de-leche-vendido': { art: ['6'], svc: null, part: '¿Por qué me' },
  'necesito-permiso-para-vender-queso-hecho-en-casa': { art: ['3'], svc: 'fabrica-alimentos', part: 'Hago queso' },
  'como-reclamo-contra-una-regla-nueva-de-conaleche': { art: ['9', '10'], svc: 'recurso-administrativo', part: '¿Y si una' },
  // ley-199-02-bono-portuarios
  'cuanto-es-el-bono-navideno-de-los-trabajadores-portuarios': { art: ['2'], svc: null, part: '¿Cuánto dinero' },
  'en-que-fecha-pagan-el-bono-navideno-a-los-portuarios': { art: ['2'], svc: null, part: '¿Cuándo y' },
  'puede-el-sindicato-quedarse-con-parte-del-bono-navideno-de-un-portuario': { art: ['1', '2'], svc: 'sindicato-trabajadores', part: 'El sindicato' },
  'trabajo-en-el-puerto-por-dias-sin-contrato-fijo-me-toca-el-bono-navideno': { art: ['3'], svc: 'laboral', part: '¿Quién tiene' },
  'estoy-en-dos-sindicatos-portuarios-cobro-dos-veces-el-bono-navideno': { art: ['2'], svc: null, part: '¿Quién tiene' },
  // ley-454-08-inacif
  'cuanto-cuesta-un-certificado-medico-legal-en-republica-dominicana': { art: ['16'], svc: 'queja-funcionarios', part: '¿De verdad' },
  'donde-me-examina-un-medico-legista-si-me-golpearon': { art: ['13'], svc: 'victimas', part: 'Me golpearon' },
  'puedo-llevar-mi-propio-perito-a-un-juicio-si-el-inacif-se-equivoco': { art: ['11'], svc: 'segunda-opinion', part: '¿Y si no' },
  'quien-comprueba-si-una-firma-es-falsa-en-republica-dominicana': { art: ['14'], svc: 'falsificacion-firma', part: 'Falsificaron' },
  'sirve-en-un-tribunal-dominicano-una-prueba-de-adn-hecha-en-otro-pais': { art: ['11'], svc: 'pruebas-exterior', part: '¿Vale aquí' },
  // ley-110-13-chatarra-y-metales
  'que-necesito-para-poner-un-negocio-de-compra-de-chatarra-en-republica-dominicana': { art: ['6', '7'], svc: 'licencias', part: '¿Qué papeles' },
  'un-triciclero-que-recoge-hierro-viejo-necesita-permiso': { art: ['6'], svc: 'licencias', part: '¿Quién tiene' },
  'la-policia-me-retuvo-un-camion-con-chatarra-que-hago': { art: ['11'], svc: 'mercancia-retenida', part: '¿Qué papel' },
  'cuantos-anos-de-carcel-dan-por-robar-cables-de-cobre': { art: ['16'], svc: 'defensa-penal', part: '¿Qué castigos' },
  'que-me-pasa-si-compre-metal-robado-sin-saberlo': { art: ['11', '17'], svc: 'defensa-penal', part: 'Compro metal' },
  'se-puede-exportar-chatarra-desde-republica-dominicana': { art: ['12'], svc: 'comercio-internacional', part: '¿Quién tiene' },
  // ley-86-11-fondos-publicos
  'se-puede-embargar-al-estado-dominicano': { art: ['1'], svc: 'cobro-sentencia-estado', part: '¿Por qué no' },
  'como-cobro-una-sentencia-contra-un-ministerio-en-republica-dominicana': { art: ['3', '4'], svc: 'cobro-sentencia-estado', part: 'Gané el juicio' },
  'un-ayuntamiento-perdio-el-juicio-y-no-me-paga-que-hago': { art: ['4'], svc: 'cobro-sentencia-estado', part: '¿Y si la' },
  'trabajo-para-el-estado-me-pueden-dejar-sin-sueldo-por-una-deuda-de-mi': { art: ['3'], svc: 'servidor-publico', part: null },
  'le-vendi-mercancia-a-una-institucion-publica-y-dice-que-no-hay-fondos-que-hago': { art: ['5'], svc: 'ejecucion-contrato-estado', part: 'Le vendí' },
};
