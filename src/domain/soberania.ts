import type { AppLang } from "@/lib/locale";

export type SovBlock = { title: string; body: string };

const es: { lead: string; blocks: SovBlock[] } = {
  lead: "Propuesta para acercar Bitácora.btc al arquetipo bitcoiner sin tirar la estética (blanco, naranja Bitcoin, bitcoin.org). El mapa, la historia y el QR se quedan. Se recorta dependencia, no el diseño.",
  blocks: [
    {
      title: "Qué se queda",
      body: "Tipografía, naranja Bitcoin, globo, mapa, fichas, historia, español, portugués e inglés, QR y Consciencia Bitcoin. La bitácora se ve igual.",
    },
    {
      title: "Para quien visita",
      body: "Se lee sin cuenta, sin rastreo y sin pedir identidad. No hay login.",
    },
    {
      title: "Sin custodia",
      body: "Bitácora no guarda fondos ni llaves. El aporte es en Bitcoin, con el mismo QR. El sitio no custodia.",
    },
    {
      title: "Contacto abierto",
      body: "Se puede escribir desde la página, sin crear una cuenta.",
    },
  ],
};

const en: { lead: string; blocks: SovBlock[] } = {
  lead: "A proposal to move Bitácora.btc toward the bitcoiner archetype without throwing away the look (white, Bitcoin orange, bitcoin.org). Map, history and QR stay. We cut dependence, not design.",
  blocks: [
    {
      title: "What stays",
      body: "Type, Bitcoin orange, globe, map, listings, history, Spanish, Portuguese and English, QR and Consciencia Bitcoin. The logbook looks the same.",
    },
    {
      title: "For visitors",
      body: "Read with no account, no tracking and no identity check. There is no login.",
    },
    {
      title: "No custody",
      body: "Bitácora does not hold funds or keys. Support is in Bitcoin, with the same QR. The site does not take custody.",
    },
    {
      title: "Open contact",
      body: "You can write from the page, without creating an account.",
    },
  ],
};

const pt: { lead: string; blocks: SovBlock[] } = {
  lead: "Proposta para aproximar a Bitácora.btc do arquétipo bitcoiner sem derrubar a estética (branco, laranja Bitcoin, bitcoin.org). Mapa, história e QR ficam. Cortamos a dependência, não o design.",
  blocks: [
    {
      title: "O que fica",
      body: "Tipografia, laranja Bitcoin, globo, mapa, fichas, história, espanhol, português e inglês, QR e Consciencia Bitcoin. A bitácora continua igual.",
    },
    {
      title: "Para quem visita",
      body: "Dá para ler sem conta, sem rastreamento e sem pedir identidade. Não há login.",
    },
    {
      title: "Sem custódia",
      body: "A Bitácora não guarda fundos nem chaves. O apoio é em Bitcoin, com o mesmo QR. O site não custodia.",
    },
    {
      title: "Contato aberto",
      body: "Dá para escrever pela página, sem criar uma conta.",
    },
  ],
};

export const SOBERANIA: Record<AppLang, { lead: string; blocks: SovBlock[] }> = { es, en, pt };
