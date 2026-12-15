# Deuda técnica vigente — Bitácora.btc

**Fecha:** 13 de octubre de 2026  
**Canónica:** `https://bitacorabtc.org` · VPS Njalla `45.158.116.49` (Caddy → Node :8080)  
**Repo:** `prezpablo/bitacora.btc` `main`  
**Legal:** [`DEUDA-LEGAL.md`](DEUDA-LEGAL.md) · **Híbrido:** [`DEUDA-PLAN-HIBRIDO.md`](DEUDA-PLAN-HIBRIDO.md) · **Tests:** [`TEST-EXTERNO.md`](TEST-EXTERNO.md) · smoke corto [`SMOKE-DIARIO.md`](SMOKE-DIARIO.md) · largo [`TEST-COMPLETO.md`](TEST-COMPLETO.md) · **ZIP VPS:** [`COMANDOS-ZIP.md`](COMANDOS-ZIP.md)

## Revisión 14 dic 2026 — entra a la cola

Visto en el sitio el 14 dic 2026, commit `057beed`. Fede (eng lead), Jere (fullstack) y Dani (UX), más una pasada de legal y accesibilidad. Ninguna es P0. No se toca `/legal` salvo el ítem que pide el ok del dueño. **D-REV14-01** a **D-REV14-04** están en curso: PR de arreglos 1. Ese PR también cubre los `#roadmap` y `#contacto` relativos del pie y los deep links de salas que cargan tarde.

**Ya estaba (no se reabre):** el svg `height="auto"` sigue en **D-VIVO-02**. Los 404 de imágenes y de `/logo?u=` siguen en **D-VIVO-04**. «Bircoiner» (pie, tagline, desk, labif) sigue en **A-12**: no se cambia el texto; esta pasada lo deja a la espera de que el dueño confirme si es a propósito. `bitacora-storage-seen` ya está en la tabla de cookies de `/legal`, en es, pt y en (`src/domain/legal-eu.ts:131`, `:280`, `:429`). No falta. No hay cambio de `/legal` por esa clave.

| Id | Pri | Qué se vio | Pista |
|---|---|---|---|
| **D-REV14-01** | P1 | En el home, a 360 y 390 px, la página se va de ancho (scrollWidth 494–525). La tabla `sr-only` «Premio fijo del bloque en cada baja» no recorta: `src/components/dashboard/mining-block.tsx:211`. | En curso: PR de arreglos 1. Envolver esa tabla en un `div.sr-only`. |
| **D-REV14-02** | P1 | El pie pierde el idioma. Mapa es un `Link` a `/mapa` sin la búsqueda (`src/components/site-header.tsx:342`). `#roadmap` y `#contacto` son relativos (`src/domain/nav.ts:290` y `:296`). `/#datos`, `/#soberania` y `/#aportes` recargan sin `?lang` (`nav.ts:291-304`). `useAppLang` prefiere el idioma del servidor (`src/lib/i18n.ts:2351-2360`). | En curso: PR de arreglos 1. Pasar la búsqueda en el `Link` y armar los href del pie con `?lang`. |
| **D-REV14-03** | P1 | Soberanía del pie cae miles de px fuera: el h2 queda 3827 px arriba del viewport a 360, y 1915 a 1280. La sala del pie arranca oculta y Soberanía monta tarde (`src/components/dashboard/desk.tsx:492-518`, `soberania.tsx:9`). | En curso: PR de arreglos 1. El deep link espera a que la sala exista y después hace scroll al ancla. |
| **D-REV14-04** | P1 | Cada carga del home tira React #418. `asOf` usa `Date.now()` (`src/application/assemble-market.ts:69`) y el reloj se pinta en el escritorio (`src/components/dashboard/desk.tsx:231-236` y `:371-373`). El servidor y el cliente no coinciden. No reabre D-418 ni D-VIVO-02. | En curso: PR de arreglos 1. La hora del HTML es la misma que pinta el cliente. |
| **D-REV14-05** | P1 | El `onerror=` de logos y fotos (`src/components/map/spend-map.tsx:159`, `:1111`, `:1130`) lo bloquea la CSP con nonce, así que no hay imagen de reserva. El guard los deja pasar (`scripts/csp-lugar.guards.test.mjs:143-154`). El 404 de la imagen sigue en D-VIVO-04. | Pasar el fallo a `onError` de React y sacar esas tres líneas de `CSP_ALLOW` en el mismo cambio. |
| **D-REV14-06** | P2 | El salto a un ancla mueve el layout. A 390 px: `/#aprender` 0,23, `/#comunidad` 0,32, `/#minado` 0,33. A 1280 px: `/#comunidad` 0,44. Arriba de las secciones con `scroll-mt` hay montajes perezosos (`desk.tsx:280`, `:311-335`). | Reservar la altura antes de montar, para que el ancla no salte. |
| **D-REV14-07** | P2 | En la fase 2 la sala quedó con `overflow: visible` (`src/styles.css:678-693`). `roomScrolls()` (`src/lib/desk-scroll.ts:25-29`) da siempre falso. El scroll interno y `pinDeskScroll` (`desk-scroll.ts:85`) no corren. | Borrar ese código muerto. |
| **D-REV14-08** | P2 | Al editar, el captcha se gasta antes del tope de 6 por hora (`src/infrastructure/server-fns.ts:526-529`). Una URL de prueba mala quema el cupo. `atLimit` (`src/infrastructure/rate-limit.ts:62`) mira sin anotar y el parche no lo usa. Faltan `missing`, `token` y `consent` (`src/components/map/map-patch-form.tsx:94-107`): caen en «No se pudo guardar el parche». | Mirar el tope antes de gastar el captcha. Un texto para cada uno de esos tres errores. |
| **D-REV14-09** | P2 | El diccionario pt trae portugués de Portugal en `src/lib/i18n.ts:2115-2116` («A gerar PIN…», «Não encontrámos… Confirma…»). El regex `PT_PT` de `src/domain/copy-pt.test.ts:5` no los agarra. | Pasar esas dos frases a pt-BR y sumar esas formas al regex. |
| **D-REV14-10** | P2 | Los colores de la nota no pasan AA sobre blanco a 14 px. Baja `#F6465D` 3,53:1, Media `#E2B203` 1,98:1, Alta `#0ECB81` 2,13:1 (`src/domain/merchant-grade.ts:55-58`). | Oscurecer las tres hasta 4,5:1. «Sin nota» ya está en `#5c6370`. |
| **D-REV14-11** | P2 | A 360 px el placeholder de la búsqueda se corta. El texto pide 356 px y el campo deja unos 208 (`src/components/map/map-search.tsx:260-278`). | Que el placeholder quepa, o acortarlo en el celular. |
| **D-REV14-12** | P2 | En escritorio «Pedir código» mide 140×36 px con texto de 12 px (`map-patch-form.tsx:267`, `src/components/ui/button.tsx:19`). Las fichas miden 40 px en el celular y 36 en escritorio (`src/styles.css:911` y `:459`). Por debajo de 44. | Subir esos controles a 44 px. En el celular el botón del formulario ya está en 48 (`styles.css:807-814`). |
| **D-REV14-13** | P2 | En el celular el texto del consentimiento queda unos 770 px debajo de la barra fija «Pedir código» (`.m-sticky`, `styles.css:862`). La revisión legal de ese texto sigue pendiente. | Acercar el texto a la barra. No se redacta `/legal` en este ítem. |
| **D-REV14-14** | P2 | La primera visita, el aviso de almacenamiento tapa cerca de media pantalla a 360×640 y esconde «Entrar al mapa» (`src/components/storage-banner.tsx:10-25`). D-BANNER ya cerró el aviso de las visitas siguientes. | Achicar el aviso de la primera visita para que «Entrar al mapa» se vea. |
| **D-REV14-15** | P2 | El subrayado se queda en Aprender al bajar de esa sala. Comunidad y Mercado no se activan (fase 5). Si el hash es de Aprender, el spy vuelve ahí y no sigue (`src/components/site-header.tsx:201-203`). | El subrayado sigue la sala que está en pantalla, también Comunidad y Mercado. |
| **D-REV14-16** | P2 | Los guards clavan cadenas de CSS y un hex de color (`scripts/nav-structure.guards.test.mjs:418-473`, hex en `:422-426`). Un cambio chico de estilo los rompe. | Afirmar el comportamiento, no el texto del CSS. |
| **D-REV14-17** | P3 | En la primera pantalla «Sumate» son dos cosas. El del header es Telegram (`src/lib/i18n.ts:13`, `src/domain/nav.ts:298-302`). «Sumate al mapa» agrega un lugar (`i18n.ts:464`). | Dos rótulos que no se confundan. |
| **D-REV14-18** | P3 | El Mapa del pie va a `/mapa` (`nav.ts:289`). La pestaña de la barra usa `#mapa` (`desk.tsx:274`). | Un solo destino para Mapa. |
| **D-REV14-19** | P3 | El HTML no trae `Cache-Control` (`deploy/Caddyfile:8-17` no lo pone). `/assets/*` manda `immutable` (`Caddyfile:27`) y en el sitio ese header sale duplicado. | Una sola cabecera `immutable` en `/assets/*`. Una cabecera corta para el HTML. |
| **D-REV14-20** | P3 | El viewport no tiene `viewport-fit=cover` (`src/routes/__root.tsx:20`). Por eso `env(safe-area-inset-*)` en `src/styles.css:762`, `:781` y `:784` no hace nada. | Sumar `viewport-fit=cover` al meta. |
| **D-REV14-21** | P3 | La CSP reporta un `eval` de zod, `Function("")`. Es benigno: `script-src` no trae `unsafe-eval` (`src/domain/csp.ts:3`). El 404 de `/logo?u=` sigue en D-VIVO-04. | Dejar el reporte. No abrir `unsafe-eval`. |
| **D-REV14-22** | P1 | En `/mapa`, a 360 y 390, la barra fija «Pedir código» (`.m-sticky`, 73 px, `styles.css:862`) tapa el foco del teclado. Quedan debajo la casilla y Cancelar del edit, y en el alta Verificar, Escuchar el código, Otro código, «Accesibilidad del código» y el mailto de privacidad a 360×640 (`src/components/map/captcha.tsx:130-172`, `map-patch-form.tsx:256` y `:271`). WCAG 2.4.7 y 2.4.11. | `scroll-padding-bottom` de al menos 73 px, o soltar la barra mientras el formulario está abierto. |
| **D-REV14-23** | P2 | El paso 1 del alta no dice que la URL de la prueba se guarda y que el post es público (`src/components/map/map-compose-form.tsx:207-208`). El edit sí (`map-patch-form.tsx:255`, texto en `i18n.ts:256`). | La misma línea, cerca del envío del alta. El texto ya existe. |
| **D-REV14-24** | P2 | En el edit, Telegram y YouTube son un input con placeholder y sin etiqueta (`src/components/map/social-row.tsx:145-146` y `:186-189`). El mismo input vale para el resto de redes. | Una etiqueta visible, no solo el placeholder. |
| **D-REV14-25** | P2 | El nombre accesible no empieza por el texto visible. Idioma: `aria-label` «Idioma» y a la vista «ES ▾» (`site-header.tsx:75-87`). El commit: `aria-label` «Código de esta versión» y a la vista el hash (`site-header.tsx:467-470`). | Que el nombre accesible empiece por lo que se ve. |
| **D-REV14-26** | P2 | En `/legal`, las tablas de `#privacidad` y `#cookies` se desplazan y no son una región con nombre ni `tabindex=0` (`src/components/dashboard/legal-eu.tsx:55-58`). El texto no cambia. Hace falta el ok del dueño. | `tabindex="0"` y `role="region"` con nombre, solo si el dueño dice que sí. |
| **D-REV14-27** | P2 | El aviso de almacenamiento mide 201 px a 390 y tapa el botón fijo del globo y los enlaces Legal del pie hasta que se elige (`storage-banner.tsx:16-35`). Es el mismo aviso que D-REV14-14. | Que Legal se pueda alcanzar sin cerrar el aviso. |
| **D-REV14-28** | P2 | El segundo toque de «Sumate al mapa» pide el GPS y, si falla, llama a `get.geojs.io` con la IP (`src/components/map/world-globe.tsx:301-320`, `src/infrastructure/geo.ts:122-123`). El botón solo habla de GPS (`i18n.ts:464` y `:473`). | Una línea al lado del botón, en el momento, que diga que ese toque puede usar la IP. Solo ese texto. |
| **D-REV14-29** | P3 | Donar apunta `aria-controls` al título (`src/components/contribute-qr.tsx:214`) y el diálogo no está en la página hasta abrirlo (`:221`). | Apuntar el control al diálogo cuando está abierto. |
| **D-REV14-30** | P3 | El consentimiento junta «Correo:» y «Responsable:» (`src/components/privacy-accept.tsx:75-76`, `i18n.ts:155` y `:160`). | Separar las dos frases. El sentido queda igual. No se toca `/legal`. |
| **D-REV14-31** | P3 | El envío deshabilitado solo se explica con `title` (`map-compose-form.tsx:186`, `map-patch-form.tsx:267`). El lector no lee `title`. | Un texto visible o `aria-describedby`. |
| **D-REV14-32** | P3 | El mismo enlace del pie dice una cosa en el celular y otra en escritorio (`site-header.tsx:332-336`). | Un nombre accesible que incluya el texto completo. |
| **D-REV14-33** | P3 | El id de la casilla del edit es `privacy-patch-` más el id de la ficha (`map-patch-form.tsx:256`). Ese id trae `:` y caracteres que no son ASCII. | Un id seguro (`useId` o un slug). |

## Vivo 10 dic 2026 — entra a la cola

Visto en el sitio el 10 dic 2026, con Playwright, solo lectura. Commit `aa22bd1`. Ninguna es P0. No se toca `/legal`. El #418 de esta pasada no reabre D-418: esa ya cerró el idioma guardado.

| Id | Pri | Qué se vio | Pista |
|---|---|---|---|
| **D-VIVO-01** | P2 | La búsqueda junta solo nombres iguales. Siguen «Santa Fe — Santa Fe, Argentina» y «Santa Fe Capital — …, Santa Fe, S3000, Argentina». También «San José — Costa Rica» y «Área Metropolitana de San José … Costa Rica». Córdoba queda en una. | Seguimiento de D-HOWTO-03. Una fila por ciudad aunque el nombre no sea el mismo. |
| **D-VIVO-02** | P2 | `/` y `/#mercado` tiran React #418 en la consola. Un svg avisa que `height` esperaba una medida y recibió `"auto"`: sale de `height="auto"` en `src/components/dashboard/mining-block.tsx`. `/mapa` y `/legal` quedan limpias. | Ese svg lleva una altura válida. `/` y `/#mercado` hidratan sin #418. |
| **D-VIVO-03** | P2 | En el celular (390×844), en Aprender `/#minado`, el pie («Una iniciativa de Consciencia Bitcoin…») tapa las fichas 3 y 4 de Minar. | En 390×844 el pie queda debajo de las fichas 3 y 4 de Minar. |
| **D-VIVO-04** | P3 | Imágenes rotas. Comunidades de BTC Map en 404: trigo-conecta, bit-campina, 284, satoshi-spritz-varese, cannes (png y jpg) y una URL vacía `communities/`. `/logo?u=…` da 404 en Bitcoin.svg y Flag_of_Bendigo (Wikimedia), una imagen de Telegram y una de Facebook. También entra `/logo?u=https://'/`. | Si falta el origen, una imagen de reserva. `/logo` solo con una URL bien formada. |
| **D-VIVO-05** | P3 | En inglés, la pista bajo un comercio sigue diciendo «lugar». | Esa pista dice la misma idea en es, pt y en. |

## How-to 8 dic 2026 — entra a la cola

Visto en el sitio el 8 dic 2026, al escribir el how-to del carrusel del 14/12. Escritorio 1280×800 y celular 390×844, en es, pt y en. Commit `1b10d8e`. Ninguna es P0. No se toca `/legal`.

| Id | Pri | Qué se vio | Pista |
|---|---|---|---|
| **D-HOWTO-01** | P1 | En escritorio, «Ir» en la ficha de un comercio vuelve al globo. | «Ir» abre la ruta o acerca el lugar. |
| **D-HOWTO-02** | P2 | En el celular el mapa abre casi todo sobre el océano. El pin de «Sumate al mapa» puede caer al agua. | La vista inicial del celular centra tierra. El alta confirma el pin sobre tierra. |
| **D-HOWTO-03** | P2 | La búsqueda repite ciudades: Montevideo tres veces, y Río de Janeiro con «Rio do Brasil» seis. | Una fila por ciudad. «Rio do Brasil» es Río de Janeiro. |
| **D-HOWTO-04** | P3 | En inglés el grupo de resultados dice «MERCHANTS» y el filtro dice «Shops». | El grupo y el filtro dicen la misma palabra, en es, pt y en. |
| **D-HOWTO-05** | P3 | En el celular, el salto a `#minado` (Minar) deja el título debajo del header fijo. | `scroll-margin-top` en `#minado`, al menos la altura del header. |
| **D-HOWTO-06** | P3 | `/mapa` muestra otro título «Mapa de ₿», repetido. | Dejar un solo encabezado «Mapa de ₿» en `/mapa`. |

## Corte 23 nov 2026 — auditoría de arquitectura (sobre `e4b84d1`)

Lectura, sin rearmar la página. Lo que el informe acertó entra acá. Lo que no, no se reabre.

**No es deuda.** El dominio y la aplicación no importan React, TanStack, Leaflet ni `node:sqlite`. Las cuatro salas siguen en `domain/nav.ts`. El pin y la prueba pública siguen siendo la puerta. `en` y `pt` en `src/lib/i18n.ts` ya son `Record<keyof typeof es, string>`: un texto nuevo de la UI sin las tres lenguas no compila. El informe dijo que no había ese tipo. Mentira para la UI. El copy largo del dominio (`legal-eu` y vecinos) sigue pareado por tests, no por ese `Record`. `sqlFold` arma un `replace`/`lower` sin importar SQLite: es el mismo pliegue que `foldLatin`. No se mueve de capa. Las dos puertas del catálogo no son dos escritores: `GET /map-shops` es la lectura y `getMerchants` es el respaldo si ese GET falla. Firebase, Better Auth y partir `spend-map` / `price-chart` / `i18n` por tamaño siguen fuera. No `npm audit fix --force`. No se toca `/legal` en estas fases.

**Sí es deuda**, de la más útil a la más peligrosa. Una por ZIP. Cada una se revierte volviendo esos archivos.

| Orden | Id | Hecho cuando | No se hace |
|---|---|---|---|
| 1 | **D-ARQ-CICLO** | Hecho en el repo (23 nov 2026). `maybeWeeklyCatalogSync` vive en `btc-map.ts` y se dispara al leer comercios. `catalog.ts` ya no importa `btc-map`. `ensureCatalog` solo siembra si hay menos de 50 filas. Falta el ZIP. | No cambia la lectura del mapa ni se prende el sync si `BITACORA_CATALOG_SYNC` no es `1`. |
| 2 | **D-ARQ-JOIN** | `join-map` recibe get/set/remove. El header y el mapa pasan `sessionStorage`. La clave sigue `bitacora-join`. | No se cambia el texto de Sumate. Si el puerto no se cablea, Sumate deja de abrir el alta: se prueba ese clic antes del ZIP. |
| 3 | **D-ARQ-LANG** | `domain/lang.ts` exporta `AppLang`. `locale.ts` lo reexporta. Los cinco `import type` del dominio cambian de línea. | No se edita una cadena de `legal-eu`, del quiz ni de `i18n.ts`. |
| 4 | **D-ARQ-UI** | La UI formatea la calle desde `domain/street-addr`. El GPS entra por el puerto de `locate-user`. Firebase entra por una función, no por el módulo de I/O. | No se reescribe `spend-map`. No se toca la CARGA, los pines ni las teselas. `leaflet-router` puede quedar. |
| 5 | **D-ARQ-CARGA** | La decisión de aceptar ficha o anuncio pasa a `application/` con puertos. `server-fns` parsea y llama. `verify.ts` no se reescribe. El HMAC no guarda la IP. | Última, porque es la puerta de escritura. Un voto de más de una estrella no mueve la fila. |

## Corte 13 nov 2026 — D-NODO

El lector quedó en el repo. No hay nodo, así que **no se armó el túnel** y el timer no se prende. `deploy/bitacora-node-pull.sh` sale si `BITACORA_NODE_HOST` está vacío. Si algún día el host es una IP privada de WireGuard o Tailscale, solo pide `getblockchaininfo`, `getmempoolinfo` y `estimatesmartfee`. No pide la billetera, no acepta un nombre público y no usa Cloudflare. El frente no habla con el nodo.

## Cierre 13 nov 2026 — D-CIRC

Hecho en el repo. Las 27 fichas de Bitcoin Confederation (corte 11 nov 2026) más Satoshilemu (Pichilemu, 19 nov 2026, a pedido de la comunidad; no está en ese directorio) están en `public/data/map.csv`: ciudad, pin y el contacto que cada una publica. Se ven en el mapa, filtro Economía circular. El globo las salta. No es un feed. No se copiaron las direcciones de donación del pie. Bitcoin Ikorodu queda en el pin publicado, que cae en Shagamu. Al arrancar, una fila circular que ya no está en el CSV se borra de SQLite, así no vuelven las muestras. Falta el ZIP.

## Cierre 13 nov 2026 — L-TAKEDOWN

Pablo fijó el plazo: **5 días hábiles**. La regla 12 lo dice para denunciar una ficha y retirar lo ilícito o engañoso. La regla 13, el mismo plazo si quien publicó pide el retiro. En es, pt y en. No cambia el plazo de acceso, rectificación o supresión, que ya era de 5 días hábiles. Falta el ZIP para el .org.

## Cola 11 nov 2026 — D-CIRC

Cerrada el 13 nov. Ver el cierre de arriba. No se ven en el globo.

## Acuerdo 11 set (tarde) — congelado

Caja gris recalibrada. **P0 de infra retirados. No reabrir.** Superficie oponible hoy: sitio + CSV + snapshots + `/healthz` + `/legal`. FLOSS oponible **solo** cuando el repo liste 200 anónimo.

**Seguimiento:** cola [`deuda-cola.json`](deuda-cola.json). `npm run deuda:status` · `npm run deuda:live`. **Calidad:** `npm run quality`. Cron VPS 08:22; Grok Automations = prompt corto de `SMOKE-DIARIO.md` (~2,9 k).

| Retirado (no backlog P0) | Queda abierto |
|---|---|
| `/health` 404, CSV token, snapshot ausente, lang fijo, legal API, serverFn CVE, www/SAN, Geo-IP, REST v1, Mercado=down, globo=no hay mapa, P0-09/P0-12 del probe viejo, L-BRACKET, L-CONTRA, L-ACK, L-N1, L-XFER, A-01, L-URCDP, L-PAIS, A-04, A-07, A-08, A-09, A-10, A-11, A-13, A-14, A-15, A-17, A-18, A-21, A-22, A-23, A-25, A-26, A-29, A-31, A-30, L-VALOR, L-MKT-COPY, L-PSAV, L-LABIT | **L-IP** (ZIP) · **D-BAK-ON** · **D-BAK-OFF** · **D-DEPS** (diferido) · **D-FOSS** · **D-STATUE** · **D-SQL-ONE** |

## Cotejo 14 oct 13:27 — informe del 13, leído sobre el .org

El PDF fechó el sitio en la versión 2.0 y el commit `79d2b76`. A las 13:27 `/legal` sirve la **2.16** (14 reglas). Eso no se reabre. Tampoco se reabre lo que el PDF pide y el corte anterior ya cerró: calle o RUT (B-02), número de trámite (B-04), adivinar el país (L-PAIS), imprimir `[FECHA_VIGENCIA]` (A-10), cambiar «Bircoiner» (A-12), sacar FormSubmit (B-08), decir conformidad WCAG, ni volver a «barre shorts» (L-MKT-COPY). El naranja de texto ya es `#9a5600`; `#f7931a` queda para pin, fondo y la moneda que gira.

**Sigue abierto, y ya estaba:** **L-TAKEDOWN** (no hay plazo propio de denuncia; no se redacta una exención hasta que Pablo dé el plazo). **D-FOSS** (el 200 anónimo de GitHub se vio; el pie todavía no muestra el hash). **D-BAK-ON**, **D-BAK-OFF**, **D-DEPS**, **D-SQL-ONE**. Parte B.

**Entra ahora**, en este orden. Una por ZIP.

| Id | Pri | Hecho cuando | No se hace |
|---|---|---|---|
| **A-COLOR** | P2 | Hecho en el repo. En ETF, 5 días, 30 días y el total dicen ingreso o egreso, no solo el color. Bajo el gráfico, con el calor prendido, la leyenda dice violeta/amarillo y corto/largo. | No se redibuja el gráfico. La vela ya dice Alcista o Bajista. |
| **L-VINCULO** | P2 | Hecho en el repo. Al cargar un comercio hay una casilla: vínculo o autorización de quien publica. En es, pt y en. | No se pide documento. No hay KYC. |
| **A-CAPTCHA-ALT** | P2 | Hecho en el repo. Publicar no pide transcribir letras. Siguen el tope de envíos, la espera, el audio y el mailto a accesibilidad@. | No se apagó el captcha. |
| **A-EMOJI** | P3 | Hecho en el repo. Los dibujos de las viñetas de Conciencia no los lee el lector. El título queda. | No se borraron los dibujos. |
| **A-PULSE-HOVER** | P3 | Hecho en el repo. El pulso se detiene al pasar el mouse o al enfocar el bloque. El botón «Pausar ciclo» sigue. | No se sacó el botón ni el freno de `prefers-reduced-motion`. El intervalo sigue en 8 s. |
| **L-GEO-AVISO** | P3 | Hecho en el repo. Antes del permiso del navegador, el mapa y el globo dicen para qué es la ubicación y que no se guarda. | No se pide la ubicación del navegador al cargar la página. |
| **L-HMAC** | P3 | Hecho el 14 oct 2026. Pimienta rotada en el VPS (`pepper_chars 64`, healthz ok). `/legal` 2.18 nombra esa fecha en es, pt y en. La próxima es el 12 ene 2027. | No se publicó la clave. No se guardó la anterior. No se migró la base. |
| **L-DPIA** | P3 | Hecho en el repo. Evaluación breve en `docs/DPIA-INTERNO.md`. | No se publica en `/legal`. |
| **L-BROWSE** | P3 | Hecho en el repo. La regla 1, en es, pt y en, dice que leer el sitio no es aceptar. La aceptación queda en la casilla. Versión de consentimiento 2.17. | No se inventó otra base. |

**D-GLOBE** cerrada el 14 oct. No hay pantalla nueva. Se entra por el globo. Una CARGA a medias abre el mapa y «Volver al globo» no la suelta. Una red 3G no apaga el globo.

**D-FOSS** está en el repo y no en el sitio. GitHub ya responde 200 sin login. El ZIP de GitHub no trae `.git` y la API se queda sin cupo, así que el build salía con el hash vacío y el pie no lo mostraba. Desde el 15 oct el archivo `src/build-rev.ts` pide a ese ZIP el commit (`export-subst`). El pie muestra 7 caracteres. No se cierra hasta ver el enlace en el HTML de bitacorabtc.org.

**S-SVG** cerrada en el repo el 14 oct. `/logo` convierte un SVG a JPEG o responde 404. Esa ruta lleva `default-src 'none'`. No está en bitacorabtc.org hasta el próximo ZIP.

**S-VOTE** cerrada en el repo el 14 oct. En un envío, cada ficha vota una vez. Un 5 suelto no pisa el promedio: solo vale si es la suma de una estrella. No está en el sitio hasta el próximo ZIP.

**S-PATCH** cerrada en el repo el 14 oct. Si la ficha ya tiene la estrella, el parche público no le escribe logo ni redes. Con el token CARGA, sí. Una ficha sin estrella se puede completar, y el texto vacío también. No está en el sitio hasta el próximo ZIP.

**Siguiente de producto:** **D-FOSS**, con el próximo ZIP (el pie con el hash, y S-SVG, S-VOTE, S-PATCH). **D-DEPS** no entra. **D-SQL-ONE** no es un cambio: sigue un solo proceso escribiendo la base. La pimienta se rotó el 14 oct 2026; la próxima es el 12 ene 2027. La copia semanal avisa los miércoles.

## Limpieza — 15 oct 2026

Cotejo de arquitectura y suite: 346 de 356 pruebas pasan. La página no se rearma. Esta cola es aparte de D-FOSS. Una fase por vez, y se puede volver atrás.

| Orden | Id | Hecho cuando | No se hace |
|---|---|---|---|
| 1 | **L-MANIF** | Hecho en el sitio (15 oct 14:22 UTC). Un solo manifiesto. `/__grok/manifest` da 404. No hay `extensions.js`. | No se apaga el inyector de la vista previa. No se borra el complemento. |
| 2 | **L-GUARD** | Hecho. Los 8 vigilantes leen el código de ahora: voto público, región hablada del captcha, `legalHref`, `Junte-se à Consciencia Bitcoin`. La página no se tocó. | No se vuelve el código atrás para que el texto coincida. |
| 3 | **L-PWA-LOAD** | Hecho. `scripts/grok-pwa-plugin.test.mjs` arranca: 45 de 45. No se inventó `langFromSearch`. El idioma lo lee la app. | No se inventa `langFromSearch` si el módulo ya no la exporta. |
| 4 | **L-ARQ** | Hecho. `docs/ARQUITECTURA.md` dice las cuatro salas, la casa en el globo, el gráfico propio y `/manifest.webmanifest`. | No se toca la página para obedecer el documento de agosto. |

Fuera de esta cola, y sin reabrir: la barra, las cuatro salas, los votos, el globo y el lugar de los textos legales. Siguen en su sitio **D-FOSS**, **D-BAK-ON**, **D-BAK-OFF**, **D-DEPS**, **D-SQL-ONE** y **L-TAKEDOWN**.

## Cola 15 oct (tarde) — informe de arquitectura

Se leyó el informe y se contrapuso con el sitio. El cierre de un voto por ficha vale solo dentro de un envío. La misma IP puede repetirlo. Una fase por ZIP, en este orden.

| Orden | Id | Pri | Hecho cuando | No se hace |
|---|---|---|---|---|
| 1 | **S-VOTE-WHO** | P1 | Hecho en el repo. La misma IP no vota dos veces la misma ficha: se guarda el HMAC, no la IP. Tres notas de 5 desde un solo origen ya no encienden la estrella. Falta el ZIP. | No se apagó la reputación de la estrella. No se subió el captcha. No hay cuenta. |
| 2 | **S-REBIND** | P1 | Hecho en el repo. El scraper abre el socket contra la IP que acaba de validar. No hay un segundo DNS. Siguen 5 s, 200 KB y los saltos a mano. Falta el ZIP. | No se reescribió el filtro de redes privadas ni el de `https`. |
| 3 | **S-CSP-NONCE** | P2 | Hecho en el repo. El HTML de producción lleva nonce y `script-src` ya no tiene `'unsafe-inline'`. `style-src` sigue igual. Caddy no pisa esa cabecera. Falta el ZIP. | No se copió el resto de la plantilla. El preview de Vite conserva `'unsafe-inline'` para no romper el recargado. |
| 4 | **D-TR-CACHE** | P2 | Hecho en el repo. Un titular traducido queda en SQLite, asociado a su URL, y se reusa después de un reinicio durante 24 h. Si el idioma ya es el del original, no se llama a la API y no sale el aviso de fallo. Un fallo de verdad muestra el original. Falta el ZIP. | No se ocultó «Traducción automática por API». Un fallo no se guarda. |
| 5 | **D-LIQ-ZOOM** | P2 | Hecho en el repo. Al hacer zoom, el mapa de liquidaciones se recalcula en un worker. La vista inicial sigue siendo la que llega del servidor. Las velas no se movieron. Falta el ZIP. | No hay backend nuevo. |
| 6 | **D-EXIF** | P2 | Hecho en el repo. `/logo` reescribe toda imagen con sharp, así el GPS no sale. Un logo `data:` se reescribe a JPEG antes del CSV. El SVG sigue rechazado. Falta el ZIP. | No se sumó otra librería. |
| 7 | **D-CSV-LOCK** | P3 | Hecho en el repo. Leer, mezclar y escribir `map_rows` va de a una dentro del proceso. El CSV público se publica con archivo temporal y `rename`. Falta el ZIP. | Sigue SQLite en WAL. No se cambió la fuente. |
| 8 | **D-NODO** | P3 | Cuando haya nodo en Colonia, la casa no abre puertos: WireGuard sale hacia el VPS y solo responde lectura (`getblockchaininfo`, `getmempoolinfo`, `estimatesmartfee`). | No se arma el túnel mientras el nodo no exista. No se expone la billetera ni un método de administración. No va por Cloudflare Tunnel. |

**No entra** (ya está, o el informe se equivoca):

- SQLite en lugar de `map.csv`. El CSV sigue siendo la copia pública.

## Cola 26 oct — avisos nuevos

Cotejo del 26 oct contra el árbol instalado. No se reabre Next ni React Server Components: no están. TanStack Start ya está en 1.168.60 y `start-server-core` en 1.169.39. Node del VPS ya es 22.23.4. Una fase por vez.

| Orden | Id | Pri | Hecho cuando | No se hace |
|---|---|---|---|---|
| 1 | **S-GUIDE** | P1 | Hecho en el repo. El nombre de la calle de la guía se escapa antes del tooltip y de la instrucción del ruteo. Leaflet queda en 1.9.4: no hay 1.9.5. Falta el ZIP. | No se cambia de mapa. No se pinta HTML crudo. |
| 2 | **S-ZOD** | P1 | Hecho en el repo. zod quedó en 4.6.7. Un array enorme ya no acumula un error por cada elemento. Los esquemas no se tocaron. Falta el ZIP. | No se reescriben los esquemas. |
| 3 | **S-URI** | P2 | Hecho en el repo. El override de `fast-uri` pasó de 3.1.8 a 3.1.9. Ajv sigue en 8.20.0. Falta el ZIP. | No se toca Ajv. |
| 4 | **S-VITE** | P3 | Hecho en el repo. Vite quedó en 8.2.4, con rango `~8.2.4` para no pasar a 8.3. Es el servidor de desarrollo, no el sitio. Falta el ZIP. | No se sube a 8.3. No se redeploya el VPS por esto. |

**Siguiente de esta cola:** ninguna. Las cuatro quedaron en el repo. Falta el ZIP.
- Copiar la CSP entera del informe. Solo `script-src` era más estricta.
- Prometer 5 días hábiles o registrar una base ante la URCDP por este texto. La baja ya sale de la ficha a Contacto.
- Proxificar teselas. Precio y noticias ya pasan por el servidor.
- Pausar Pulso. **A-PULSE-HOVER** ya está.
- Cambiar «Bircoiner». Es la marca pedida.

**Siguiente:** **D-NODO**, cuando exista el nodo en Colonia. No se arma el túnel antes. **S-VOTE-WHO**, **S-REBIND**, **S-CSP-NONCE**, **D-TR-CACHE**, **D-LIQ-ZOOM**, **D-EXIF** y **D-CSV-LOCK** entran con el próximo ZIP.

## Propuesta 3 nov 2026 — D-HASH

Conversación con mineros y con el CEO de Hashrate. El chip **Máquinas** está en Minar, después de Cuidado. Es un carrusel de cuatro fichas, en es, pt y en: qué es minar, qué hace un minero, cómo es la máquina y los equipos de ahora. Solo negro, blanco y naranja. Se frena si el puntero o el teclado están encima, y queda quieto si el sistema pide menos movimiento. El botón **Hablar con un minero** no se muestra: falta el canal https.

Quedan abiertas: **L-TAKEDOWN**, **D-DEPS**, **D-SQL-ONE**, **D-TILE-LATAM**, **D-NODO**, **D-HASH**.

## Cierre 3 nov 2026 — D-FOSS

**D-FOSS** cerrada. GitHub responde 200 sin login, `LICENSE` es AGPL y el pie de bitacorabtc.org enlaza el commit. El vigilante sigue exigiendo el hash en el HTML: un 200 de GitHub solo no la reabre ni la da por hecha. No se tocó la carga de códigos.

## Cola 2 nov 2026 — comunidades aliadas

No es un quinto destino. Vive dentro de **Comunidad**, junto a anuncios, eventos, experiencias y el feed. Una fase, cuando toque. No se mezcla con la carga pública de un comercio (código CARGA).

| Id | Pri | Hecho cuando | No se hace |
|---|---|---|---|
| **D-ALIADAS** | P3 | Hecho el 3 nov 2026. Chip dentro de Comunidad. Logo en el sitio y redes en https. La primera ficha es Consciencia Bitcoin. | No hay formulario. No hay sala nueva. Un logo de otro dominio no se muestra. |

---

## Checklist legal — 13 oct 22:22 -03, cotejo del .org

Informe «Datos personales y accesibilidad» (dos pasadas, 21:01 y 21:19). Esa pasada miró la versión 2.0. El sitio publicado ahora es **versión 2.4** (`/healthz` `{"ok":true}`, bundle `index-DthQSnb0.js`). Esto no es dictamen.

### Cumple (no reabrir)

| Id del informe | En el .org de esta pasada |
|---|---|
| D1 nombre y domicilio | «Pablo Daniel Perez Correa» y «Colonia del Sacramento, Colonia, Uruguay». Sin calle, sin cédula, sin RUT. |
| D5 casilla al publicar | El bundle trae «Acepto publicar estos datos» y «Acepto publicar esta experiencia». |
| Experiencias | Fila en la tabla y regla 10. Licencia CC BY 4.0. |
| N5 país de Njalla | Finlandia. |
| A1 pausa del pulso | «Pausar ciclo» en el bundle. `prefers-reduced-motion` lo frena. |
| `/COPYRIGHT` | Solo Consciencia Bitcoin by LATAM Cripto Mom. El nombre civil no está. `/LICENSE` sigue AGPL. |
| L-BRACKET, L-CONTRA | No hay corchetes ni Ley 17.250. «formulario de Contacto» nombra el relé, no la vía de derechos. |
| A10 «Bircoiner» | Marca pedida. No es errata. |

### No cumple — entra a la cola

| Orden | Id | Pri | Informe | Qué falta en el .org | Quién |
|---|---|---|---|---|---|
| 1 | **L-N1** | P0 | N1 | **En el .org** (22:41). Lista «Reciben lo que publicás o lo que nos escribís». | — |
| 2 | **L-XFER** | P0 | D4, N2 | **En el .org** (22:41). Casilla aparte que nombra FormSubmit. | — |
| 3 | **L-IP** | P1 | N3 viejo | **En GitHub `9bd3b6d`, no en el .org.** El renglón sigue sin la IP. | ZIP |
| 4 | **L-PAIS** | P0 | A-03 | **En GitHub, no en el .org.** Textos 2.7. OpenFreeMap: Hungría, con enlace a sus términos. El resto que no declara país lo dice. | ZIP |
| 5 | **L-URCDP** | P0 | A-02 | **En GitHub, no en el .org.** Textos 2.6: sin número, la URCDP no lo asignó. La fecha no se publica. | ZIP |
| 6 | **L-VALOR** | P2 | D7 | **En GitHub, no en el .org.** Textos 2.15. El art. 16 nombra impugnar la valoración. El plazo de 5 días hábiles sigue en los arts. 14 y 15. | ZIP |
| 7 | **L-TAKEDOWN** | P2 | A-08 r.12 | **En GitHub, no en el .org.** La regla 12 no publica un plazo propio. Muestra 5 días hábiles. | ZIP |
| 8 | **L-PSAV** | P2 | T4 | **En GitHub, no en el .org.** Textos 2.16. Leídas la Circular 2507 (Diario Oficial 31 jul 2026, art. 127.22) y la Ley 16.696 art. 37 en la redacción de la Ley 20.446 art. 693. No se dice que una persona física quede afuera. | ZIP |
| 9 | **L-MKT-COPY** | P2 | T5 | **En GitHub, no en el .org.** El punto de control ya no dice que el precio barre shorts ni longs. Sigue la explicación de qué es el POC. | ZIP |
| 10 | **L-LABIT** | P3 | A-27 | **En GitHub, no en el .org.** Pablo: no hay contraprestación. El banner enlaza el evento y no lleva sello de destacado ni de patrocinado. | ZIP |

Siguen sin duplicar: captcha de audio (L2.1, hecho), D-FOSS, D-STATUE. **D-DEPS** (Firebase) queda abierto y diferido: no se saca del paquete en este corte.

**Archivo (14 oct).** No se cambia el motor. Tres deudas, en este orden, para que la carga no dependa de un solo disco:

| Id | Pri | Hecho cuando | No se hace |
|---|---|---|---|
| **D-BAK-ON** | P2 | Hecho el 14 oct 20:59 UTC. Timers activos y `bitacora-20261014-2059.sqlite.gz` en `/var/backups/bitacora`. Ya había una copia diaria desde el 7 oct. | No se escribe otro script. |
| **D-BAK-OFF** | P2 | Hecho el 14 oct 18:03 -03. Los gzip están en `Documents\bitacora-backups` de la PC, incluido el de las 20:59 UTC. | No se suma un servicio. Se repite a mano, una vez por semana. |
| **D-SQL-ONE** | P3 | Sigue un solo proceso escribiendo `bitacora.sqlite`. No se sube Node ni el tope de 400 filas o 350.000 caracteres mientras `node:sqlite` sea experimental. | No se parte la base. |

**Siguiente fase de código:** ninguna que no espere. **D-FOSS** sigue siendo un clic en GitHub. **D-DEPS** no entra. En el VPS quedan **D-BAK-ON** y **D-BAK-OFF**.

### Informe v2 — 13 oct 22:23 -03

Lista de 32 pedidos de código (Parte A) y 9 de Pablo (Parte B). No es dictamen. Los corchetes no se inventan. La versión de los textos sigue **2.4** hasta que se publique un bloque.

#### Entra, en este orden

| Id | Pri | Qué se hace | No se hace |
|---|---|---|---|
| **A-01** | P0 | Hecho en el repo (textos 2.5). Sin domicilio de notificación, el aviso no dice que figura. Queda la ciudad. Falta el ZIP para el .org. | No se publica una calle. |
| **L-URCDP** (A-02) | P0 | Hecho en el repo (textos 2.6). Sin número, dice que la URCDP no lo asignó. La fecha no se publica. Bases: contacto y seguridad. Falta el ZIP. | No se imprime «en trámite» como número. No se agregan anuncios ni experiencias. |
| **L-PAIS** (A-03) | P0 | Hecho en el repo (textos 2.7). OpenFreeMap enlaza Hungría a sus términos. BTC Map, GeoJS y Lingva dicen que el proveedor no informa el país. ipwho.is ya no se consulta. Falta el ZIP. | No se adivina el país ni la instancia de Lingva. |
| **A-04** | P0 | Hecho en el repo (textos 2.8). La cita es «Ley 18.331, art. 23, inciso 2º, literal A». Gmail sigue en 12 meses. Falta el ZIP. | No se inventan plazos de logs ni de FormSubmit. |
| **A-07** | P1 | Hecho en el repo. La hora del mercado es de Uruguay y nombra la zona. Si la cifra es de la serie modelo, dice que no es cotización. Falta el ZIP. | No se inventa una lista de fuentes. |
| **A-08** | P1 | Hecho en el repo (textos 2.9). 14 reglas en es, pt y en. La regla 12 muestra 5 días hábiles y no un plazo de disputa. La licencia de la ficha armada no se afirma. Falta el ZIP. | No se pega «sigue la ODbL» sobre la ficha. |
| **A-09** | P1 | Hecho en el repo. Contacto, comercio, comunidad, anuncio, experiencia y parche mandan la versión y el formulario. Una IP en claro no se guarda. Falta el ZIP. | El hash de IP no se ensancha en este corte. |
| **A-10** | P1 | Hecho en el repo. Título «Textos legales» / «Textos legais» / «Legal». Se nombran 2.0, 2.2 y 2.4. Falta el ZIP. | La fecha de vigencia no se imprime mientras sea un corchete. |
| **A-11** | P1 | Hecho en el repo (textos 2.10). «Brechas en curso» y «Plan:» salieron de la página. Están en `TODO-legal.md`. Falta el ZIP. | No se nombra el resumen de precios. |
| **A-13** | P1 | Hecho en el repo (textos 2.11). El aviso dice 24 h de mitigación y 72 h a la URCDP. No dice «cuando corresponda». Falta el ZIP. | El procedimiento largo sigue en `INCIDENTES-URCDP.md`. No se copió a la página. |
| **A-14** | P2 | Hecho en el repo. El cron saca el anuncio a los 7 días y vacía el código de comercio y de experiencia a los 30. La ficha queda. Falta el ZIP y el timer activo en el VPS. | Gmail no se borra desde el VPS. El plazo de logs no se cambió. |
| **A-15** | P2 | Hecho en el repo (textos 2.12). La tabla dice la clave y si es `localStorage` o `sessionStorage`. Falta el ZIP. | `bitacora-hit` es la animación del punto: no entra. `grok-auth.bearer-token` es solo del preview: no entra. El idioma no se guarda. |
| **A-17** | P2 | Hecho en el repo. Junto al captcha hay un `mailto:` a accesibilidad@, en los tres idiomas. Falta el ZIP. | El botón de audio sigue. |
| **A-18** | P2 | Hecho en el repo (textos 2.13). La apertura queda en la Ley 18.331 y remite al anexo. Brasil y Argentina siguen con el texto que ya estaba. Falta el ZIP. | No se redactó un párrafo nuevo del EEE. |
| **A-21** | P2 | Hecho en el repo (textos 2.14). La primera vez, el término se dice en castellano. Falta el ZIP. | «allowlist» quedó como lista de direcciones permitidas, no de fundadores. LABIF no se definió. |
| **A-22** | P2 | Hecho en el repo. Idioma, rangos 1D/1S/1M/6M, zoom del mapa y captcha no bajan de 24 px. Falta el ZIP. | El corte de axe no se subió a 44 px. |
| **A-23** | P2 | Hecho en el repo. La lista de lugares se ve bajo el mapa. El precio se lee, con hora de Uruguay. Falta el ZIP. | El globo sigue en el teclado: la lista no lo reemplaza. |
| **A-25** | P3 | Hecho en el repo. `privacyArt13` no se usaba en ninguna pantalla y salió de los tres idiomas. Falta el ZIP. | El aviso del art. 13 en `/legal` no se tocó. |
| **A-26** | P3 | Hecho en el repo. A la vista hay un botón Donar. El clic abre la ficha con los QR y el aviso: voluntario, sin contraprestación, no se revierte, cadena pública, sin custodia. Falta el ZIP. | — |
| **A-29** | P3 | Hecho en el repo. El error tiene `role="alert"` y el campo que falló queda inválido y apunta a ese aviso. Falta el ZIP. | Un fallo genérico del servidor no se cuelga de un campo. |
| **A-31** | P3 | Hecho en el repo. El art. 14 de la LGPD no se nombra. «Niños y adolescentes» no está en la página. Un test lo traba. | Si más adelante se nombra, tiene que decir menores de 12. El nombre del Código de la Niñez y la Adolescencia no se tocó. |
| **A-30** | P3 | Hecho en el repo. La autoevaluación dice 14 de octubre de 2026. Sigue sin ser auditoría ni certificado. Falta el ZIP. | No se reescribió la lista. Se releyó y sigue coincidiendo con el código. |

**D-FOSS** absorbe A-05 y A-19: el pie y el hash del commit se muestran cuando la URL responda 200 sin login, o cuando haya un paquete de fuentes. Hoy el repo anónimo sigue en 404. No se dice que el JavaScript servido es el código fuente. Antes de publicar: que no viajen `.env`, token de FormSubmit ni claves.

**D-DEPS** absorbe A-24: sacar Firebase del bundle si no se usa. Si se llega a usar, se informa como tercero. No las dos cosas.

#### No entra

| Id | Por qué |
|---|---|
| **A-12** «Bircoiner» | Marca pedida. No es una errata. No se cambia a «bitcoiner». |
| **A-06** titular del copyright | Lo define Pablo (B-06). No se asume que es él. `/COPYRIGHT` sigue como está. |
| **A-16** sacar FormSubmit | Hasta un sí (B-08) no hay fase. |
| **A-20** voseo de todo el sitio | Pase de copy aparte. No se mezcla con un ZIP legal. |
| **A-28** `og:locale` | Ya está `es_UY`, `pt_BR` y `en_US`. |
| **A-32** proxy de teselas e imágenes | Choca con el uso de esas teselas en esta VPS. Después de los países, no antes. |
| Parte B (B-01 a B-09) | Trámites de Pablo. No son commits. |

#### Pablo, no el repo

| Id | Pri | Qué tiene que pasar para que el código avance |
|---|---|---|
| B-01 | P0 | Qué bases cubre la solicitud. Recién ahí se cambia «contacto y seguridad». |
| B-02 | P0 | Domicilio de notificación, acordado con un abogado. No el particular. Ahí se llena A-01. |
| B-03 | P0 | Confirmar si la presentación fue el 2 de setiembre de 2026, y la fecha de inicio del sitio. |
| B-04 | P1 | Número de trámite, y después el de inscripción. |
| B-05 | P1 | Carpeta de encargados y los dos plazos (logs y FormSubmit). |
| B-06 | P1 | Titular del copyright y si la CC BY 4.0 convive con la ODbL. |
| B-07 | P2 | Avisar a la URCDP si cambia un proveedor. Revisión trimestral. |
| B-08 | P2 | Sí o no a FormSubmit, a LABITCONF, al plazo de reclamos y a las fuentes de precio que se pueden nombrar. |
| B-09 | P3 | Delegado de datos: hoy no aplica. Una vulneración sigue el procedimiento de 72 h. |

### Cola vigente — lo que quedó de antes

Sondeo de las 20:41 superado por el de las 22:22. Experiencias, la versión 2.4 y el nombre ya están en el `.org`.

**Siguiente de producto, después del corte legal:** **D-STATUE**. D-FOSS sigue siendo un clic en GitHub.

### Parámetros 12 oct (no implementar en el mismo ZIP)

**Editar un comercio (D-PATCH-ALL).** El alta ya pide pin, código `CARGA-XXXX` y un enlace público. La modificación usa esa misma puerta, no un login. Una ficha propia (`local:` o `c:`) y una ficha de BTC Map se editan con los mismos campos. El cambio de BTC Map se guarda en la base de Bitácora (`map.csv`), con el mismo id, y no se escribe en el origen. Mover el pin más de 80 m vuelve a exigir un alta. Sin KYC.

**Experiencias (D-EXPERIENCIA).** Chip dentro de Comunidad, al lado de anuncios y eventos. No es la quinta entrada de la barra. Misma prueba pública. Campos extra, todos visibles: qué es la actividad, ciudad, fecha o «recurrente», precio en sats o «a convenir», y el enlace de la prueba. Bitácora no cobra ni custodia. Hasta que haya fichas propias no entra al sitemap (igual que D-SEO-CITY).

**Estatuas (D-STATUE).** Hecho en el repo. Miniatura naranja `#F7931A` en el globo y en el mapa, con ficha y halo dorado. La foto, cuando hay una con licencia libre, va sin el lugar: se recorta el fondo y se reemplaza por `#F7931A`, cuadrada. Si no hay esa foto, el pin queda naranja con el ₿ y el mismo halo. Entran Budapest (Graphisoft Park, 2021, foto de Fekist, CC BY-SA 4.0), Lugano (Parco Ciani, frente al lago, 46.0044337, 8.9565966; inaugurada en 2024, reinstalada el 24 oct 2025; foto de StellarDancingDuck, CC BY-SA 4.0), El Zonte (Bitcoin Beach, 13.4954011, -89.4424197, serie 21 Nodes, 2025), Tokio (fuera de Tokyo Bitcoin Base, Yotsuya, Shinjuku, 35.6889169, 139.7285756, 2025, al aire libre, sin foto libre), Hanói (Blockchain Gallery, 1Matrix, Times City, 20.9973156, 105.8683697, 2025, adentro y solo los sábados, sin foto libre), Nueva York (adentro de la NYSE, 11 Wall St, 40.706877, -74.0112654, dic 2025, no abierta libremente al público, sin foto libre), Viena (inicio del lago junto a Hoch Zwei, Viertel Zwei, 14 oct 2026, 48.21344, 16.41383, foto de Max Peternell) y Buenos Aires (Polo DOT, 2026, foto de Maximiliano Firtman). No entran Miami ni Hong Kong: no hay sede permanente confirmada. Falta el ZIP.

### Informe ATP 23 set — qué entra y qué no

Semilla útil: intención local + primer uso + confianza. **No** tráfico de precio. Lo que el sitio ya responde (qué es, qué no es exchange, cómo cargar, CARGA, Uruguay, sin custodia) **no se reabre**.

| Entra (cola 5–7) | Por qué no rompe lo hecho |
|---|---|
| **D-AEO-FAQ** | Hecho en el repo. Misma FAQ y mismo `#faq-seo`. Una pregunta en es, pt y en: no es un clon; overlay propio, el resto federado. Falta el ZIP. |
| **D-COPY-FED** | Hecho en el repo. Bajo la cifra grande dice «BTC Map · red federada, no el overlay», en es, pt y en. No vuelve «Mundo». El conteo no se tocó. Falta el ZIP. |
| **D-EVT-HTML** | Hecho en el repo. El home lee seis próximos (título, ciudad, fecha) del calendario que ya se guardó. No llama a Luma, Meetup ni Eventbrite en esa respuesta. Falta el ZIP. |

**Congelado (no fase):** **D-SEO-CITY**. Páginas «comercios en Montevideo» solo con ≥ 3 pines **del overlay** en esa ciudad, mismas reglas de skip/H1/idioma, y sin volcar fichas federadas como dato nuevo. Hasta entonces no entran al sitemap (H1.4 del plan híbrido).

**No entra** (datos, accesibilidad o incompatibilidad):

- Landings por keyword, rutas nuevas (`/aprender`, `/ciudad`, `/vs`).
- Recomendar wallets (Phoenix, Muun, Blink) o explicar cómo pasar sats a pesos/reales.
- Guía de Binance Pay o de cobrar por exchange.
- Scraper nuevo de meetups. La agenda que ya hay alcanza.
- Tratar 27 k comercios como directorio propio. El LABIF manda: overlay chico sobre BTC Map.

---

## Cola histórica 16 set (referencia)

| Orden | Id | Estado 21 set |
|---|---|---|
| 0 D-TILE-ZIP | Cerrado `.org` 13 set | — |
| 0b D-FOSS | **Sigue abierto** | clone anónimo 404 |
| 1–2 D-PIN-01/02, D-VIZ-* | Cerrados | — |
| 3 D-PIN-03 | Código flaco en server-fn; **snapshot 2,9 MB sigue** | reabre como D-PIN-03+ |
| 4–8g D-STATS … D-GLOBE-KEYS | Cerrados en repo | falta ZIP héroe en `.org` |

**Referentes públicos (13 set) — qué clonar, qué no**

| Deuda | Repo | Encaje | No |
|---|---|---|---|
| **D-PIN-02** | [mapbox/supercluster](https://github.com/mapbox/supercluster) MIT | Índice en el VPS: `getClusters([w,s,e,n], zoom)`. 27 k caben en RAM. | Leaflet.markercluster (minutos a 100 k) |
| **D-PIN-02** patrón HTTP | [rowanwins/supercluster-server](https://github.com/rowanwins/supercluster-server) MIT | Solo el patrón bbox+zoom. **No** otro proceso HTTP: va en `getMerchants`. | Redis / NetCluster (pines no se mueven) |
| **D-PIN-03** | [teambtcmap/btcmap.org#276](https://github.com/teambtcmap/btcmap.org/issues/276) | Dump `id,lat,lon,icon` ~200 KB gzip | Mandar ficha completa al cluster |
| **D-TILE-03** | [protomaps/PMTiles](https://github.com/protomaps/PMTiles) + [leafletRasterLayer](https://docs.protomaps.com/pmtiles/leaflet) | Un archivo en el VPS, Leaflet actual, sin MapLibre. Njalla no aguanta 300 GB. | [hyperknot/openfreemap](https://github.com/hyperknot/openfreemap) **self-host** (300 GB). SÍ vale su **instancia pública** (sin API key, sin cookies) como tesela remota |
| **D-FOSS** | [choosealicense.com](https://choosealicense.com/licenses/) | Tras Public: **AGPL-3.0** si el overlay debe seguir abierto al usarse en red (como BTC Map); MIT si se prioriza reuso. GitHub Settings → Add license. | LICENSE sin visibilidad Public |
| **D-PWA** | Manifest estático `/manifest.webmanifest` | TanStack Start pelea con [vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa) ([discussion #4770](https://github.com/TanStack/router/discussions/4770)). Un JSON + iconos propios basta. | Service worker Workbox ahora |
| **D-A11Y-24** | Ya usamos [dequelabs/axe-core](https://github.com/dequelabs/axe-core) (`npm run test:a11y`) | Subir `min-h/min-w` del link `#datos` del pie a 24px. Contraste `.kicker` LABIF. | No subir umbral axe a 44px en la misma fase |
| **D-QA** | eslint 9 + tsc ya en `npm run quality` | `quality:full` cuando se limpien imports `.ts` de tests | knip, Sonar, Codecov |
| **D-VIZ-01/02** | [leeoniya/uPlot](https://github.com/leeoniya/uPlot) MIT · [airbnb/visx](https://github.com/airbnb/visx) `ParentSize` | Gesto y ancho. **No paquete** si el canvas propio ya pinta | [tradingview/lightweight-charts](https://github.com/tradingview/lightweight-charts) (atribución TV) · ECharts/Nivo/Recharts v3 (peso) · Highcharts |

**Referentes 21 set — actualizaciones útiles (no fusionar)**

| Objetivo | Repo / release | Encaje en Bitácora | No |
|---|---|---|---|
| **Estabilidad pines D-PIN-03** | [mapbox/supercluster **v9.1.0**](https://github.com/mapbox/supercluster/releases/tag/v9.1.0) (3 set) | Ya estamos en `^9.1.0`. v9 recorta heap ~57% y `getTileRaw`. Servir cluster por bbox/zoom en vez del JSON 2,9 MB. | Leaflet.markercluster |
| **Catálogo flaco** | [teambtcmap/btcmap-api](https://github.com/teambtcmap/btcmap-api) v4 `places?fields=` · [btcmap.org#276](https://github.com/teambtcmap/btcmap.org/issues/276) | API actualizada 18 set. Un dump `id,lat,lon,icon` + ficha al clic. Encaja educación+unión de comercios. | REST v1 propio; Nostr-login (#903) |
| **Teselas soberanas** | [protomaps/PMTiles 3.8.1](https://pypi.org/project/pmtiles/) (16 set) + [go-pmtiles extract](https://github.com/protomaps/go-pmtiles) | Recorte Latam `maxzoom=12` en un archivo en el VPS. Leaflet raster **sin** MapLibre. Caddy ya sirve estáticos. | OFM self-host 300 GB; Protomaps API de pago |
| **Calles si OFM muda** | [hyperknot/openfreemap](https://github.com/hyperknot/openfreemap) instancia pública | Seguir `tiles.openfreemap.org/styles/liberty`. Sin key/cookies = ethos Njalla. | linux_host en este VPS |
| **Globo móvil** | [vasturiano/react-globe.gl](https://github.com/vasturiano/react-globe.gl) `pointsMerge` · [zakky8/web-optimization](https://github.com/zakky8/web-optimization) (may 2026) | `pointsMerge`, `antialias:false` en 3G, DPR ≤2, curvature más gruesa. three ya 0.185. | R3F/drei (otro runtime) |
| **Cumplimiento / supply chain** | CVE-2026-45321 TanStack May 2026 | Lockfile + `npm ci`. No bump `@tanstack/*` a ciegas. CSRF de Start ya cubre server-fn. | Firebase/better-auth en producto (scaffold; recortar = D-DEPS) |
| **FLOSS oponible** | [teambtcmap/btcmap.org](https://github.com/teambtcmap/btcmap.org) AGPL, commit 20 set | D-FOSS: repo Public + AGPL. Ellos listan 200 anónimo; nosotros aún no. | LICENSE sin visibilidad |
| **Velas educativas** | [leeoniya/uPlot 1.6.32](https://github.com/leeoniya/uPlot/releases) OHLC | Solo si el canvas propio se vuelve frágil. ~45 KB MIT. | TradingView / Recharts v3 |
| **PWA** | manifest estático | Sin cambio. vite-plugin-pwa sigue peleando con Start. | Workbox ahora |

Siguiente producto de código: **D-PIN-03+**. Ops: ZIP `bfdca8e` y D-FOSS.

OpenFreeMap público: mismo ethos que Njalla (sin registro, sin key). Self-host OFM **no entra** en esta VPS.

---

**Smoke 21 set (Grok diario) — cotejo**

Informe: DEGRADA SEO/mapa/feed · TTFB 0,37 s · feeds_ok 14/18 · skip 5/5 · h1 4/5 · barra/habitaciones SI · license/pwa SI. Addr MATCH. **Sin CAÍDA ni incidente.**

| Ítem | ¿Activo en origen? | Veredicto | Prioridad |
|---|---|---|---|
| **P0-09** sitemap sin `/labif` y `/LICENSE` | **A propósito.** Sitemap = `/` `/mapa` `/legal`. `/labif` meta `noindex,follow`. `/LICENSE` `X-Robots-Tag: noindex, follow`. | Falso positivo del protocolo viejo. **No** reponer loc. | **D-SMOKE-09 cerrado en repo** (`SMOKE-DIARIO.md` ~2,9 k). Pegar en Grok Automations. |
| **P0-12** shops.json+comms.json 404 | **No.** `/data/btcmap-shops.json` 200 (2,9 MB) · `/data/btcmap-comms.json` 200 · `pins.csv` 200. 404 solo alias cortos. | Falso positivo. Igual 14–18 set. | No abrir. No alias. |
| **D-BN+D-MP-*** 451/timeout | Este runner. **OKX 200.** Desk HTML pinta. VPS: Vision+OKX+ninja/emzy. | DEGRADA-feed del probe, no mercado caído. | No reabrir. |
| **h1 4/5** | **6/6 aquí:** `/` `/pt` `/en` `/mapa` `/legal` `/labif`. | Hueco del probe. | No abrir. |

**Prioridad real:** ninguna alerta del smoke entra a cola de producto. Ops: ZIP `bfdca8e` (`.org` sigue `4W2ZuAE3`). Código siguiente = D-PIN-03+. D-FOSS = GitHub Public.

---

**Smoke 18 set (Grok diario) — cotejo**

Informe: DEGRADA-low · TTFB 0,4 s · feeds_ok 12/16 · license/pwa SI · habitaciones N/D (sin clics). **Sin CAÍDA ni incidente.** `.org` ya tiene `7a5d4ec` (banner LABITCONF + flyers CDN).

| Ítem | ¿Activo en origen? | Veredicto | Deuda |
|---|---|---|---|
| **P0-12** shops/comms geojson | **No.** `/data/btcmap-shops.json` 200 (2,9 MB) · `/data/btcmap-comms.json` 200. 404 solo `/data/shops.json` y `/data/comms.json`. | Falso positivo. Igual 14–17 set. | No abrir. No alias. |
| **D-BN** 451 | Runner. **Vision 200 + OKX 200.** | DEGRADA-feed, no mercado caído. | No reabrir. |
| **D-MP-*** timeout | Este runner mudo a mempool.space. VPS: ninja+emzy+blockstream+last-known. | On-chain no verificable *aquí*. | Avisar solo si el VPS queda vacío 2–3 días. |
| **h1 4/5** | **5/5 aquí:** `/` `/pt` `/en` `/mapa` `/legal`. | Hueco del probe (ruta no parseada), no copy. | No abrir. |
| **habitaciones N/D** | Sin browser. Contrato 4 destinos SSR SI. | N/D, no falla. | — |

Ninguna alerta entra a cola.

---

**Smoke 17 set (Grok diario) — cotejo**

Informe: DEGRADA · barra 4 destinos + CTA Telegram · habitaciones SI · TTFB 0,39 s · feeds_ok 12/16 · license SI · pwa SI. **Sin CAÍDA ni incidente.**

| Ítem | ¿Activo en origen? | Veredicto | Deuda |
|---|---|---|---|
| **P0-12** shops/comms 404 | **No.** `/data/btcmap-shops.json` 200 (2,9 MB) · `/data/btcmap-comms.json` 200 · `pins.csv` 200. 404 **solo** `/data/shops.json` y `/data/comms.json` (alias que no existen). | Falso positivo. Igual que 14–15 set. | No abrir. No inventar alias. |
| **D-BN** 451 | Este runner 451. **Vision 200 + OKX 200.** Desk HTML pinta Mercado. | DEGRADA-feed del probe, no mercado caído. | No reabrir. |
| **D-MP-*** timeout | Este runner mudo a mempool.space y ninja (8 s). VPS: ninja+emzy+blockstream+last-known. | On-chain no verificable *aquí*. No CAÍDA. | Avisar solo si el VPS queda vacío 2–3 días. |

**Prioridad:** ninguna de estas alertas entra a cola. Siguiente producto = D-FOSS (ops GitHub) o ítems P3 abiertos (globo teclado / D-418). No fusionar.

---

**Smoke 15 set 06:14 -03 (Grok diario) — cotejo**

Informe: DEGRADA · barra 4 destinos · habitaciones SI · TTFB 0,65 s · feeds_ok 13/18. **Sin CAÍDA ni incidente.**

| Ítem | ¿Activo en origen? | Veredicto | Deuda |
|---|---|---|---|
| **P0-12** shops/comms locales 404 | **No.** `/data/btcmap-shops.json` 200 (2,9 MB) · `/data/btcmap-comms.json` 200 · `map.csv` 200. 404 solo `/data/shops.json` (alias que **no existe**). | Falso positivo. Mismo del 14 set. | No abrir. D-SMOKE-12 cerrado. |
| **D-BN** Binance 451 | Runner 451. **Vision 200 + OKX 200.** Desk pinta. | DEGRADA-feed del probe, no mercado caído. | No reabrir. |
| **D-MP-FEE / TIP / NINJA** timeout | Este runner también mudo a mempool.space/ninja. VPS: ninja+emzy+blockstream+last-known. | On-chain no verificable *aquí*. No CAÍDA. | Avisar solo si probe **VPS** vacío 2–3 días. |
| **P2-03b** `*.tile.opentopomap.org` «no listado» | **Está** en `connect-src` del origen (Caddy). `img-src` ya es `https:`. Capa activa = Esri, fallback OpenTopo (D-TILE-ZIP). | Allowlist del probe desactualizada (P2-03 del protocolo **sí** nombra OpenTopo). | No abrir hueco CSP. |
| Navegación / UX | skip 4/4 · h1 5/5 · barra_contrato SI · i18n_h1 SI · habitaciones SI | Encaja. | — |
| D-FOSS | GitHub 404 anónimo | Sigue. LICENSE con D-FOSS. | Cola, no P0. |

Ninguna de estas alertas cambia la cola: **no hay P0 de mapa ni de CSP.** Siguiente fase = **D-STATS** tras el ZIP pendiente.

---

**Smoke 14 set 10:55 -03 (Grok diario) — cotejo**

Informe: DEGRADA · P0 19/20 · i18n 7/7 · barra 4 destinos · habitaciones SI · TTFB 0,59 s · cert 77 d · `precio_ok SI`. **Sin CAÍDA ni incidente.**

| Ítem del smoke | Veredicto | Nota |
|---|---|---|
| **P0-12** `/data/shops.json` + `/data/comms.json` 404 | **Falso positivo.** Paths cortos. Canónico: `/data/btcmap-shops.json` 200 · `/data/btcmap-comms.json` 200. P0-12 del protocolo ya lo nombra así. | Plantilla del informe decía `shops.json`. Corregida. **No abrir hueco de mapa.** |
| **D-BN** 451 | Runner. Vision+OKX cubren. | No reabrir mercado caído. |
| **D-IPWHO** 429 | GeoJS 200. | Locate vivo. |
| **P2-03b** `*.tile.opentopomap.org` en CSP | **A propósito** (D-TILE reserva). | No es fuga. Allowlist del probe desactualizado. |
| P3 16/18 · UX 18/20 | Encajan D-SITEMAP (`lastmod` 07-set) y skip 404. | Ya en cola P3. |

`/healthz` GET `{ok:true}`. Overlay `map.csv` 2 filas / `pins.csv` 2. Coherente.

---

**Hallazgos 13 set noche (sonda `.org`)**

- HTML: `Aprender`, `chip-row`, `bit-stage`, `/?lang=pt` → `lang=pt` + Boas-vindas. `/healthz` `{ok:true}`.
- JS `routes-2yBNM1db.js`: `chip-row`, `inert`, `grid-cols-2`. `/data/btcmap-shops.json` Last-Modified 13 set 23:16 UTC.
- CSP: Esri + OpenTopo; sin OSMF, Carto, Google Fonts.
- `sitemap lastmod` **D-SITEMAP este ZIP** (stamp al build).
- GitHub `prezpablo/bitacora.btc` **404 anónimo** (D-FOSS).
- Runner Binance 451 — no reabrir como CAÍDA.
- Sandbox a veces pisa `scripts/grok-pwa-shared.mjs`; `git checkout HEAD --` si `npm test` falla. No es deuda de producto.

**Diagnóstico 11 set (por qué no se ven todos los comercios):**
1. `bbox` arranca en MVD (`spend-map.tsx` ~L161). `setView` dispara `moveend` **antes** del listener → el recorte nunca es el de la vista.
2. `catalogShopsInBox` `LIMIT 800` sin `ORDER BY`. Seed 27.403 locales; los primeros 800 del JSON no son LATAM (~365).
3. Zoom < 9 agrupa en “ciudades” (a propósito). Sin (1)+(2) el continente queda vacío.
4. Teselas Esri/Carto **no** cortan el catálogo.

---

## Informe caja gris 11 set — cotejo (no pentest)

Fuente: revisión de superficie pública 11 set 2026. **Caja gris ≠ fuente de verdad.** Varios P0 del informe ya están cerrados o son errores de observación. Refutación punto a punto: [`INFORME-REFUTACION-2026-09-11.md`](INFORME-REFUTACION-2026-09-11.md).

### El informe se equivoca (no abrir deuda)

| Dice el informe | En el producto |
|---|---|
| «El código no es público» | **Parcial.** Push con sesión ≠ clone anónimo (404). D-FOSS. |
| «Sin healthcheck `/health` 404» | Existe **`GET /healthz`** `{ok:true}`. Probed P0-13. |
| «CSV con tokens de carga» | Columna `token` vacía en público. CI: `stringifyMapCsvPublic` / `privacy-a11y-guards`. |
| «Sin snapshot BTC Map» | `public/data/btcmap-shops.json` (~27 k) + SQLite catálogo + TTL 6 h. El hueco es el **LIMIT 800**, no la ausencia de dump. |
| «FormSubmit es el único canal y el legal no avisa» | `/legal` declara FormSubmit→Gmail. Ops: SMTP propio (abierto, no P0 producto). |
| «Rutas `/aprender` `/comunidad` `/mercado`» | **No hacer.** D-NAV: anclas en un desk. Sitemap de rutas reales: `/` `/mapa` `/legal` `/labif`. |
| «Apagar el globo en P0» | Producto: globo = relato; 3G ya salta a Leaflet (`slowNet`). Usable = D-PIN, no matar el globo. |
| «API REST pública v1 ya» | Overlay propio = 2 filas. Publicar API vacía no suma. Tras D-PIN + overlay. Plan híbrido. |
| «Leaflet.markercluster» | Descartado a 27 k. Supercluster servidor = D-PIN-02. |
| «No hay `/healthz` ni CI de CSV» | Hay ambos. |

### El informe acierta y **ya estaba** en deuda

| Hallazgo | Deuda vigente |
|---|---|
| Teselas Esri vs OSM/OpenFreeMap | D-TILE-01 (Esri temporal) → D-TILE-03 |
| Mapa lento / pines incompletos | D-PIN-01…03 |
| Mercado “sin datos” | Runner D-BN / D-MP. Vision+OKX+last-known. No es CAÍDA. |
| Globo 1.9 MB / no teclado | P3 globo teclado; 3G off; D-TILE-02 precarga Leaflet |
| FormSubmit + Gmail | Ops SMTP no-US |
| CSP `unsafe-inline` / wasm | P2 CSP · plan híbrido |
| sitemap `lastmod` 07-set | P1 sitemap |
| Skip 404, 44px, contraste | P3 lote |
| LN / Lightning Address | Q4 + Ops LN inbound. QR on-chain+LN ya |
| Umbrel / nodo en casa | Q1 |
| i18n legal “traducción automática” | Legal ES/PT/EN está **escrito** en `legal-eu.ts`. No reabrir. |
| Geo-IP vs “GPS no IP” | L0.5: Geo-IP solo extras o botón. Cumplido en código. |
| `/privacidad` 404 | Anclas `/legal#privacidad`. Banner ya apunta ahí. |

### El informe acierta y **entra** a la cola (16 set+)

| Id | Hallazgo | Pri | Nota |
|---|---|---|---|
| **D-STATS** | Contadores globales bajo marca Latam | P2 | Dos líneas: Latam / BTC Map mundial |
| **D-CTA** | QR donar al lado de Sumate | P2 | Semántica distinta |
| **D-418** | React #418 hidratación | P1 | Verificar; candidato `lang` localStorage |
| **D-PWA** | Namespace `/__grok/` | P3 | Manifest propio. robots ya Disallow |
| **D-CSP-IMG** | `img-src https:` amplio | P2 | Allowlist self + btcmap + data/blob + teselas |
| **D-BANNER** | Banner storage cubre pie | P3 | Compactar tras la 1ª visita |
| **D-LIC** | Sin archivo LICENSE | **Va con D-FOSS** | Inútil si el repo sigue 404 |
| **D-MKT** | Widgets Mercado vacíos enseñan fragilidad | P2 | Ocultar fila si el proxy trae vacío; no apagar precio+fees |
| **D-LABIF** | `/labif` en sitemap | P3 | Editorial. No es CVE. Datado / noindex opcional |
| **D-DARK** | Sin modo oscuro | P3 | Bitcoiner lo espera. No bloquea mapa |
| **D-API** | GeoJSON/CSV público versionado | P2 **después** de D-PIN | No P0 |
| **D-FOSS** | Repo GitHub 404 anónimo | P1 ops | Settings → Public. No oponer FLOSS hasta 200 |
| **D-GLOBE** | Globo-first en desktop | P3 producto | 3G ya Leaflet. No apagar el globo |

### No adoptar (choca con decisiones ya cerradas)

- Mega-menú, rutas nuevas de destinos, snap-scroll.
- Wallet connect, KYC, Turnstile, Google Fonts, OSMF/Carto tiles, `npm audit fix` de js-yaml en el VPS.
- Polymarket/CLARITY: recorte **después** de D-PIN (ruido, no incidente).
- Trusted Types: P2 CSP híbrido, no 16 set.
- Publicar OpenAPI con 2 filas de overlay.

---

## Mapa vigente (11 set)

Bitácora.btc = mapa + desk Bitcoin Latam, educación y altas con prueba pública `CARGA`. Visitante sin cuenta. Stack: TanStack Start, Leaflet, SQLite, Caddy.

**En el `.org` (`4e9dd76`, 13 set noche):** barra 4 destinos + Sumate, i18n SSR, CSP Esri+OpenTopo sin Google Fonts, chip-row, globo/mapa bit-stage, eventos 2×6 móvil, `/healthz` ok. Teselas OSMF/Carto **fuera**.

**No hay CAÍDA.** Runner ≠ origen.

**Navegación:** D-NAV-01…05 **cerrados en `.org`**.

```mermaid
flowchart TB
  subgraph prod["Producto · roadmap público #roadmap"]
    Q1["Q1 sep26–ene27<br/>Datos en casa · nodo Colonia"]
    Q2["Q2 feb–jun 27<br/>Que llegue a todos · 3G"]
    Q3["Q3 jul–nov 27<br/>Confianza sin papeles · CARGA"]
    Q4["Q4 dic27–abr28<br/>Que se sostenga · halving"]
    T["Más adelante<br/>Guía soberana · no calendarizado"]
    Q1 --> Q2 --> Q3 --> Q4 --> T
  end
  subgraph deuda["Deuda técnica · repo"]
    P0["P0 borde<br/>HTTPS · healthz · ZIP = main"]
    P1["P1 identidad/ops<br/>lang SSR · URCDP · backup · probe"]
    P2["P2 casa y carga<br/>Umbrel · Lighthouse · partir alta"]
    P3["P3 a11y / tutor<br/>contraste · globo · 44px · IA"]
    NAV["D-NAV 01–04<br/>4 destinos · una fase/ZIP"]
    P0 --> P1 --> P2 --> P3
    P1 --> NAV
  end
  Q1 -.->|nodo en casa| P2
  T -.->|después del nodo| P3
```

### Roadmap de producto

| Fase | Ventana | Qué | Estado 7 set |
|---|---|---|---|
| **Q1** | sep 2026 – ene 2027 | Nodo en Colonia. Si se apaga, el sitio sigue. Nadie entra de afuera. | **Abierto.** Umbrel/Tailscale no existen. Desk = APIs públicas. |
| **Q2** | feb – jun 2027 | Mapa usable en celular/3G. Si un feed cae, el resto sigue. | **Parcial.** Lazy + globo off en 3G en código. Lighthouse real en `.org` no medido. |
| **Q3** | jul – nov 2027 | Alta con prueba pública, no KYC. Señal en bitcoin opt-in. Sin custodia. | **Parcial.** CARGA + pines 7d + parches + tickets. BIP-322 abierto. |
| **Q4** | dic 2027 – abr 2028 | Aportes P2P. Fees/bloques del nodo propio cuando esté. Memoria, no producto. | **Abierto.** QR LN ya. Inbound LN y fees-del-nodo no. |
| **Tutor** | no calendarizado | Guía pedagógica BTC + Bitácora + Consciencia + LCM. Corpus en casa, no nube. | **Futuro.** Escrito en roadmap (`main`). Falta ZIP. Ver § Tutor. |

### Deuda técnica

| Pri | Ítem | Estado | Dónde |
|---|---|---|---|
| **P0** | ZIP VPS = `4e9dd76` (13 set noche) | **Cerrado en `.org`** | chip-row · inert · Esri CSP · healthz |
| **P1** | **D-FOSS** repo público + LICENSE | **Abierto · ops GitHub** | 404 anónimo 13 set noche |
| **P0** | HTTPS / healthz / first-party 200 | **Cerrado** | shops/comms 200 (11 set) |
| **P1** | `html lang` + title SSR | **Cerrado en `.org`** | `/?lang=pt` → `lang=pt` |
| **P1** | Copy SSR (H1 / legal / contacto) | **Cerrado en `.org`** | H1 pt Boas-vindas / en Welcome |
| **P1** | Head SEO por ruta (canonical, hreflang, JSON-LD, 404 noindex, H1 único) | **Cerrado en `.org`** | `npm run test:seo` |
| **P1** | sitemap `lastmod` | **Este ZIP** | Stamp al build, no 2026-09-07 |
| **P1** | URCDP | Presentada 2 set | Revisión, no código |
| **P1** | Backup SQLite semanal fuera del VPS | Operador | `scp` a disco local |
| **P1** | Probe live en el VPS | Hecho en repo | `probe-live.mjs` · cron 08:20 |
| **P1** | Lazy viewport + mercado al `#mercado` | **Cerrado** | `in-view` + `LazyMount` |
| **P2** | D-TILE teselas sin OSMF/Carto | **Cerrado en `.org`** | D-TILE-01/02 + ZIP. Siguiente soberana = D-TILE-03 |
| **P2** | **D-PIN-01** bbox real · **D-PIN-02** Supercluster | **Cerrado 13 set** | **Siguiente: D-PIN-03** payload flaco |
| **P2** | **D-PIN-03** `id,lat,lon,icon` al cluster | **Cerrado este ZIP** | Ficha rica `getMerchant` al clic |
| **P2** | **D-STATS** Latam vs mundial en el globo | **Abierto · 16 set** | Informe 11 set §3.2 |
| **P2** | **D-CTA** Sumate ≠ donar | **Abierto · 16 set** | QR sale del header |
| **P1** | **D-418** hidratación lang | Verificar 16 set | Solo si consola `.org` muestra #418 |
| **P2** | **D-CSP-IMG** `img-src` allowlist | Abierto | Hoy `https:` |
| **P2** | **D-MKT** ocultar widgets Mercado vacíos | Abierto | No apagar precio+fees |
| **P3** | **D-PWA** `/__grok/` → manifest propio | Abierto | robots ya Disallow |
| **P3** | **D-LIC** archivo LICENSE | **Va con D-FOSS** | Inútil si el repo sigue 404 |
| **P3** | **D-BANNER** storage compacto | **Cerrado este ZIP** | Compacto tras 1ª visita |
| **P3** | **D-DARK** modo oscuro | Abierto | No bloquea |
| **P3** | **D-LABIF** sitemap editorial | **Cerrado este ZIP** | `/labif` noindex |
| **P2** | Teselas soberanas (no Esri US) | Abierto · después de D-PIN | D-TILE-03 OpenFreeMap / PMTiles |
| **P2** | Lighthouse mobile 3G/4G en `.org` | Abierto | Meta ≥ 80 4G / ≥ 50 3G |
| **P2** | Cluster pines · fuente 400 | **Supersede** | Lo cubre D-PIN-02. No Leaflet.markercluster |
| **P2** | Partir alta fuera de `spend-map` | Abierto | Clean Architecture |
| **P2** | PWA offline geo + catálogo | Abierto | No ahora |
| **P2** | Umbrel + worker (plan híbrido) | Abierto | Q1. No fingir el nodo |
| **P2** | CSP sin `unsafe-inline` · BFF | Abierto | Plan híbrido |
| **P2** | P2-18 Google Fonts | **Cerrado en `.org`** | `font-src 'self'` Ubuntu self-host |
| **P3** | Skip en 404 `AppNotFound` | Abierto | Producto 4/4; 404 sin `#contenido` |
| **P3** | Captcha no visual | **Cerrado en `.org`** | Audio + sr-only (`bb8eb06`) |
| **P3** | Skip + foco visible + banner `region` | **Cerrado en `.org`** | Incl. `/labif` |
| **P3** | Contraste / táctiles 24–44px | Parcial | `--color-short` y LABIF oscurecidos; 44px abierto |
| **P3** | Globo / velas por teclado · LRM fuera del bundle | Abierto | |
| **P3** | `js-yaml` high (npm audit) | Abierto | No parsea YAML de usuarios. No `npm audit fix` en VPS |
| **P3** | Tutor soberano (IA) | **No ahora** | § Tutor. No en el VPS del mapa |
| **D-NAV** | 4 destinos + D-NAV-05 | **Cerrado en `.org`** | Mapa · Aprender · Comunidad · Mercado |
| **Ops** | LN inbound · SMTP no-US · HSTS preload | Abierto | Operador |

### Alertas runner (no son CAÍDA)

| Código | Qué hacer |
|---|---|
| D-MP-FEE / TIP | mempool.space mudo *en el runner*. Fees: ninja + emzy + blockstream + last-known. Avisar solo si el **probe VPS** también vacío 2–3 días. |
| D-BN | Binance 451. Vision + OKX cubren. Nunca «mercado caído». |
| D-FS | formsubmit.co timeout *en el runner*. El contacto va por server-fn del VPS. No es CAÍDA. |
| D-OSM / Carto | Tesela 200 con marca («blocked» / «API KEY REQUIRED»). Leaflet no dispara `tileerror`. **No usar.** D-TILE = Esri. |
| P0-12 shops 404 | **14 set:** el runner pidió `/data/shops.json`. Canónico es `/data/btcmap-shops.json` (200, 2,9 MB). 404 del alias **no** es hueco de mapa. Timeout 3 MB ≥ 12 s sigue valiendo. |
| P2-16 | `extensions.js` se omite en `bitacorabtc.org`. Preview Grok lo conserva. |

**No reabrir:** sslip.io como canónica. Nginx. CMP ads. Connect-wallet. Turnstile. First-party 404 del 30/08. OpenAI / Gemini / Groq / reCAPTCHA en el `.org`. Google Fonts remoto. Teselas OSMF o Carto sin clave. Rutas `/aprender`. Leaflet.markercluster. `/health` como P0 (`/healthz` existe). «FOSS oponible» mientras el repo sea 404 anónimo.

---

## Teselas · D-TILE (11 set)

OSMF y Carto devuelven PNG 200 con franja. El fallback a Esri **nunca** corría.

| Id | Qué | Estado |
|---|---|---|
| **D-TILE-01** | Primaria Esri World Street (sin API key). Reserva OpenTopoMap. CSP sin OSMF ni Carto. | **Cerrado en `.org` 13 set.** |
| **D-TILE-02** | `preconnect` Esri + Leaflet en idle en el globo. Eventos después de `mapReady`. | **Cerrado en `.org` 13 set.** |
| **D-TILE-03** | Teselas propias (OpenFreeMap / PMTiles en el VPS). | Abierto. **Después** de D-PIN. |

### D-PIN · pines

| Id | Estado |
|---|---|
| **D-PIN-01** bbox `moveend` antes de `setView` | **Cerrado** |
| **D-PIN-02** Supercluster VPS, sin LIMIT 800 | **Cerrado** (`shop-cluster.ts`) |
| **D-PIN-03** payload flaco al cluster; ficha al clic | **Cerrado este ZIP** |

No partir `spend-map.tsx` en la misma fase que D-PIN-03. Dominio no importa Leaflet.

---

## Navegación · D-NAV (10 set) — una fase por ZIP

Pedido: barra de 10 anclas es un índice interno, no un menú de novato (unión + conocimiento). Referentes: bitcoin.org (5 destinos), BTC Map (Maps / Maintain), Meetup (CTA Join), GOV.UK (tareas).

**Regla:** se implementa **una** fila, se mira en preview, se acepta o se revierte **ese** ZIP. No fusionar fases. Estilos: mismos tokens (`primary` #9a5600, `font-display`, `shadow-border`, header sticky). No inventar mega-menú ni hamburguesa hasta D-NAV-04 si el wrap de 4 ítems no entra en 320px.

Objetivo de barra (es / en / pt):

| Destino | es | en | pt |
|---|---|---|---|
| 1 | Mapa | Map | Mapa |
| 2 | Comunidad | Community | Comunidade |
| 3 | Aprender | Learn | Aprender |
| 4 | Mercado | Market | Mercado |
| CTA | Sumate | Join | Junta-te |

Pie: Hacia dónde vamos / Where we're heading / Para onde vamos · Contacto · Privacidad. «Consciencia Bitcoin» queda como H1 de Aprender, no como ítem de barra.

| Id | Qué entra | Archivos | Cómo volver atrás | Verificación |
|---|---|---|---|---|
| **D-NAV-01** | Barra = 4 destinos. Roadmap, legal y contacto **salen** de `NAV` y se listan en el pie. i18n `navAprender` + recorte de `navComunidad`. Anclas `#conciencia` `#pulso` `#historia` `#red` `#roadmap` siguen en el HTML. IA en `domain/nav.ts`. | `domain/nav.ts`, `site-header.tsx`, `i18n.ts` | Revertir esos archivos + `domain/nav.test.ts`. | **Hecho en repo (10 set).** Preview: una fila, 4 palabras + pie. Aprender → `#conciencia`. |
| **D-NAV-02** | Hub **Aprender**: `#aprender` envuelve Consciencia + Historia + Pulso. Índice corto interno (qué es / historia / hoy). Barra apunta a `#aprender`. | `domain/nav.ts`, `desk.tsx`, `learn-index.tsx`, `i18n.ts` | Sacar el wrapper, devolver `hash` a `#conciencia`. | **Hecho en repo (10 set).** |
| **D-NAV-03** | **Red** se fusiona en **Mercado**. `#red` queda como ancla interna. | `domain/nav.ts`, `desk.tsx` | Restaurar `<section id="red">` suelta. | **Hecho en repo (10 set).** |
| **D-NAV-04** | CTA **Sumate** en el header (`requestJoinMap`). QR compacto a partir de `sm`. Sin hamburguesa: 4 destinos caben. | `application/join-map.ts`, `site-header.tsx`, `map-gate.tsx`, `spend-map.tsx` | Quitar el botón del header. | **Hecho en repo (10 set).** |
| **D-NAV-05** | Desk en 3 destinos + pie: Mapa+Aprender scrollean juntos; Comunidad y Mercado no se alcanzan con la rueda; roadmap fuera del medio. `SiteShell fill`. | `domain/nav.ts` (`sectorOf`), `desk.tsx`, `site-header.tsx` | Sacar `fill` y los wrappers `hidden`. | **Hecho en repo (10 set).** |

**Hecho (10 set, no es D-NAV):** dirección de comercio/comunidad **opcional**. El pin es el punto. `AddressSearch` sin `*`. `propose()` usa `drop.lat/lon`.

**No hacer en estas fases:** snap-scroll (ya revertido). Rutas nuevas `/aprender`. Cambiar CARGA. Traducir la marca Consciencia Bitcoin en el H1.

---

## Clean Architecture

| Capa | Qué | ¿Cumple? |
|---|---|---|
| `domain/` | CSV, guía, geo, legal, events, parches, fees, roadmap | **Sí** |
| `application/` | mercado, locate, applyListingPatch | **Sí** |
| `infrastructure/` | OSRM, BTC Map, SQLite, server-fns, vision/OKX | **Sí** |
| `components/` | UI | **Parcial** — `spend-map.tsx` sigue gordo |

No reescribir el mapa ahora. Partir el alta (P2) cuando no haya ZIP pendiente.

Regla de oro: el dominio no sabe de Leaflet ni de OSRM. La ruta y el GPS se piden **después** del clic (consentimiento).

**Partido:** `use-map-guide.ts`, `leaflet-fix.ts`, `domain/street-addr.ts`, `hydrateMapCsv`, `event-board`, `lib/in-view.ts`.

**Sigue gordo (no reescribir ahora):** `spend-map.tsx` (~1.3k), `extra-feeds.ts`, `btc-map.ts`, `i18n.ts`, LRM en `package.json` casi sin uso.

**Ops cerrado:** DNS SPF `-all` + DMARC `p=reject` + CAA. Pimienta IP en `/etc/bitacora.env`. QR on-chain + LN (BIP-322 pendiente).

---

## Tutor soberano (futuro, 7 set)

Pedido de estudio, **sin implementar**. Guía pedagógica de Bitcoin + Bitácora + Consciencia Bitcoin + LATAM Cripto Mom, en es/pt/en, anclada a soberanía, no custodia y «no confíes, verificá». Público en el roadmap (`domain/roadmap-web3.ts`, fase `tutor`).

**No es un chatbot de un tercero ni un modelo en el mismo VPS.** Njalla (1.5–9 GB) ya corre Caddy + Node + SQLite + mapa. Un 3B pide ~4 GB libres; un 7B, ~8–16 GB. En la misma máquina se pelea con el mapa.

| Pieza | Repo | Uso |
|---|---|---|
| Patrón (FTS + prompt, no clonar) | [CHATTY](https://github.com/arbadacarbaYK/CHATTY) | Node + SQLite FTS + Ollama 3B. Local, no público |
| Inferencia | [llama.cpp](https://github.com/ggml-org/llama.cpp) | Caja 2 (nodo en casa / Umbrel). API local |
| Pesos «Satoshi 7B» | [HF contrapliant](https://huggingface.co/contrapliant/Satoshi-7B) | **No de entrada.** Inglés, sesgo político, no pedagogía Latam |
| RAG apps (Open WebUI, AnythingLLM, PrivateGPT) | — | Pesados, otra UI, Docker. No pegan en Clean Architecture |
| ChatBTC, Groq, Gemini, Bitcoin-PAL | — | **Descartados.** Nube US/Google o repos muertos |

Orden cuando se retome (después del nodo en casa, Q1 del roadmap):

1. Corpus cerrado + FTS (whitepaper, `/conciencia`, `/legal`, LCM). Sin LLM. Cero alucinación.
2. Prompt + citas + i18n. Sin consejo financiero, sin llaves, sin altcoins.
3. Widget en el desk. Server-fn con rate limit y captcha. El modelo **no** vive en `/var/www/bitacora`.
4. Recién ahí llama.cpp ~3B en la máquina del nodo. Si esa caja se apaga, el `.org` sigue.

Fine-tune propio: no. Bitácora/Consciencia/LCM van en el corpus, no en los pesos. Agent con shell o wallet: no.

Legal: el diálogo es dato (URCDP). Tope, retención corta, mismo criterio que contacto.

---

## Tests

| Capa | Comando | Si falla |
|---|---|---|
| Dominio / guards | `npm run test:bitacora` | No mergear |
| Live `.org` | `npm run test:live` | Exit 1 = CAÍDA. `DEGRADA` = runner o SSR |
| SEO | `npm run test:seo` | Exit 1 = identidad rota |
| A11y axe | `npm run test:a11y` | Exit 1 = contrast/label/skip graves |
| Manual mapa/desk | [`TEST-EXTERNO.md`](TEST-EXTERNO.md) § D | Checklist humano |

### IntersectionObserver

```
desk (mapa + conciencia)
  └ LazyMount → roadmap, pines, eventos, feed, pulso, historia, velas, contacto
#mercado ref=useInView("280px") → wantLive (market, extras, tick, onchain, etf, pulse)
```

Latch al intersectar. Hash `#mercado|#red|#pulso|#datos` salta el gate.

Lighthouse: sin CI. 3G: globo off (`map-gate`), heatmap off, afiches lazy, mercado gated. Cierre: scores reales en DevTools sobre el `.org`.
