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
    futurePhase: "Fase futura",
    otsFuture: "Fase futura: el sellado de tiempo con OpenTimestamps no forma parte del MVP. No se envía ninguna huella.",
    doorsTitle: "Elegí tu puerta",
    doorsLead: "Tres curiosidades distintas llegan a los mismos hitos. Podés cambiar de puerta cuando quieras.",
    modeAria: "Modo de lectura",
    modeStep: "Paso a paso",
    modeCalm: "Lectura calma",
    placement: "Chequeo de ubicación (6 preguntas, opcional)",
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
    albumLead: "Cartas 1 a 16 en esta fase. Las cartas 17 a 21 quedan para la Fase 2.",
    cardLocked: "bloqueada",
    cardReady: "lista para sellar",
    cardSealed: "sellada",
    phase2: "Fase 2",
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
    hashSeenLive: "Onboarding listo. Ya podés elegir puerta y modo.",
    cardN: "Carta {n}",
    sealedLive: "Carta {n} sellada.",
    unitComplete: "Unidad completa",
    chooseDoor: "Elegir esta puerta",
    chosenDoor: "Puerta elegida",
    certaintyAria: "Qué tan seguro estás, antes de verificar",
    resultAria: "Resultado de la verificación",
    exampleBadge: "Datos de ejemplo · Nunca ingreses tu frase real",
    noJsNote: "Sin JavaScript podés leer las unidades, las cartas y estas cuatro pantallas. El taller interactivo se activa en el navegador.",
  },
  pt: {
    notebook: "Caderno de Campo",
    kicker: "Oficina de Verificação",
    lead: "Aprenda a verificar por conta própria. Sem pontuação, sem sequências e sem pedir suas chaves.",
    beforeStart: "Antes de começar",
    reopenOnboarding: "Reler «Antes de começar»",
    screenOf: "Tela {n} de 4",
    prev: "Anterior",
    next: "Seguinte",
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
    futurePhase: "Fase futura",
    otsFuture: "Fase futura: o selo de tempo com OpenTimestamps não faz parte do MVP. Nenhuma impressão é enviada.",
    doorsTitle: "Escolha sua porta",
    doorsLead: "Três curiosidades diferentes chegam aos mesmos marcos. Você pode mudar de porta quando quiser.",
    modeAria: "Modo de leitura",
    modeStep: "Passo a passo",
    modeCalm: "Leitura calma",
    placement: "Checagem de nível (6 perguntas, opcional)",
    placementLead: "Se quiser, responda 6 perguntas para sugerir por onde começar. Você também pode começar do zero.",
    skipU0: "Começar do zero",
    locked: "bloqueado",
    lockedWhy: "Primeiro conclua «Antes de começar». O botão continua focável.",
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
    albumLead: "Cartas 1 a 16 nesta fase. As cartas 17 a 21 ficam para a Fase 2.",
    cardLocked: "bloqueada",
    cardReady: "pronta para selar",
    cardSealed: "selada",
    phase2: "Fase 2",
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
    hashSeenLive: "Onboarding pronto. Você já pode escolher porta e modo.",
    cardN: "Carta {n}",
    sealedLive: "Carta {n} selada.",
    unitComplete: "Unidade concluída",
    chooseDoor: "Escolher esta porta",
    chosenDoor: "Porta escolhida",
    certaintyAria: "O quanto você está seguro, antes de verificar",
    resultAria: "Resultado da verificação",
    exampleBadge: "Dados de exemplo · Nunca digite sua frase real",
    noJsNote: "Sem JavaScript você pode ler as unidades, as cartas e estas quatro telas. A oficina interativa ativa no navegador.",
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
    futurePhase: "Future phase",
    otsFuture: "Future phase: OpenTimestamps sealing is not part of the MVP. No fingerprint is sent.",
    doorsTitle: "Choose your door",
    doorsLead: "Three different curiosities reach the same milestones. You can change doors whenever you want.",
    modeAria: "Reading mode",
    modeStep: "Step by step",
    modeCalm: "Calm reading",
    placement: "Placement check (6 questions, optional)",
    placementLead: "If you want, answer 6 questions so we can suggest where to start. You can also start from scratch.",
    skipU0: "Start from scratch",
    locked: "locked",
    lockedWhy: "Finish “Before you start” first. The button stays focusable.",
    startZeroWhy: "The check is optional. Finish “Before you start” to unlock.",
    verify: "Verify",
    verifyNeed: "Mark the clues or an option and choose how sure you are before verifying.",
    cluesAria: "Clues to inspect",
    findings: "Sealed findings",
    constancy: "Days of constancy",
    constancyLead: "Coming back on different days adds constancy. Pausing deletes nothing and does not punish you.",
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
    albumLead: "Cards 1 to 16 in this phase. Cards 17 to 21 stay for Phase 2.",
    cardLocked: "locked",
    cardReady: "ready to seal",
    cardSealed: "sealed",
    phase2: "Phase 2",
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
    hashSeenLive: "Onboarding done. You can now choose a door and a mode.",
    cardN: "Card {n}",
    sealedLive: "Card {n} sealed.",
    unitComplete: "Unit complete",
    chooseDoor: "Choose this door",
    chosenDoor: "Chosen door",
    certaintyAria: "How sure you are, before verifying",
    resultAria: "Verification result",
    exampleBadge: "Sample data · Never enter your real phrase",
    noJsNote: "Without JavaScript you can read the units, the cards, and these four screens. The interactive workshop turns on in the browser.",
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
      title: "Fase futura",
      body: "Fase futura: el sellado de tiempo con OpenTimestamps no forma parte del MVP. En esta fase no se envía ninguna huella ni se pide un sello de tiempo.",
    },
  ],
  pt: [
    {
      title: "Antes de começar",
      body: "Este caderno é para verificar, não para acreditar. A Bitácora.btc é um mapa próprio da América Latina e um espaço para aprender. Não custodia fundos, não pede chaves e não é o BTC Map.",
    },
    {
      title: "Uma impressão que muda se uma letra muda",
      body: "O SHA-256 transforma um texto numa impressão de 64 caracteres. Se você mudar uma única letra, a impressão muda por completo. Experimente com texto inventado: nada é guardado nem enviado.",
    },
    {
      title: "O nome do arquivo leva a impressão",
      body: "Quando você baixa uma carta, o arquivo é nomeado com os primeiros 16 caracteres da impressão SHA-256. Assim você pode conferir que o arquivo é o mesmo, no seu aparelho.",
    },
    {
      title: "Fase futura",
      body: "Fase futura: o selo de tempo com OpenTimestamps não faz parte do MVP. Nesta fase nenhuma impressão é enviada e nenhum selo de tempo é pedido.",
    },
  ],
  en: [
    {
      title: "Before you start",
      body: "This notebook is for verifying, not for believing. Bitácora.btc is its own Latin America map and a place to learn. It does not hold funds, does not ask for keys, and is not BTC Map.",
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
      title: "Future phase",
      body: "Future phase: OpenTimestamps sealing is not part of the MVP. In this phase no fingerprint is sent and no timestamp is requested.",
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
