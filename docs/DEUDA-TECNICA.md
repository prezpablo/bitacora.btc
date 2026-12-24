# Deuda técnica vigente — Bitácora.btc

**Al 23 de diciembre de 2026** (Uruguay, UTC−3), sobre `main` (incluye #74).
**Canónica:** `https://bitacorabtc.org` · VPS Njalla (Caddy → Node :8080)
**Repo:** `prezpablo/bitacora.btc`
**Cola:** [`deuda-cola.json`](deuda-cola.json). Los abiertos llevan `phase` con el grupo de acá. Mismos ids, mismas prioridades, mismo `open`.
**Al lado:** [`DEUDA-LEGAL.md`](DEUDA-LEGAL.md) · [`DEUDA-PLAN-HIBRIDO.md`](DEUDA-PLAN-HIBRIDO.md) · `npm run deuda:status`

Ningún id se borra ni se renumeró. Lo cerrado está al final, en una tabla.

## Resumen

Abiertos: **0** en P1, **5** en P2, **9** en P3. Son **14**.

En `main` desde la lectura del 15 dic:

- **#66** (18 dic 2026). El aviso ya no aplasta el globo y un chunk viejo recarga una vez. D-REV14-14 sigue abierto: el aviso de la primera visita sigue grande.
- **#67** (19 dic 2026). Un comercio sin web ni redes se edita con el aval de una comunidad de Bitácora.
- **#68** (21 dic 2026). Bump del grupo npm minor/patch, 32 paquetes.
- **#70** (21 dic 2026). `react-day-picker` pasó de 9.14.0 a 10.0.3. El corte 1 lo sacó del árbol: nadie lo importa.
- **#71** (21 dic 2026). `semver` 6.3.1 → 6.3.2.
- **#72** (21 dic 2026). Corte 1: reserva de logos, tope del edit, contraste de notas, placeholder, svg del subsidio y pt-BR.
- **#73** (21 dic 2026). Corte 2: anclas sin salto de layout, consentimiento junto a Pedir código, viewport-fit, pie accesible y Place en inglés.
- **#74** (23 dic 2026). Fase 4: `desk.tsx` partido en salas. Cierra D-REV14-07 y D-REV14-16.

Los cinco que siguen:

1. **D-HOWTO-02** (P2). El alta tiene que confirmar que el pin no cae al agua.
2. **D-HOWTO-03** (P2). Nombres iguales y cercanos, mismo país. Absorbe D-VIVO-01.
3. **D-REV14-12** (P2). Subir «Pedir código» y las fichas a 44 px.
4. **D-REV14-14** (P2). La primera visita, el aviso de almacenamiento sigue grande.
5. **D-REV15-01** (P2). La lista de terceros de /legal no nombra todas las fuentes que pide el servidor.

**A-12** («Bircoiner») sigue cerrado. Es la marca. El dueño lo confirmó el 14 dic 2026: no corregir. Quedó anotado en #59.

Las fases 1 a 4 ya están en `main`: guards y salas (#44, #52), header y pestañas (#55), pie que baja con la página (#56), CTA del globo (#57), `desk.tsx` partido (#74). La fase 5 reordena las mudanzas del 14 dic 2026 y cierra D-REV14-15, D-REV14-17 y D-REV14-18 en este corte.

## Arreglos chicos

PRs cortos, cada uno por su lado. **D-REV14-19** lo ve el dueño en el servidor: no entra en un PR de código.

| Id | Pri | Qué falta |
|---|---|---|
| **D-HOWTO-02** | P2 | La vista inicial ya centra tierra (oeste de Brasil, #33, 10 dic 2026). Falta que el alta confirme que el pin no cae al agua. |
| **D-HOWTO-03** | P2 | Los nombres iguales y cercanos, mismo país, ya quedan en una fila (#33). Sigue abierto y absorbe **D-VIVO-01**: Santa Fe y Santa Fe Capital, San José y su área metropolitana, y «Rio do Brasil» como Río de Janeiro. |
| **D-REV14-19** | P3 | Servidor, lo anota el dueño. El HTML no trae `Cache-Control`. `/assets/*` manda `immutable` y en el sitio esa cabecera sale duplicada. Una sola `immutable`, y una cabecera corta para el HTML. |

## Fase 4: dividir desk.tsx

Cerrada en #74. `desk.tsx` queda como composición de las salas. El scroll interno muerto salió. Los guards miden el piso de tamaño y el contraste, no una cadena de CSS ni un hex fijo.

## Fase 5: reordenar

Cerrada en este corte. Las cuatro salas siguen en la barra y ahora se recorren en un solo scroll.

- Soberanía vive en Aprender, bajo «Hacia dónde vamos», marcada como propuesta. El mapa de anclas guarda `proposal`.
- Contacto y Contribuí viven bajo Comunidad.
- `#datos` sigue en el pie.

## Fase 6: tamaños y QA

| Id | Pri | Qué falta |
|---|---|---|
| **D-REV14-12** | P2 | En escritorio «Pedir código» mide 36 px de alto con texto de 12 px. Las fichas miden 40 px en el celular y 36 en escritorio. Subir el botón a 44 px y el texto a 14 px, y las fichas a 44 px. En el celular el botón del formulario ya está en 48. |
| **D-REV14-14** | P2 | La primera visita, el aviso de almacenamiento tapa cerca de media pantalla y esconde «Entrar al mapa». Achicarlo. Que Legal se alcance sin cerrar el aviso ya cerró en D-REV14-27 (#62). |

## Rutas propias /aprender /comunidad /mercado

No hay id. La `route` de cada sala sigue en null.

Antes de codear hace falta el dato legal, por ruta:

- terceros
- almacenamiento
- formularios
- logs del servidor
- el mapa de redirecciones desde los hashes viejos
- el pie, que es el mismo en todas

Sin eso no se parte `/` en `/aprender`, `/comunidad` y `/mercado`.

## Dependencias

**D-DEPS** está cerrado: Firebase, better-auth y el cliente OAuth de preview salieron del árbol.

Siguen abiertos y diferidos, sin id nuevo. No se mergean en este corte. No es `npm audit fix`.

El corte 1 sacó dependencias que no se importan en `src/`, `server/`, `scripts/` ni la config: `react-day-picker` (el bump de #70), `date-fns`, `cmdk`, `vaul`, `sonner`, `@tanstack/react-table`, `react-resizable-panels`, `react-hook-form`, `@hookform/resolvers`, `tw-animate-css`, los `@radix-ui/*` salvo `@radix-ui/react-slot`, y `eslint-plugin-prettier`. Queda `eslint-config-prettier`, que sí usa `eslint.config.mjs`.

| PR | Qué pide | Estado |
|---|---|---|
| [#69](https://github.com/prezpablo/bitacora.btc/pull/69) | `@eslint/js` 9.39.5 → 10.0.1 | abierto, diferido |
| [#46](https://github.com/prezpablo/bitacora.btc/pull/46) | `eslint` 9.39.5 → 10.17.0 | abierto, diferido |
| [#30](https://github.com/prezpablo/bitacora.btc/pull/30) | `eslint-plugin-react-hooks` 5.2.0 → 7.1.1 | abierto, diferido |

## En pausa

- **Comunidades aliadas.** El chip ya está (D-ALIADAS, 3 nov 2026), dentro de Comunidad. No es una quinta sala y no hay formulario. Sumar más fichas espera.
- **Fase 8.** No arranca. No hay ids a su nombre.
- **D-HASH** (P3). El carrusel de Máquinas ya está en Minar. El botón «Hablar con un minero» sigue apagado hasta un canal https.
- **D-NODO** (P3). Sin nodo en Colonia no hay túnel. El script sale si el host está vacío. No se abre la billetera ni se usa Cloudflare.

## Otros

| Id | Pri | Qué falta |
|---|---|---|
| **D-REV14-21** | P3 | La CSP reporta un `eval` de zod. Es benigno: `script-src` no trae `unsafe-eval`. Dejar el reporte. No abrir `unsafe-eval`. El 404 de `/logo` sigue en D-VIVO-04. |
| **D-VIVO-04** | P3 | Fotos de comunidades en 404 y `/logo` con una URL vacía o mal formada. Falta rechazar la URL rota. La reserva cuando la imagen falla cerró en D-REV14-05. |
| **D-TILE-LATAM** | P3 | Recorte PMTiles de Latam solo si OpenFreeMap se calla. No ahora. |
| **D-SQL-ONE** | P3 | Un solo proceso escribe `bitacora.sqlite`. No se parte la base mientras `node:sqlite` sea experimental. |
| **D-REV15-01** | P2 | La lista de terceros de /legal sale de THIRD_PARTIES (src/domain/third-parties.ts), la misma en es, pt y en. Nombra «Cotizaciones» (Binance, OKX, Coinbase y otros exchanges, más Yahoo Finance) y «Datos on-chain» (mempool.space, blockstream.info, blockchain.info). No nombra alternative.me (miedo y codicia), bitbo.io (flujos ETF), Polymarket (Ley CLARITY), CoinGecko (tendencia de Pulso), bitcoiner.live (respaldo de comisiones), CryptoCompare y los RSS de noticias (Bitcoin Magazine, Optech, CoinDesk, Cointelegraph, CryptoSlate), ni Stacker News (feed de Comunidad). Visto el 15 dic 2026 en el sitio en vivo, en es, pt y en. L-THIRD, cerrado, solo cubre los hosts de la CSP que llama el navegador; estas fuentes las pide el servidor. Revisar con Valeria. /legal no se toca sin la dirección acordada. |
| **D-REV15-02** | P3 | Los flujos ETF salen del HTML de bitbo.io (fetchEtfFlows, src/infrastructure/extra-feeds.ts): se leen la tabla y los arreglos const historyUsd / historyBtc de la página. Si bitbo cambia el HTML, se rompe. Si falla y hay copia anterior, withLastKnown la devuelve; si no hay copia, getEtfFlows da null y el panel no aparece. Eso es lo que cerró D-MKT: no reabrirlo. Falta evaluar una fuente de respaldo. Mostrar «sin datos» en vez de esconder el panel sería otro cambio y lo decide el dueño. |
| **D-REV15-03** | P3 | Pedido del dueño (15 dic 2026): nombrar las páginas de donde sacamos la información, con crédito. Hoy varias lo dicen en pantalla: el precio nombra Hyperliquid, Binance u OKX; miedo y codicia enlaza Alternative.me; ETF dice «Bitbo · EE.UU.» sin enlace; CLARITY enlaza «Ver en Polymarket»; Red Bitcoin dice mempool.space; liquidez dice OKX; cada titular de Pulso muestra su medio; Comunidad dice Stacker News; los eventos listan sus fuentes. No nombran la fuente la ficha «Tendencias» de Pulso (cambio de 24 h de CoinGecko) y el mapa de calor de liquidaciones (velas de varios exchanges). Revisar cada dato de Mercado, Pulso y Comunidad, y dejar al lado el nombre de la página de origen, con enlace cuando haya página pública. Es el crédito visible, aparte de la lista de terceros de /legal (D-REV15-01). Si algún texto toca /legal, lo revisa Valeria. |

## Cerrado

142 ids. Si la columna del PR dice «—», el cierre es anterior a este índice: la fecha es la que ya tenía la nota, o no había una. **D-VIVO-01** no lo cerró un PR: se unió a D-HOWTO-03, que sigue abierto.

| Id | Qué era | Cerrado por | Fecha |
|---|---|---|---|
| D-TILE-ZIP | CSP del origen incluye arcgisonline y opentopomap; no tile.openstreetmap ni cartocdn | — | — |
| D-FOSS | 3 nov 2026. GitHub 200 anónimo, LICENSE AGPL y el pie de bitacorabtc.org enlaza el commit. | — | 3 nov 2026 |
| L-MANIF | 15 oct 14:22 UTC. bitacorabtc.org tiene un solo manifiesto. /__grok/manifest da 404. No hay extensions.js. healthz ok. | — | 15 oct |
| L-GUARD | 15 oct: los 8 vigilantes leen takePublicVote, spokenId, legalHref y Junte-se. La página no se tocó. | — | 15 oct |
| L-PWA-LOAD | 15 oct: grok-pwa-plugin.test.mjs arranca, 45/45. No se inventó langFromSearch. | — | 15 oct |
| L-ARQ | 15 oct: ARQUITECTURA.md dice cuatro salas, casa en el globo, gráfico propio y /manifest.webmanifest. | — | 15 oct |
| D-PIN-01 | spend-map ya no hardcodea bbox MVD; pushBbox al crear el mapa | — | — |
| D-VIZ-01 | price-chart usa bit-stage; package.json sin recharts | — | — |
| D-VIZ-02 | ETF y heatmap al ancho del padre; no SVG 720/920 fijos | — | — |
| D-VIZ-03 | ticks, hit 24px, EMA en menú | — | — |
| D-PIN-02 | catalog/fetchMerchants sin LIMIT 800 ciego; Supercluster por zoom | — | — |
| D-UX-13 | chip-row+inert en HTML .org; grid-cols-2 eventos; bit-stage; globo no espera geojson | — | — |
| D-PIN-03 | payload flaco id,lat,lon,icon al cluster; getMerchant al clic | — | — |
| D-SMOKE-12 | P0-12 = /data/btcmap-shops.json y btcmap-comms.json 200. /data/shops.json 404 no es DEGRADA | — | — |
| D-STATS | copy globo Latam vs mundial en i18n es/pt/en | — | — |
| D-CTA | QR donar fuera del header Sumate | — | — |
| D-418 | / sin ?lang= no hidrata otro idioma desde localStorage | — | — |
| D-GLOBE-INIT | sin timeout 8s; prefetch 1.9MB; hasWebGL | — | — |
| D-TILE-03 | teselas OpenFreeMap público + OTM; CSP sin arcgisonline | — | — |
| D-SKIP-404 | 404 tiene SkipLink + main#contenido | — | — |
| D-LIC | LICENSE AGPL-3.0 en raíz y /LICENSE; ancla legal#codigo; 404 enlaza | — | — |
| D-PWA | manifest /manifest.webmanifest + /icon-180.png; no /__grok/ en __root | — | — |
| D-CSP-IMG | img-src sin https: comodín; logos/eventos vía /logo | — | — |
| D-MKT | ETF/FG/liq/clarity/onchain null si vacío; precio+fees siguen | — | — |
| D-QA | tsc --noEmit 0; eslint . --max-warnings 0; quality --full falla si no | — | — |
| D-GLOBE | 14 oct: el juicio queda. Se abre en el globo. Si hay una CARGA a medias, se abre en el mapa y Volver no la abandona. Una red lenta no apaga el globo. | — | 14 oct |
| D-GLOBE-KEYS | globo: flechas giran, +/- zoom, Enter entra, Esc mapa; pines html tabIndex -1 | — | — |
| D-BANNER | banner storage compacto tras 1ª visita (sessionStorage); --storage-pad en pie | — | — |
| D-LABIF | /labif robots noindex,follow (SSR + SeoHead) | — | — |
| D-A11Y-24 | a[href$='/#datos'] min-h-6 min-w-6; .kicker LABIF #9a5600 | — | — |
| D-SITEMAP | sitemap lastmod = día del ZIP/build, no 2026-09-07 | — | — |
| D-SMOKE-09 | prompt corto SMOKE-DIARIO: sitemap sin labif/LICENSE; P0-12 = btcmap-shops.json | — | — |
| D-GLOBE-HERO | cifras en recuadro encima del lienzo; planeta no tapado; bit-globe con altura propia | — | — |
| D-FOUNDING | Consciencia Bitcoin: descripción educación/psicología + iconos YT/X/TikTok/IG/Telegram | — | — |
| D-CTA-SHORT | CTA móvil navSumateShort; href Telegram; no tapa wordmark | — | — |
| D-PIN-03+ | GET /map-shops por bbox, tope 800, sin descripción; clic sigue en getMerchant | — | — |
| D-GLOBE-PERF | antialias off solo en 3G con DPR<=2; pines HTML, sin pointsMerge | — | — |
| D-DEPS | Firebase, better-auth y el cliente OAuth de preview salieron del árbol. TanStack quedó en la línea que resuelve seroval parcheado. BITACORA_IP_PEPPER es… | — | — |
| D-BAK-ON | 14 oct 20:59 UTC. Timers activos y bitacora-20261014-2059.sqlite.gz en /var/backups/bitacora. | — | 14 oct |
| D-BAK-OFF | 14 oct 18:03 -03. Los gzip están en Documents\bitacora-backups de la PC, incluido el de las 20:59 UTC. | — | 14 oct |
| D-AEO-FAQ | FAQ es/pt/en visible: Bitácora no clona BTC Map; overlay propio, resto federado | — | — |
| D-COPY-FED | leyenda del globo: cifras = red federada BTC Map, no el overlay | — | — |
| D-EVT-HTML | 6 próximos eventos en HTML (título, ciudad, fecha); sin scraper nuevo | — | — |
| D-SEO-CITY | congelado: ciudad solo con ≥3 pines del overlay; no fichas federadas; no sitemap vacío | — | — |
| D-PATCH-ALL | ficha BTC Map se edita y se guarda en map.csv de Bitácora; el origen no se toca; CARGA sigue | — | — |
| D-EXPERIENCIA | chip en Comunidad; CARGA; ciudad, fecha o recurrente, sats o a convenir; sin pasarela ni sitemap | — | — |
| D-STATUE | capa mapa+globo; Budapest, El Zonte, Lugano (reinstalada 24 oct 2025), Tokio, Hanói (solo sábados), Nueva York (NYSE, no abierta al público) y Viena; sin… | — | 24 oct 2025 |
| L-CFG | src/domain/legal-config.ts: corchetes vacíos; correo privacidad@ real | — | — |
| L-CONSENT | casilla contact solo en Contacto; publish en altas sin FormSubmit; mailto en pie, aviso y derechos | — | — |
| L-THIRD | THIRD_PARTIES cubre font/img/connect/form-action; test contra Caddyfile | — | — |
| L-PRIV | art. 13 y plazos en /legal; brecha y clone en docs/TODO-legal.md | — | — |
| L-TERMS | índice, versión 2.0, 9 cláusulas, anexo regional; anclas del pie vivas | — | — |
| L-OPS | consent_log sin IP; incidentes.md y aviso de 72 h; retain 30 días | — | — |
| L-COPY | acuse solo si FormSubmit pide; pt-BR; /COPYRIGHT; EMA etiquetada; apodo público | — | — |
| L-A11Y | enlace del captcha, role=alert, lista del globo y resumen del gráfico | — | — |
| L-BRACKET | casilla y /legal no imprimen un dato de LEGAL que siga entre corchetes | — | — |
| L-CONTRA | derechos por privacidad@ sin captcha; Ley 17.250 fuera del aviso | — | — |
| L-ACK | el acuse de FormSubmit sale solo si la persona marca la casilla | — | — |
| L-N1 | GitHub y Gmail están en thirdRecipients, no bajo el título que dice que no reciben datos | — | — |
| L-XFER | casilla aparte de Contacto nombra FormSubmit; /legal ya no dice que una casilla cubre todas las transferencias | — | — |
| L-IP | el renglón de FormSubmit dice que el navegador también le envía la IP | — | — |
| L-PAIS | A-03: OpenFreeMap, BTC Map, GeoJS, ipwho.is y Lingva no dicen no declarado pelado; país con fuente o país no informado por el proveedor; no se inventa | — | — |
| L-URCDP | A-02: no aparece Número de trámite: en trámite; tres estados; sin número se dice que la URCDP no lo asignó; la fecha se omite hasta que Pablo la confirme;… | — | — |
| L-VALOR | derechos en es/pt/en nombran impugnar valoraciones | — | — |
| L-TAKEDOWN | 13 nov 2026. Pablo fijó 5 días hábiles para denunciar contenido ilícito o engañoso y retirarlo, y el mismo plazo para el retiro que pide quien publicó.… | — | 13 nov 2026 |
| L-PSAV | cita de Ley 20.446 y Circular BCU 2507 solo después de leer el texto; hoy solo 20.345 | — | — |
| L-MKT-COPY | el home no dice barre shorts | — | — |
| L-LABIT | A-27: el banner de LABITCONF se etiqueta solo cuando Pablo diga si hay contraprestación | — | — |
| A-01 | sin domicilio de notificación el aviso no dice que figura en la página; queda la ciudad; ninguna calle se publica | — | — |
| A-04 | la cita es Ley 18.331, art. 23, inciso 2º, literal A; no se inventa el plazo de logs ni el de FormSubmit | — | — |
| A-07 | la hora del mercado lleva zona; la serie modelo no muestra una cifra sin decir que no es cotización | — | — |
| A-08 | 14 reglas en es/pt/en; el plazo de disputas queda oculto hasta que Pablo lo dé; la ODbL sobre fichas derivadas no se afirma hasta verificar | — | — |
| A-09 | los envíos llevan la versión del texto; no se guarda la IP en claro | — | — |
| A-10 | título Textos legales; la fecha de vigencia no se imprime si sigue en corchetes | — | — |
| A-11 | /legal no publica Brechas en curso ni Plan: | — | — |
| A-12 | Intencional, confirmado por el dueño el 14 dic 2026: no corregir. | #59 | 15 dic 2026 |
| A-13 | el aviso de vulneración no dice cuando corresponda | — | — |
| A-14 | cron borra CARGA y el código de experiencias a los 30 días y los pines a los 7; Gmail no se borra desde el VPS | — | — |
| A-15 | la tabla de cookies sale de las claves reales; un nombre de animación no se documenta como almacenamiento | — | — |
| A-17 | mailto visible junto al captcha en los formularios que lo usan | — | — |
| A-18 | la apertura no lidera con el RGPD; anexo Brasil y Argentina; el párrafo del EEE no se inventa | — | — |
| A-21 | la primera mención técnica en /legal se explica; allowlist no se traduce como lista de fundadores | — | — |
| A-22 | selector de idioma, rangos del gráfico, controles del mapa y captcha miden al menos 24 px o tienen el espacio equivalente | — | — |
| A-23 | hay lista de lugares y resumen de precio en texto, sin depender del globo ni del canvas | — | — |
| A-25 | privacyArt13 no viaja en el bundle si ninguna pantalla la usa | — | — |
| A-26 | junto al QR de sats se dice que el aporte es voluntario, público y no se revierte | — | — |
| A-29 | el error de un formulario se anuncia y queda ligado al campo | — | — |
| A-31 | si se nombra la LGPD art. 14, la frase es sobre niños menores de 12; no se agrega adolescentes hasta verificar | — | — |
| A-30 | la autoevaluación de accesibilidad está fechada el 14 de octubre de 2026 y sigue sin ser certificado | — | — |
| S-SVG | 14 oct: /logo no devuelve SVG. Lo pasa a JPEG o responde 404. CSP de esa ruta: default-src none. Entra con el próximo ZIP. | — | 14 oct |
| S-VOTE | 14 oct: un id vota una vez por envío. El 5 suelto no pisa el promedio: solo vale sumar una estrella. | — | 14 oct |
| S-PATCH | 14 oct: con la estrella, el parche público no escribe logo ni redes. El token CARGA sí. El texto vacío sigue pudiendo completarse. | — | 14 oct |
| S-VOTE-WHO | 15 oct: vote_cast guarda el HMAC por ficha. Un segundo envío de la misma IP no suma. La reputación de la estrella sigue. Falta el ZIP. | — | 15 oct |
| S-REBIND | 15 oct: el socket usa la IP ya validada. Siguen 5 s, 200 KB y los saltos a mano. Falta el ZIP. | — | 15 oct |
| S-CSP-NONCE | 15 oct: HTML de producción con nonce y script-src sin unsafe-inline. style-src no cambia. Falta el ZIP. | — | 15 oct |
| D-TR-CACHE | 15 oct: traducción buena en SQLite por URL, 24 h, también tras reiniciar. Mismo idioma no llama a la API. Un fallo no se guarda. Falta el ZIP. | — | 15 oct |
| D-LIQ-ZOOM | 15 oct: el zoom recalcula el mapa en un worker. La vista inicial sigue viniendo del servidor. Falta el ZIP. | — | 15 oct |
| D-EXIF | 15 oct: /logo reescribe toda imagen con sharp. Un data: pasa a JPEG antes del CSV. SVG sigue rechazado. Falta el ZIP. | — | 15 oct |
| D-CSV-LOCK | 15 oct: leer, mezclar y escribir map_rows va de a una. El CSV público se publica con rename. Falta el ZIP. | — | 15 oct |
| S-GUIDE | 26 oct: el nombre de la calle de la guía pasa por escapeHtml en el tooltip y en la instrucción del ruteo. Leaflet sigue en 1.9.4, no hay 1.9.5. Falta el ZIP. | — | 26 oct |
| S-ZOD | 26 oct: zod 4.6.7. El array enorme ya no acumula un error por elemento. Los esquemas no se tocaron. Falta el ZIP. | — | 26 oct |
| S-URI | 26 oct: override fast-uri 3.1.9. Ajv sigue en 8.20.0. Falta el ZIP. | — | 26 oct |
| S-VITE | 26 oct: vite 8.2.4, rango ~8.2.4 para no saltar a 8.3. Solo el servidor de desarrollo. Falta el ZIP. | — | 26 oct |
| D-ALIADAS | 3 nov 2026. Chip Aliadas dentro de Comunidad. Logo local y redes https. Sin formulario y sin sala nueva. La primera es Consciencia Bitcoin. | — | 3 nov 2026 |
| D-CIRC | 13 nov 2026. 27 economías circulares de bitcoinconfederation.org en public/data/map.csv (ciudad, pin y el contacto de cada ficha). Solo en el mapa. El globo… | — | 13 nov 2026 |
| D-HOWTO-01 | En escritorio, «Ir» volvía al globo al encajar una ruta enorme. | #33 | 10 dic 2026 |
| D-HOWTO-04 | En inglés el grupo decía MERCHANTS y el filtro decía Shops. | #33 | 10 dic 2026 |
| D-HOWTO-05 | El salto a #minado dejaba el título debajo del header. | #33 | 10 dic 2026 |
| D-HOWTO-06 | /mapa repetía el título «Mapa de ₿». | #33 | 10 dic 2026 |
| D-VIVO-01 | La búsqueda dejaba dos filas si el nombre no era idéntico: Santa Fe y Santa Fe Capital, San José y su área. | unido a D-HOWTO-03 | 15 dic 2026 |
| D-VIVO-03 | En el celular el pie tapaba las fichas 3 y 4 de Minar. El pie ahora baja con la página. | #56 | 14 dic 2026 |
| D-REV14-01 | El home se iba de ancho: la tabla sr-only del subsidio no recortaba. | #61 | 15 dic 2026 |
| D-REV14-02 | El pie perdía el idioma: Mapa no pasaba la búsqueda y los anclas no llevaban ?lang=. | #61 | 15 dic 2026 |
| D-REV14-03 | Soberanía y los anclas del pie caían lejos porque la sala montaba tarde. | #61 | 15 dic 2026 |
| D-REV14-04 | El reloj del mercado usaba Date.now() en el primer pintado y tiraba React #418. No reabre D-VIVO-02. | #61 | 15 dic 2026 |
| D-REV14-22 | La barra fija «Pedir código» tapaba el foco del teclado en /mapa. | #62 | 15 dic 2026 |
| D-REV14-23 | El alta no decía que la URL de la prueba se guarda y que el post es público. | #62 | 15 dic 2026 |
| D-REV14-24 | Telegram, YouTube y el resto de redes eran un input sin etiqueta visible. | #62 | 15 dic 2026 |
| D-REV14-25 | El nombre accesible de idioma y del commit no empezaba por el texto visible. | #62 | 15 dic 2026 |
| D-REV14-26 | Las tablas con scroll de /legal no eran una región enfocable. El texto legal no cambió. | #60 | 15 dic 2026 |
| D-REV14-27 | El aviso tapaba Legal y el botón del globo. El pie deja sitio y el botón se esconde mientras el aviso está. El tamaño sigue en D-REV14-14. | #62 | 15 dic 2026 |
| D-REV14-28 | El segundo toque de «Sumate al mapa» podía usar la IP con GeoJS sin decirlo antes. | #62 | 15 dic 2026 |
| D-REV14-29 | Donar apuntaba aria-controls al título, y el diálogo no estaba hasta abrirlo. | #62 | 15 dic 2026 |
| D-REV14-30 | El consentimiento juntaba «Correo:» y «Responsable:». | #62 | 15 dic 2026 |
| D-REV14-31 | El envío deshabilitado solo se explicaba con title. | #62 | 15 dic 2026 |
| D-REV14-33 | El id de la casilla del edit traía «:» y letras que no son ASCII. | #62 | 15 dic 2026 |
| D-REV14-05 | Logos y fotos del mapa usaban `onerror=` y la CSP con nonce no mostraba la reserva. | #72 | 21 dic 2026 |
| D-REV14-08 | El edit gastaba el captcha antes del tope de 6 por hora, y `missing`, `token` y `consent` no tenían texto. | #72 | 21 dic 2026 |
| D-REV14-09 | El pt decía «A gerar PIN…» y «Não encontrámos… Confirma…». | #72 | 21 dic 2026 |
| D-REV14-10 | Baja, Media y Alta no llegaban a 4,5:1 sobre blanco. | #72 | 21 dic 2026 |
| D-REV14-11 | A 360 px el placeholder de la búsqueda se cortaba. | #72 | 21 dic 2026 |
| D-VIVO-02 | El svg del subsidio llevaba `height="auto"`. | #72 | 21 dic 2026 |
| D-REV14-06 | El salto a `/#aprender`, `/#comunidad` y `/#minado` movía el layout. | #73 | 21 dic 2026 |
| D-REV14-13 | En el celular el consentimiento quedaba lejos de «Pedir código». El texto no cambió. | #73 | 21 dic 2026 |
| D-REV14-20 | Faltaba `viewport-fit=cover` en el meta. | #73 | 21 dic 2026 |
| D-REV14-32 | El enlace corto del pie no tenía el texto completo en el nombre accesible. | #73 | 21 dic 2026 |
| D-VIVO-05 | En inglés la pista de un comercio decía «lugar». | #73 | 21 dic 2026 |
| D-REV14-07 | El scroll interno de la sala ya no corría: overflow visible y `roomScrolls()` siempre falso. | #74 | 23 dic 2026 |
| D-REV14-16 | Los guards clavaban cadenas de CSS y un hex. Ahora miden el piso de tamaño y el contraste. | #74 | 23 dic 2026 |
| D-REV14-15 | El subrayado se quedaba en Aprender al bajar. Ahora sigue la sala en pantalla, también después de `#aprender`. | este corte | 23 dic 2026 |
| D-REV14-17 | En la primera pantalla «Sumate» eran dos cosas. El header corto dice Telegram. El globo dice Agregar un lugar. | este corte | 23 dic 2026 |
| D-REV14-18 | El Mapa del pie iba a `/mapa` y la pestaña a `#mapa`. Los dos van a `/#mapa`. | este corte | 23 dic 2026 |
