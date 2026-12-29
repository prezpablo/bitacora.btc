# Bitcoin por dentro

*Para el módulo U1 · Bitcoin, sin humo.* [← Volver al índice](README.md)

## En pocas palabras

- Bitcoin es una red de computadoras que comparten un mismo registro de pagos.
- Ese registro se llama **cadena de bloques** (blockchain).
- Nadie lo controla solo. Cada computadora que participa, llamada **nodo**, guarda una copia y revisa que se cumplan las reglas.
- Un bitcoin se divide en 100.000.000 partes llamadas **satoshis** (sats).

## Un paso más

- **Pagos entre personas.** Un pago en Bitcoin va de una persona a otra sin que un banco lo apruebe. La red solo revisa que la transacción cumpla las reglas.
- **Llaves.** Para gastar, tu billetera firma la transacción con una **llave privada**, un dato secreto. La firma prueba que el pago lo autorizó quien tiene esa llave.
- **Registro público.** Cualquiera puede leer las transacciones. Las direcciones no llevan tu nombre, pero eso no las vuelve invisibles: **pseudónimo no es lo mismo que anónimo**.
- **Confirmaciones.** Una transacción queda confirmada cuando entra en un bloque. Los bloques llegan, en promedio, cada 10 minutos.
- **Minería.** Es el proceso que ordena las transacciones en bloques y protege el orden del registro.

## Más técnico

- **Bloques encadenados.** Cada bloque incluye una huella (hash) del bloque anterior. Si alguien cambiara un bloque viejo, cambiarían todas las huellas siguientes, y la red lo notaría.
- **Prueba de trabajo.** Para agregar un bloque, los mineros buscan un hash que cumpla una condición de dificultad. Eso hace costoso reescribir la historia.
- **Reglas compartidas.** Los nodos rechazan bloques o transacciones que no cumplen las reglas, por ejemplo un pago que gasta fondos ya gastados o que crea más bitcoin de lo permitido.
- **Límite de emisión.** La cantidad total de bitcoin tiene un tope de 21 millones. Dividir en sats no cambia ese tope.

## Fuentes

- [¿Cómo funciona Bitcoin?](https://bitcoin.org/es/como-funciona) (ES): explicación simple de la cadena, las llaves y la minería.
- [Como o Bitcoin funciona?](https://bitcoin.org/pt_BR/como-funciona) (PT): la misma explicación, en portugués.
- [Vocabulario](https://bitcoin.org/es/vocabulario) (ES; algunas definiciones están en inglés): glosario de términos.
- [Bitcoin: A Peer-to-Peer Electronic Cash System](https://bitcoin.org/bitcoin.pdf) (EN): el documento original de Satoshi Nakamoto.
