# Picón

Juegos cortos para picarse entre dos a distancia, desde el celular. Se juega en https://salva-s1.github.io/picon/

## Cómo funciona
1. Cada día toca un juego distinto, 14 días sin repetir (o se elige cualquiera). Dura un minuto o dos.
2. Al acabar se elige el castigo de quien pierda y se manda el reto por WhatsApp.
3. La otra persona abre el enlace cuando pueda, juega lo mismo y devuelve el resultado. Queda en el marcador y en las deudas.

Sin instalar, sin cuenta, sin servidor y sin coste: **la partida viaja dentro del enlace** (detrás del `#`, que el navegador no manda a la web).
El marcador se guarda en cada móvil. Los dos juntos también pueden usar un solo móvil.

## Reglas de estilo
- Para gente joven: divertido y con pique, nada de «quién quiere más a quién».
- Castellano de Perú, no de España, en las frases y no solo en las palabras: «el que pierde» (no «quien pierda»), «todavía» (no «aún»), «ahí nomás», «al toque», floro, ampay, bamba, soles. Tú y ustedes, nunca vosotros. Decimales con punto.
- Nada que obligue a levantarse.
- Nada de vergüenza ajena (acentos, cantar, imitar…), ni en los juegos ni en los castigos.

## Archivos
| Archivo | Qué hay |
|---|---|
| `js/juegos.js` y `js/mas-juegos.js` | Los 14 juegos, cada uno una pieza suelta: 7 de malicia y 7 de habilidad. Para añadir otro: copiar uno y ponerlo en `CICLO` (en `app.js`) |
| `js/app.js` | Pantallas, turnos, marcador, deudas y la lista de `CASTIGOS` |
| `js/util.js` | Azar repetible, el enlace y las máscaras |
| `js/figuras.js` | Dibujos del Falsificador |
| `pruebas/probar.py` | Juega partidas completas con dos móviles simulados |

## Límites conocidos
- Los enlaces van revueltos, no cifrados: alguien con conocimientos podría mirar la trampa o falsear su resultado.
- Repetir una prueba antes de mandarla se puede, pero la app se chiva.
- Si se borran los datos del navegador se pierde el marcador; se recupera en parte con el siguiente resultado que llegue.
- «Volver a mandar» y las deudas pagadas son de cada móvil: no se avisa al otro.
