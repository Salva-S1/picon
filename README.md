# Picón

Juegos cortos para picarse entre dos a distancia, desde el celular. Se juega en https://salva-s1.github.io/picon/

## Cómo funciona
1. Cada día toca un juego distinto, 14 días sin repetir (o se elige cualquiera). Dura un minuto o dos.
2. Al acabar se elige el castigo del que pierde y se manda el reto por WhatsApp.
3. La otra persona abre el link cuando pueda, juega lo mismo y devuelve el resultado. Queda en el marcador y en las deudas.

Sin instalar, sin cuenta, sin costo: por turnos, **la partida viaja dentro del link** (detrás del `#`, que el navegador no manda a la web).
El marcador se guarda en cada celular. Los dos juntos también pueden usar un solo celular.

## En vivo
Tres juegos (¡Al toque!, Penales y Yan ken po) también se juegan **los dos a la vez**. El que invita abre una sala y manda el link; apenas entra el otro, arrancan.
- Las jugadas pasan de un celular al otro por **Supabase Realtime** (cuenta aparte, plan gratis). No hay tablas ni se guarda nada. La clave que se ve en `js/vivo.js` es la pública.
- Si se corta la señal, se reconecta solo y repide lo que faltó. Si uno cierra la página, vuelve con «Volver a la sala en vivo» y esa partida empieza de nuevo.
- Si el proyecto de Supabase está en pausa por falta de uso, avisa que no conecta; lo de por turnos sigue funcionando.

## Reglas de estilo
- Para gente joven: divertido y con pique, nada de «quién quiere más a quién».
- Castellano de Perú, no de España, en las frases y no solo en las palabras: «el que pierde» (no «quien pierda»), «todavía» (no «aún»), «ahí nomás», «al toque», floro, ampay, bamba, soles. Tú y ustedes, nunca vosotros. Decimales con punto.
- Nada que obligue a levantarse.
- Nada de vergüenza ajena (acentos, cantar, imitar…), ni en los juegos ni en los castigos.

## Archivos
| Archivo | Qué hay |
|---|---|
| `js/juegos.js` y `js/mas-juegos.js` | Los 14 juegos, cada uno una pieza suelta: 7 de malicia y 7 de habilidad. Para añadir otro: copiar uno y ponerlo en `CICLO` (en `app.js`) |
| `js/vivo.js` | El modo en vivo: la conexión, la sala y los 3 juegos |
| `js/app.js` | Pantallas, turnos, marcador, deudas y la lista de `CASTIGOS` |
| `js/util.js` | Azar repetible, el link y las máscaras |
| `js/figuras.js` | Dibujos de Copia bamba |
| `pruebas/probar_vivo.py` | Dos celulares simulados jugando a la vez: partidas, cortes, recargas y colados |
| `pruebas/probar.py` | Juega partidas completas con dos celulares simulados |

## Límites conocidos
- Los links van revueltos, no cifrados: alguien con conocimientos podría mirar la trampa o falsear su resultado.
- Repetir una prueba antes de mandarla se puede, pero la app ampaya.
- Si se borran los datos del navegador se pierde el marcador; se recupera en parte con el siguiente resultado que llegue.
- «Volver a mandar» y las deudas pagadas son de cada celular: no se avisa al otro.
