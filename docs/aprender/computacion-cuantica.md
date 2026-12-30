# Computación cuántica y Bitcoin

*Para el módulo «Riesgos de la computación cuántica».* [← Volver al índice](README.md)

## En pocas palabras

- Una computadora cuántica es un tipo de computadora distinto, todavía en desarrollo.
- Si algún día existiera una muy potente, podría debilitar algunas protecciones criptográficas. No solo las de Bitcoin: también las de muchos sistemas bancarios.
- **Hoy no existe** una computadora cuántica capaz de romper Bitcoin.
- No hay motivo para alarmarse. Sí hay buenas prácticas simples que sirven desde ahora.

## Qué parte sería más sensible

- **Llave pública visible.** Si la llave pública ya aparece en la cadena, una computadora cuántica muy potente podría, en teoría, calcular la llave privada.
- **Llave pública escondida.** Muchas direcciones no muestran la llave pública al recibir. Muestran un **hash**, una huella de esa llave. Mientras no gastes desde esa dirección, la llave pública sigue escondida. Cuando gastás desde una de esas direcciones, la llave pública se vuelve visible, incluso antes de que la transacción se confirme.
- **Direcciones reutilizadas.** Si ya gastaste desde una dirección, su llave pública quedó visible. Si volvés a recibir ahí, esos fondos quedan más expuestos.
- **Buena práctica hoy:** usar una dirección nueva cada vez que recibís. Además, protege tu privacidad.

## Más técnico

- **Firmas.** Bitcoin usa firmas ECDSA y, desde Taproot, Schnorr. El **algoritmo de Shor**, ejecutado en una computadora cuántica idealizada, podría romper esas firmas si conoce la llave pública.
- **Hashes.** El **algoritmo de Grover** reduciría la resistencia de SHA-256 de 256 a unos 128 bits, en un escenario idealizado. Sigue siendo un margen enorme.
- **Taproot (P2TR).** En las salidas Taproot, la llave pública se ve directamente en la salida. Por eso la ventaja de «llave escondida detrás de un hash» no aplica igual en ese caso.
- **Migración.** Existen firmas resistentes a la computación cuántica, pero ocupan más espacio. La idea más discutida es migrar cuando haga falta, mediante un cambio acordado por la red (**soft fork**), antes de que el riesgo sea práctico.
- **Propuestas.** Hay propuestas en borrador, como **BIP 360** (Pay-to-Merkle-Root). Que esté en borrador significa que no está activada.

## Fuentes

- [Quantum resistance](https://bitcoinops.org/en/topics/quantum-resistance/) (EN): panorama técnico de Bitcoin Optech.
- [Preguntas más frecuentes](https://bitcoin.org/es/faq) (ES): ver «¿Bitcoin es vulnerable a la computación cuántica?».
- [BIP 360: Pay-to-Merkle-Root (P2MR)](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) (EN): propuesta en estado «Draft».
- [Taproot](https://bitcoinops.org/en/topics/taproot/) (EN): cómo funcionan las salidas Taproot.
