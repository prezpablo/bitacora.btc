import { LEGAL, legalFilled } from "./legal-config.ts";
import type { AppLang } from "@/lib/locale";

export type LegalBlock = {
  id?: string;
  title: string;
  body: string;
  clauses?: { title: string; body: string }[];
  /** Subsección con lista. El correo del contacto se enlaza al publicarse. */
  notes?: { title: string; items: string[]; contact: string };
  table?: { head: string[]; rows: string[][] };
};

const es: { lead: string; blocks: LegalBlock[] } = {
  lead: "Bitácora.btc es una bitácora comunitaria impulsada desde Colonia del Sacramento, Uruguay. No es una casa de cambio (exchange), no custodia fondos y no abre cuentas. El régimen que ordena este texto es la Ley n.º 18.331 de Protección de Datos Personales y Acción de Habeas Data, reglamentada por el Decreto n.º 414/009, con control de la URCDP. Brasil y Argentina están en el anexo. Este texto cumple el deber de información del art. 13 de la Ley 18.331. Describe lo que el sitio hace hoy: no es un certificado de conformidad ni un dictamen jurídico.",
  blocks: [
    {
      title: "Aviso legal · responsable",
      id: "aviso",
      body: "La marca del sitio es Bitácora.btc. El responsable del tratamiento es una persona física, con domicilio en Colonia del Sacramento, Departamento de Colonia, República Oriental del Uruguay, en el marco de la iniciativa Consciencia Bitcoin by LATAM Cripto Mom. La identidad civil figura en esta página; el domicilio para notificaciones se agregará cuando esté constituido. La inscripción ante la URCDP sigue en trámite. Quien ejerza derechos escribe a privacidad@bitacorabtc.org, sin la prueba de robot (captcha), acreditando la suya.\n\nNo hay Delegado de Protección de Datos: no es obligatorio (Ley n.º 19.670 art. 40 y Decreto n.º 64/020) porque no somos entidad pública, no tratamos datos sensibles como actividad principal ni operamos a gran escala. No hay representante en la Unión Europea (art. 27 RGPD). El servicio se ofrece desde Uruguay a la comunidad bitcoiner de Latinoamérica; si se dirigiera de forma efectiva al mercado del EEE, se designará representante.\n\nEl canal para notificaciones y para ejercer derechos es privacidad@bitacorabtc.org, sin captcha. No hay registro de usuarios, no hay autenticación, no hay custodia de fondos ni vinculación de billeteras. Bitácora.btc no es un proveedor de servicios de activos virtuales (Ley n.º 20.345; Ley n.º 20.446, art. 693; Circular del Banco Central n.º 2507, art. 127.22).",
    },
        {
      title: "Términos y condiciones",
      id: "terminos",
      body: "Estas reglas son las condiciones de uso.",
      clauses: [
        { title: "1. Aceptación", body: "Leer o recorrer el sitio no es aceptar estas reglas. Las aceptás en la casilla, cuando publicás una ficha, un anuncio o una experiencia, o cuando enviás el formulario de Contacto." },
        { title: "2. Qué no es", body: "Bitácora.btc no custodia, no intermedia y no administra llaves. No presta, en forma habitual y profesional, intercambio, transferencia ni custodia de activos virtuales, ni participa en la oferta de un emisor (Circular del Banco Central n.º 2507, art. 127.22). La Ley n.º 20.345 y el art. 693 de la Ley n.º 20.446 incluyen a esos proveedores entre las entidades que supervisa el Banco Central (Ley n.º 16.696, art. 37, literal H)." },
        { title: "3. Contenido de terceros", body: "El contenido del mapa y de los anuncios lo publican terceros. El responsable puede retirarlo si es ilícito, engañoso o viola estas reglas." },
        { title: "4. Carga de un comercio", body: "Quien carga o modifica un comercio declara que los datos son ciertos y es responsable de mantenerlos actualizados." },
        { title: "5. Verificación", body: "La verificación no cambia: el código CARGA se publica en un enlace público y el mapa se actualiza solo cuando esa prueba se comprueba." },
        { title: "6. Aportes y mapas", body: "Los aportes propios al directorio se publican bajo la licencia Creative Commons de atribución (CC BY 4.0): se pueden copiar citando a Bitácora.btc. Los datos geográficos de OpenStreetMap (OSM) y BTC Map siguen la licencia de base de datos abierta (ODbL) (© OpenStreetMap contributors). El programa sigue en la licencia pública Affero (AGPL-3.0). La licencia de una ficha armada a partir de esos datos no se afirma aquí." },
        { title: "7. Mercado", body: "El módulo Mercado es información educativa: no es asesoramiento financiero ni recomendación de inversión." },
        { title: "8. Estrella de verificado", body: "La estrella de verificado indica dos enlaces públicos, un promedio alto con votos o la lista de direcciones permitidas de la fundación. No es un sello del BCU ni una garantía comercial." },
        { title: "9. Ley y tribunales", body: "Ley aplicable: República Oriental del Uruguay. Jurisdicción: tribunales de Uruguay. Privacidad: esta misma página, ancla Privacidad." },
        { title: "10. Experiencias", body: "Quien publica una experiencia declara que la actividad, la ciudad, la fecha o el carácter recurrente, el precio en satoshis (sats) o el convenio y el enlace de prueba son ciertos. Eso se hace público bajo CC BY 4.0, citando a Bitácora.btc. El código de edición no se publica y se borra a los 30 días." },
        { title: "11. Anuncios", body: "Quien publica un anuncio declara que el texto y el enlace son ciertos. El anuncio dura 7 días en el tablero. El código CARGA no se publica y se borra a los 30 días." },
        { title: "12. Disputas", body: "Una disputa de ficha, o un aviso para retirar contenido ilícito o engañoso, se manda por el formulario de Contacto, con un número de seguimiento (ticket). Revisamos y, si corresponde, retiramos ese contenido en 5 días hábiles. Si el pedido es de acceso, rectificación o supresión, el plazo también es de 5 días hábiles (arts. 14 y 15 de la Ley 18.331)." },
        { title: "13. Retiro", body: "Quien publicó una ficha, un anuncio o una experiencia puede pedir el retiro por el mismo formulario. El plazo es de 5 días hábiles. El retiro alcanza nuestras copias. Lo ya publicado en GitHub o en una red pública no se borra del todo." },
        { title: "14. Cambios", body: "Estas reglas pueden cambiar. Rige el texto publicado en esta página." },
      ],
    },
    {
      title: "Anexo · Brasil, Argentina y Europa",
      id: "anexo",
      body: "Si estás en Brasil, también puede aplicar la Lei n.º 13.709/2018 (LGPD). Si estás en Argentina, la Ley n.º 25.326. Si estás en el Espacio Económico Europeo, el RGPD (UE 2016/679) y la Directiva ePrivacy, en lo que resulte aplicable. El régimen que ordena este texto sigue siendo el uruguayo (Ley 18.331). No hay representante en la Unión Europea ni un encargado distinto en Brasil o Argentina: el responsable sigue en Colonia del Sacramento.",
    },
    {
      title: "Qué datos se tratan y para qué",
      id: "privacidad",
      body: "Se aplica el principio de minimización (arts. 7 y 8 de la Ley 18.331): solo lo necesario para cada finalidad, veraz y no excesivo. No hay puntaje automatizado de personas (scoring), no se venden datos y no hay publicidad comportamental.\n\nNo recabamos contraseñas, documentos de identidad, datos biométricos, historial financiero ni claves de criptoactivos. El directorio público no incluye correo ni teléfono de particulares: solo redes sociales o identificadores que vos publicás.\n\nEl art. 2 de la Ley 18.331 alcanza también, en cuanto corresponda, a las personas jurídicas. Las fichas y los votos de comercios son datos de un tercero con efecto reputacional: el comercio puede pedir rectificación a privacidad@bitacorabtc.org.\n\nInformación del art. 13. El responsable es una persona física en Colonia del Sacramento, Uruguay; el nombre civil figura en esta página; el domicilio para notificaciones se agregará cuando esté constituido. Las finalidades son responder el contacto, publicar el directorio y las experiencias, y limitar el abuso. Los destinatarios están en la sección de terceros. En Contacto, nombre, correo y mensaje son obligatorios: sin ellos no hay respuesta. En el mapa, el nombre es obligatorio para publicar. Podés pedir acceso, rectificación, actualización, inclusión y supresión, gratis, en 5 días hábiles, a privacidad@bitacorabtc.org. Conservación: contacto, 12 meses; anuncio, 7 días; código CARGA, 30 días; ficha y experiencia, mientras existan; código de edición de la experiencia, 30 días.",
      table: {
        head: ["Interacción", "Datos", "Base (Ley 18.331)", "Conservación"],
        rows: [
          [
            "Contacto",
            "Nombre, correo, motivo y mensaje",
            "Consentimiento libre, previo, expreso e informado (art. 9), documentado con la casilla del formulario",
            "Hasta 12 meses, salvo reclamo o obligación legal",
          ],
          [
            "Mapa / fichas",
            "Nombre del lugar, descripción, dirección, horarios, redes, dirección web (URL) de logo, coordenadas, votos",
            "Consentimiento al publicar un directorio abierto (art. 9). Lo que cargás se hace público",
            "Mientras la ficha exista. El historial de GitHub puede persistir",
          ],
          [
            "Anuncios comunitarios",
            "Nombre, texto, URL de prueba y redes, código CARGA",
            "Consentimiento al publicar, con caducidad semanal",
            "7 días en el tablero. El código CARGA se conserva 30 días y no sale en el archivo separado por comas (CSV) público",
          ],
          [
            "Experiencias",
            "Actividad, ciudad, fecha o «recurrente», precio en sats o «convenio», URL de prueba",
            "Consentimiento al publicar (art. 9). El código de edición no se publica",
            "Mientras exista. El código de edición se borra a los 30 días",
          ],
          [
            "Ubicación GPS",
            "Coordenadas del dispositivo",
            "Consentimiento del navegador. No se activa sola",
            "No se guarda en el servidor; solo centra el mapa en tu sesión",
          ],
          [
            "Ciudad por IP",
            "Ciudad aproximada (GeoJS)",
            "Consentimiento: extras del dispositivo o el botón de ubicación",
            "No se persiste. Si hay abuso, se guarda un resumen criptográfico truncado (HMAC-SHA256) de la IP: dato seudonimizado, no la IP en claro",
          ],
          [
            "Seguridad",
            "HMAC-SHA256 truncado de la IP (dato seudonimizado), ticket de captcha, tope de envíos",
            "Necesario para prestar el servicio y mitigar correo basura (spam) o ataques (no es telemetría ni analítica)",
            "Ventana del tope: 2 horas. El captcha caduca. La clave de ese resumen se rotó el 14 de octubre de 2026; la anterior no se conserva",
          ],
          [
            "Este dispositivo",
            "Idioma; si aceptás, apodo y caché del mapa",
            "Idioma: necesario para mostrar el sitio. El resto, consentimiento del aviso (banner; Directiva ePrivacy)",
            "Hasta que borres los datos del navegador o elijas «Solo necesario»",
          ],
        ],
      },
    },
    {
      title: "Transferencias, terceros e inmutabilidad",
      id: "terceros",
      body: "El tratamiento se hace en un servidor virtual contratado (VPS Njalla) y en tu navegador. Hay encargados y destinatarios fuera de Uruguay y, en algunos casos, fuera del Espacio Económico Europeo. La lista, con nombre y país, está debajo.\n\nGitHub (EE.UU.) aloja el CSV público del mapa y de los anuncios, sin códigos CARGA ni correos. FormSubmit reenvía el formulario de Contacto hacia Gmail. Nominatim/OpenStreetMap resuelve direcciones. GeoJS estima la ciudad si lo autorizás. Las interfaces de mercado y de eventos alimentan la mesa de mercado (precio, datos de la cadena y agenda). La casilla de Contacto que nombra a FormSubmit documenta el consentimiento a esa transferencia a Estados Unidos (Ley 18.331, art. 23, inciso 2º, literal A). La casilla al publicar documenta la de GitHub. Las demás consultas no usan esa casilla.\n\nLo que publicás en el mapa, en GitHub o en una red pública (Nostr, Lightning, cadena) no se puede borrar del todo. El derecho de supresión se ejerce sobre nuestras copias; el historial abierto y las redes públicas escapan a un olvido absoluto. Eso se informa antes de publicar.\n\nSello de tiempo con OpenTimestamps (opcional). Si lo pedís, podés sellar tu certificado de Aprender con OpenTimestamps. Solo se envía una huella SHA-256 (32 bytes) calculada a partir del certificado y de un valor aleatorio, nunca el certificado, tu apodo, tus respuestas ni otros datos. Tu navegador manda la huella a nuestro servidor, y nuestro servidor la reenvía a los calendarios públicos de OpenTimestamps. Esos calendarios son servicios de terceros que pueden estar fuera de Uruguay y ven la IP del servidor, no la tuya. Nuestro servidor recibe tu IP como en cualquier visita y la trata como se explica en «Seguridad». No guardamos la huella ni tu IP para esta función. La prueba queda anclada en Bitcoin: es pública, permanente y no se puede borrar (ver «inmutabilidad»). Hasta que se confirme en un bloque, el sello queda pendiente. Vas a descargar dos archivos, el certificado (.json) y la prueba (.ots), y hacen falta los dos para comprobar el sello. No guardamos copia: si los perdés, no podemos recuperarlos. Si compartís ambos archivos, quien los tenga puede comprobar el sello y ver lo que dice el certificado.",
    },
    {
      title: "Derechos",
      id: "derechos",
      body: "Podés ejercer acceso, rectificación, actualización, inclusión y supresión (arts. 14 y 15 de la Ley 18.331). También el derecho a no quedar sujeto a una decisión con efectos jurídicos que te afecte de manera significativa, fundada en un tratamiento de datos destinado a evaluar aspectos de tu personalidad, y a impugnar esa valoración (art. 16). Aquí no hay esa valoración ni scoring de personas. Si el RGPD resulta aplicable, también limitación, portabilidad y oposición.\n\nEl pedido se hace escribiendo a privacidad@bitacorabtc.org, sin captcha, acreditando identidad. El plazo uruguayo es de 5 días hábiles (arts. 14 y 15). Reclamo ante la URCDP (Uruguay) y, en la UE, ante la autoridad de control del art. 77 RGPD.\n\n{{URCDP}}\n\nSi detectamos una vulneración de seguridad que afecte datos personales, empezamos a tomar medidas para contenerla dentro de las 24 horas. Si se confirma una vulneración de seguridad que afecte tus datos, te vamos a avisar a la brevedad, apenas la confirmemos, en lenguaje claro: qué pasó, qué datos se vieron afectados, qué medidas tomamos y qué podés hacer vos. Además, en un plazo máximo de 72 horas desde que tomamos conocimiento, notificamos a la Unidad Reguladora y de Control de Datos Personales (URCDP), según el art. 38 de la Ley 19.670 y el Decreto 64/020.",
    },
    {
      title: "Almacenamiento en el terminal (cookies)",
      id: "cookies",
      body: "No usamos cookies de analítica, de publicidad ni de redes sociales de terceros. No hay código de analítica (gtag), píxel ni gestor de consentimiento de marketing (CMP).\n\nEl idioma no se guarda en el navegador: va en la dirección de la página. El aviso de este dispositivo guarda la elección y, solo si aceptás la caché, el apodo y la caché del mapa. La tabla lista cada clave. Eso es almacenamiento en el terminal (art. 5.3 ePrivacy). El aviso permite «Solo necesario» o aceptar la caché. Las tipografías se sirven desde este sitio (no Google Fonts). La ciudad por IP no se pide hasta que aceptás extras o usás el botón de ubicación.\n\nPara retirar el consentimiento: «Solo necesario» en el aviso, o borrar los datos de este sitio en el navegador.",
      table: {
        head: ["Clave", "Dónde", "Para qué"],
        rows: [
          ["bitacora-storage", "localStorage (memoria del navegador)", "La elección del aviso: solo necesario o caché."],
          ["bitacora-aprender-v1", "localStorage", "Progreso de Aprender y del álbum, y el valor aleatorio de tu certificado y la fecha en que pediste el sello si los generás; necesario para usar la sección; solo en este navegador. Se borra con «Borrar datos de este navegador»."],
          ["bitacora-nick", "localStorage", "Apodo, solo si se acepta la caché."],
          ["bitacora-map-csv-v1", "localStorage", "Caché del mapa, solo si se acepta."],
          ["bitacora-places-v1", "localStorage", "Caché de comercios, solo si se acepta."],
          ["bitacora-communities-v1", "localStorage", "Caché de comunidades, solo si se acepta."],
          ["bitacora-map-pending", "localStorage y sessionStorage (memoria de la pestaña)", "Ficha a medio cargar, en esta visita."],
          ["bitacora-pin-pending", "localStorage y sessionStorage", "Anuncio a medio cargar, en esta visita."],
          ["bitacora-xp-pending", "sessionStorage", "Experiencia a medio cargar, en esta pestaña."],
          ["bitacora-storage-seen", "sessionStorage", "El aviso ya se mostró en esta pestaña."],
          ["bitacora-join", "sessionStorage", "El botón de sumarse ya se usó en esta pestaña."],
          ["bitacora-chunk-reload", "sessionStorage", "Un reintento si una parte de la página no cargó."],
        ],
      },
    },
    {
      title: "Accesibilidad",
      id: "accesibilidad",
      body: "La soberanía tecnológica incluye poder usar el sitio con teclado y lector de pantalla. Declaración de autoevaluación, 14 de octubre de 2026: recorrido de código y teclado. No es auditoría externa ni certificado de las pautas de accesibilidad web (WCAG) 2.2 AA ni Directiva (UE) 2019/882.\n\nHoy: enlace de salto al contenido (primer control al tabular, también en LABIF), selector de idioma con etiquetas para el lector (aria), regiones de la página (landmarks), anillo de foco al tabular, barra de almacenamiento como región (no modal), código QR con texto alternativo, navegación etiquetada, lista textual de lugares bajo el mapa, menos movimiento (prefers-reduced-motion) en el globo (sin auto-rotación) y en los vuelos del mapa, y captcha con audio y anuncio para lector (el dibujo es apoyo visual).",
      notes: {
        title: "Limitaciones conocidas",
        items: [
          "El globo 3D no se puede operar por completo con el teclado (WCAG 2.1.1) ni con lector de pantalla: tiene foco, flechas y zoom, pero los pines no se pueden recorrer uno por uno. La alternativa para ver los lugares es la lista textual bajo el mapa.",
          "El gráfico de velas del precio no se puede operar por completo con el teclado (WCAG 2.1.1) ni con lector de pantalla: tiene foco, desplazamiento y zoom, pero las velas no se pueden recorrer una por una. No hay una tabla de esas velas: esa alternativa está en revisión.",
        ],
        contact: "Si necesitás esta información en otro formato, escribinos a",
      },
    },
    {
      title: "Menores",
      id: "menores",
      body: "El sitio no está dirigido a niños. La Ley 18.331 no fija una edad de consentimiento digital: rige el Código de la Niñez y la Adolescencia y la capacidad progresiva; en general el consentimiento lo presta el representante legal. Para visitantes del EEE, además aplica el umbral de 16 años del art. 8 RGPD. No verificamos edad. Si un adulto acredita que recabamos datos de un menor, los suprimimos.",
    },
    {
      title: "Código · licencia",
      id: "codigo",
      body: "El programa de Bitácora.btc se publica bajo la GNU Affero General Public License v3 (AGPL-3.0). El código fuente correspondiente es el que sirve este sitio y el repositorio https://github.com/prezpablo/bitacora.btc. El texto íntegro está en /LICENSE. El aviso corto está en /COPYRIGHT. Los datos del mapa de OSM y BTC Map siguen ODbL.",
    },
  ],
};

const en: { lead: string; blocks: LegalBlock[] } = {
  lead: "Bitácora.btc is a community logbook run from Colonia del Sacramento, Uruguay. It is not an exchange, it does not custody funds and it does not open accounts. The law that orders this text is Uruguay’s Act 18.331 on Personal Data Protection and Habeas Data, regulated by Decree 414/009, under the URCDP. Brazil and Argentina are in the annex. This notice meets the information duty in art. 13 of Act 18.331. It describes what the site does today. It is not a certificate of compliance or legal advice.",
  blocks: [
    {
      title: "Legal notice · controller",
      id: "aviso",
      body: "The site’s brand is Bitácora.btc. The controller is a natural person, domiciled in Colonia del Sacramento, Department of Colonia, Oriental Republic of Uruguay, under the Consciencia Bitcoin by LATAM Cripto Mom initiative. The civil identity is on this page; the address for legal notices will be added once it is set up. The URCDP filing is still in progress. Anyone exercising their rights writes to privacidad@bitacorabtc.org, with no captcha, after proving their own identity.\n\nNo Data Protection Officer is appointed: it is not required (Act 19.670 art. 40 and Decree 64/020) because we are not a public body, we do not process sensitive data as a core activity and we do not operate at large scale. There is no EU representative (GDPR art. 27). The service is offered from Uruguay to the Latin-American bitcoiner community; if it is later aimed at the EEA market, a representative will be designated.\n\nNotices and rights requests go to privacidad@bitacorabtc.org, with no captcha. There is no user registration, no authentication, no custody of funds and no wallet linking. Bitácora.btc is not a virtual-asset service provider (Act 20.345; Act 20.446, art. 693; Central Bank Circular No. 2507, art. 127.22).",
    },
        {
      title: "Terms of use",
      id: "terminos",
      body: "These rules are the terms of use.",
      clauses: [
        { title: "1. Acceptance", body: "Reading or browsing the site is not acceptance of these rules. You accept them in the checkbox, when you publish a listing, an announcement or an experience, or when you send the Contact form." },
        { title: "2. What it is not", body: "Bitácora.btc does not custody, intermediate or hold keys. It does not, on a habitual and professional basis, exchange, transfer or custody virtual assets, and it does not take part in an issuer’s offering (Central Bank Circular No. 2507, art. 127.22). Act 20.345 and art. 693 of Act 20.446 include those providers among the entities the Central Bank supervises (Act 16.696, art. 37, letter H)." },
        { title: "3. Third-party content", body: "Map and announcement content is published by third parties. The controller may take it down if it is unlawful, misleading or breaches these rules." },
        { title: "4. Loading a shop", body: "Whoever loads or edits a shop states that the data is accurate and is responsible for keeping it up to date." },
        { title: "5. Verification", body: "The check does not change: the CARGA code is published on a public link and the map updates only when that proof is confirmed." },
        { title: "6. Contributions and maps", body: "Directory contributions of our own are published under CC BY 4.0: they may be copied with attribution to Bitácora.btc. OSM and BTC Map geographic data remain under ODbL (© OpenStreetMap contributors). The program stays AGPL-3.0. The licence of a card built from that data is not stated here." },
        { title: "7. Market", body: "The Market module is educational information: it is not financial advice or an investment recommendation." },
        { title: "8. Verified star", body: "The verified star means two public links, a high average with votes, or the founding allowlist. It is not a BCU seal or a commercial warranty." },
        { title: "9. Law and courts", body: "Governing law: Oriental Republic of Uruguay. Jurisdiction: Uruguayan courts. Privacy: this page, Privacy anchor." },
        { title: "10. Experiences", body: "Whoever publishes an experience states that the activity, city, date or recurrent character, the price in sats or the deal, and the proof link are accurate. That becomes public under CC BY 4.0, with attribution to Bitácora.btc. The edit code is not published and is deleted after 30 days." },
        { title: "11. Announcements", body: "Whoever publishes an announcement states that the text and the link are accurate. The announcement stays on the board for 7 days. The CARGA code is not published and is deleted after 30 days." },
        { title: "12. Disputes", body: "A listing dispute, or a notice to take down unlawful or misleading content, is sent through the Contact form, with a ticket. We review it and, where it is due, take that content down within 5 business days. If the request is for access, rectification or erasure, the deadline is also 5 business days (arts. 14 and 15 of Act 18.331)." },
        { title: "13. Removal", body: "Whoever published a listing, an announcement or an experience may ask for removal through the same form. The deadline is 5 business days. Removal covers our copies. What is already on GitHub or on a public network is not fully erased." },
        { title: "14. Changes", body: "These rules may change. The text published on this page is the one in force." },
      ],
    },
    {
      title: "Annex · Brazil, Argentina and Europe",
      id: "anexo",
      body: "If you are in Brazil, Lei n.º 13.709/2018 (LGPD) may also apply. If you are in Argentina, Act 25.326. If you are in the European Economic Area, the GDPR (EU 2016/679) and the ePrivacy Directive, where they apply. The regime that orders this text remains the Uruguayan one (Act 18.331). There is no representative in the European Union and no separate processor in Brazil or Argentina: the controller remains in Colonia del Sacramento.",
    },
    {
      title: "What data we process and why",
      id: "privacidad",
      body: "We apply data minimisation (arts. 7 and 8 of Act 18.331): only what is needed for each purpose, accurate and not excessive. We do not score people, sell data or run behavioural ads.\n\nWe do not collect passwords, identity documents, biometrics, financial history or crypto keys. The public directory does not include private email or phone numbers: only socials or identifiers you publish.\n\nArt. 2 of Act 18.331 also covers legal persons where it applies. Shop listings and votes are third-party data with reputational effect: the business may request rectification at privacidad@bitacorabtc.org.\n\nArt. 13 information. The controller is a natural person in Colonia del Sacramento, Uruguay; the civil name is on this page; the address for notices will be added once it is set up. The purposes are to reply to contact, publish the directory and experiences, and limit abuse. Recipients are in the third-party section. On Contact, name, email and message are required: without them there is no reply. On the map, the name is required to publish. You may request access, rectification, update, inclusion and erasure, free of charge, within 5 business days, at privacidad@bitacorabtc.org. Retention: contact, 12 months; announcement, 7 days; CARGA code, 30 days; listing and experience, while they exist; the experience edit code, 30 days.",
      table: {
        head: ["Interaction", "Data", "Legal basis (Act 18.331)", "Retention"],
        rows: [
          [
            "Contact",
            "Name, email, topic and message",
            "Free, prior, express and informed consent (art. 9), recorded by the form checkbox",
            "Up to 12 months, unless a claim or legal duty requires more",
          ],
          [
            "Map / listings",
            "Place name, description, address, hours, socials, logo URL, coordinates, votes",
            "Consent to publish an open directory (art. 9). What you upload is public",
            "While the listing exists. GitHub history may persist",
          ],
          [
            "Community announcements",
            "Name, text, proof URL and socials, CARGA code",
            "Consent to publish, weekly TTL",
            "7 days on the board. The CARGA code is kept 30 days and is not in the public CSV",
          ],
          [
            "Experiences",
            "Activity, city, date or “recurrent”, price in sats or “deal”, proof URL",
            "Consent to publish (art. 9). The edit code is not published",
            "While it exists. The edit code is deleted after 30 days",
          ],
          [
            "GPS location",
            "Device coordinates",
            "Browser permission. It does not run on its own",
            "Not stored on the server; it only centres the map in your session",
          ],
          [
            "City by IP",
            "Approximate city (GeoJS)",
            "Consent: device extras or the locate button",
            "Not persisted. On abuse, a truncated HMAC-SHA256 of the IP is stored: pseudonymised data, not the IP in the clear",
          ],
          [
            "Security",
            "Truncated HMAC-SHA256 of the IP (pseudonymised), captcha ticket, send limits",
            "Necessary to run the service and mitigate spam or attacks (not telemetry or analytics)",
            "Rate-limit window: 2 hours. Captcha expires. That digest's key was rotated on 14 October 2026; the previous key is not kept",
          ],
          [
            "This device",
            "Language; if you accept, nick and map cache",
            "Language: necessary to render the site. The rest, banner consent (ePrivacy)",
            "Until you clear site data or choose “Necessary only”",
          ],
        ],
      },
    },
    {
      title: "Transfers, processors and immutability",
      id: "terceros",
      body: "Processing runs on a contracted server (Njalla VPS) and in your browser. Processors and recipients sit outside Uruguay and, in some cases, outside the EEA. The list, with name and country, is below.\n\nGitHub (US) hosts the public map and announcement CSV, without CARGA codes or emails. FormSubmit forwards the Contact form to Gmail. Nominatim/OpenStreetMap resolves addresses. GeoJS estimates the city if you allow it. Market and event APIs feed the desk. The Contact checkbox that names FormSubmit records consent to that transfer to the United States (Act 18.331, art. 23, subsection 2, letter A). The checkbox on publish records the GitHub one. The other requests do not use that checkbox.\n\nWhat you publish on the map, on GitHub or on a public network (Nostr, Lightning, chain) cannot be fully erased. Erasure applies to our copies; open history and public networks are beyond absolute oblivion. That is stated before you publish.\n\nOpenTimestamps timestamp (optional). If you ask for it, you can seal your Aprender certificate with OpenTimestamps. Only a SHA-256 fingerprint (32 bytes) calculated from the certificate and a random value is sent, never the certificate, your nickname, your answers or any other data. Your browser sends the fingerprint to our server, and our server forwards it to the public OpenTimestamps calendars. Those calendars are third-party services that may be outside Uruguay, and they see the server's IP, not yours. Our server receives your IP as on any visit and handles it as explained under «Security». We do not store the fingerprint or your IP for this feature. The proof is anchored in Bitcoin: it is public, permanent and cannot be deleted (see «immutability»). Until it is confirmed in a block, the timestamp stays pending. You will download two files, the certificate (.json) and the proof (.ots), and both are needed to verify the timestamp. We keep no copy: if you lose them, we cannot recover them. If you share both files, anyone who has them can verify the timestamp and see what the certificate says.",
    },
    {
      title: "Rights",
      id: "derechos",
      body: "You may exercise access, rectification, update, inclusion and erasure (arts. 14 and 15 of Act 18.331). You also have the right not to be subject to a decision with legal effects that significantly affects you, based on processing meant to evaluate aspects of your personality, and to challenge that valuation (art. 16). We do not make that valuation and we do not score people, and, where the GDPR applies, you may also exercise restriction, portability and objection.\n\nRequests are made by writing to privacidad@bitacorabtc.org, with no captcha, and with proof of identity. The Uruguayan deadline is 5 business days (arts. 14 and 15). You may complain to the URCDP (Uruguay) and, in the EU, to the supervisory authority under GDPR art. 77.\n\n{{URCDP}}\n\nIf we detect a security breach that affects personal data, we start taking measures to contain it within 24 hours. If we confirm a security breach that affects your data, we will tell you promptly, as soon as we confirm it, in plain language: what happened, which data were affected, what measures we took and what you can do. In addition, within a maximum of 72 hours of becoming aware, we notify the Unidad Reguladora y de Control de Datos Personales (URCDP), under art. 38 of Act 19.670 and Decree 64/020.",
    },
    {
      title: "Storage on the device (cookies)",
      id: "cookies",
      body: "We do not use analytics, advertising or third-party social cookies. There is no gtag, pixel or marketing CMP.\n\nLanguage is not stored in the browser: it stays in the page address. This device’s notice stores the choice and, only if you accept the cache, the nick and the map cache. The table lists each key. That is terminal storage (ePrivacy art. 5.3). The banner lets you choose “Necessary only” or accept the cache. Fonts are served from this site (not Google Fonts). City-by-IP is not requested until you accept extras or use the locate button.\n\nTo withdraw consent: “Necessary only” on the notice, or clear this site’s data in the browser.",
      table: {
        head: ["Key", "Where", "What for"],
        rows: [
          ["bitacora-storage", "localStorage", "The notice choice: necessary only, or cache."],
          ["bitacora-aprender-v1", "localStorage", "Learn progress and album state, plus your certificate’s random value and the date you requested the timestamp if you generate them; necessary to use the section; stored only in this browser. Cleared with the button to clear this browser’s data."],
          ["bitacora-nick", "localStorage", "Nick, only if the cache is accepted."],
          ["bitacora-map-csv-v1", "localStorage", "Map cache, only if accepted."],
          ["bitacora-places-v1", "localStorage", "Shop cache, only if accepted."],
          ["bitacora-communities-v1", "localStorage", "Community cache, only if accepted."],
          ["bitacora-map-pending", "localStorage and sessionStorage", "A listing left half-finished, this visit."],
          ["bitacora-pin-pending", "localStorage and sessionStorage", "An announcement left half-finished, this visit."],
          ["bitacora-xp-pending", "sessionStorage", "An experience left half-finished, this tab."],
          ["bitacora-storage-seen", "sessionStorage", "The notice was already shown in this tab."],
          ["bitacora-join", "sessionStorage", "The join button was already used in this tab."],
          ["bitacora-chunk-reload", "sessionStorage", "One retry if part of the page failed to load."],
        ],
      },
    },
    {
      title: "Accessibility",
      id: "accesibilidad",
      body: "Technological sovereignty includes using the site with a keyboard and a screen reader. Self-assessment dated 14 October 2026: code and keyboard review. This is not an external audit or a WCAG 2.2 AA or Directive (EU) 2019/882 certificate.\n\nToday: skip link to main (first tab stop, including LABIF), language control with aria, landmarks, a focus ring when tabbing, the storage bar as a region (not a modal), QR alt text, labelled nav, a text list of places under the map, prefers-reduced-motion on the globe (no auto-rotate) and map flights, and a captcha with audio plus a screen-reader announcement (the drawing is visual support).",
      notes: {
        title: "Known limitations",
        items: [
          "The 3D globe cannot be fully operated with the keyboard (WCAG 2.1.1) or a screen reader: it has focus, arrow keys and zoom, but the pins cannot be stepped through one by one. The alternative for seeing the places is the text list under the map.",
          "The candlestick price chart cannot be fully operated with the keyboard (WCAG 2.1.1) or a screen reader: it has focus, pan and zoom, but the candles cannot be stepped through one by one. There is no table of those candles: that alternative is under review.",
        ],
        contact: "If you need this information in another format, write to",
      },
    },
    {
      title: "Children",
      id: "menores",
      body: "The site is not directed at children. Act 18.331 does not set a digital-consent age: the Code on Children and Adolescents and evolving capacity apply; as a rule a legal representative consents. For EEA visitors, GDPR art. 8’s age 16 also applies. We do not verify age. If an adult shows that we collected a child’s data, we erase it.",
    },
    {
      title: "Source · license",
      id: "codigo",
      body: "Bitácora.btc’s program is published under the GNU Affero General Public License v3 (AGPL-3.0). The corresponding source code is what this site serves and the repository https://github.com/prezpablo/bitacora.btc. The full text is at /LICENSE. The short notice is at /COPYRIGHT. OSM and BTC Map data remain under ODbL.",
    },
  ],
};

const pt: { lead: string; blocks: LegalBlock[] } = {
  lead: "A Bitácora.btc é uma bitácora comunitária tocada a partir de Colonia del Sacramento, Uruguai. Não é uma exchange, não custodia fundos e não abre contas. O regime que ordena este texto é a Lei n.º 18.331 de Proteção de Dados Pessoais e Ação de Habeas Data, regulamentada pelo Decreto n.º 414/009, sob controle da URCDP. Brasil e Argentina estão no anexo. Este texto cumpre o dever de informação do art. 13 da Lei 18.331. Descreve o que o site faz hoje: não é um certificado de conformidade nem aconselhamento jurídico.",
  blocks: [
    {
      title: "Aviso legal · responsável",
      id: "aviso",
      body: "A marca do site é Bitácora.btc. O responsável pelo tratamento é uma pessoa física, com domicílio em Colonia del Sacramento, Departamento de Colonia, República Oriental do Uruguai, no âmbito da iniciativa Consciencia Bitcoin by LATAM Cripto Mom. A identidade civil figura nesta página; o endereço para notificações será acrescentado quando estiver constituído. A inscrição na URCDP continua em tramitação. Quem exerce direitos escreve para privacidad@bitacorabtc.org, sem captcha, comprovando a própria identidade.\n\nNão há Encarregado de Proteção de Dados: não é obrigatório (Lei n.º 19.670, art. 40, e Decreto n.º 64/020) porque não somos entidade pública, não tratamos dados sensíveis como atividade principal nem operamos em grande escala. Não há representante na União Europeia (art. 27 do RGPD). O serviço é oferecido a partir do Uruguai para a comunidade bitcoiner da América Latina; se passar a se dirigir de fato ao mercado do EEE, um representante será designado.\n\nO canal para notificações e para exercer direitos é privacidad@bitacorabtc.org, sem captcha. Não há cadastro de usuários, não há autenticação, não há custódia de fundos nem vínculo de carteiras. A Bitácora.btc não é um provedor de serviços de ativos virtuais (Lei n.º 20.345; Lei n.º 20.446, art. 693; Circular do Banco Central n.º 2507, art. 127.22).",
    },
    {
      title: "Termos e condições",
      id: "terminos",
      body: "Estas regras são as condições de uso.",
      clauses: [
        { title: "1. Aceitação", body: "Ler ou percorrer o site não é aceitar estas regras. Você as aceita na caixa, ao publicar uma ficha, um anúncio ou uma experiência, ou ao enviar o formulário de Contato." },
        { title: "2. O que não é", body: "A Bitácora.btc não custodia, não intermedia e não administra chaves. Não presta, de forma habitual e profissional, troca, transferência nem custódia de ativos virtuais, nem participa da oferta de um emissor (Circular do Banco Central n.º 2507, art. 127.22). A Lei n.º 20.345 e o art. 693 da Lei n.º 20.446 incluem esses provedores entre as entidades que o Banco Central supervisiona (Lei n.º 16.696, art. 37, literal H)." },
        { title: "3. Conteúdo de terceiros", body: "O conteúdo do mapa e dos anúncios é publicado por terceiros. O responsável pode retirá-lo se for ilícito, enganoso ou violar estas regras." },
        { title: "4. Carga de um comércio", body: "Quem carrega ou modifica um comércio declara que os dados são verdadeiros e é responsável por mantê-los atualizados." },
        { title: "5. Verificação", body: "A verificação não muda: o código CARGA é publicado num link público e o mapa só se atualiza quando essa prova se confirma." },
        { title: "6. Aportes e mapas", body: "Os aportes próprios ao diretório são publicados sob CC BY 4.0: podem ser copiados citando a Bitácora.btc. Os dados geográficos de OSM e BTC Map seguem a ODbL (© OpenStreetMap contributors). O programa continua na AGPL-3.0. A licença de uma ficha montada a partir desses dados não é afirmada aqui." },
        { title: "7. Mercado", body: "O módulo Mercado é informação educativa: não é aconselhamento financeiro nem recomendação de investimento." },
        { title: "8. Estrela de verificado", body: "A estrela de verificado indica dois links públicos, uma média alta com votos ou a lista de endereços permitidos da fundação. Não é um selo do BCU nem garantia comercial." },
        { title: "9. Lei e tribunais", body: "Lei aplicável: República Oriental do Uruguai. Jurisdição: tribunais do Uruguai. Privacidade: esta mesma página, âncora Privacidade." },
        { title: "10. Experiências", body: "Quem publica uma experiência declara que a atividade, a cidade, a data ou o caráter recorrente, o preço em sats ou o convênio e o link de prova são verdadeiros. Isso fica público sob CC BY 4.0, citando a Bitácora.btc. O código de edição não é publicado e é apagado em 30 dias." },
        { title: "11. Anúncios", body: "Quem publica um anúncio declara que o texto e o link são verdadeiros. O anúncio fica 7 dias no quadro. O código CARGA não é publicado e é apagado em 30 dias." },
        { title: "12. Disputas", body: "Uma disputa de ficha, ou um aviso para retirar conteúdo ilícito ou enganoso, é enviada pelo formulário de Contato, com um ticket. Revisamos e, se couber, retiramos esse conteúdo em 5 dias úteis. Se o pedido for de acesso, retificação ou apagamento, o prazo também é de 5 dias úteis (arts. 14 e 15 da Lei 18.331)." },
        { title: "13. Retirada", body: "Quem publicou uma ficha, um anúncio ou uma experiência pode pedir a retirada pelo mesmo formulário. O prazo é de 5 dias úteis. A retirada vale para as nossas cópias. O que já está no GitHub ou numa rede pública não se apaga por completo." },
        { title: "14. Mudanças", body: "Estas regras podem mudar. Vale o texto publicado nesta página." },
      ],
    },
    {
      title: "Anexo · Brasil, Argentina e Europa",
      id: "anexo",
      body: "Se você está no Brasil, também pode valer a Lei n.º 13.709/2018 (LGPD). Se você está na Argentina, a Lei n.º 25.326. Se você está no Espaço Econômico Europeu, o RGPD (UE 2016/679) e a Diretiva ePrivacy, no que for aplicável. O regime que ordena este texto continua sendo o uruguaio (Lei 18.331). Não há representante na União Europeia nem um encarregado distinto no Brasil ou na Argentina: o responsável continua em Colonia del Sacramento.",
    },
    {
      title: "Que dados se tratam e para quê",
      id: "privacidad",
      body: "Vale o princípio de minimização (arts. 7 e 8 da Lei 18.331): só o necessário para cada finalidade, verdadeiro e não excessivo. Não há scoring de pessoas, não se vendem dados e não há publicidade comportamental.\n\nNão coletamos senhas, documentos de identidade, biometria, histórico financeiro nem chaves de criptoativos. O diretório público não inclui e-mail nem telefone de pessoas: só redes sociais ou identificadores que você publica.\n\nO art. 2 da Lei 18.331 também alcança, quando couber, as pessoas jurídicas. As fichas e os votos de comércios são dados de um terceiro com efeito reputacional: o comércio pode pedir retificação em privacidad@bitacorabtc.org.\n\nInformação do art. 13. O responsável é uma pessoa física em Colonia del Sacramento, Uruguai; o nome civil figura nesta página; o endereço para notificações será acrescentado quando estiver constituído. As finalidades são responder o contato, publicar o diretório e as experiências, e limitar o abuso. Os destinatários estão na seção de terceiros. No Contato, nome, e-mail e mensagem são obrigatórios: sem eles não há resposta. No mapa, o nome é obrigatório para publicar. Você pode pedir acesso, retificação, atualização, inclusão e apagamento, de graça, em 5 dias úteis, em privacidad@bitacorabtc.org. Conservação: contato, 12 meses; anúncio, 7 dias; código CARGA, 30 dias; ficha e experiência, enquanto existirem; código de edição da experiência, 30 dias.",
      table: {
        head: ["Interação", "Dados", "Base (Lei 18.331)", "Conservação"],
        rows: [
          [
            "Contato",
            "Nome, e-mail, motivo e mensagem",
            "Consentimento livre, prévio, expresso e informado (art. 9), documentado com a caixa do formulário",
            "Até 12 meses, salvo reclamação ou obrigação legal",
          ],
          [
            "Mapa / fichas",
            "Nome do lugar, descrição, endereço, horários, redes, URL do logo, coordenadas, votos",
            "Consentimento ao publicar um diretório aberto (art. 9). O que você carrega fica público",
            "Enquanto a ficha existir. O histórico do GitHub pode continuar",
          ],
          [
            "Anúncios comunitários",
            "Nome, texto, URL de prova e redes, código CARGA",
            "Consentimento ao publicar, com prazo semanal",
            "7 dias no quadro. O código CARGA fica 30 dias e não sai no CSV público",
          ],
          [
            "Experiências",
            "Atividade, cidade, data ou «recorrente», preço em sats ou «convênio», URL de prova",
            "Consentimento ao publicar (art. 9). O código de edição não é publicado",
            "Enquanto existir. O código de edição é apagado em 30 dias",
          ],
          [
            "Localização GPS",
            "Coordenadas do dispositivo",
            "Consentimento do navegador. Não liga sozinha",
            "Não fica no servidor; só centraliza o mapa na sessão",
          ],
          [
            "Cidade por IP",
            "Cidade aproximada (GeoJS)",
            "Consentimento: extras do dispositivo ou o botão de localização",
            "Não fica gravada. Em caso de abuso, guarda-se um HMAC-SHA256 truncado do IP: dado pseudonimizado, não o IP em claro",
          ],
          [
            "Segurança",
            "HMAC-SHA256 truncado do IP (dado pseudonimizado), ticket de captcha, limite de envios",
            "Necessário para prestar o serviço e reduzir spam ou ataques (não é telemetria nem analítica)",
            "Janela do limite: 2 horas. O captcha expira. A chave desse resumo foi trocada em 14 de outubro de 2026; a anterior não se conserva",
          ],
          [
            "Este dispositivo",
            "Idioma; se você aceitar, apelido e cache do mapa",
            "Idioma: necessário para mostrar o site. O resto, consentimento do aviso (ePrivacy)",
            "Até você apagar os dados do navegador ou escolher «Só o necessário»",
          ],
        ],
      },
    },
    {
      title: "Transferências, terceiros e imutabilidade",
      id: "terceros",
      body: "O tratamento é feito num servidor contratado (VPS Njalla) e no seu navegador. Há operadores e destinatários fora do Uruguai e, em alguns casos, fora do EEE. A lista, com nome e país, está abaixo.\n\nO GitHub (EUA) hospeda o CSV público do mapa e dos anúncios, sem códigos CARGA nem e-mails. O FormSubmit reenvia o formulário de Contato para o Gmail. O Nominatim/OpenStreetMap resolve endereços. O GeoJS estima a cidade se você autorizar. APIs de mercado e de eventos alimentam o desk. A caixa de Contato que nomeia o FormSubmit documenta o consentimento a essa transferência para os Estados Unidos (Lei 18.331, art. 23, inciso 2º, alínea A). A caixa ao publicar documenta a do GitHub. As outras consultas não usam essa caixa.\n\nO que você publica no mapa, no GitHub ou numa rede pública (Nostr, Lightning, cadeia) não se apaga por completo. O direito de apagamento vale para as nossas cópias; o histórico aberto e as redes públicas escapam a um esquecimento absoluto. Isso é informado antes de publicar.\n\nSelo de tempo com OpenTimestamps (opcional). Se você pedir, pode selar o seu certificado do Aprender com OpenTimestamps. Só é enviada uma impressão SHA-256 (32 bytes) calculada a partir do certificado e de um valor aleatório, nunca o certificado, o seu apelido, as suas respostas nem outros dados. O seu navegador envia a impressão ao nosso servidor, e o nosso servidor a reenvia aos calendários públicos do OpenTimestamps. Esses calendários são serviços de terceiros que podem estar fora do Uruguai e veem o IP do servidor, não o seu. O nosso servidor recebe o seu IP como em qualquer visita e o trata como explicado em «Segurança». Não guardamos a impressão nem o seu IP para esta função. A prova fica ancorada no Bitcoin: é pública, permanente e não pode ser apagada (ver «imutabilidade»). Até ser confirmado em um bloco, o selo fica pendente. Você vai baixar dois arquivos, o certificado (.json) e a prova (.ots), e os dois são necessários para verificar o selo. Não guardamos cópia: se você os perder, não podemos recuperá-los. Se você compartilhar os dois arquivos, quem os tiver pode verificar o selo e ver o que diz o certificado.",
    },
    {
      title: "Direitos",
      id: "derechos",
      body: "Você pode exercer acesso, retificação, atualização, inclusão e apagamento (arts. 14 e 15 da Lei 18.331). Também o direito de não ficar sujeito a uma decisão com efeitos jurídicos que o afete de maneira significativa, baseada num tratamento de dados destinado a avaliar aspectos da sua personalidade, e de impugnar essa valoração (art. 16). Aqui não há essa valoração nem scoring de pessoas. Se o RGPD for aplicável, também limitação, portabilidade e oposição.\n\nO pedido é feito escrevendo para privacidad@bitacorabtc.org, sem captcha, com prova de identidade. O prazo uruguaio é de 5 dias úteis (arts. 14 e 15). Reclamação perante a URCDP (Uruguai) e, na UE, perante a autoridade de controle do art. 77 do RGPD.\n\n{{URCDP}}\n\nSe detectarmos uma violação de segurança que afete dados pessoais, começamos a tomar medidas para contê-la dentro de 24 horas. Se confirmarmos uma violação de segurança que afete seus dados, avisamos você o quanto antes, assim que a confirmarmos, em linguagem clara: o que aconteceu, quais dados foram afetados, que medidas tomamos e o que você pode fazer. Além disso, num prazo máximo de 72 horas a contar de quando tomamos conhecimento, notificamos a Unidad Reguladora y de Control de Datos Personales (URCDP), conforme o art. 38 da Lei 19.670 e o Decreto 64/020.",
    },
    {
      title: "Armazenamento no aparelho (cookies)",
      id: "cookies",
      body: "Não usamos cookies de analítica, de publicidade nem de redes sociais de terceiros. Não há gtag, pixel nem CMP de marketing.\n\nO idioma não fica no navegador: vai no endereço da página. O aviso deste aparelho guarda a escolha e, só se você aceitar o cache, o apelido e o cache do mapa. A tabela lista cada chave. Isso é armazenamento no aparelho (art. 5, n. 3, da ePrivacy). O aviso permite «Só o necessário» ou aceitar o cache. As fontes vêm deste site (não do Google Fonts). A cidade por IP não é pedida até você aceitar extras ou usar o botão de localização.\n\nPara retirar o consentimento: «Só o necessário» no aviso, ou apagar os dados deste site no navegador.",
      table: {
        head: ["Chave", "Onde", "Para quê"],
        rows: [
          ["bitacora-storage", "localStorage", "A escolha do aviso: só o necessário ou cache."],
          ["bitacora-aprender-v1", "localStorage", "Progresso de Aprender e do álbum, e o valor aleatório do seu certificado e a data em que você pediu o selo se você os gerar; necessário para usar a seção; só neste navegador. Apaga-se com o botão de apagar dados deste navegador."],
          ["bitacora-nick", "localStorage", "Apelido, só se o cache for aceito."],
          ["bitacora-map-csv-v1", "localStorage", "Cache do mapa, só se for aceito."],
          ["bitacora-places-v1", "localStorage", "Cache de comércios, só se for aceito."],
          ["bitacora-communities-v1", "localStorage", "Cache de comunidades, só se for aceito."],
          ["bitacora-map-pending", "localStorage e sessionStorage", "Ficha pela metade, nesta visita."],
          ["bitacora-pin-pending", "localStorage e sessionStorage", "Anúncio pela metade, nesta visita."],
          ["bitacora-xp-pending", "sessionStorage", "Experiência pela metade, nesta aba."],
          ["bitacora-storage-seen", "sessionStorage", "O aviso já apareceu nesta aba."],
          ["bitacora-join", "sessionStorage", "O botão de participar já foi usado nesta aba."],
          ["bitacora-chunk-reload", "sessionStorage", "Uma nova tentativa se uma parte da página não carregou."],
        ],
      },
    },
    {
      title: "Acessibilidade",
      id: "accesibilidad",
      body: "A soberania tecnológica inclui poder usar o site com teclado e leitor de tela. Declaração de autoavaliação, 14 de outubro de 2026: revisão de código e teclado. Não é auditoria externa nem certificado WCAG 2.2 AA nem Diretiva (UE) 2019/882.\n\nHoje: link de salto para o conteúdo (primeiro controle ao usar Tab, também no LABIF), seletor de idioma com aria, landmarks, anel de foco ao usar Tab, barra de armazenamento como região (não modal), QR com texto alternativo, navegação rotulada, lista textual de lugares sob o mapa, prefers-reduced-motion no globo (sem rotação automática) e nos deslocamentos do mapa, e captcha com áudio e aviso para leitor de tela (o desenho é apoio visual).",
      notes: {
        title: "Limitações conhecidas",
        items: [
          "O globo 3D não pode ser operado por completo com o teclado (WCAG 2.1.1) nem com leitor de tela: tem foco, setas e zoom, mas os pinos não podem ser percorridos um a um. A alternativa para ver os lugares é a lista textual sob o mapa.",
          "O gráfico de velas do preço não pode ser operado por completo com o teclado (WCAG 2.1.1) nem com leitor de tela: tem foco, deslocamento e zoom, mas as velas não podem ser percorridas uma a uma. Não há uma tabela dessas velas: essa alternativa está em revisão.",
        ],
        contact: "Se você precisar desta informação em outro formato, escreva para",
      },
    },
    {
      title: "Menores",
      id: "menores",
      body: "O site não se destina a crianças. A Lei 18.331 não fixa uma idade de consentimento digital: vale o Código da Infância e da Adolescência e a capacidade progressiva; em regra, consente o representante legal. Para visitantes do EEE, também vale o limite de 16 anos do art. 8 do RGPD. Não verificamos idade. Se um adulto provar que coletamos dados de uma criança, nós os apagamos.",
    },
    {
      title: "Código · licença",
      id: "codigo",
      body: "O programa da Bitácora.btc é publicado sob a GNU Affero General Public License v3 (AGPL-3.0). O código-fonte correspondente é o que este site entrega e o repositório https://github.com/prezpablo/bitacora.btc. O texto integral está em /LICENSE. O aviso curto está em /COPYRIGHT. Os dados de OSM e BTC Map seguem a ODbL.",
    },
  ],
};

export const LEGAL_EU: Record<AppLang, { lead: string; blocks: LegalBlock[] }> = { es, en, pt };

/** Con domicilio cargado, la frase vuelve a decir que figura en la página. Sin él, no. */
const NOTICE_READY: Record<AppLang, Array<[string, string]>> = {
  es: [
    [
      "La identidad civil figura en esta página; el domicilio para notificaciones se agregará cuando esté constituido.",
      "La identidad civil y el domicilio de notificación figuran en esta página.",
    ],
    [
      "el nombre civil figura en esta página; el domicilio para notificaciones se agregará cuando esté constituido.",
      "el nombre civil y el domicilio de notificación figuran en esta página.",
    ],
  ],
  en: [
    [
      "The civil identity is on this page; the address for legal notices will be added once it is set up.",
      "The controller’s civil identity and notice address are on this page.",
    ],
    [
      "the civil name is on this page; the address for notices will be added once it is set up.",
      "the civil name and the notice address are on this page.",
    ],
  ],
  pt: [
    [
      "A identidade civil figura nesta página; o endereço para notificações será acrescentado quando estiver constituído.",
      "A identidade civil e o endereço para notificações estão nesta página.",
    ],
    [
      "o nome civil figura nesta página; o endereço para notificações será acrescentado quando estiver constituído.",
      "o nome civil e o endereço para notificações estão nesta página.",
    ],
  ],
};

export function withNoticeAddress(text: string, lang: AppLang) {
  if (!legalFilled(LEGAL.address)) return text;
  return (NOTICE_READY[lang] || []).reduce((out, [from, to]) => out.split(from).join(to), text);
}

/** Tres estados. Sin número no se imprime «en trámite» como si lo fuera. Sin fecha confirmada, no se imprime. */
export function urcdpParagraph(
  lang: AppLang,
  fields: { date: string; file: string; reg: string } = {
    date: LEGAL.filingDate,
    file: LEGAL.expediente,
    reg: LEGAL.inscription,
  },
) {
  const date = legalFilled(fields.date) ? fields.date : "";
  const file = legalFilled(fields.file) ? fields.file : "";
  const reg = legalFilled(fields.reg) ? fields.reg : "";
  if (file) {
    const row = {
      es: `Inscripción URCDP. Número de trámite: ${file}.`,
      en: `URCDP registration. Procedure number: ${file}.`,
      pt: `Inscrição na URCDP. Número do processo: ${file}.`,
    }[lang];
    const extra = reg
      ? { es: ` Número de inscripción: ${reg}.`, en: ` Registration number: ${reg}.`, pt: ` Número de inscrição: ${reg}.` }[lang]
      : "";
    return row + extra;
  }
  if (date) {
    return {
      es: `La inscripción de las bases de contacto y de seguridad ante la URCDP se presentó el ${date}. La URCDP todavía no asignó número de trámite.`,
      en: `Registration of the contact and security databases with the URCDP was filed on ${date}. The URCDP has not yet assigned a procedure number.`,
      pt: `A inscrição das bases de contato e de segurança perante a URCDP foi apresentada em ${date}. A URCDP ainda não atribuiu número de processo.`,
    }[lang];
  }
  return {
    es: "La inscripción de las bases de contacto y de seguridad ante la URCDP está solicitada. La URCDP todavía no asignó número de trámite. El número se publicará en esta página cuando exista.",
    en: "Registration of the contact and security databases with the URCDP has been requested. The URCDP has not yet assigned a procedure number. The number will be published on this page when it exists.",
    pt: "A inscrição das bases de contato e de segurança perante a URCDP está solicitada. A URCDP ainda não atribuiu número de processo. O número será publicado nesta página quando existir.",
  }[lang];
}

export function withUrcdp(text: string, lang: AppLang) {
  return text.split("{{URCDP}}").join(urcdpParagraph(lang));
}

export function legalBody(text: string, lang: AppLang) {
  return withNoticeAddress(withUrcdp(text, lang), lang);
}
