# On-chain, UTXO y comisiones

*Para el Simulador de Wallet, pestaña «Capa base (on-chain)».* [← Volver al índice](README.md)

## En pocas palabras

- **On-chain** (en la cadena) significa que el pago se anota en la cadena de bloques, la **capa base** de Bitcoin.
- Tu saldo no es un número guardado en una cuenta. Es la suma de «pedazos» de bitcoin que recibiste y todavía no gastaste.
- Cada uno de esos pedazos se llama **UTXO**: salida de transacción no gastada.
- Cuando pagás, la billetera usa completos uno o más UTXO. Si sobra, el sobrante vuelve a vos como **vuelto**.

## Un paso más: un envío de ejemplo

Datos inventados, solo para entender la cuenta:

| Parte | Monto de ejemplo |
|---|---|
| UTXO de entrada | 250.000 sats |
| Monto que enviás | 60.000 sats |
| Comisión | 1.128 sats |
| Vuelto a una dirección nueva tuya | 188.872 sats |

La cuenta es: entrada = monto + comisión + vuelto.

## La comisión

- La comisión **no es un porcentaje del monto**. Se paga por el **tamaño** de la transacción.
- Ese tamaño se mide en **vbytes** (bytes virtuales).
- La tarifa se expresa en **sat/vB** (satoshis por vbyte).
- Comisión = vbytes × sat/vB. En el ejemplo: 141 vbytes × 8 sat/vB = 1.128 sats.
- Si hay mucha gente queriendo usar la cadena al mismo tiempo, las tarifas suben. Si hay poca demanda, bajan.
- Una tarifa más alta suele lograr que la transacción entre antes en un bloque. No hay garantía exacta.

## Confirmaciones

- Al enviarse, la transacción espera en la **mempool**: la sala de espera de transacciones sin confirmar.
- Cuando entra en un bloque, tiene **1 confirmación**. Cada bloque nuevo suma otra.
- Esperar 6 confirmaciones es una costumbre para pagos grandes, no una regla del protocolo.

## Más técnico

- **Entradas y salidas.** Cada entrada de una transacción gasta un UTXO anterior. Cada salida crea un UTXO nuevo, con una condición para gastarlo (por ejemplo, una firma).
- **Selección de monedas.** La billetera elige qué UTXO usar. Esa elección afecta el tamaño, la comisión y la privacidad.
- **Vuelto y direcciones nuevas.** Muchas billeteras mandan el vuelto a una dirección nueva propia, para no reutilizar direcciones.
- **Tamaño virtual.** Desde SegWit, el tamaño se mide en vbytes, que ponderan distinto los datos de firma.
- **Estimación de tarifas.** Las billeteras estiman qué tarifa suele alcanzar para confirmar dentro de cierta cantidad de bloques, mirando transacciones recientes.

## Fuentes

- [Transactions — Bitcoin Developer Guide](https://developer.bitcoin.org/devguide/transactions.html) (EN): UTXO, entradas, salidas, comisiones y vuelto.
- [Coin selection](https://bitcoinops.org/en/topics/coin-selection/) (EN): cómo la billetera elige qué UTXO gastar.
- [Fee estimation](https://bitcoinops.org/en/topics/fee-estimation/) (EN): cómo se estima la tarifa necesaria.
- [Vocabulario](https://bitcoin.org/es/vocabulario) (ES; algunas definiciones están en inglés): definiciones de UTXO y comisión.
