# Autocustodia y seguridad

*Para U2 · Autocustodia y llaves, y U3 · Estafas reales en Latinoamérica.* [← Volver al índice](README.md)

## En pocas palabras

- **Autocustodia** significa que vos guardás las llaves de tus bitcoin, sin depender de un banco o de una empresa.
- Una **billetera** no guarda monedas adentro del teléfono. Guarda las **llaves** que permiten firmar pagos.
- La **frase de recuperación** (12 o 24 palabras) permite reconstruir esas llaves. Quien la tiene puede mover los fondos.
- Bitácora.btc nunca te va a pedir tu frase, tus llaves ni tus sats.

## Cómo cuidar la frase

- Anotala a mano, en papel o metal, sin cámaras cerca.
- Revisá cada palabra y su orden antes de guardarla.
- Antes de guardar fondos importantes, comprobá que tu respaldo restaura la billetera, usando la función de restauración de la app oficial de tu billetera y nunca un sitio web.
- No le saques fotos ni la guardes en la nube, el correo o un chat.
- Guardala separada del teléfono que usás todos los días.
- Dejá indicaciones claras a alguien de confianza sobre **dónde** está el respaldo, sin escribir la frase en esas indicaciones.

## Señales de estafa

- Te escriben primero diciendo ser «soporte».
- Te piden la frase de recuperación o tus llaves.
- Te apuran: «tenés 10 minutos».
- Te prometen ganancias fijas o «duplicar» lo que envíes.
- Te mandan un enlace parecido al sitio real, con una letra cambiada.

Si ves alguna de estas señales, frená. Cortá el contacto y verificá por un canal oficial que vos mismo buscaste.

## Si una frase quedó expuesta

- Una frase expuesta no se puede «cancelar» ni «cambiar».
- Lo prudente es crear una billetera nueva, con una frase nueva, en un equipo confiable; anotar y revisar esa frase nueva antes de mover nada; y mover allí los fondos, usando una dirección que muestre la billetera nueva.
- Desconfiá de desconocidos que ofrecen «recuperar fondos» a cambio de un pago.
- Si te robaron fondos, guardá capturas y datos de la transacción y hacé la denuncia ante la policía de tu país. Desconfiá de cualquiera que diga ser de un organismo oficial y te escriba primero o te cobre por recuperar fondos.

## Más técnico

- **BIP 39.** Define cómo convertir una frase de palabras en una semilla binaria. Con 128 bits de azar se generan 12 palabras; con 256 bits, 24 palabras.
- **BIP 32 (llaves HD).** Desde esa semilla, la billetera genera muchas llaves y direcciones de forma ordenada. Por eso una sola frase respalda toda la billetera.
- **Custodia de terceros.** Si una empresa guarda tus llaves, dependés de su seguridad y de que siga funcionando.
- Algunas billeteras permiten sumar una palabra o frase extra (passphrase). Si la usás, también hay que respaldarla por separado: sin ella, la frase abre otra billetera.

## Fuentes

- [Securing your wallet](https://bitcoin.org/en/secure-your-wallet) (EN): buenas prácticas para cuidar la billetera.
- [BIP 39: Mnemonic code for generating deterministic keys](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki) (EN): cómo funciona la frase de recuperación.
- [Wallets — Bitcoin Developer Guide](https://developer.bitcoin.org/devguide/wallets.html) (EN): qué guarda una billetera y cómo se derivan las llaves.
- [Preguntas más frecuentes](https://bitcoin.org/es/faq) (ES): ver «What is self-custody?» y «How do I protect myself from scams?».
