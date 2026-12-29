# Lightning: canales, liquidez y ruteo

*Para «Lightning desde adentro» y el Simulador de Wallet, pestaña Lightning.* [← Volver al índice](README.md)

## En pocas palabras

- **Lightning** es una segunda capa sobre Bitcoin. Sirve para pagos chicos y rápidos.
- Dos partes abren un **canal**: una especie de cuenta compartida.
- Dentro del canal pueden hacerse muchos pagos sin anotar cada uno en la cadena.
- La cadena se usa al **abrir** y al **cerrar** el canal.

## El ciclo de un canal

1. **Abrir.** Una transacción en la capa base bloquea fondos en el canal.
2. **Actualizar.** Cada pago cambia cómo se reparte el saldo entre las dos partes. Esos cambios se firman fuera de la cadena.
3. **Rutear.** Un pago puede pasar por otros nodos hasta llegar a destino.
4. **Cerrar.** Otra transacción en la cadena deja anotado el saldo final. Si las dos partes están de acuerdo, el cierre es rápido. Si una cierra sola, puede haber una espera antes de usar esos fondos.

## Liquidez: de qué lado están los sats

- La **capacidad** es el total de sats dentro del canal.
- La **liquidez saliente** es lo que está de tu lado: lo que podés enviar.
- La **liquidez entrante** es lo que está del otro lado: lo que podés recibir.
- Cada pago que enviás mueve sats hacia el otro lado. Así baja tu liquidez saliente y sube la entrante.

Ejemplo inventado: un canal de 120.000 sats, con 80.000 de tu lado y 40.000 del otro. Podés enviar hasta unos 80.000 sats y recibir hasta unos 40.000 sats por ese canal.

## Ruteo y fallos

- No necesitás un canal directo con cada comercio. El pago puede **saltar** por nodos intermedios.
- Cada salto usa un **HTLC**: un candado con vencimiento. El nodo intermedio solo cobra su parte si el pago sigue hacia adelante.
- Si un nodo del camino no tiene liquidez suficiente, el pago **falla sin pérdida**: los sats siguen en tu canal. La billetera puede probar otra ruta.
- Los nodos intermedios pueden cobrar una comisión pequeña por reenviar el pago.

## Facturas

- Para cobrarte, el comercio genera una **factura Lightning**. Suele mostrarse como código QR o como texto que empieza con `lnbc`.
- La factura incluye el monto, el destino y un vencimiento.

## Más técnico

- **Transacción de compromiso.** Cada actualización del canal es una transacción firmada por ambas partes que reparte el saldo actual. Solo se publica en la cadena si el canal se cierra.
- **Penalización.** Si una parte publica un estado viejo del canal, la otra puede reclamar los fondos durante un plazo. Por eso conviene que tu nodo, o uno que lo vigile, esté atento.
- **Ruteo cebolla.** Cada nodo del camino solo sabe de quién recibió el pago y a quién se lo pasa. No ve la ruta completa.
- **Pagos atómicos.** El pago se completa entero o no se completa. No queda a mitad de camino.

## Fuentes

- [BOLT #0: Introduction and Index](https://github.com/lightning/bolts/blob/master/00-introduction.md) (EN): introducción a la especificación de Lightning como capa 2.
- [BOLT #2: Peer Protocol for Channel Management](https://github.com/lightning/bolts/blob/master/02-peer-protocol.md) (EN): apertura, operación y cierre de canales.
- [BOLT #11: Invoice Protocol for Lightning Payments](https://github.com/lightning/bolts/blob/master/11-payment-encoding.md) (EN): formato de las facturas.
- [Hash Time Locked Contract (HTLC)](https://bitcoinops.org/en/topics/htlc/) (EN): cómo funciona el candado con vencimiento.
- [LN-Penalty](https://bitcoinops.org/en/topics/ln-penalty/) (EN): el mecanismo que penaliza publicar un estado viejo del canal.
