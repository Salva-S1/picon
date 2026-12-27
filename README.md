# Picón

Juegos cortos para picarse entre dos a distancia, desde el celular. Se juega en https://salva-s1.github.io/picon/

## Cómo funciona
Cada día toca un juego distinto, 14 días sin repetir (o se elige cualquiera). Hay dos formas de jugar los 14:

**Los dos a la vez.** El que invita abre una sala y manda el link; apenas entra el otro, juegan al mismo tiempo, cada uno en su celular.
- Arriba se ve el marcador en vivo: cómo va cada uno al momento (`avance(…)` en cada juego). El que ya acabó puede tirarle cosas al otro (tomate, huevo, sayonara o torta) para que falle.
- Once juegos: cada uno juega lo suyo, el que acaba espera y el resultado sale para los dos. En los de trampa, los dos arman la suya a la vez y después las cambian.
- ¡Al toque!, Penales y Yan ken po son frente a frente, jugada por jugada.
- Al terminar piden la revancha u otro juego ahí mismo, sin otro link.
- Lo que cada uno ya jugó queda en su celular: si cierra la página, vuelve con «Volver a la sala» y no lo repite (los frente a frente sí empiezan de nuevo).
- Las jugadas pasan por **Supabase Realtime** (cuenta aparte, plan gratis). No hay tablas ni se guarda nada allá. La clave que se ve en `js/vivo.js` es la pública. Si el proyecto está en pausa por falta de uso, avisa que no conecta y queda lo de por turnos.

**Por turnos.** Juega uno, manda el reto por WhatsApp y el otro juega cuando pueda y devuelve el resultado. Acá **la partida viaja dentro del link** (detrás del `#`, que el navegador no manda a la web).

**La pestaña Marcador también está en vivo:** si los dos tienen Picón abierto se conectan solos, y los resultados, la cuenta y las deudas pagadas se ponen al día en los dos celulares. Si uno reta, al otro le aparece sin link. Lo que llega se comprueba antes de guardarlo.

Sin instalar, sin cuenta y sin costo. El marcador y las deudas se guardan en cada celular. Los dos juntos también pueden usar un solo celular.

## Reglas de estilo
- Para gente joven: divertido y con pique, nada de «quién quiere más a quién».
- Castellano de Perú, no de España, en las frases y no solo en las palabras: «el que pierde» (no «quien pierda»), «todavía» (no «aún»), «ahí nomás», «al toque», floro, ampay, bamba, soles. Tú y ustedes, nunca vosotros. Decimales con punto.
- Nada que obligue a levantarse.
- Nada de vergüenza ajena (acentos, cantar, imitar…), ni en los juegos ni en los castigos.

## Archivos
| Archivo | Qué hay |
|---|---|
| `js/juegos.js` y `js/mas-juegos.js` | Los 14 juegos, cada uno una pieza suelta: 7 de malicia y 7 de habilidad. Para añadir otro: copiar uno y ponerlo en `CICLO` (en `app.js`) |
| `js/efectos.js` | Golpes, confeti, sacudidas y cosas que se tiran |
| `js/vivo.js` | Los dos a la vez: la conexión, la sala y los 3 frente a frente |
| `js/app.js` | Pantallas, turnos, marcador, deudas y la lista de `CASTIGOS` |
| `js/util.js` | Azar repetible, el link y las máscaras |
| `js/figuras.js` | Dibujos de Copia bamba |
| `pruebas/probar_vivo.py` | Dos celulares simulados jugando a la vez: partidas, cortes, recargas y colados |
| `pruebas/jugadas.py` | Las jugadas simuladas de cada juego |
| `pruebas/probar.py` | Juega partidas completas con dos celulares simulados |

## Límites conocidos
- Los links van revueltos, no cifrados: alguien con conocimientos podría mirar la trampa o falsear su resultado.
- Repetir una prueba antes de mandarla se puede, pero la app ampaya.
- Si se borran los datos del navegador se pierde el marcador; se recupera en parte con el siguiente resultado que llegue.
- Las deudas pagadas y los resultados pasan al otro celular cuando los dos tienen Picón abierto.
- Con «Reducir movimiento» puesto en el celular, las animaciones se apagan.
- Al subir cambios, aumentar el número `?v=` en `index.html` para que los celulares no mezclen archivos viejos y nuevos.
