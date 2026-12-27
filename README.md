# Picón

Juegos cortos para picarse entre dos a distancia, desde el celular. Se juega en https://salva-s1.github.io/picon/

## Cómo funciona
Es **solo en línea**: primero entran los dos a la misma sala y después eligen juego.

1. **Sala.** Uno la crea y manda el link; el otro lo abre y ya están adentro. La sala queda guardada en los dos celulares: la próxima vez basta con abrir Picón los dos, sin link. Solo entran dos.
2. **Juego y castigo.** Cualquiera elige entre los 22 (tres pestañas: Malicia, Reflejos y Coco) y pone qué paga el que pierde. Al otro le aparece solo. Cada día la sala propone uno distinto, 22 días sin repetir.
3. **Juegan a la vez.** Arriba se ve el marcador en vivo (`avance(…)` en cada juego). El que ya acabó puede tirarle cosas al otro (tomate, huevo, sayonara o torta) para que falle.
4. **Resultado**, revancha u otro juego, ahí mismo.

- En 15 juegos cada uno juega lo suyo y el resultado sale para los dos. En los de trampa, los dos arman la suya a la vez y después las cambian.
- 7 son frente a frente, jugada por jugada: ¡Al toque!, Penales, Yan ken po, Dudo, Cuatro en raya, Jala la soga y ¡Stop!
- Si a uno se le cierra la página, al volver sigue solo donde estaba y no repite lo ya jugado. Los frente a frente empiezan de nuevo, y el resultado ampaya al que se salió.
- Los resultados, la cuenta y las deudas pagadas se igualan solos cuando los dos están conectados. Lo que llega del otro celular se comprueba antes de guardarlo.
- Las jugadas pasan por **Supabase Realtime** (cuenta aparte, plan gratis). No hay tablas ni se guarda nada allá. La clave que se ve en `js/sala.js` es la pública. **Si el proyecto queda en pausa por falta de uso, nadie puede jugar** hasta reactivarlo en Supabase.

Sin instalar, sin cuenta y sin costo. El marcador y las deudas se guardan en cada celular.

## Reglas de estilo
- Para gente joven: divertido y con pique, nada de «quién quiere más a quién».
- Castellano de Perú, no de España, en las frases y no solo en las palabras: «el que pierde» (no «quien pierda»), «todavía» (no «aún»), «ahí nomás», «al toque», floro, ampay, bamba, soles. Tú y ustedes, nunca vosotros. Decimales con punto.
- Nada que obligue a levantarse.
- Nada de vergüenza ajena (acentos, cantar, imitar…), ni en los juegos ni en los castigos.

## Archivos
| Archivo | Qué hay |
|---|---|
| `js/juegos.js` y `js/mas-juegos.js` | Los primeros 14 juegos |
| `js/nuevos.js` | Los 8 siguientes y en qué pestaña va cada uno (`CATEGORIAS`) |
| `js/frente.js` | La parte en vivo de ¡Al toque!, Penales y Yan ken po |
| `js/sala.js` | La sala: conexión, acuerdo de qué se juega, partida, marcador en vivo y datos iguales en los dos |
| `js/app.js` | Pantallas, marcador, deudas, la lista de `CASTIGOS` y el juego de cada día (`CICLO`) |
| `js/efectos.js` | Golpes, confeti, sacudidas y cosas que se tiran |
| `js/util.js` y `js/figuras.js` | Azar repetible y máscaras; dibujos de Copia bamba |
| `pruebas/probar.py` | Dos celulares simulados en la misma sala: juegos, cortes, recargas y colados |
| `pruebas/jugadas.py` | Las jugadas simuladas de cada juego |

Para añadir un juego: copiar uno parecido, ponerlo en `CATEGORIAS` y **al final** de `CICLO`.

## Límites conocidos
- Alguien con conocimientos podría hacer trampa desde su propio celular (mirar la trampa del otro o falsear su puntaje).
- Si se borran los datos del navegador se pierde el marcador; se recupera en parte la próxima vez que los dos se conecten.
- Los links de la versión anterior (por turnos) ya no sirven: la página lo avisa.
- Con «Reducir movimiento» puesto en el celular, las animaciones se apagan.
- Al subir cambios, aumentar el número `?v=` en `index.html` para que los celulares no mezclen archivos viejos y nuevos.
