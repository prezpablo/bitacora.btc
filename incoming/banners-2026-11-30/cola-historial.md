# Historial de la cola de banners: bitacorabtc.org

> bitacorabtc.org es el mapa/bitácora Bitcoin propio de Pablo (no es BTC Map). Acá solo se prepara material: no se publica nada.

## 2026-11-30 (lunes), 09:30 hora de Uruguay (UTC-3): armado inicial (primera corrida semanal)

- Se crearon `cola.json` y este historial. Antes no existían.
- **Banner en el sitio:** Café PuntaBitcoin · Wallets y Seguridad (lun 30/11, 17–19 h UY, Bemlocal, Punta del Este). Queda en el puesto 1 hasta que termine. Se reutilizaron sus archivos.
- **Regla de 10 días:** se aplicó a Africa Bitcoin Conference 2026 (2–5/12, Blantyre). Queda en el puesto 2 y pasa adelante de La Crypta (1/12).
- **Resto, por fecha de inicio:** La Crypta Coworking (1/12), BitDevs CDMX 018 (3/12), Aureo «Privacidad en Bitcoin» en línea (9/12), Bitcoin Night · Cierre del año (16/12, CABA), São Paulo BitDevs 051 (17/12), BTC in DC 2026 en línea (18–19/12), Bitchill S04 (16–27/1/2027, Roatán), Plan ₿ Forum El Salvador 2027 (29–30/1/2027).
- **Criterio de selección:** prioridad para eventos de LatAm y el Caribe y para eventos Bitcoin-only. Los meetups chicos de Europa y Asia (Barcelona, Cascais, Saigón, Indonesia) quedaron de reserva. Se descartaron los eventos cripto generales (Colombia Blockchain Week, Criptoconferencia, Tulum Innovation Fest).
- **Banners nuevos (9):** ABC26, La Crypta 1/12, BitDevs CDMX 018, Aureo privacidad, Bitcoin Night, SP BitDevs 051, BTC in DC, Bitchill S04 y Plan ₿ SV 2027. Generadores en `src/*.py` (Pillow, con utilidades en `src/bannerlib.py`). Las fuentes de estilo oficiales se descargaron en `src/`.
- **Enlaces:** todos los botones se verificaron con curl (HTTP 200 y que fueran del evento y la edición correctos). Sin botón: Agenda de Plan ₿ (solo existe la de 2026); Entradas y Agenda de SP BitDevs 051 (no hay registro publicado y el cronograma está vacío); Agenda de los meetups sin agenda propia.
- **Pendientes y avisos:**
  - SP BitDevs 051 todavía no publicó horario ni dirección.
  - Bitcoin Night: Satlantis dice 20–23 h y Club Orange 20–22 h. Se usó Satlantis, que es la página del organizador.
  - Bitchill: el Luma (s1ivyom4) tiene fechas distintas (17–26/1), así que no se usó. Se usaron el sitio oficial y Satlantis (16–27/1).
  - `la-crypta-coworking-botones.html` se sobrescribió con la edición 1/12. La del 24/11 ya había terminado.
- **Excluidos:** ver `excluidos` en `cola.json`, con el motivo de cada uno.
