/**
 * Evento destacado de Comunidad.
 * Para rotarlo alcanza con este archivo y las imágenes en `public/eventos/`.
 *
 * `endsAt` es el instante en que el banner se oculta. Lleva zona explícita
 * (`Z` o `±hh:mm`). Si no hay hora de cierre, usá las 00:00 del día siguiente
 * en la zona del lugar. El banner muestra el que cierra antes y todavía no cerró.
 * Dejá los eventos viejos: así no se pisa uno que sigue vigente.
 *
 * `windows`, si está, son los tramos en los que la tarjeta puede verse.
 * Cada tramo es [startsAt, endsAt): entra en el inicio y sale en el cierre.
 * Sin `windows`, sigue vigente hasta `endsAt`, como antes. Entre las que
 * están en un tramo (o vigentes), se muestra la que cierra antes. Así una
 * tarjeta puede ceder un día y volver, sin duplicar el evento.
 * `startsAt` del evento es la hora que se lee en la tarjeta, no el inicio del tramo.
 * `whenLine`, si está, reemplaza esa hora: un rango de días, o un horario sin publicar.
 *
 * `links` es opcional. Solo https, sin parámetros de seguimiento (utm, fbclid, gclid).
 * La imagen vive en este repo (`/eventos/…`). No se carga nada del sitio del organizador.
 * `lang` es el idioma del nombre del evento (`es`, `en` o `pt`). Si la página está
 * en otro idioma, ese nombre se marca con `lang` (WCAG 3.1.2).
 * `credit` no es un patrocinio ni un aval. Tres casos:
 * - `{ kind: "organizer", artist, source }`: el afiche lo hizo el organizador.
 *   Se lee «Arte: {artist}».
 * - `{ kind: "bitacora", identity, source }`: el diseño es de Bitácora BTC y usa
 *   la identidad visual de `identity`. No atribuye la pieza al organizador.
 *   Se lee «Diseño: Bitácora BTC, con la identidad visual de {identity}».
 * `source` es la ficha oficial, https, sin seguimiento. Se muestra como texto.
 * - `{ kind: "image", artist, source }`: la foto es del organizador. Se lee
 *   «Imagen: {artist} (host y ruta de source)». No es un aval.
 * Imagen nueva: 1200×630, AVIF + WebP + PNG de respaldo. `src` es el respaldo.
 * Una tapa cuadrada puede ir a 640 px si el archivo original es cuadrado.
 *
 * `variant: "special"` no entra en la rotación. Se muestra arriba, aparte,
 * mientras no haya pasado `endsAt`. El destacado común sigue su turno.
 */

export type EventLang = "es" | "en" | "pt";

export type LangText = {
  readonly es: string;
  readonly en: string;
  readonly pt: string;
};

export type FeaturedImage = {
  readonly src: string;
  readonly avif?: string;
  readonly webp?: string;
  readonly width: number;
  readonly height: number;
};

export type FeaturedLinks = {
  readonly event?: string;
  readonly tickets?: string;
  readonly agenda?: string;
};

export type FeaturedCredit =
  | {
      readonly kind: "organizer";
      /** Quién hizo el afiche oficial. */
      readonly artist: string;
      readonly source: string;
    }
  | {
      readonly kind: "bitacora";
      /** De quién es la identidad visual. No es el autor de la pieza. */
      readonly identity: string;
      readonly source: string;
    }
  | {
      readonly kind: "image";
      /** De quién es la foto oficial. */
      readonly artist: string;
      readonly source: string;
    };

export type FeaturedCtaLabel = {
  readonly short: LangText;
  readonly full: LangText;
};

export type FeaturedWindow = {
  /** Entra en este instante. Zona explícita. */
  readonly startsAt: string;
  /** Sale en este instante. Zona explícita. */
  readonly endsAt: string;
};

export type FeaturedEvent = {
  readonly id: string;
  readonly endsAt: string;
  readonly startsAt?: string;
  /** Tramos de visibilidad. Si está, `endsAt` del evento es el cierre del último tramo. */
  readonly windows?: readonly FeaturedWindow[];
  /** Reemplaza la hora compacta en la línea de fecha. */
  readonly whenLine?: LangText;
  readonly title: LangText;
  readonly where?: LangText;
  /** Lugar corto para la línea bajo el afiche. La dirección larga queda en `where` y en el alt. */
  readonly place?: LangText;
  readonly note?: LangText;
  readonly lang: EventLang;
  readonly alt: LangText;
  readonly credit: FeaturedCredit;
  readonly accent: string;
  readonly ink: string;
  readonly image: FeaturedImage;
  readonly links?: FeaturedLinks;
  /** `special` se pinta arriba y no ocupa el turno del destacado común. */
  readonly variant?: "special";
  readonly hosts?: LangText;
  /** Texto corto de agenda. No es un enlace. */
  readonly program?: LangText;
  readonly cta?: {
    readonly event?: FeaturedCtaLabel;
    readonly tickets?: FeaturedCtaLabel;
    readonly agenda?: FeaturedCtaLabel;
  };
};

const BA = "Villanueva 1367, CABA, Argentina";

export const FEATURED_EVENTS: readonly FeaturedEvent[] = [
  {
    id: "labitconf-2026",
    lang: "es",
    endsAt: "2026-11-01T00:00:00Z",
    title: {
      es: "LABITCONF 26 HODL",
      en: "LABITCONF 26 HODL",
      pt: "LABITCONF 26 HODL",
    },
    alt: {
      es: "LABITCONF 26 HODL — 30 y 31 de octubre, Costa Salguero, Buenos Aires",
      en: "LABITCONF 26 HODL — October 30–31, Costa Salguero, Buenos Aires",
      pt: "LABITCONF 26 HODL — 30 e 31 de outubro, Costa Salguero, Buenos Aires",
    },
    credit: { kind: "organizer", artist: "LABITCONF", source: "https://www.labitconf.com/" },
    accent: "#ABF760",
    ink: "#171616",
    image: { src: "/labitconf-hodl.jpg", width: 1600, height: 592 },
    links: {
      event: "https://www.labitconf.com/",
      agenda: "https://www.labitconf.com/agenda",
      tickets: "https://www.labitconf.com/",
    },
  },
  {
    id: "bitcoin-historico-2026",
    lang: "es",
    endsAt: "2026-11-11T00:00:00Z",
    title: {
      es: "Bitcoin Histórico",
      en: "Bitcoin Histórico",
      pt: "Bitcoin Histórico",
    },
    alt: {
      es: "Bitcoin Histórico — 11 y 12 de noviembre, San Salvador",
      en: "Bitcoin Histórico — November 11–12, San Salvador",
      pt: "Bitcoin Histórico — 11 e 12 de novembro, San Salvador",
    },
    credit: {
      kind: "organizer",
      artist: "Bitcoin Histórico",
      source: "https://bitcoinhistorico.com/",
    },
    accent: "#EFBC53",
    ink: "#120C08",
    image: { src: "/eventos/bitcoin-historico.jpg", width: 1024, height: 576 },
    links: {
      event: "https://bitcoinhistorico.com/",
      tickets: "https://bitcoinhistorico.com/#tickets",
    },
  },
  {
    id: "bitcoin-beach-2026",
    lang: "en",
    endsAt: "2026-11-22T00:00:00Z",
    title: {
      es: "Bitcoin Beach",
      en: "Bitcoin Beach",
      pt: "Bitcoin Beach",
    },
    where: {
      es: "El Zonte, El Salvador",
      en: "El Zonte, El Salvador",
      pt: "El Zonte, El Salvador",
    },
    alt: {
      es: "Global Bitcoin Circular, 19 y 20 de noviembre, y Festival Bitcoin Beach, 21 y 22, en El Zonte",
      en: "Global Bitcoin Circular, November 19–20, and Bitcoin Beach Festival, November 21–22, in El Zonte",
      pt: "Global Bitcoin Circular, 19 e 20 de novembro, e Festival Bitcoin Beach, 21 e 22, em El Zonte",
    },
    credit: { kind: "organizer", artist: "Bitcoin Beach", source: "https://www.bitcoinbeach.com/" },
    accent: "#FE6A00",
    ink: "#101820",
    image: { src: "/eventos/beach-summit.jpg", width: 931, height: 518 },
    links: {
      event: "https://www.bitcoinbeach.com/",
    },
  },
  {
    id: "sovereign-2026",
    lang: "en",
    endsAt: "2026-11-24T00:00:00Z",
    title: {
      es: "Sovereign Conference",
      en: "Sovereign Conference",
      pt: "Sovereign Conference",
    },
    place: { es: "Asunción", en: "Asunción", pt: "Assunção" },
    alt: {
      es: "Sovereign Conference, 22 de noviembre de 2026, Espacio Mburucuyá, Asunción",
      en: "Sovereign Conference, November 22, 2026, Espacio Mburucuyá, Asunción",
      pt: "Sovereign Conference, 22 de novembro de 2026, Espacio Mburucuyá, Assunção",
    },
    credit: {
      kind: "organizer",
      artist: "Sovereign Conference",
      source: "https://sovereign-conference.com/es/",
    },
    accent: "#f7931a",
    ink: "#0b0b0b",
    image: { src: "/favicon.svg", width: 32, height: 32 },
    links: {
      event: "https://sovereign-conference.com/es/",
      agenda: "https://sovereign-conference.com/es/#program",
      tickets: "https://www.satlantis.io/embed/events/1002890/tickets",
    },
  },
  {
    id: "la-crypta-cowork-2026-11-24",
    lang: "es",
    startsAt: "2026-11-24T11:59:00-03:00",
    // No se publicó hora de cierre. Se oculta al empezar el 25 en Buenos Aires.
    endsAt: "2026-11-25T00:00:00-03:00",
    title: {
      es: "Coworking en La Crypta",
      en: "Coworking en La Crypta",
      pt: "Coworking en La Crypta",
    },
    where: { es: BA, en: BA, pt: BA },
    place: { es: "CABA", en: "CABA", pt: "CABA" },
    note: {
      es: "Desde 2.100 sats por Lightning. Cupo: 20 personas.",
      en: "From 2,100 sats over Lightning. Capacity: 20.",
      pt: "A partir de 2.100 sats por Lightning. Vagas: 20.",
    },
    alt: {
      es: "Afiche de Coworking en La Crypta. Martes 24 de noviembre de 2026, 11:59, Villanueva 1367, Buenos Aires. Bitcoin, comunidad, desde 2.100 sats.",
      en: "Poster for Coworking en La Crypta. Tuesday 24 November 2026, 11:59, Villanueva 1367, Buenos Aires. Bitcoin, community, from 2,100 sats.",
      pt: "Cartaz de Coworking en La Crypta. Terça 24 de novembro de 2026, 11:59, Villanueva 1367, Buenos Aires. Bitcoin, comunidade, a partir de 2.100 sats.",
    },
    credit: {
      kind: "bitacora",
      identity: "La Crypta",
      source: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-11-24",
    },
    accent: "#C4E828",
    ink: "#141414",
    image: {
      src: "/eventos/la-crypta-cowork-2026-11-24.png",
      avif: "/eventos/la-crypta-cowork-2026-11-24.avif",
      webp: "/eventos/la-crypta-cowork-2026-11-24.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-11-24",
      tickets: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-11-24#reservar",
    },
  },
  {
    id: "bitdevs-bh-2026-11-25",
    lang: "pt",
    startsAt: "2026-11-25T19:00:00-03:00",
    endsAt: "2026-11-25T21:00:00-03:00",
    title: {
      es: "31º BitDevs BH",
      en: "31º BitDevs BH",
      pt: "31º BitDevs BH",
    },
    where: {
      es: "Sala 1030, Escola de Engenharia da UFMG, Rua Reitor Pires Albuquerque, 100, Belo Horizonte, Brasil",
      en: "Room 1030, Escola de Engenharia da UFMG, Rua Reitor Pires Albuquerque, 100, Belo Horizonte, Brazil",
      pt: "Sala 1030, Escola de Engenharia da UFMG, Rua Reitor Pires Albuquerque, 100, Belo Horizonte, Brasil",
    },
    place: { es: "Belo Horizonte", en: "Belo Horizonte", pt: "Belo Horizonte" },
    alt: {
      es: "Afiche de 31º BitDevs BH, seminario socrático. Miércoles 25 de noviembre de 2026, 19:00 a 21:00, Sala 1030 de la Escola de Engenharia da UFMG, Belo Horizonte.",
      en: "Poster for 31º BitDevs BH, a Socratic seminar. Wednesday 25 November 2026, 19:00–21:00, Room 1030 at Escola de Engenharia da UFMG, Belo Horizonte.",
      pt: "Cartaz do 31º BitDevs BH, seminário socrático. Quarta 25 de novembro de 2026, 19:00 às 21:00, Sala 1030 da Escola de Engenharia da UFMG, Belo Horizonte.",
    },
    credit: {
      kind: "bitacora",
      identity: "Belo Horizonte BitDevs",
      source: "https://bhbitdevs.org/",
    },
    accent: "#ff9900",
    ink: "#333333",
    image: {
      src: "/eventos/bitdevs-bh-2026-11-25-wide.png",
      avif: "/eventos/bitdevs-bh-2026-11-25-wide.avif",
      webp: "/eventos/bitdevs-bh-2026-11-25-wide.webp",
      width: 1200,
      height: 300,
    },
    links: {
      event: "https://www.meetup.com/pt-br/belo-horizonte-bitdevs/events/317255330/",
    },
  },
  {
    id: "bitdevs-sp-2026-11-26",
    lang: "pt",
    // La ficha publica el día y la casa (Vinteum), no la hora. Se oculta al empezar el 27 en São Paulo.
    endsAt: "2026-11-27T00:00:00-03:00",
    title: {
      es: "Seminário Socrático 050",
      en: "Seminário Socrático 050",
      pt: "Seminário Socrático 050",
    },
    where: {
      es: "Vinteum, São Paulo, Brasil",
      en: "Vinteum, São Paulo, Brazil",
      pt: "Vinteum, São Paulo, Brasil",
    },
    place: { es: "São Paulo", en: "São Paulo", pt: "São Paulo" },
    alt: {
      es: "Afiche de Seminário Socrático 050 de São Paulo BitDevs. Jueves 26 de noviembre de 2026, en Vinteum, São Paulo.",
      en: "Poster for Seminário Socrático 050 by São Paulo BitDevs. Thursday 26 November 2026, at Vinteum, São Paulo.",
      pt: "Cartaz do Seminário Socrático 050 de São Paulo BitDevs. Quinta 26 de novembro de 2026, na Vinteum, em São Paulo.",
    },
    credit: {
      kind: "bitacora",
      identity: "São Paulo BitDevs",
      source: "https://saopaulobitdevs.org/2026-11-26-socratic-seminar-050",
    },
    accent: "#ff9900",
    ink: "#333333",
    image: {
      src: "/eventos/bitdevs-sp-2026-11-26-wide.png",
      avif: "/eventos/bitdevs-sp-2026-11-26-wide.avif",
      webp: "/eventos/bitdevs-sp-2026-11-26-wide.webp",
      width: 1200,
      height: 300,
    },
    links: {
      event: "https://saopaulobitdevs.org/2026-11-26-socratic-seminar-050",
    },
  },
  {
    id: "bitdevs-ba-2026-11-28",
    lang: "es",
    startsAt: "2026-11-28T15:45:00-03:00",
    endsAt: "2026-11-28T18:30:00-03:00",
    title: {
      es: "BitdevsBA Seminario Socratico #16",
      en: "BitdevsBA Seminario Socratico #16",
      pt: "BitdevsBA Seminario Socratico #16",
    },
    where: {
      es: "Cafe.te, Thames 937, Buenos Aires, Argentina",
      en: "Cafe.te, Thames 937, Buenos Aires, Argentina",
      pt: "Cafe.te, Thames 937, Buenos Aires, Argentina",
    },
    place: { es: "Buenos Aires", en: "Buenos Aires", pt: "Buenos Aires" },
    alt: {
      es: "Afiche de BitdevsBA Seminario Socratico #16. Sábado 28 de noviembre de 2026, 15:45 a 18:30, Cafe.te, Thames 937, Buenos Aires.",
      en: "Poster for BitdevsBA Seminario Socratico #16. Saturday 28 November 2026, 15:45–18:30, Cafe.te, Thames 937, Buenos Aires.",
      pt: "Cartaz do BitdevsBA Seminario Socratico #16. Sábado 28 de novembro de 2026, 15:45 às 18:30, Cafe.te, Thames 937, Buenos Aires.",
    },
    credit: {
      kind: "bitacora",
      identity: "BitDevsBA",
      source: "https://bitdevsba.org/socratic-seminar-16/",
    },
    accent: "#ff9900",
    ink: "#333333",
    image: {
      src: "/eventos/bitdevs-ba-2026-11-28-wide.png",
      avif: "/eventos/bitdevs-ba-2026-11-28-wide.avif",
      webp: "/eventos/bitdevs-ba-2026-11-28-wide.webp",
      width: 1200,
      height: 300,
    },
    links: {
      event: "https://bitdevsba.org/socratic-seminar-16/",
      tickets: "https://app.evento.so/e/evt_nHFKpYNeAxpVQq1f",
    },
  },
  {
    id: "crypto-talks-2026-11-28",
    lang: "es",
    variant: "special",
    // 18:00–22:00 America/Montevideo (UTC−3 todo el año).
    // Mismos instantes que 2026-11-28T21:00:00Z y 2026-11-29T01:00:00Z.
    startsAt: "2026-11-28T18:00:00-03:00",
    endsAt: "2026-11-28T22:00:00-03:00",
    title: {
      es: "Crypto Talks: Descubriendo Bitcoin",
      en: "Crypto Talks: Descubriendo Bitcoin",
      pt: "Crypto Talks: Descubriendo Bitcoin",
    },
    where: {
      es: "World Trade Center Montevideo, Torre 4, Sala Tempus (lobby inferior), Dr. Luis Bonavita 1266, Buceo, Montevideo",
      en: "World Trade Center Montevideo, Tower 4, Sala Tempus (lower lobby), Dr. Luis Bonavita 1266, Buceo, Montevideo",
      pt: "World Trade Center Montevideo, Torre 4, Sala Tempus (saguão inferior), Dr. Luis Bonavita 1266, Buceo, Montevideo",
    },
    place: { es: "Montevideo", en: "Montevideo", pt: "Montevideo" },
    note: {
      es: "Última Crypto Talks del año. Encuentro gratuito para acercarse a Bitcoin desde cero. Entrada libre, con inscripción y cupos limitados.",
      en: "Last Crypto Talks of the year. A free gathering to approach Bitcoin from scratch. Free entry, registration required, limited places.",
      pt: "Última Crypto Talks do ano. Encontro gratuito para se aproximar do Bitcoin a partir do zero. Entrada livre, com inscrição e vagas limitadas.",
    },
    hosts: {
      es: "Organizan Descubriendo Bitcoin y Roderich's Crypto House. Participan Plugin, Fundación Bitcoin Iberoamérica (FBI) y Bitcoin for Humanity. Acompañan Geyser, Paystand y Bitcoin Beach.",
      en: "Organized by Descubriendo Bitcoin and Roderich's Crypto House. Taking part: Plugin, Fundación Bitcoin Iberoamérica (FBI), and Bitcoin for Humanity. Joined by Geyser, Paystand, and Bitcoin Beach.",
      pt: "Organizam Descubriendo Bitcoin e Roderich's Crypto House. Participam Plugin, Fundación Bitcoin Iberoamérica (FBI) e Bitcoin for Humanity. Acompanham Geyser, Paystand e Bitcoin Beach.",
    },
    program: {
      es: "Agenda: apertura Maximiliano Pérez (Plugin); Luis Canessa — FBI y LABIF; Sergio Strangis — Bitcoin para periodistas; Iván Kaleja (Bitcoin for Humanity) — economías circulares; cierre con drinks y merch.",
      en: "Agenda: opening Maximiliano Pérez (Plugin); Luis Canessa — FBI and LABIF; Sergio Strangis — Bitcoin for journalists; Iván Kaleja (Bitcoin for Humanity) — circular economies; close with drinks and merch.",
      pt: "Agenda: abertura Maximiliano Pérez (Plugin); Luis Canessa — FBI e LABIF; Sergio Strangis — Bitcoin para jornalistas; Iván Kaleja (Bitcoin for Humanity) — economias circulares; encerramento com drinks e merch.",
    },
    alt: {
      es: "Afiche de Crypto Talks: Descubriendo Bitcoin. Monedas color cobre sobre fondo oscuro, pastilla azul con sábado 28 de noviembre de 18 a 22 h, y los logos de Descubriendo Bitcoin, Roderich's y Plugin.",
      en: "Poster for Crypto Talks: Descubriendo Bitcoin. Copper-colored coins on a dark background, a blue pill reading Saturday 28 November from 18:00 to 22:00, and the logos of Descubriendo Bitcoin, Roderich's, and Plugin.",
      pt: "Cartaz de Crypto Talks: Descubriendo Bitcoin. Moedas cor de cobre sobre fundo escuro, pílula azul com sábado 28 de novembro das 18 às 22 h, e os logos de Descubriendo Bitcoin, Roderich's e Plugin.",
    },
    credit: {
      kind: "image",
      artist: "Crypto Talks / Descubriendo Bitcoin",
      source: "https://luma.com/u6dg4pio",
    },
    accent: "#2d61e6",
    ink: "#ffffff",
    image: {
      src: "/eventos/crypto-talks-2026-11-28.png",
      avif: "/eventos/crypto-talks-2026-11-28.avif",
      webp: "/eventos/crypto-talks-2026-11-28.webp",
      width: 640,
      height: 640,
    },
    links: {
      event: "https://luma.com/u6dg4pio",
      tickets: "https://luma.com/u6dg4pio",
    },
    cta: {
      tickets: {
        short: {
          es: "Inscribirse (gratis)",
          en: "Register (free)",
          pt: "Inscrever-se (grátis)",
        },
        full: {
          es: "Inscribirse (gratis) a {title}",
          en: "Register (free) for {title}",
          pt: "Inscrever-se (grátis) em {title}",
        },
      },
    },
  },
  {
    id: "cafe-puntabitcoin-2026-11-30",
    lang: "es",
    // 17:00–19:00 America/Montevideo (UTC−3 todo el año).
    // Mismos instantes que 2026-11-30T20:00:00Z y 2026-11-30T22:00:00Z.
    startsAt: "2026-11-30T17:00:00-03:00",
    endsAt: "2026-11-30T19:00:00-03:00",
    title: {
      es: "Café PuntaBitcoin · Wallets y Seguridad",
      en: "Café PuntaBitcoin · Wallets y Seguridad",
      pt: "Café PuntaBitcoin · Wallets y Seguridad",
    },
    where: {
      es: "Bemlocal, Parada 5, Pedragosa Sierra y San Francisco (Local 3), Punta del Este, Maldonado, Uruguay",
      en: "Bemlocal, Parada 5, Pedragosa Sierra y San Francisco (Unit 3), Punta del Este, Maldonado, Uruguay",
      pt: "Bemlocal, Parada 5, Pedragosa Sierra y San Francisco (Local 3), Punta del Este, Maldonado, Uruguai",
    },
    place: { es: "Punta del Este", en: "Punta del Este", pt: "Punta del Este" },
    note: {
      es: "Entrada libre. Cupo: 50 personas.",
      en: "Free entry. Capacity: 50.",
      pt: "Entrada livre. Vagas: 50.",
    },
    alt: {
      es: "Afiche de Café PuntaBitcoin · Wallets y Seguridad. Foto del local con el logo de Bitcoin, fondo grafito, título en blanco y naranja, y el texto: lunes 30 de noviembre de 2026, de 17:00 a 19:00, entrada libre, Bemlocal, Parada 5, Pedragosa Sierra y San Francisco, Punta del Este.",
      en: "Poster for Café PuntaBitcoin · Wallets y Seguridad. A photo of the venue with the Bitcoin logo, graphite background, white and orange title, and the text: Monday 30 November 2026, 17:00–19:00, free entry, Bemlocal, Parada 5, Pedragosa Sierra y San Francisco, Punta del Este.",
      pt: "Cartaz de Café PuntaBitcoin · Wallets y Seguridad. Foto do local com o logo do Bitcoin, fundo grafite, título em branco e laranja, e o texto: segunda-feira 30 de novembro de 2026, das 17:00 às 19:00, entrada livre, Bemlocal, Parada 5, Pedragosa Sierra y San Francisco, Punta del Este.",
    },
    credit: {
      kind: "bitacora",
      identity: "PuntaBitcoin",
      source: "https://www.satlantis.io/events/1003113/cafe-puntabitcoin-wallets-y-seguridad",
    },
    accent: "#f0923a",
    ink: "#1e1f24",
    image: {
      src: "/eventos/cafe-puntabitcoin-2026-11-30.png",
      avif: "/eventos/cafe-puntabitcoin-2026-11-30.avif",
      webp: "/eventos/cafe-puntabitcoin-2026-11-30.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://www.satlantis.io/events/1003113/cafe-puntabitcoin-wallets-y-seguridad",
      tickets: "https://app.cluborange.org/YimX2a8F",
    },
  },
  // Semana del 30/11/2026. Un tramo a la vez, en hora de Uruguay.
  // Café PuntaBitcoin cierra 2026-11-30T19:00:00-03:00 en otro PR: estos tramos arrancan ahí.
  // Africa cede el 3/12 entero a BitDevs CDMX y vuelve hasta el fin del 5/12.
  {
    id: "la-crypta-cowork-2026-12-01",
    lang: "es",
    startsAt: "2026-12-01T11:59:00-03:00",
    endsAt: "2026-12-02T00:00:00-03:00",
    windows: [{ startsAt: "2026-11-30T19:00:00-03:00", endsAt: "2026-12-02T00:00:00-03:00" }],
    title: {
      es: "Coworking en La Crypta",
      en: "Coworking en La Crypta",
      pt: "Coworking en La Crypta",
    },
    where: { es: BA, en: BA, pt: BA },
    place: { es: "CABA", en: "CABA", pt: "CABA" },
    note: {
      es: "Desde 2.100 sats por Lightning.",
      en: "From 2,100 sats over Lightning.",
      pt: "A partir de 2.100 sats por Lightning.",
    },
    alt: {
      es: "Afiche de Coworking en La Crypta. Fondo negro con grafiti en verde lima, título COWORK EN LA CRYPTA, martes 1 de diciembre de 2026 a las 11:59, Villanueva 1367, CABA, desde 2.100 sats.",
      en: "Poster for Coworking en La Crypta. Black background with lime-green graffiti, title COWORK EN LA CRYPTA, Tuesday 1 December 2026 at 11:59, Villanueva 1367, CABA, from 2,100 sats.",
      pt: "Cartaz de Coworking en La Crypta. Fundo preto com grafite verde-lima, título COWORK EN LA CRYPTA, terça 1 de dezembro de 2026 às 11:59, Villanueva 1367, CABA, a partir de 2.100 sats.",
    },
    credit: {
      kind: "bitacora",
      identity: "La Crypta",
      source: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-12-01",
    },
    accent: "#C4E828",
    ink: "#141414",
    image: {
      src: "/eventos/la-crypta-cowork-2026-12-01.png",
      avif: "/eventos/la-crypta-cowork-2026-12-01.avif",
      webp: "/eventos/la-crypta-cowork-2026-12-01.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-12-01",
      tickets: "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-12-01#reservar",
    },
  },
  {
    id: "africa-bitcoin-conference-2026",
    lang: "en",
    // 09:00 hora de Blantyre (UTC+2) = 04:00 en Uruguay. El sitio anuncia del 2 al 5.
    startsAt: "2026-12-02T04:00:00-03:00",
    endsAt: "2026-12-06T00:00:00-03:00",
    windows: [
      { startsAt: "2026-12-02T00:00:00-03:00", endsAt: "2026-12-03T00:00:00-03:00" },
      { startsAt: "2026-12-04T00:00:00-03:00", endsAt: "2026-12-06T00:00:00-03:00" },
    ],
    whenLine: {
      es: "Mié 2 dic – Sáb 5 dic",
      en: "Wed 2 Dec – Sat 5 Dec",
      pt: "Qua 2 dez – Sáb 5 dez",
    },
    title: {
      es: "Africa Bitcoin Conference 2026",
      en: "Africa Bitcoin Conference 2026",
      pt: "Africa Bitcoin Conference 2026",
    },
    where: {
      es: "Amaryllis Hotel, Blantyre, Malawi",
      en: "Amaryllis Hotel, Blantyre, Malawi",
      pt: "Amaryllis Hotel, Blantyre, Malawi",
    },
    place: { es: "Blantyre", en: "Blantyre", pt: "Blantyre" },
    note: {
      es: "Pases desde US$ 50. Se paga con bitcoin.",
      en: "Passes from US$ 50. Payable in bitcoin.",
      pt: "Passes a partir de US$ 50. Paga-se com bitcoin.",
    },
    alt: {
      es: "Afiche de Africa Bitcoin Conference 2026. Fondo negro, logo naranja del continente, letras AB rojas y una foto del hotel. Del 2 al 5 de diciembre de 2026, desde las 04:00 de Uruguay, Amaryllis Hotel, Blantyre, Malawi.",
      en: "Poster for Africa Bitcoin Conference 2026. Black background, orange continent logo, red AB letters, and a photo of the hotel. 2–5 December 2026, from 04:00 Uruguay time, Amaryllis Hotel, Blantyre, Malawi.",
      pt: "Cartaz da Africa Bitcoin Conference 2026. Fundo preto, logo laranja do continente, letras AB vermelhas e uma foto do hotel. De 2 a 5 de dezembro de 2026, a partir das 04:00 no horário do Uruguai, Amaryllis Hotel, Blantyre, Malawi.",
    },
    credit: {
      kind: "bitacora",
      identity: "Africa Bitcoin Conference",
      source: "https://afrobitcoin.org/",
    },
    accent: "#ed9419",
    ink: "#101820",
    image: {
      src: "/eventos/africa-bitcoin-conference-2026.png",
      avif: "/eventos/africa-bitcoin-conference-2026.avif",
      webp: "/eventos/africa-bitcoin-conference-2026.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://afrobitcoin.org/",
      tickets: "https://afrobitcoin.org/tickets/",
      agenda: "https://africabitcoinconference2026.sched.com/",
    },
  },
  {
    id: "bitdevs-cdmx-018-2026-12-03",
    lang: "es",
    // 18:00–21:00 en CDMX = 21:00–24:00 en Uruguay. El 3/12 entero, por la regla de Latinoamérica.
    startsAt: "2026-12-03T21:00:00-03:00",
    endsAt: "2026-12-04T00:00:00-03:00",
    windows: [{ startsAt: "2026-12-03T00:00:00-03:00", endsAt: "2026-12-04T00:00:00-03:00" }],
    title: {
      es: "BitDevs CDMX 018",
      en: "BitDevs CDMX 018",
      pt: "BitDevs CDMX 018",
    },
    where: {
      es: "La Casa de Satoshi, Ciudad de México, México",
      en: "La Casa de Satoshi, Mexico City, Mexico",
      pt: "La Casa de Satoshi, Cidade do México, México",
    },
    place: { es: "Ciudad de México", en: "Mexico City", pt: "Cidade do México" },
    note: {
      es: "Gratis con registro. La dirección exacta figura al registrarse.",
      en: "Free with registration. The exact address is shown when you register.",
      pt: "Grátis com inscrição. O endereço exato aparece ao se inscrever.",
    },
    alt: {
      es: "Afiche de BitDevs CDMX 018, seminario socrático técnico. Jueves 3 de diciembre de 2026, 21:00 a 24:00 hora de Uruguay, La Casa de Satoshi, Ciudad de México. Presenta Gustavo Flores Echaiz.",
      en: "Poster for BitDevs CDMX 018, a technical Socratic seminar. Thursday 3 December 2026, 21:00–24:00 Uruguay time, La Casa de Satoshi, Mexico City. Presented by Gustavo Flores Echaiz.",
      pt: "Cartaz do BitDevs CDMX 018, seminário socrático técnico. Quinta 3 de dezembro de 2026, 21:00 às 24:00 no horário do Uruguai, La Casa de Satoshi, Cidade do México. Apresenta Gustavo Flores Echaiz.",
    },
    credit: {
      kind: "bitacora",
      identity: "BitDevs CDMX",
      source: "https://luma.com/02bin3ql",
    },
    accent: "#f0b429",
    ink: "#14343c",
    image: {
      src: "/eventos/bitdevs-cdmx-018-2026-12-03.png",
      avif: "/eventos/bitdevs-cdmx-018-2026-12-03.avif",
      webp: "/eventos/bitdevs-cdmx-018-2026-12-03.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://luma.com/02bin3ql",
      tickets: "https://luma.com/02bin3ql",
    },
  },
  {
    id: "aureo-privacidad-2026-12-09",
    lang: "es",
    // 18:00–19:00 en CDMX = 21:00–22:00 en Uruguay.
    startsAt: "2026-12-09T21:00:00-03:00",
    endsAt: "2026-12-09T22:00:00-03:00",
    windows: [{ startsAt: "2026-12-06T00:00:00-03:00", endsAt: "2026-12-09T22:00:00-03:00" }],
    title: {
      es: "Privacidad en Bitcoin",
      en: "Privacidad en Bitcoin",
      pt: "Privacidad en Bitcoin",
    },
    where: {
      es: "En línea, Google Meet",
      en: "Online, Google Meet",
      pt: "Online, Google Meet",
    },
    place: { es: "En línea", en: "Online", pt: "Online" },
    note: {
      es: "Charla gratuita, en línea, por Google Meet.",
      en: "Free talk, online, on Google Meet.",
      pt: "Palestra gratuita, online, pelo Google Meet.",
    },
    alt: {
      es: "Afiche de Privacidad en Bitcoin, de Aureo Eventos. Retrato de Gustavo Flores Echaiz, una máscara y una moneda. Miércoles 9 de diciembre de 2026, 21:00 a 22:00 hora de Uruguay, en línea.",
      en: "Poster for Privacidad en Bitcoin, by Aureo Eventos. Portrait of Gustavo Flores Echaiz, a mask, and a coin. Wednesday 9 December 2026, 21:00–22:00 Uruguay time, online.",
      pt: "Cartaz de Privacidad en Bitcoin, da Aureo Eventos. Retrato de Gustavo Flores Echaiz, uma máscara e uma moeda. Quarta 9 de dezembro de 2026, 21:00 às 22:00 no horário do Uruguai, online.",
    },
    credit: {
      kind: "bitacora",
      identity: "Aureo",
      source: "https://luma.com/eventos-daln",
    },
    accent: "#d4af37",
    ink: "#1a1408",
    image: {
      src: "/eventos/aureo-privacidad-2026-12-09.png",
      avif: "/eventos/aureo-privacidad-2026-12-09.avif",
      webp: "/eventos/aureo-privacidad-2026-12-09.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://luma.com/eventos-daln",
      tickets: "https://luma.com/eventos-daln",
    },
  },
  {
    id: "bitcoin-night-2026-12-16",
    lang: "es",
    // Satlantis: 20:00–23:00 en Uruguay. El afiche dice 20 h.
    startsAt: "2026-12-16T20:00:00-03:00",
    endsAt: "2026-12-16T23:00:00-03:00",
    windows: [{ startsAt: "2026-12-09T22:00:00-03:00", endsAt: "2026-12-16T23:00:00-03:00" }],
    title: {
      es: "Bitcoin Night · Cierre del año",
      en: "Bitcoin Night · Cierre del año",
      pt: "Bitcoin Night · Cierre del año",
    },
    where: {
      es: "L'Aperó, Iberá 1800, Núñez, Buenos Aires, Argentina",
      en: "L'Aperó, Iberá 1800, Núñez, Buenos Aires, Argentina",
      pt: "L'Aperó, Iberá 1800, Núñez, Buenos Aires, Argentina",
    },
    place: { es: "Buenos Aires", en: "Buenos Aires", pt: "Buenos Aires" },
    note: {
      es: "Se paga con Bitcoin. De 20:00 a 23:00.",
      en: "Pay with Bitcoin. 20:00–23:00.",
      pt: "Paga-se com Bitcoin. Das 20:00 às 23:00.",
    },
    alt: {
      es: "Afiche de Bitcoin Night, cierre del año. Símbolo de Bitcoin en neón rojo sobre ladrillo. Miércoles 16 de diciembre de 2026, 20:00 a 23:00 hora de Uruguay, L'Aperó, Iberá 1800, Núñez, Buenos Aires.",
      en: "Poster for Bitcoin Night, end-of-year gathering. Red neon Bitcoin symbol on brick. Wednesday 16 December 2026, 20:00–23:00 Uruguay time, L'Aperó, Iberá 1800, Núñez, Buenos Aires.",
      pt: "Cartaz de Bitcoin Night, encerramento do ano. Símbolo do Bitcoin em neon vermelho sobre tijolo. Quarta 16 de dezembro de 2026, 20:00 às 23:00 no horário do Uruguai, L'Aperó, Iberá 1800, Núñez, Buenos Aires.",
    },
    credit: {
      kind: "bitacora",
      identity: "Bitcoin Night",
      source: "https://www.satlantis.io/events/1003111/fin-de-ano-en-lapero",
    },
    accent: "#f7931a",
    ink: "#0b0b0b",
    image: {
      src: "/eventos/bitcoin-night-2026-12-16.png",
      avif: "/eventos/bitcoin-night-2026-12-16.avif",
      webp: "/eventos/bitcoin-night-2026-12-16.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://www.satlantis.io/events/1003111/fin-de-ano-en-lapero",
      tickets: "https://www.satlantis.io/events/1003111/fin-de-ano-en-lapero",
    },
  },
  {
    id: "bitdevs-sp-2026-12-17",
    lang: "pt",
    // La página no publica la hora. Se oculta al empezar el 18 en Uruguay.
    endsAt: "2026-12-18T00:00:00-03:00",
    windows: [{ startsAt: "2026-12-16T23:00:00-03:00", endsAt: "2026-12-18T00:00:00-03:00" }],
    whenLine: {
      es: "Jue 17 dic · Horario a confirmar",
      en: "Thu 17 Dec · Time TBC",
      pt: "Qui 17 dez · Horário a confirmar",
    },
    title: {
      es: "Seminário Socrático 051",
      en: "Seminário Socrático 051",
      pt: "Seminário Socrático 051",
    },
    where: {
      es: "Vinteum, São Paulo, Brasil",
      en: "Vinteum, São Paulo, Brazil",
      pt: "Vinteum, São Paulo, Brasil",
    },
    place: { es: "São Paulo", en: "São Paulo", pt: "São Paulo" },
    note: {
      es: "Horario a confirmar.",
      en: "Time TBC.",
      pt: "Horário a confirmar.",
    },
    alt: {
      es: "Afiche de Seminário Socrático 051 de São Paulo BitDevs. Jueves 17 de diciembre de 2026, horario a confirmar, en Vinteum, São Paulo.",
      en: "Poster for Seminário Socrático 051 by São Paulo BitDevs. Thursday 17 December 2026, time to be confirmed, at Vinteum, São Paulo.",
      pt: "Cartaz do Seminário Socrático 051 de São Paulo BitDevs. Quinta 17 de dezembro de 2026, horário a confirmar, na Vinteum, em São Paulo.",
    },
    credit: {
      kind: "bitacora",
      identity: "São Paulo BitDevs",
      source: "https://saopaulobitdevs.org/2026-12-17-socratic-seminar-051",
    },
    accent: "#ff9900",
    ink: "#333333",
    image: {
      src: "/eventos/bitdevs-sp-2026-12-17.png",
      avif: "/eventos/bitdevs-sp-2026-12-17.avif",
      webp: "/eventos/bitdevs-sp-2026-12-17.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://saopaulobitdevs.org/2026-12-17-socratic-seminar-051",
    },
  },
  {
    id: "btc-in-dc-2026-12-18",
    lang: "en",
    // 09:00–17:00 hora del Este = 11:00–19:00 en Uruguay, el 18 y el 19.
    startsAt: "2026-12-18T11:00:00-03:00",
    endsAt: "2026-12-19T19:00:00-03:00",
    windows: [{ startsAt: "2026-12-18T00:00:00-03:00", endsAt: "2026-12-19T19:00:00-03:00" }],
    whenLine: {
      es: "Vie 18 dic – Sáb 19 dic · 11:00",
      en: "Fri 18 Dec – Sat 19 Dec · 11:00",
      pt: "Sex 18 dez – Sáb 19 dez · 11:00",
    },
    title: {
      es: "BTC in DC 2026",
      en: "BTC in DC 2026",
      pt: "BTC in DC 2026",
    },
    where: {
      es: "En línea, Riverside Webinar",
      en: "Online, Riverside Webinar",
      pt: "Online, Riverside Webinar",
    },
    place: { es: "En línea", en: "Online", pt: "Online" },
    note: {
      es: "En línea, los dos días de 11:00 a 19:00.",
      en: "Online, both days from 11:00 to 19:00.",
      pt: "Online, nos dois dias das 11:00 às 19:00.",
    },
    alt: {
      es: "Afiche de BTC in DC 2026, edición en línea. Fondo oscuro, un orador de espaldas y el número 26 en naranja. Viernes 18 y sábado 19 de diciembre, de 11:00 a 19:00 hora de Uruguay.",
      en: "Poster for BTC in DC 2026, the online edition. Dark background, a speaker seen from behind, and the number 26 in orange. Friday 18 and Saturday 19 December, 11:00–19:00 Uruguay time.",
      pt: "Cartaz do BTC in DC 2026, edição online. Fundo escuro, um orador de costas e o número 26 em laranja. Sexta 18 e sábado 19 de dezembro, das 11:00 às 19:00 no horário do Uruguai.",
    },
    credit: {
      kind: "bitacora",
      identity: "BTC in DC",
      source: "https://btcindc.com/",
    },
    accent: "#ffa503",
    ink: "#111111",
    image: {
      src: "/eventos/btc-in-dc-2026-12-18.png",
      avif: "/eventos/btc-in-dc-2026-12-18.avif",
      webp: "/eventos/btc-in-dc-2026-12-18.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://btcindc.com/",
      tickets: "https://btcindc.com/registration",
      agenda: "https://btcindc.com/agenda",
    },
  },
  {
    id: "bitchill-s04-2027-01-16",
    lang: "en",
    // 15:00 hora de Honduras (UTC−6) = 18:00 en Uruguay, del 16 al 27.
    startsAt: "2027-01-16T18:00:00-03:00",
    endsAt: "2027-01-27T18:00:00-03:00",
    windows: [{ startsAt: "2026-12-19T19:00:00-03:00", endsAt: "2027-01-27T18:00:00-03:00" }],
    whenLine: {
      es: "Sáb 16 ene – Mié 27 ene · 18:00",
      en: "Sat 16 Jan – Wed 27 Jan · 18:00",
      pt: "Sáb 16 jan – Qua 27 jan · 18:00",
    },
    title: {
      es: "Bitchill S04",
      en: "Bitchill S04",
      pt: "Bitchill S04",
    },
    where: {
      es: "Próspera, Roatán, Honduras",
      en: "Próspera, Roatán, Honduras",
      pt: "Próspera, Roatán, Honduras",
    },
    place: { es: "Roatán", en: "Roatán", pt: "Roatán" },
    note: {
      es: "Cupo de 21. Aporte de 500.000 sats.",
      en: "21 places. Contribution of 500,000 sats.",
      pt: "21 vagas. Aporte de 500.000 sats.",
    },
    alt: {
      es: "Afiche de Bitchill S04. Ilustración de una isla con palmera y el logo bit chill. Del 16 al 27 de enero de 2027, desde las 18:00 hora de Uruguay, Próspera, Roatán, Honduras.",
      en: "Poster for Bitchill S04. Illustration of an island with a palm and the bit chill logo. 16–27 January 2027, from 18:00 Uruguay time, Próspera, Roatán, Honduras.",
      pt: "Cartaz do Bitchill S04. Ilustração de uma ilha com palmeira e o logo bit chill. De 16 a 27 de janeiro de 2027, a partir das 18:00 no horário do Uruguai, Próspera, Roatán, Honduras.",
    },
    credit: {
      kind: "bitacora",
      identity: "Bitchill",
      source: "https://thebitcoindistrict.com/bitchill/",
    },
    accent: "#ec7814",
    ink: "#0c2f33",
    image: {
      src: "/eventos/bitchill-s04-2027-01-16.png",
      avif: "/eventos/bitchill-s04-2027-01-16.avif",
      webp: "/eventos/bitchill-s04-2027-01-16.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://thebitcoindistrict.com/bitchill/",
      tickets: "https://www.satlantis.io/events/2225/bitchill-s04",
      agenda: "https://bitchillplan.lovable.app/",
    },
  },
  {
    id: "plan-b-forum-2027-01-29",
    lang: "es",
    // 29/1 08:00 en El Salvador = 11:00 en Uruguay. Cierra 30/1 23:45 = 31/1 02:45 en Uruguay. Sin agenda.
    // Running Bitcoin cede el 29/1 00:00 hasta el cierre; después vuelve hasta el 1/2.
    startsAt: "2027-01-29T11:00:00-03:00",
    endsAt: "2027-01-31T02:45:00-03:00",
    windows: [{ startsAt: "2027-01-29T00:00:00-03:00", endsAt: "2027-01-31T02:45:00-03:00" }],
    whenLine: {
      es: "Vie 29 ene – Sáb 30 ene · 11:00",
      en: "Fri 29 Jan – Sat 30 Jan · 11:00",
      pt: "Sex 29 jan – Sáb 30 jan · 11:00",
    },
    title: {
      es: "Plan ₿ Forum El Salvador 2027",
      en: "Plan ₿ Forum El Salvador 2027",
      pt: "Plan ₿ Forum El Salvador 2027",
    },
    where: {
      es: "Hotel Sheraton Presidente y Museo de Arte de El Salvador (MARTE), San Salvador, El Salvador",
      en: "Hotel Sheraton Presidente and Museo de Arte de El Salvador (MARTE), San Salvador, El Salvador",
      pt: "Hotel Sheraton Presidente e Museo de Arte de El Salvador (MARTE), San Salvador, El Salvador",
    },
    place: { es: "San Salvador", en: "San Salvador", pt: "San Salvador" },
    alt: {
      es: "Afiche de Plan ₿ Forum El Salvador 2027. Volcán con un símbolo de Bitcoin y un panel azul. 29 y 30 de enero de 2027, desde las 11:00 del 29 hasta las 02:45 del 31 hora de Uruguay, Hotel Sheraton Presidente y MARTE, San Salvador.",
      en: "Poster for Plan ₿ Forum El Salvador 2027. A volcano with a Bitcoin symbol and a blue panel. 29–30 January 2027, from 11:00 on the 29th until 02:45 on the 31st Uruguay time, Hotel Sheraton Presidente and MARTE, San Salvador.",
      pt: "Cartaz do Plan ₿ Forum El Salvador 2027. Vulcão com um símbolo do Bitcoin e um painel azul. 29 e 30 de janeiro de 2027, das 11:00 do dia 29 até as 02:45 do dia 31 no horário do Uruguai, Hotel Sheraton Presidente e MARTE, San Salvador.",
    },
    credit: {
      kind: "bitacora",
      identity: "Plan ₿ Forum",
      source: "https://planb.sv/",
    },
    accent: "#ffe14a",
    ink: "#062a4a",
    image: {
      src: "/eventos/plan-b-forum-2027-01-29.png",
      avif: "/eventos/plan-b-forum-2027-01-29.avif",
      webp: "/eventos/plan-b-forum-2027-01-29.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://planb.sv/",
      tickets: "https://tickets.planb.sv/events/planbelsalvador/2043475",
    },
  },
  // Semana del 28/12/2026. Bitchill sigue hasta el 27/1 18:00. Después, la cola:
  // Running Bitcoin cede el 29–31/1 02:45 a Plan ₿ Forum y vuelve hasta el 1/2 00:00.
  // Max & Stacy, BitcoinDay Naples, Aureo y Bush Bash terminan antes de que cierre Bitchill.
  {
    id: "running-bitcoin-challenge-2027-01-10",
    lang: "en",
    endsAt: "2027-02-01T00:00:00-03:00",
    windows: [
      { startsAt: "2027-01-27T18:00:00-03:00", endsAt: "2027-01-29T00:00:00-03:00" },
      { startsAt: "2027-01-31T02:45:00-03:00", endsAt: "2027-02-01T00:00:00-03:00" },
    ],
    whenLine: {
      es: "Dom 10 ene – Dom 31 ene",
      en: "Sun 10 Jan – Sun 31 Jan",
      pt: "Dom 10 jan – Dom 31 jan",
    },
    title: {
      es: "Running Bitcoin Challenge 2027",
      en: "Running Bitcoin Challenge 2027",
      pt: "Running Bitcoin Challenge 2027",
    },
    where: {
      es: "En línea, mundial",
      en: "Online, worldwide",
      pt: "Online, mundial",
    },
    place: { es: "En línea", en: "Online", pt: "Online" },
    alt: {
      es: "Afiche de Running Bitcoin Challenge 2027. Moneda naranja con el símbolo de Bitcoin, logo rojo y el tuit de Hal Finney. Del 10 al 31 de enero de 2027, en línea.",
      en: "Poster for Running Bitcoin Challenge 2027. Orange coin with the Bitcoin symbol, red logo, and Hal Finney's tweet. 10–31 January 2027, online.",
      pt: "Cartaz do Running Bitcoin Challenge 2027. Moeda laranja com o símbolo do Bitcoin, logo vermelho e o tuíte de Hal Finney. De 10 a 31 de janeiro de 2027, online.",
    },
    credit: {
      kind: "bitacora",
      identity: "Bitcoin Runners",
      source: "https://bitcoinrunners.org/events/rbc-2027/",
    },
    accent: "#dfb84b",
    ink: "#171717",
    image: {
      src: "/eventos/running-bitcoin-challenge-2027-2027-01-10.png",
      avif: "/eventos/running-bitcoin-challenge-2027-2027-01-10.avif",
      webp: "/eventos/running-bitcoin-challenge-2027-2027-01-10.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://bitcoinrunners.org/events/rbc-2027/",
      tickets: "https://runningbitcoin.us/",
    },
  },
  {
    id: "boss-challenge-2027-01-11",
    lang: "en",
    endsAt: "2027-02-20T00:00:00-03:00",
    windows: [{ startsAt: "2027-02-01T00:00:00-03:00", endsAt: "2027-02-20T00:00:00-03:00" }],
    whenLine: {
      es: "Lun 11 ene – Vie 19 feb",
      en: "Mon 11 Jan – Fri 19 Feb",
      pt: "Seg 11 jan – Sex 19 fev",
    },
    title: {
      es: "₿OSS Challenge 2027",
      en: "₿OSS Challenge 2027",
      pt: "₿OSS Challenge 2027",
    },
    where: {
      es: "En línea, mundial",
      en: "Online, worldwide",
      pt: "Online, mundial",
    },
    place: { es: "En línea", en: "Online", pt: "Online" },
    alt: {
      es: "Afiche de ₿OSS Challenge 2027. Fondo oscuro con mapa topográfico, wordmark blanco y acento dorado. Del 11 de enero al 19 de febrero de 2027, en línea.",
      en: "Poster for ₿OSS Challenge 2027. Dark background with a topographic map, white wordmark, and gold accent. 11 January–19 February 2027, online.",
      pt: "Cartaz do ₿OSS Challenge 2027. Fundo escuro com mapa topográfico, wordmark branco e acento dourado. De 11 de janeiro a 19 de fevereiro de 2027, online.",
    },
    credit: {
      kind: "bitacora",
      identity: "₿OSS Challenge",
      source: "https://bosschallenge.xyz/",
    },
    accent: "#d8973c",
    ink: "#0b0e12",
    image: {
      src: "/eventos/boss-challenge-2027-2027-01-11.png",
      avif: "/eventos/boss-challenge-2027-2027-01-11.avif",
      webp: "/eventos/boss-challenge-2027-2027-01-11.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://bosschallenge.xyz/",
      tickets: "https://tally.so/r/X5589O",
    },
  },
  {
    id: "african-bitcoin-circular-economy-summit-2027-02-25",
    lang: "en",
    endsAt: "2027-02-26T00:00:00-03:00",
    windows: [{ startsAt: "2027-02-20T00:00:00-03:00", endsAt: "2027-02-26T00:00:00-03:00" }],
    whenLine: {
      es: "Jue 25 feb · Horario a confirmar",
      en: "Thu 25 Feb · Time TBC",
      pt: "Qui 25 fev · Horário a confirmar",
    },
    title: {
      es: "African Bitcoin Circular Economy Summit 2027",
      en: "African Bitcoin Circular Economy Summit 2027",
      pt: "African Bitcoin Circular Economy Summit 2027",
    },
    where: {
      es: "Workshop17, V&A Waterfront, Ciudad del Cabo, Sudáfrica",
      en: "Workshop17, V&A Waterfront, Cape Town, South Africa",
      pt: "Workshop17, V&A Waterfront, Cidade do Cabo, África do Sul",
    },
    place: { es: "Ciudad del Cabo", en: "Cape Town", pt: "Cidade do Cabo" },
    alt: {
      es: "Afiche de African Bitcoin Circular Economy Summit 2027. Foto de grupo a la izquierda y panel ámbar a la derecha. Jueves 25 de febrero de 2027, Workshop17, V&A Waterfront, Ciudad del Cabo.",
      en: "Poster for African Bitcoin Circular Economy Summit 2027. Group photo on the left and an amber panel on the right. Thursday 25 February 2027, Workshop17, V&A Waterfront, Cape Town.",
      pt: "Cartaz do African Bitcoin Circular Economy Summit 2027. Foto de grupo à esquerda e painel âmbar à direita. Quinta 25 de fevereiro de 2027, Workshop17, V&A Waterfront, Cidade do Cabo.",
    },
    credit: {
      kind: "bitacora",
      identity: "Adopting Bitcoin Cape Town",
      source: "https://za27.adoptingbitcoin.org/bce-summit.html",
    },
    accent: "#f9b44c",
    ink: "#111113",
    image: {
      src: "/eventos/african-bitcoin-circular-economy-summit-2027-2027-02-25.png",
      avif: "/eventos/african-bitcoin-circular-economy-summit-2027-2027-02-25.avif",
      webp: "/eventos/african-bitcoin-circular-economy-summit-2027-2027-02-25.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://za27.adoptingbitcoin.org/bce-summit.html",
      tickets: "https://pretix.twentyone.ist/abct/2027/",
    },
  },
  {
    id: "adopting-bitcoin-cape-town-2027-02-26",
    lang: "en",
    // 09:00 SAST = 04:00 en Uruguay. Sin hora de cierre: se oculta al empezar el 28 en Uruguay.
    startsAt: "2027-02-26T04:00:00-03:00",
    endsAt: "2027-02-28T00:00:00-03:00",
    windows: [{ startsAt: "2027-02-26T00:00:00-03:00", endsAt: "2027-02-28T00:00:00-03:00" }],
    whenLine: {
      es: "Vie 26 feb – Sáb 27 feb · 04:00",
      en: "Fri 26 Feb – Sat 27 Feb · 04:00",
      pt: "Sex 26 fev – Sáb 27 fev · 04:00",
    },
    title: {
      es: "Adopting Bitcoin Cape Town 2027",
      en: "Adopting Bitcoin Cape Town 2027",
      pt: "Adopting Bitcoin Cape Town 2027",
    },
    where: {
      es: "Workshop17 Watershed, Ciudad del Cabo, Sudáfrica",
      en: "Workshop17 Watershed, Cape Town, South Africa",
      pt: "Workshop17 Watershed, Cidade do Cabo, África do Sul",
    },
    place: { es: "Ciudad del Cabo", en: "Cape Town", pt: "Cidade do Cabo" },
    alt: {
      es: "Afiche de Adopting Bitcoin Cape Town 2027. Foto de grupo a la izquierda y panel ámbar a la derecha. 26 y 27 de febrero de 2027, desde las 04:00 hora de Uruguay, Workshop17 Watershed, Ciudad del Cabo.",
      en: "Poster for Adopting Bitcoin Cape Town 2027. Group photo on the left and an amber panel on the right. 26–27 February 2027, from 04:00 Uruguay time, Workshop17 Watershed, Cape Town.",
      pt: "Cartaz do Adopting Bitcoin Cape Town 2027. Foto de grupo à esquerda e painel âmbar à direita. 26 e 27 de fevereiro de 2027, a partir das 04:00 no horário do Uruguai, Workshop17 Watershed, Cidade do Cabo.",
    },
    credit: {
      kind: "bitacora",
      identity: "Adopting Bitcoin Cape Town",
      source: "https://za27.adoptingbitcoin.org/",
    },
    accent: "#f9b44c",
    ink: "#111113",
    image: {
      src: "/eventos/adopting-bitcoin-cape-town-2027-2027-02-26.png",
      avif: "/eventos/adopting-bitcoin-cape-town-2027-2027-02-26.avif",
      webp: "/eventos/adopting-bitcoin-cape-town-2027-2027-02-26.webp",
      width: 1200,
      height: 630,
    },
    links: {
      event: "https://za27.adoptingbitcoin.org/",
      tickets: "https://pretix.twentyone.ist/abct/2027/",
    },
  },
];
