import type { AppLang } from "@/lib/locale";

export const APRENDER_COPY: Record<
  AppLang,
  {
    notebook: string;
    kicker: string;
    lead: string;
    beforeStart: string;
    reopenOnboarding: string;
    screenOf: string;
    prev: string;
    next: string;
    start: string;
    close: string;
    demoLabel: string;
    demoHelp: string;
    demoChange: string;
    demoReset: string;
    demoHash: string;
    demoBefore: string;
    demoNow: string;
    demoRecalc: string;
    demoLocal: string;
    demoComputing: string;
    filePreview: string;
    futurePhase: string;
    otsFuture: string;
    otsCertTitle: string;
    otsCertLead: string;
    otsSeal: string;
    otsNotNow: string;
    otsDialogTitle: string;
    otsDialogBody: string;
    otsLegalLink: string;
    otsNeedBoth: string;
    otsDownloadJson: string;
    otsDownloadOts: string;
    otsPending: string;
    otsKeepBoth: string;
    otsVerifyLater: string;
    otsErrorRate: string;
    otsErrorDown: string;
    otsErrorNetwork: string;
    otsStampedOn: string;
    otsSuccessLive: string;
    otsNeedDownload: string;
    doorsTitle: string;
    doorsLead: string;
    modeAria: string;
    modeStep: string;
    modeCalm: string;
    placement: string;
    placementLead: string;
    skipU0: string;
    locked: string;
    lockedWhy: string;
    startZeroWhy: string;
    verify: string;
    verifyNeed: string;
    cluesAria: string;
    findings: string;
    constancy: string;
    constancyLead: string;
    reviews: string;
    reviewsEmpty: string;
    mythsEntry: string;
    albumEntry: string;
    exportJson: string;
    importJson: string;
    exportNotice: string;
    exportStay: string;
    importConfirm: string;
    importConfirmYes: string;
    importConfirmNo: string;
    wipeProgress: string;
    wipeConfirm: string;
    wipeYes: string;
    wipeNo: string;
    albumTitle: string;
    albumLead: string;
    cardLocked: string;
    cardReady: string;
    cardSealed: string;
    phase2: string;
    sealCard: string;
    downloadJpg: string;
    makePng: string;
    downloadPng: string;
    sharePng: string;
    nickLabel: string;
    nickHelp: string;
    nickEmpty: string;
    nickLong: string;
    nickWords: string;
    privacyPng: string;
    clockNote: string;
    textEquiv: string;
    downloadReady: string;
    downloadError: string;
    myth: string;
    truth: string;
    depends: string;
    mythExplain: string;
    workbench: string;
    plus: string;
    minus: string;
    u1Check: string;
    u1CheckLead: string;
    reviewNow: string;
    openDetail: string;
    whyTitle: string;
    phraseTitle: string;
    calmRead: string;
    minutes: string;
    progressSaved: string;
    needOnboarding: string;
    hashSeenLive: string;
    cardN: string;
    sealedLive: string;
    unitComplete: string;
    chooseDoor: string;
    chosenDoor: string;
    certaintyAria: string;
    resultAria: string;
    exampleBadge: string;
    noJsNote: string;
    quantumEntry: string;
    lightningEntry: string;
    walletEntry: string;
    labsTitle: string;
    labSource: string;
    labSceneOf: string;
    hashedCase: string;
    hashedLead: string;
    exposedCase: string;
    exposedLead: string;
    noPanic: string;
    lnLifecycle: string;
    lnOpen: string;
    lnUpdate: string;
    lnRoute: string;
    lnClose: string;
    lnOpenLead: string;
    lnUpdateLead: string;
    lnRouteLead: string;
    lnCloseLead: string;
    lnYou: string;
    lnBridge: string;
    lnMerchant: string;
    lnHop: string;
    lnSimulateFail: string;
    lnFailSafe: string;
    lnBefore: string;
    lnAfter: string;
    walletOnchain: string;
    walletLightning: string;
    walletSimulate: string;
    walletNeedPreset: string;
    walletNeedInvoice: string;
    walletMempool: string;
    walletConf1: string;
    walletConf6: string;
    walletSee1: string;
    walletSee6: string;
    walletPaid: string;
    walletFailed: string;
    walletReset: string;
    walletQuestions: string;
    walletNoInputs: string;
    walletFeeAria: string;
    walletPresetAria: string;
    walletInvoiceAria: string;
    walletTabAria: string;
    fxReference: string;
    statusIconOk: string;
    statusIconFail: string;
    checkAnswer: string;
    walletNeedAnswer: string;
    walletInsufficient: string;
    walletFailedLocal: string;
    walletFailedLocalLead: string;
    walletHops: string;
    feeEtaNote: string;
    confirmNote: string;
    quantumTaproot: string;
    quantumBip360: string;
    lnReserve: string;
    vbytesLabel: string;
    progressSaveFailed: string;
    labVerifyNeed: string;
    walletSimulateLightning: string;
    walletExpiry: string;
    lnCapacity: string;
    lnNodeA: string;
    lnNodeB: string;
    walletAlreadyPaid: string;
    exampleTitle: string;
    exampleWarning: string;
    fxRateLine: string;
    fxDailyBefore: string;
    fxDailyAfter: string;
    fxStaticRates: string;
    fxLoading: string;
    reviewRight: string;
    reviewWrong: string;
    correctOption: string;
    routeAria: string;
    hopNoLiquidity: string;
    hopNotSent: string;
    labLoading: string;
    findingsEmpty: string;
    techDocsLink: string;
    techDocsNote: string;
    opensNewTab: string;
    deepDiveTitle: string;
    deepDiveLang: string;
    deepDiveDoc: string;
    nextScene: string;
    cardUnlocked: string;
    seeCard: string;
    unitFinished: string;
    u1Passed: string;
    u1Almost: string;
    u1Retry: string;
    doorStart: string;
    startSuggested: string;
    constancyDays: string;
    mythOf: string;
    mythHit: string;
    mythWas: string;
    mythsDone: string;
    lnSendExample: string;
    walletWhatIf: string;
    walletWhatIfOver: string;
    walletWhatIfFee: string;
    walletWhatIfBig: string;
    walletWhatIfOverResult: string;
    walletWhatIfFeeResult: string;
    walletWhatIfBigOk: string;
    walletWhatIfBigFail: string;
    quantumTapHint: string;
    quantumRevealHidden: string;
    quantumRevealVisible: string;
    sceneLockedVisible: string;
    reviewScenes: string;
  }
> = {
  es: {
    notebook: "Cuaderno de Campo",
    kicker: "Taller de Verificación",
    lead: "Aprendé a verificar por tu cuenta. Sin puntaje, sin rachas y sin pedirte llaves.",
    beforeStart: "Antes de empezar",
    reopenOnboarding: "Releer «Antes de empezar»",
    screenOf: "Pantalla {n} de 4",
    prev: "Anterior",
    next: "Siguiente",
    start: "Entendido, empezar",
    close: "Cerrar",
    demoLabel: "Texto de prueba (inventado)",
    demoHelp: "Solo texto inventado. No escribas datos personales, frases de recuperación, claves ni contraseñas.",
    demoChange: "Cambiar una letra",
    demoReset: "Volver al ejemplo",
    demoHash: "Huella SHA-256",
    demoBefore: "Antes",
    demoNow: "Ahora",
    demoRecalc: "Huella recalculada",
    demoLocal: "Se calcula en tu dispositivo, sin servidor. Nada de lo que escribís se guarda ni se envía.",
    demoComputing: "Calculando…",
    filePreview: "Así se vería un archivo: bitacora21-07-{hash}.png",
    futurePhase: "Sello de tiempo",
    otsFuture:
      "Si querés, podés sellar tu certificado de Aprender con OpenTimestamps. Eso deja en Bitcoin una prueba pública de que tu certificado existía en esa fecha. Solo se envía una huella (hash), que no permite leer tus respuestas ni incluye tu apodo. Es opcional y te pedimos permiso antes de enviar nada. Tu progreso sigue guardado solo en tu navegador.",
    otsCertTitle: "Certificado de Aprender",
    otsCertLead: "Cuando el Cuaderno está completo, podés pedir un sello de tiempo opcional. Hacen falta el certificado (.json) y la prueba (.ots) para comprobarlo.",
    otsSeal: "Sellar",
    otsNotNow: "Ahora no",
    otsDialogTitle: "Sello de tiempo opcional",
    otsDialogBody:
      "Vas a pedir un sello de tiempo opcional. Se envía solo una huella SHA-256 derivada de tu certificado, desde nuestro servidor, a calendarios públicos de OpenTimestamps (servicios de terceros que pueden estar fuera de Uruguay). No se envían tu apodo, tus respuestas ni el certificado. La prueba queda en Bitcoin: es pública y no se puede borrar. Guardá los dos archivos que vas a descargar (.json y .ots): hacen falta para comprobar el sello y no guardamos copia.",
    otsLegalLink: "Más info en /legal",
    otsNeedBoth: "Hacen falta los dos archivos, el certificado (.json) y la prueba (.ots), para comprobar el sello.",
    otsDownloadJson: "Descargar bitacora-certificado.json",
    otsDownloadOts: "Descargar bitacora-certificado.json.ots",
    otsPending: "El sello queda pendiente hasta que se confirme en un bloque (unas horas).",
    otsKeepBoth: "Guardá los dos archivos.",
    otsVerifyLater:
      "Más adelante podés verificar o actualizar el sello en opentimestamps.org soltando los dos archivos, o con ots upgrade / ots verify.",
    otsErrorRate: "Hay demasiados pedidos de sello desde esta conexión. Probá de nuevo más tarde.",
    otsErrorDown: "No se pudo completar el sello. Probá de nuevo más tarde.",
    otsErrorNetwork: "No se pudo completar el sello. Revisá la conexión e intentá de nuevo.",
    otsStampedOn: "Sello pedido el {date}.",
    otsSuccessLive: "Sello pedido. Descargá los dos archivos.",
    otsNeedDownload: "Todavía no descargaste los dos archivos.",
    doorsTitle: "Elegí tu puerta",
    doorsLead: "Elegí qué te da más curiosidad. Te sugerimos por dónde empezar; podés recorrer todo en el orden que quieras.",
    modeAria: "Tamaño del texto",
    modeStep: "Texto normal",
    modeCalm: "Texto grande",
    placement: "Chequeo rápido para empezar (6 preguntas, opcional)",
    placementLead: "Si querés, respondé 6 preguntas para sugerirte por dónde empezar. También podés empezar de cero.",
    skipU0: "Empezar de cero",
    locked: "bloqueado",
    lockedWhy: "Primero completá «Antes de empezar». El botón sigue enfocable.",
    startZeroWhy: "El chequeo es opcional. Completá «Antes de empezar» para desbloquear.",
    verify: "Verificar",
    verifyNeed: "Marcá las pistas o una opción y elegí qué tan seguro estás antes de verificar.",
    cluesAria: "Pistas para inspeccionar",
    findings: "Hallazgos sellados",
    constancy: "Días de constancia",
    constancyLead: "Volver en días distintos suma constancia. Pausar no borra nada ni te castiga.",
    reviews: "Repasos pendientes",
    reviewsEmpty: "No hay repasos para hoy. Cuando un hallazgo venza, aparece acá.",
    mythsEntry: "Mitos y verdades",
    albumEntry: "Álbum «La Bitácora de los 21»",
    exportJson: "Exportar progreso (JSON)",
    importJson: "Importar progreso (JSON)",
    exportNotice:
      "El archivo JSON puede incluir tu apodo, fechas y horas, y huellas SHA-256. Guardalo donde solo vos lo veas. Al importar, te pedimos confirmación antes de reemplazar el progreso actual.",
    exportStay: "El archivo exportado se queda en tu dispositivo. No se envía a ningún servidor.",
    importConfirm: "Ya hay progreso en este navegador. ¿Reemplazarlo con el archivo importado?",
    importConfirmYes: "Sí, reemplazar el progreso",
    importConfirmNo: "No, conservar el progreso actual",
    wipeProgress: "Borrar mi progreso",
    wipeConfirm: "Esto borra el Cuaderno de Campo de este navegador. El repaso de 21 preguntas no se toca.",
    wipeYes: "Sí, borrar mi progreso",
    wipeNo: "Cancelar",
    albumTitle: "La Bitácora de los 21",
    albumLead: "Cartas 1 a 16 disponibles. Las cartas 17 a 21 llegan más adelante.",
    cardLocked: "bloqueada",
    cardReady: "lista para sellar",
    cardSealed: "sellada",
    phase2: "Más adelante",
    sealCard: "Sellar esta carta",
    downloadJpg: "Descargar ilustración",
    makePng: "Generar carta con apodo",
    downloadPng: "Descargar PNG generado",
    sharePng: "Compartir PNG generado",
    nickLabel: "Apodo inventado (opcional)",
    nickHelp: "Hasta 24 caracteres y 3 palabras. No uses tu nombre real si vas a compartir la imagen.",
    nickEmpty: "Podés dejar el apodo vacío o inventar uno corto.",
    nickLong: "El apodo puede tener hasta 24 caracteres.",
    nickWords: "Usá como máximo 3 palabras.",
    privacyPng: "La imagen muestra el apodo, la fecha y hora exactas. Usá un apodo inventado; no pongas tu nombre real ni datos personales.",
    clockNote: "La fecha y hora salen del reloj de este dispositivo.",
    textEquiv: "Equivalente en texto del PNG generado",
    downloadReady: "Descarga lista.",
    downloadError: "No se pudo preparar la descarga. Probá de nuevo.",
    myth: "Mito",
    truth: "Verdad",
    depends: "Depende",
    mythExplain: "Explicación verificable",
    workbench: "Mesa de prueba",
    plus: "Más",
    minus: "Menos",
    u1Check: "Chequeo de U1",
    u1CheckLead: "Cinco preguntas. Hace falta acertar 4 de 5 para sellar la carta 9.",
    reviewNow: "Repasar ahora",
    openDetail: "Abrir detalle",
    whyTitle: "Por qué importa",
    phraseTitle: "Frase de la carta",
    calmRead: "Lectura de la escena",
    minutes: "{n} min",
    progressSaved: "Progreso guardado en este navegador.",
    needOnboarding: "Completá «Antes de empezar» para usar el taller. El texto de las unidades se puede leer igual.",
    hashSeenLive: "Listo. Ya podés elegir puerta y modo.",
    cardN: "Carta {n}",
    sealedLive: "Carta {n} sellada.",
    unitComplete: "Unidad completa",
    chooseDoor: "Elegir esta puerta",
    chosenDoor: "Puerta elegida",
    certaintyAria: "Qué tan seguro estás, antes de verificar",
    resultAria: "Resultado de la verificación",
    exampleBadge: "Datos de ejemplo · Nunca ingreses tu frase real",
    noJsNote: "Sin JavaScript podés leer las unidades, las cartas y estas cuatro pantallas. El taller interactivo se activa en el navegador.",
    quantumEntry: "Riesgos de la computación cuántica",
    lightningEntry: "Lightning desde adentro",
    walletEntry: "Simulador de Wallet",
    labsTitle: "Talleres de la Fase 2",
    labSource: "Fuente: Bitcoin Optech, resistencia cuántica",
    labSceneOf: "Escena {n} de {total}",
    hashedCase: "Dirección nueva, sin gastar todavía",
    hashedLead: "Mientras no gastes desde ella, la llave pública queda oculta detrás de un hash.",
    exposedCase: "Dirección desde la que ya gastaste",
    exposedLead:
      "Al gastar, la llave pública queda visible en la cadena; si después volvés a recibir en esa dirección, esos fondos quedan expuestos.",
    noPanic: "Sin pánico · buena práctica técnica",
    lnLifecycle: "Ciclo del canal",
    lnOpen: "Abrir",
    lnUpdate: "Actualizar",
    lnRoute: "Rutear",
    lnClose: "Cerrar",
    lnOpenLead: "Una transacción en la capa base abre el canal.",
    lnUpdateLead: "Los pagos se firman fuera de cadena y mueven el saldo.",
    lnRouteLead: "Un pago puede saltar por nodos intermedios con candados con vencimiento.",
    lnCloseLead: "Otra transacción en la cadena cierra el canal y deja el saldo final anotado. Si las dos partes están de acuerdo, el cierre es inmediato. Si una cierra sola, puede haber una espera antes de usar esos fondos.",
    lnYou: "Vos",
    lnBridge: "Nodo puente",
    lnMerchant: "Comercio",
    lnHop: "Salto {n}",
    lnSimulateFail: "Probar un pago que no encuentra camino",
    lnFailSafe: "El pago falló de forma segura. No se perdieron sats.",
    lnBefore: "Antes del pago",
    lnAfter: "Después del pago",
    walletOnchain: "Capa base (on-chain)",
    walletLightning: "Lightning",
    walletSimulate: "Simular envío",
    walletNeedPreset: "Elegí un destinatario de ejemplo y una tarifa antes de simular.",
    walletNeedInvoice: "Elegí una factura de ejemplo antes de simular el pago.",
    walletMempool: "Mempool · sin confirmar",
    walletConf1: "1 confirmación",
    walletConf6: "6 confirmaciones",
    walletSee1: "Ver 1 confirmación",
    walletSee6: "Ver 6 confirmaciones",
    walletPaid: "Pago liquidado al instante",
    walletFailed: "El pago no encontró camino.",
    walletReset: "Reiniciar saldos de ejemplo",
    walletQuestions: "Preguntas de verificación",
    walletNoInputs: "Solo hay destinatarios y facturas de ejemplo. No hay campos para frases, claves ni direcciones reales.",
    walletFeeAria: "Prioridad de tarifa de ejemplo",
    walletPresetAria: "Destinatarios on-chain de ejemplo",
    walletInvoiceAria: "Facturas Lightning de ejemplo",
    walletTabAria: "Tipo de envío de ejemplo",
    fxReference: "1 ₿ = 100.000.000 sats",
    statusIconOk: "Éxito",
    statusIconFail: "Fallo seguro",
    checkAnswer: "Comprobar respuesta",
    walletNeedAnswer: "Elegí una opción antes de comprobar la respuesta.",
    walletInsufficient: "El saldo de ejemplo no alcanza para este envío y su tarifa. Probá con otro destinatario o reiniciá los saldos.",
    walletFailedLocal: "Pago no enviado",
    walletFailedLocalLead:
      "No tenés suficientes sats disponibles en tu billetera Lightning para este pago y su comisión. El pago no se envió. Tus sats siguen en tu billetera.",
    walletHops: "Saltos: {n}",
    feeEtaNote: "(ejemplo; depende de la congestión)",
    confirmNote: "1 confirmación = tu transacción entró en un bloque. Esperar 6 es una costumbre, no una regla del protocolo.",
    quantumTaproot: "Ojo: en las direcciones que empiezan con bc1p (Taproot), una llave pública ya se ve desde el principio.",
    quantumBip360: "Hay propuestas en borrador (por ejemplo BIP-360); ninguna está activada.",
    lnReserve: "El canal guarda una pequeña reserva que no podés gastar.",
    vbytesLabel: "vbytes (tamaño virtual)",
    progressSaveFailed: "No se pudo guardar el progreso en este navegador.",
    labVerifyNeed: "Elegí una opción y qué tan seguro estás antes de verificar.",
    walletSimulateLightning: "Simular pago Lightning",
    walletExpiry: "expira en {time}",
    lnCapacity: "capacidad",
    lnNodeA: "Nodo A",
    lnNodeB: "Nodo B",
    walletAlreadyPaid: "Esta factura de ejemplo ya se pagó.",
    exampleTitle: "Datos de ejemplo",
    exampleWarning: "usá solo destinatarios y facturas prearmados; nunca ingreses tu frase, claves ni direcciones reales.",
    fxRateLine: "{sats} sats = {local} · Tasa ilustrativa de ejemplo (1 ₿ = {btcLocal} · no es cotización de mercado)",
    fxDailyBefore: "Cotización de referencia aproximada del {fecha} · ",
    fxDailyAfter:
      " · se actualiza una vez por día. Solo para aprender: no es una recomendación de compra ni de venta.",
    fxStaticRates:
      "Tasa de ejemplo: hoy no pudimos obtener la cotización del día. Solo para aprender: no es una recomendación de compra ni de venta.",
    fxLoading: "Cargando cotización…",
    reviewRight: "Correcta",
    reviewWrong: "Revisá esta opción",
    correctOption: "Opción correcta",
    routeAria: "Ruta del pago de ejemplo",
    hopNoLiquidity: "No puede pasar el pago",
    hopNotSent: "No enviado",
    labLoading: "Cargando…",
    findingsEmpty: "Todavía no sellaste hallazgos. Abrí una escena y verificá tu respuesta.",
    techDocsLink: "Textos técnicos en el repositorio",
    techDocsNote: "Explicaciones más detalladas, paso a paso. Se abre en GitHub, en una pestaña nueva.",
    opensNewTab: "Se abre en una pestaña nueva",
    deepDiveTitle: "Para profundizar",
    deepDiveLang: "Idioma: {lang}",
    deepDiveDoc: "Resumen en el repositorio",
    nextScene: "Siguiente escena: {title}",
    cardUnlocked: "Se habilitó la carta {n} del álbum",
    seeCard: "Ver carta",
    unitFinished: "Terminaste U{n}",
    u1Passed: "Aprobaste: {n} de 5. Se habilitó la carta 9.",
    u1Almost: "Te faltó poco: repasá estas escenas",
    u1Retry: "Repasá estas escenas y volvé a intentar",
    doorStart: "Empezar por: {title}",
    startSuggested: "Abrir esa escena",
    constancyDays: "{n} días distintos",
    mythOf: "Mito {n} de {total}",
    mythHit: "Acertaste",
    mythWas: "Era {verdict}",
    mythsDone: "Revisaste 5 mitos",
    lnSendExample: "Enviar 15.000 sats de ejemplo",
    walletWhatIf: "¿Qué pasa si…?",
    walletWhatIfOver: "Mandar más de lo que tengo",
    walletWhatIfFee: "Elegir tarifa baja vs. alta",
    walletWhatIfBig: "Pagar la compra grande de 60.000 sats",
    walletWhatIfOverResult: "El saldo de ejemplo no alcanza. El envío no sale y tus sats de ejemplo siguen igual.",
    walletWhatIfFeeResult: "Tarifa baja: {low} sats. Tarifa alta: {high} sats. La comisión depende del tamaño, no del monto.",
    walletWhatIfBigOk: "La compra grande de ejemplo se pagó. Bajaron los sats disponibles para enviar.",
    walletWhatIfBigFail:
      "La compra grande de ejemplo no sale. No tenés suficientes sats disponibles en tu billetera Lightning para este pago y su comisión. Tus sats siguen en tu billetera.",
    quantumTapHint: "Tocá cada dirección para ver qué se ve en la cadena.",
    quantumRevealHidden: "Llave pública escondida detrás de un hash.",
    quantumRevealVisible: "Llave pública visible en la cadena.",
    sceneLockedVisible: "Completá «Antes de empezar» y el punto de partida para abrir esta escena.",
    reviewScenes: "Escenas para repasar",
  },
  pt: {
    notebook: "Caderno de Campo",
    kicker: "Oficina de Verificação",
    lead: "Aprenda a verificar por conta própria. Sem pontuação, sem sequências e sem pedir suas chaves.",
    beforeStart: "Antes de começar",
    reopenOnboarding: "Reler «Antes de começar»",
    screenOf: "Tela {n} de 4",
    prev: "Anterior",
    next: "Próximo",
    start: "Entendi, começar",
    close: "Fechar",
    demoLabel: "Texto de teste (inventado)",
    demoHelp: "Só texto inventado. Não escreva dados pessoais, frases de recuperação, chaves nem senhas.",
    demoChange: "Mudar uma letra",
    demoReset: "Voltar ao exemplo",
    demoHash: "Impressão SHA-256",
    demoBefore: "Antes",
    demoNow: "Agora",
    demoRecalc: "Impressão recalculada",
    demoLocal: "O cálculo é feito no seu aparelho, sem servidor. Nada do que você escreve é guardado ou enviado.",
    demoComputing: "Calculando…",
    filePreview: "Assim ficaria um arquivo: bitacora21-07-{hash}.png",
    futurePhase: "Selo de tempo",
    otsFuture:
      "Se quiser, você pode selar o seu certificado do Aprender com o OpenTimestamps. Isso deixa no Bitcoin uma prova pública de que o seu certificado existia naquela data. Só é enviada uma impressão (hash), que não permite ler as suas respostas nem inclui o seu apelido. É opcional e pedimos a sua permissão antes de enviar qualquer coisa. O seu progresso continua guardado só no seu navegador.",
    otsCertTitle: "Certificado do Aprender",
    otsCertLead: "Quando o Caderno está completo, você pode pedir um selo de tempo opcional. Os dois arquivos, o certificado (.json) e a prova (.ots), são necessários para verificá-lo.",
    otsSeal: "Selar",
    otsNotNow: "Agora não",
    otsDialogTitle: "Selo de tempo opcional",
    otsDialogBody:
      "Você vai pedir um selo de tempo opcional. Só é enviada uma impressão SHA-256 derivada do seu certificado, a partir do nosso servidor, a calendários públicos do OpenTimestamps (serviços de terceiros que podem estar fora do Uruguai). Não são enviados o seu apelido, as suas respostas nem o certificado. A prova fica no Bitcoin: é pública e não pode ser apagada. Guarde os dois arquivos que você vai baixar (.json e .ots): eles são necessários para verificar o selo e não guardamos cópia.",
    otsLegalLink: "Mais informações em /legal",
    otsNeedBoth: "Os dois arquivos, o certificado (.json) e a prova (.ots), são necessários para verificar o selo.",
    otsDownloadJson: "Baixar bitacora-certificado.json",
    otsDownloadOts: "Baixar bitacora-certificado.json.ots",
    otsPending: "O selo fica pendente até ser confirmado em um bloco (algumas horas).",
    otsKeepBoth: "Guarde os dois arquivos.",
    otsVerifyLater:
      "Depois você pode verificar ou atualizar o selo em opentimestamps.org soltando os dois arquivos, ou com ots upgrade / ots verify.",
    otsErrorRate: "Há pedidos demais de selo a partir desta conexão. Tente de novo mais tarde.",
    otsErrorDown: "Não foi possível concluir o selo. Tente de novo mais tarde.",
    otsErrorNetwork: "Não foi possível concluir o selo. Confira a conexão e tente de novo.",
    otsStampedOn: "Selo pedido em {date}.",
    otsSuccessLive: "Selo pedido. Baixe os dois arquivos.",
    otsNeedDownload: "Você ainda não baixou os dois arquivos.",
    doorsTitle: "Escolha sua porta",
    doorsLead: "Escolha o que mais desperta sua curiosidade. Sugerimos por onde começar; você pode percorrer tudo na ordem que quiser.",
    modeAria: "Tamanho do texto",
    modeStep: "Texto normal",
    modeCalm: "Texto grande",
    placement: "Checagem rápida para começar (6 perguntas, opcional)",
    placementLead: "Se quiser, responda 6 perguntas para sugerir por onde começar. Você também pode começar do zero.",
    skipU0: "Começar do zero",
    locked: "bloqueado",
    lockedWhy: "Primeiro conclua «Antes de começar». O botão continua podendo receber o foco.",
    startZeroWhy: "A checagem é opcional. Conclua «Antes de começar» para desbloquear.",
    verify: "Verificar",
    verifyNeed: "Marque as pistas ou uma opção e escolha o quanto você está seguro antes de verificar.",
    cluesAria: "Pistas para inspecionar",
    findings: "Achados selados",
    constancy: "Dias de constância",
    constancyLead: "Voltar em dias diferentes soma constância. Pausar não apaga nada nem pune você.",
    reviews: "Revisões pendentes",
    reviewsEmpty: "Não há revisões para hoje. Quando um achado vencer, ele aparece aqui.",
    mythsEntry: "Mitos e verdades",
    albumEntry: "Álbum «A Bitácora dos 21»",
    exportJson: "Exportar progresso (JSON)",
    importJson: "Importar progresso (JSON)",
    exportNotice:
      "O arquivo JSON pode incluir seu apelido, datas e horas, e impressões SHA-256. Guarde onde só você veja. Ao importar, pedimos confirmação antes de substituir o progresso atual.",
    exportStay: "O arquivo exportado fica no seu aparelho. Não é enviado a nenhum servidor.",
    importConfirm: "Já existe progresso neste navegador. Substituir pelo arquivo importado?",
    importConfirmYes: "Sim, substituir o progresso",
    importConfirmNo: "Não, manter o progresso atual",
    wipeProgress: "Apagar meu progresso",
    wipeConfirm: "Isso apaga o Caderno de Campo deste navegador. A revisão de 21 perguntas não é alterada.",
    wipeYes: "Sim, apagar meu progresso",
    wipeNo: "Cancelar",
    albumTitle: "A Bitácora dos 21",
    albumLead: "Cartas 1 a 16 disponíveis. As cartas 17 a 21 chegam mais adiante.",
    cardLocked: "bloqueada",
    cardReady: "pronta para selar",
    cardSealed: "selada",
    phase2: "Mais adiante",
    sealCard: "Selar esta carta",
    downloadJpg: "Baixar ilustração",
    makePng: "Gerar carta com apelido",
    downloadPng: "Baixar PNG gerado",
    sharePng: "Compartilhar PNG gerado",
    nickLabel: "Apelido inventado (opcional)",
    nickHelp: "Até 24 caracteres e 3 palavras. Não use seu nome real se for compartilhar a imagem.",
    nickEmpty: "Você pode deixar o apelido vazio ou inventar um curto.",
    nickLong: "O apelido pode ter até 24 caracteres.",
    nickWords: "Use no máximo 3 palavras.",
    privacyPng: "A imagem mostra o apelido, a data e a hora exatas. Use um apelido inventado; não coloque seu nome real nem dados pessoais.",
    clockNote: "A data e a hora vêm do relógio deste aparelho.",
    textEquiv: "Equivalente em texto do PNG gerado",
    downloadReady: "Download pronto.",
    downloadError: "Não foi possível preparar o download. Tente de novo.",
    myth: "Mito",
    truth: "Verdade",
    depends: "Depende",
    mythExplain: "Explicação verificável",
    workbench: "Mesa de teste",
    plus: "Mais",
    minus: "Menos",
    u1Check: "Checagem da U1",
    u1CheckLead: "Cinco perguntas. É preciso acertar 4 de 5 para selar a carta 9.",
    reviewNow: "Revisar agora",
    openDetail: "Abrir detalhe",
    whyTitle: "Por que importa",
    phraseTitle: "Frase da carta",
    calmRead: "Leitura da cena",
    minutes: "{n} min",
    progressSaved: "Progresso salvo neste navegador.",
    needOnboarding: "Conclua «Antes de começar» para usar a oficina. O texto das unidades pode ser lido mesmo assim.",
    hashSeenLive: "Pronto. Você já pode escolher a porta e o modo.",
    cardN: "Carta {n}",
    sealedLive: "Carta {n} selada.",
    unitComplete: "Unidade concluída",
    chooseDoor: "Escolher esta porta",
    chosenDoor: "Porta escolhida",
    certaintyAria: "O quanto você está seguro, antes de verificar",
    resultAria: "Resultado da verificação",
    exampleBadge: "Dados de exemplo · Nunca digite sua frase real",
    noJsNote: "Sem JavaScript você pode ler as unidades, as cartas e estas quatro telas. A oficina interativa é ativada no navegador.",
    quantumEntry: "Riscos da computação quântica",
    lightningEntry: "Lightning por dentro",
    walletEntry: "Simulador de Carteira",
    labsTitle: "Oficinas da Fase 2",
    labSource: "Fonte: Bitcoin Optech, resistência quântica",
    labSceneOf: "Cena {n} de {total}",
    hashedCase: "Endereço novo, ainda sem gastar",
    hashedLead: "Enquanto você não gastar a partir dele, a chave pública fica oculta atrás de um hash.",
    exposedCase: "Endereço do qual você já gastou",
    exposedLead:
      "Ao gastar, a chave pública fica visível na cadeia; se depois você receber de novo nesse endereço, esses fundos ficam expostos.",
    noPanic: "Sem pânico · boa prática técnica",
    lnLifecycle: "Ciclo do canal",
    lnOpen: "Abrir",
    lnUpdate: "Atualizar",
    lnRoute: "Rotear",
    lnClose: "Fechar",
    lnOpenLead: "Uma transação na camada base abre o canal.",
    lnUpdateLead: "Os pagamentos são assinados fora da cadeia e movem o saldo.",
    lnRouteLead: "Um pagamento pode saltar por nós intermediários com cadeados com prazo.",
    lnCloseLead: "Outra transação na cadeia fecha o canal e registra o saldo final. Se as duas partes concordam, o fechamento é imediato. Se uma fecha sozinha, pode haver uma espera antes de usar esses fundos.",
    lnYou: "Você",
    lnBridge: "Nó ponte",
    lnMerchant: "Comércio",
    lnHop: "Salto {n}",
    lnSimulateFail: "Testar um pagamento que não encontra caminho",
    lnFailSafe: "O pagamento falhou com segurança. Nenhum sat foi perdido.",
    lnBefore: "Antes do pagamento",
    lnAfter: "Depois do pagamento",
    walletOnchain: "Camada base (on-chain)",
    walletLightning: "Lightning",
    walletSimulate: "Simular envio",
    walletNeedPreset: "Escolha um destinatário de exemplo e uma taxa antes de simular.",
    walletNeedInvoice: "Escolha uma fatura de exemplo antes de simular o pagamento.",
    walletMempool: "Mempool · sem confirmação",
    walletConf1: "1 confirmação",
    walletConf6: "6 confirmações",
    walletSee1: "Ver 1 confirmação",
    walletSee6: "Ver 6 confirmações",
    walletPaid: "Pagamento liquidado na hora",
    walletFailed: "O pagamento não encontrou caminho.",
    walletReset: "Reiniciar saldos de exemplo",
    walletQuestions: "Perguntas de verificação",
    walletNoInputs: "Só há destinatários e faturas de exemplo. Não há campos para frases, chaves nem endereços reais.",
    walletFeeAria: "Prioridade de taxa de exemplo",
    walletPresetAria: "Destinatários on-chain de exemplo",
    walletInvoiceAria: "Faturas Lightning de exemplo",
    walletTabAria: "Tipo de envio de exemplo",
    fxReference: "1 ₿ = 100.000.000 sats",
    statusIconOk: "Sucesso",
    statusIconFail: "Falha segura",
    checkAnswer: "Conferir resposta",
    walletNeedAnswer: "Escolha uma opção antes de conferir a resposta.",
    walletInsufficient: "O saldo de exemplo não é suficiente para este envio e sua taxa. Tente outro destinatário ou reinicie os saldos.",
    walletFailedLocal: "Pagamento não enviado",
    walletFailedLocalLead:
      "Você não tem sats suficientes disponíveis na sua carteira Lightning para este pagamento e sua taxa. O pagamento não foi enviado. Seus sats continuam na sua carteira.",
    walletHops: "Saltos: {n}",
    feeEtaNote: "(exemplo; depende do congestionamento)",
    confirmNote: "1 confirmação = sua transação entrou em um bloco. Esperar 6 é um costume, não uma regra do protocolo.",
    quantumTaproot: "Atenção: nos endereços que começam com bc1p (Taproot), uma chave pública já aparece desde o início.",
    quantumBip360: "Há propostas em rascunho (por exemplo BIP-360); nenhuma está ativada.",
    lnReserve: "O canal guarda uma pequena reserva que você não pode gastar.",
    vbytesLabel: "vbytes (tamanho virtual)",
    progressSaveFailed: "Não foi possível salvar o progresso neste navegador.",
    labVerifyNeed: "Escolha uma opção e o quanto você está seguro antes de verificar.",
    walletSimulateLightning: "Simular pagamento Lightning",
    walletExpiry: "expira em {time}",
    lnCapacity: "capacidade",
    lnNodeA: "Nó A",
    lnNodeB: "Nó B",
    walletAlreadyPaid: "Esta fatura de exemplo já foi paga.",
    exampleTitle: "Dados de exemplo",
    exampleWarning: "use só destinatários e faturas prontos; nunca digite sua frase, chaves nem endereços reais.",
    fxRateLine: "{sats} sats = {local} · Taxa ilustrativa de exemplo (1 ₿ = {btcLocal} · não é cotação de mercado)",
    fxDailyBefore: "Cotação de referência aproximada de {fecha} · ",
    fxDailyAfter:
      " · atualiza uma vez por dia. Só para aprender: não é uma recomendação de compra nem de venda.",
    fxStaticRates:
      "Taxa de exemplo: hoje não conseguimos obter a cotação do dia. Só para aprender: não é uma recomendação de compra nem de venda.",
    fxLoading: "Carregando cotação…",
    reviewRight: "Correta",
    reviewWrong: "Revise esta opção",
    correctOption: "Opção correta",
    routeAria: "Rota do pagamento de exemplo",
    hopNoLiquidity: "Não consegue repassar o pagamento",
    hopNotSent: "Não enviado",
    labLoading: "Carregando…",
    findingsEmpty: "Você ainda não selou achados. Abra uma cena e verifique sua resposta.",
    techDocsLink: "Textos técnicos no repositório",
    techDocsNote: "Explicações mais detalhadas, passo a passo. Abre no GitHub, em uma nova aba.",
    opensNewTab: "Abre em uma nova aba",
    deepDiveTitle: "Para se aprofundar",
    deepDiveLang: "Idioma: {lang}",
    deepDiveDoc: "Resumo no repositório",
    nextScene: "Próxima cena: {title}",
    cardUnlocked: "A carta {n} do álbum foi habilitada",
    seeCard: "Ver carta",
    unitFinished: "Você terminou a U{n}",
    u1Passed: "Você passou: {n} de 5. A carta 9 foi habilitada.",
    u1Almost: "Faltou pouco: revise estas cenas",
    u1Retry: "Revise estas cenas e tente de novo",
    doorStart: "Começar por: {title}",
    startSuggested: "Abrir essa cena",
    constancyDays: "{n} dias distintos",
    mythOf: "Mito {n} de {total}",
    mythHit: "Você acertou",
    mythWas: "Era {verdict}",
    mythsDone: "Você revisou 5 mitos",
    lnSendExample: "Enviar 15.000 sats de exemplo",
    walletWhatIf: "O que acontece se…?",
    walletWhatIfOver: "Enviar mais do que eu tenho",
    walletWhatIfFee: "Escolher taxa baixa vs. alta",
    walletWhatIfBig: "Pagar a compra grande de 60.000 sats",
    walletWhatIfOverResult: "O saldo de exemplo não é suficiente. O envio não sai e seus sats de exemplo continuam iguais.",
    walletWhatIfFeeResult: "Taxa baixa: {low} sats. Taxa alta: {high} sats. A taxa depende do tamanho, não do valor.",
    walletWhatIfBigOk: "A compra grande de exemplo foi paga. Diminuíram os sats disponíveis para enviar.",
    walletWhatIfBigFail:
      "A compra grande de exemplo não sai. Você não tem sats suficientes disponíveis na sua carteira Lightning para este pagamento e sua taxa. Seus sats continuam na sua carteira.",
    quantumTapHint: "Toque em cada endereço para ver o que aparece na cadeia.",
    quantumRevealHidden: "Chave pública escondida atrás de um hash.",
    quantumRevealVisible: "Chave pública visível na cadeia.",
    sceneLockedVisible: "Conclua «Antes de começar» e o ponto de partida para abrir esta cena.",
    reviewScenes: "Cenas para revisar",
  },
  en: {
    notebook: "Field notebook",
    kicker: "Verification workshop",
    lead: "Learn to verify on your own. No score, no streaks, and no request for your keys.",
    beforeStart: "Before you start",
    reopenOnboarding: "Reread “Before you start”",
    screenOf: "Screen {n} of 4",
    prev: "Previous",
    next: "Next",
    start: "Got it, start",
    close: "Close",
    demoLabel: "Practice text (made up)",
    demoHelp: "Made-up text only. Do not type personal data, recovery phrases, keys, or passwords.",
    demoChange: "Change one letter",
    demoReset: "Back to the example",
    demoHash: "SHA-256 fingerprint",
    demoBefore: "Before",
    demoNow: "Now",
    demoRecalc: "Fingerprint recalculated",
    demoLocal: "Computed on your device, with no server. Nothing you type is saved or sent.",
    demoComputing: "Computing…",
    filePreview: "A file would look like this: bitacora21-07-{hash}.png",
    futurePhase: "Timestamp",
    otsFuture:
      "If you want, you can seal your Aprender certificate with OpenTimestamps. That leaves a public proof on Bitcoin that your certificate existed on that date. Only a fingerprint (hash) is sent, which does not let anyone read your answers and does not include your nickname. It is optional and we ask for your permission before sending anything. Your progress is still saved only in your browser.",
    otsCertTitle: "Aprender certificate",
    otsCertLead: "When the notebook is complete, you can ask for an optional timestamp. Both files, the certificate (.json) and the proof (.ots), are needed to verify it.",
    otsSeal: "Seal",
    otsNotNow: "Not now",
    otsDialogTitle: "Optional timestamp",
    otsDialogBody:
      "You are about to request an optional timestamp. Only a SHA-256 fingerprint derived from your certificate is sent, from our server, to public OpenTimestamps calendars (third-party services that may be outside Uruguay). Your nickname, your answers and the certificate are not sent. The proof stays on Bitcoin: it is public and cannot be deleted. Keep both files you will download (.json and .ots): they are needed to verify the timestamp and we keep no copy.",
    otsLegalLink: "More info in /legal",
    otsNeedBoth: "Both files, the certificate (.json) and the proof (.ots), are needed to verify the timestamp.",
    otsDownloadJson: "Download bitacora-certificado.json",
    otsDownloadOts: "Download bitacora-certificado.json.ots",
    otsPending: "The timestamp stays pending until it is confirmed in a block (a few hours).",
    otsKeepBoth: "Keep both files.",
    otsVerifyLater:
      "Later you can verify or upgrade the timestamp at opentimestamps.org by dropping both files, or with ots upgrade / ots verify.",
    otsErrorRate: "There are too many timestamp requests from this connection. Try again later.",
    otsErrorDown: "The timestamp could not be completed. Try again later.",
    otsErrorNetwork: "The timestamp could not be completed. Check the connection and try again.",
    otsStampedOn: "Timestamp requested on {date}.",
    otsSuccessLive: "Timestamp requested. Download both files.",
    otsNeedDownload: "You haven't downloaded both files yet.",
    doorsTitle: "Choose your door",
    doorsLead: "Pick what you're most curious about. We'll suggest where to start; you can go through everything in any order.",
    modeAria: "Text size",
    modeStep: "Normal text",
    modeCalm: "Large text",
    placement: "Quick check to get started (6 questions, optional)",
    placementLead: "If you want, answer 6 questions so we can suggest where to start. You can also start from scratch.",
    skipU0: "Start from scratch",
    locked: "locked",
    lockedWhy: "Finish “Before you start” first. The button stays focusable.",
    startZeroWhy: "The check is optional. Finish “Before you start” to unlock.",
    verify: "Verify",
    verifyNeed: "Mark the clues or an option and choose how sure you are before verifying.",
    cluesAria: "Clues to inspect",
    findings: "Sealed findings",
    constancy: "Days of consistency",
    constancyLead: "Coming back on different days builds consistency. Pausing deletes nothing and does not punish you.",
    reviews: "Reviews due",
    reviewsEmpty: "No reviews are due today. When a finding is due, it appears here.",
    mythsEntry: "Myths and facts",
    albumEntry: "Album “The 21-card logbook”",
    exportJson: "Export progress (JSON)",
    importJson: "Import progress (JSON)",
    exportNotice:
      "The JSON file may include your nickname, dates and times, and SHA-256 fingerprints. Keep it where only you can see it. On import, we ask for confirmation before replacing current progress.",
    exportStay: "The exported file stays on your device. It is not sent to any server.",
    importConfirm: "This browser already has progress. Replace it with the imported file?",
    importConfirmYes: "Yes, replace the progress",
    importConfirmNo: "No, keep the current progress",
    wipeProgress: "Delete my progress",
    wipeConfirm: "This deletes the Field notebook in this browser. The 21-question review is left alone.",
    wipeYes: "Yes, delete my progress",
    wipeNo: "Cancel",
    albumTitle: "The 21-card logbook",
    albumLead: "Cards 1 to 16 are available. Cards 17 to 21 come later.",
    cardLocked: "locked",
    cardReady: "ready to seal",
    cardSealed: "sealed",
    phase2: "Coming later",
    sealCard: "Seal this card",
    downloadJpg: "Download illustration",
    makePng: "Generate card with nickname",
    downloadPng: "Download generated PNG",
    sharePng: "Share generated PNG",
    nickLabel: "Made-up nickname (optional)",
    nickHelp: "Up to 24 characters and 3 words. Do not use your real name if you will share the image.",
    nickEmpty: "You can leave the nickname empty or invent a short one.",
    nickLong: "The nickname can be up to 24 characters.",
    nickWords: "Use at most 3 words.",
    privacyPng: "The image shows the nickname and the exact date and time. Use a made-up nickname; do not put your real name or personal data.",
    clockNote: "The date and time come from this device’s clock.",
    textEquiv: "Text equivalent of the generated PNG",
    downloadReady: "Download ready.",
    downloadError: "The download could not be prepared. Try again.",
    myth: "Myth",
    truth: "Fact",
    depends: "It depends",
    mythExplain: "Verifiable explanation",
    workbench: "Workbench",
    plus: "More",
    minus: "Less",
    u1Check: "U1 check",
    u1CheckLead: "Five questions. You need 4 of 5 to seal card 9.",
    reviewNow: "Review now",
    openDetail: "Open detail",
    whyTitle: "Why it matters",
    phraseTitle: "Card phrase",
    calmRead: "Scene reading",
    minutes: "{n} min",
    progressSaved: "Progress saved in this browser.",
    needOnboarding: "Finish “Before you start” to use the workshop. You can still read the unit text.",
    hashSeenLive: "Done. You can now choose a door and a mode.",
    cardN: "Card {n}",
    sealedLive: "Card {n} sealed.",
    unitComplete: "Unit complete",
    chooseDoor: "Choose this door",
    chosenDoor: "Chosen door",
    certaintyAria: "How sure you are, before verifying",
    resultAria: "Verification result",
    exampleBadge: "Example data · Never enter your real phrase",
    noJsNote: "Without JavaScript you can read the units, the cards, and these four screens. The interactive workshop turns on in the browser.",
    quantumEntry: "Quantum computing risks",
    lightningEntry: "Lightning from the inside",
    walletEntry: "Wallet simulator",
    labsTitle: "Phase 2 workshops",
    labSource: "Source: Bitcoin Optech, quantum resistance",
    labSceneOf: "Scene {n} of {total}",
    hashedCase: "Fresh address, not yet spent",
    hashedLead: "Until you spend from it, the public key stays hidden behind a hash.",
    exposedCase: "Address you already spent from",
    exposedLead:
      "After a spend, the public key is visible on-chain; if you later receive again to that address, those funds are exposed.",
    noPanic: "No panic · a sound technical practice",
    lnLifecycle: "Channel lifecycle",
    lnOpen: "Open",
    lnUpdate: "Update",
    lnRoute: "Route",
    lnClose: "Close",
    lnOpenLead: "One base-layer transaction opens the channel.",
    lnUpdateLead: "Payments are signed off-chain and move the balance.",
    lnRouteLead: "A payment can hop through intermediate nodes with locks that expire.",
    lnCloseLead: "Another on-chain transaction closes the channel and records the final balance. If both parties agree, closing is immediate. If one closes alone, there may be a wait before those funds can be used.",
    lnYou: "You",
    lnBridge: "Bridge node",
    lnMerchant: "Merchant",
    lnHop: "Hop {n}",
    lnSimulateFail: "Try a payment that can't find a way through",
    lnFailSafe: "The payment failed safely. No sats were lost.",
    lnBefore: "Before the payment",
    lnAfter: "After the payment",
    walletOnchain: "Base layer (on-chain)",
    walletLightning: "Lightning",
    walletSimulate: "Simulate send",
    walletNeedPreset: "Choose an example recipient and a fee before simulating.",
    walletNeedInvoice: "Choose an example invoice before simulating the payment.",
    walletMempool: "Mempool · unconfirmed",
    walletConf1: "1 confirmation",
    walletConf6: "6 confirmations",
    walletSee1: "See 1 confirmation",
    walletSee6: "See 6 confirmations",
    walletPaid: "Payment settled instantly",
    walletFailed: "The payment couldn't find a way through.",
    walletReset: "Reset example balances",
    walletQuestions: "Verification questions",
    walletNoInputs: "Only example recipients and invoices are shown. There are no fields for phrases, keys, or real addresses.",
    walletFeeAria: "Example fee priority",
    walletPresetAria: "Example on-chain recipients",
    walletInvoiceAria: "Example Lightning invoices",
    walletTabAria: "Example send type",
    fxReference: "1 ₿ = 100,000,000 sats",
    statusIconOk: "Success",
    statusIconFail: "Safe failure",
    checkAnswer: "Check answer",
    walletNeedAnswer: "Choose an option before checking the answer.",
    walletInsufficient: "The example balance isn't enough for this send and its fee. Try another recipient or reset the example balances.",
    walletFailedLocal: "Payment not sent",
    walletFailedLocalLead:
      "You don't have enough sats available in your Lightning wallet for this payment and its fee. The payment was not sent. Your sats are still in your wallet.",
    walletHops: "Hops: {n}",
    feeEtaNote: "(example; depends on congestion)",
    confirmNote: "1 confirmation = your transaction entered a block. Waiting for 6 is a custom, not a protocol rule.",
    quantumTaproot: "Note: on addresses that start with bc1p (Taproot), a public key is already visible from the start.",
    quantumBip360: "There are draft proposals (for example BIP-360); none is activated.",
    lnReserve: "The channel keeps a small reserve that you cannot spend.",
    vbytesLabel: "vbytes (virtual size)",
    progressSaveFailed: "Progress could not be saved in this browser.",
    labVerifyNeed: "Choose an option and how sure you are before verifying.",
    walletSimulateLightning: "Simulate Lightning payment",
    walletExpiry: "expires in {time}",
    lnCapacity: "capacity",
    lnNodeA: "Node A",
    lnNodeB: "Node B",
    walletAlreadyPaid: "This example invoice was already paid.",
    exampleTitle: "Example data",
    exampleWarning: "use only the prepared recipients and invoices; never enter your phrase, keys, or real addresses.",
    fxRateLine: "{sats} sats = {local} · Illustrative example rate (1 ₿ = {btcLocal} · not a market quote)",
    fxDailyBefore: "Approximate reference quote from {fecha} · ",
    fxDailyAfter:
      " · updates once a day. For learning only: it is not a buy or sell recommendation.",
    fxStaticRates:
      "Example rate: we could not get today's quote. For learning only: it is not a buy or sell recommendation.",
    fxLoading: "Loading quote…",
    reviewRight: "Correct",
    reviewWrong: "Review this option",
    correctOption: "Correct option",
    routeAria: "Example payment route",
    hopNoLiquidity: "Can't pass the payment along",
    hopNotSent: "Not sent",
    labLoading: "Loading…",
    findingsEmpty: "You haven't sealed any findings yet. Open a scene and verify your answer.",
    techDocsLink: "Technical texts in the repository",
    techDocsNote: "More detailed, step-by-step explanations. Opens on GitHub in a new tab.",
    opensNewTab: "Opens in a new tab",
    deepDiveTitle: "Go deeper",
    deepDiveLang: "Language: {lang}",
    deepDiveDoc: "Summary in the repository",
    nextScene: "Next scene: {title}",
    cardUnlocked: "Album card {n} is now available",
    seeCard: "See card",
    unitFinished: "You finished U{n}",
    u1Passed: "You passed: {n} of 5. Card 9 is now available.",
    u1Almost: "Almost: review these scenes",
    u1Retry: "Review these scenes and try again",
    doorStart: "Start with: {title}",
    startSuggested: "Open that scene",
    constancyDays: "{n} different days",
    mythOf: "Myth {n} of {total}",
    mythHit: "You got it",
    mythWas: "It was {verdict}",
    mythsDone: "You reviewed 5 myths",
    lnSendExample: "Send 15,000 example sats",
    walletWhatIf: "What if…?",
    walletWhatIfOver: "Send more than I have",
    walletWhatIfFee: "Choose a low vs. high fee",
    walletWhatIfBig: "Pay the 60,000-sat big purchase",
    walletWhatIfOverResult: "The example balance is not enough. The send does not go out, and your example sats stay the same.",
    walletWhatIfFeeResult: "Low fee: {low} sats. High fee: {high} sats. The fee depends on size, not on the amount.",
    walletWhatIfBigOk: "The example big purchase was paid. The sats available to send went down.",
    walletWhatIfBigFail:
      "The example big purchase does not go through. You don't have enough sats available in your Lightning wallet for this payment and its fee. Your sats are still in your wallet.",
    quantumTapHint: "Tap each address to see what shows on the chain.",
    quantumRevealHidden: "Public key hidden behind a hash.",
    quantumRevealVisible: "Public key visible on the chain.",
    sceneLockedVisible: "Finish “Before you start” and the starting point to open this scene.",
    reviewScenes: "Scenes to review",
  },
};

export const ONBOARDING_SCREENS: Record<
  AppLang,
  { title: string; body: string }[]
> = {
  es: [
    {
      title: "Antes de empezar",
      body: "Este cuaderno es para verificar, no para creer. Bitácora.btc es un mapa propio de Latinoamérica y un espacio para aprender. No custodia fondos, no pide llaves y no es BTC Map.",
    },
    {
      title: "Una huella que cambia si cambia una letra",
      body: "SHA-256 convierte un texto en una huella de 64 caracteres. Si cambiás una sola letra, la huella cambia por completo. Probá con texto inventado: nada se guarda ni se envía.",
    },
    {
      title: "El nombre del archivo lleva la huella",
      body: "Cuando descargás una carta, el archivo se nombra con los primeros 16 caracteres de su huella SHA-256. Así podés comprobar que el archivo es el mismo, en tu dispositivo.",
    },
    {
      title: "Sello de tiempo",
      body: "Si querés, podés sellar tu certificado de Aprender con OpenTimestamps. Eso deja en Bitcoin una prueba pública de que tu certificado existía en esa fecha. Solo se envía una huella (hash), que no permite leer tus respuestas ni incluye tu apodo. Es opcional y te pedimos permiso antes de enviar nada. Tu progreso sigue guardado solo en tu navegador.",
    },
  ],
  pt: [
    {
      title: "Antes de começar",
      body: "Este caderno é para verificar, não para acreditar. A Bitácora.btc é um mapa próprio da América Latina e um espaço para aprender. Não faz custódia de fundos, não pede chaves e não é o BTC Map.",
    },
    {
      title: "Uma impressão que muda se uma letra muda",
      body: "O SHA-256 transforma um texto em uma impressão de 64 caracteres. Se você mudar uma única letra, a impressão muda por completo. Experimente com texto inventado: nada é guardado nem enviado.",
    },
    {
      title: "O nome do arquivo leva a impressão",
      body: "Quando você baixa uma carta, o arquivo é nomeado com os primeiros 16 caracteres da impressão SHA-256. Assim você pode conferir que o arquivo é o mesmo, no seu aparelho.",
    },
    {
      title: "Selo de tempo",
      body: "Se quiser, você pode selar o seu certificado do Aprender com o OpenTimestamps. Isso deixa no Bitcoin uma prova pública de que o seu certificado existia naquela data. Só é enviada uma impressão (hash), que não permite ler as suas respostas nem inclui o seu apelido. É opcional e pedimos a sua permissão antes de enviar qualquer coisa. O seu progresso continua guardado só no seu navegador.",
    },
  ],
  en: [
    {
      title: "Before you start",
      body: "This notebook is for verifying, not for believing. Bitácora.btc is its own map of Latin America and a place to learn. It does not hold funds, does not ask for keys, and is not BTC Map.",
    },
    {
      title: "A fingerprint that changes if one letter changes",
      body: "SHA-256 turns text into a 64-character fingerprint. Change a single letter and the fingerprint changes completely. Try made-up text: nothing is saved or sent.",
    },
    {
      title: "The filename carries the fingerprint",
      body: "When you download a card, the file is named with the first 16 characters of its SHA-256 fingerprint. You can check that the file is the same, on your device.",
    },
    {
      title: "Timestamp",
      body: "If you want, you can seal your Aprender certificate with OpenTimestamps. That leaves a public proof on Bitcoin that your certificate existed on that date. Only a fingerprint (hash) is sent, which does not let anyone read your answers and does not include your nickname. It is optional and we ask for your permission before sending anything. Your progress is still saved only in your browser.",
    },
  ],
};

export function tCopy(lang: AppLang, key: keyof (typeof APRENDER_COPY)["es"], vars?: Record<string, string | number>) {
  let s = APRENDER_COPY[lang][key] || APRENDER_COPY.es[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}
