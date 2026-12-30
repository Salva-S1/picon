# Picón

Juegos cortos para picarse entre dos a distancia, desde el celular. Se juega en https://salva-s1.github.io/picon/

## Cómo funciona
Es **solo en línea**: primero entran los dos a la misma sala y después eligen juego.

1. **Sala.** Uno la crea y manda el link; el otro lo abre y ya están adentro. La sala queda guardada en los dos celulares: la próxima vez basta con abrir Picón los dos, sin link. Solo entran dos.
2. **Pique.** Todo lo que juegan de corrido es un pique. Al empezar se pone **un solo castigo**; cada juego ganado es un punto. Se termina cuando los dos aceptan («Uno más» lo alarga) o solo, si pasan 6 horas sin jugar. Queda **una sola deuda**, la del que perdió. Empatados no se puede terminar: el siguiente define.
3. **Juego.** Cualquiera elige entre los 47 (cinco pestañas: Malicia, Reflejos, Vicio, Coco y De antes) y al otro le aparece solo. Cada día la sala propone uno distinto, 47 días sin repetir.
4. **Juegan a la vez.** Arriba se ve el marcador en vivo (`avance(…)` en cada juego). El que ya acabó puede tirarle cosas al otro (tomate, huevo, sayonara o torta) para que falle.
   En la sala, antes de elegir juego, también pueden tirarse cosas todo lo que quieran: le caen al personaje del otro y cada sexto golpe es K.O.
5. **Resultado**, revancha, otro juego o terminar el pique, ahí mismo.

**Salas.** Una por cada persona. En la pestaña «Salas» se ve cómo van con cada una y quién está esperando ahora mismo (el «vigía» escucha las otras salas sin entrar). Al saltar de una a otra, el juego a medias se queda guardado. En cada sala solo entran dos.

**Grupo (2 a 6).** `js/grupo.js`, aparte de las salas de dos. Link `#g…`. No hay dueño: cada celular tiene el pique completo y lo junta con el de los demás. Treinta juegos (los que cada uno juega lo suyo), un punto por cada persona a la que le ganas, y al terminar paga el último. Terminar el pique necesita a más de la mitad. Pruebas: `pruebas/grupo.py`.

**Preguntas para pelear.** `js/preguntas.js`, sección aparte, visible solo en los celulares que abrieron el link privado (en el código solo está su huella), sin turnos ni puntos: una pregunta a la vez, por temas, y los dos ven la misma. Cada pregunta tiene un número propio que no se reusa. «Adivina» y «Defiéndelo» salen una sola vez; «Esta semana» vuelve a los 7 días y «¿Sigues igual?», a los 30. Cuando se acaban, lo dice y no repite.

**Usuarios.** `js/cuenta.js` y `servidor/cuentas.sql` (Supabase): nombre y clave de 4 números. El celular manda y la nube guarda una copia que se junta sola; lo que los demás tienen anotado de uno también vuelve. Si el servidor se cae, se juega igual. En las pruebas hace de servidor `pruebas/nube_falsa.py`.

**Como app.** `app.webmanifest` e `iconos/`: se instala desde el navegador. En iPhone la app no comparte datos con Safari ni recibe links, por eso ahí aparece «Pegar un link».

**Carga.** La pantalla está escrita dentro de `index.html` para que salga antes que todo; la quita `listo()` en `js/app.js`. `sw.js` guarda la app en el celular: la página se pide siempre a internet y lo demás (`?v=N`) sale guardado. **Si se cambia un archivo y no se sube el `?v=`, los celulares se quedan con el viejo para siempre.** Las imágenes de arranque de iPhone se generan con `pruebas/arranque_iphone.py`.

**Sala de pruebas.** `js/prueba.js`, para probar todo con un solo celular contra un robot. Se abre con un link privado (en el código solo está su huella) y queda en la cuenta. Mientras se prueba, `S` es una copia aparte que nunca se guarda. Al agregar un juego hay que enseñarle al robot una jugada: `FALSA` (o `TRAMPA` y `JUGADA`), y si es de frente a frente, un método `<juego>_`. No cubre los grupos. Pruebas: `pruebas/robot.py`.

**Quién es quién.** Cada celular recuerda a su usuario (nombre y personaje; se ve arriba a la derecha). No hay cuentas ni contraseñas:
- El link de la sala dice quién invita. En un celular sin usuario pregunta «¿Quién eres?» y se escoge.
- «Tu usuario» da una **entrada personal**: un link solo para uno, que sirve para entrar como uno mismo en otro celular. La cuenta y las deudas se recuperan del celular del otro.
- Si alguien vuelve con el celular en blanco por el link viejo, el otro celular lo reconoce («¿Eres…?»).
- El mismo usuario no puede estar abierto en dos sitios: se queda el último.

- En la mayoría cada uno juega lo suyo y el resultado sale para los dos. En los de trampa, los dos arman la suya a la vez y después las cambian.
- 12 son frente a frente, jugada por jugada: ¡Al toque!, Penales, Yan ken po, Cuatro en raya, Jala la soga, ¡Stop!, Michi con trampa, La última y nos vamos, Cuadritos, ¿Dónde te vi?, El remate y Las piedritas.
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
| `js/arcade.js` y `js/barrio.js` | Los 12 siguientes. `barrio.js` también dibuja las caras dentro de los lienzos (`retrato`) |
| `js/esquina.js` y `js/antiguos.js` | Los 14 últimos. En `antiguos.js` están los de barrio (sapo, bolitas, yaxes, globos), los de Nokia (Esquina, baja y Las piedritas), el de cuaderno (Picas y fijas) y El remate |
| `js/frente.js` | La parte en vivo de ¡Al toque!, Penales y Yan ken po |
| `js/sala.js` | La sala: conexión, acuerdo de qué se juega, partida, marcador en vivo y datos iguales en los dos |
| `js/app.js` | Pantallas, marcador, deudas, la lista de `CASTIGOS` y el juego de cada día (`CICLO`) |
| `js/efectos.js` | Golpes, confeti, sacudidas y cosas que se tiran |
| `js/personajes.js` y `personajes.css` | Los 28 personajes animados (`cara(i, gesto)`) y la portada de afiche chicha. Hay caricaturas dibujadas de gente conocida, con el nombre parodiado; sin fotos. Página para uso personal: antes de venderla o promocionarla habría que cambiar esas caricaturas |
| `js/mundos.js` y `mundos.css` | Los 10 fondos temáticos (Puno, set de tele, la calle, Pataclaun, el barrio, la cancha, piedra inca, la selva, palacio y feria), de día y de noche. Cada personaje tiene el suyo: la página toma el de cada uno y en la portada chocan los dos |
| `estilo.css` y `movimiento.css` | El aspecto y las animaciones de pantallas y botones |
| `js/util.js` y `js/figuras.js` | Azar repetible; dibujos de Copia bamba |
| `pruebas/probar.py` | Dos celulares simulados en la misma sala: juegos, cortes, recargas y colados |
| `pruebas/jugadas.py` | Las jugadas simuladas de cada juego |

Para añadir un juego: copiar uno parecido, ponerlo en `CATEGORIAS` (10 por pestaña como máximo, para que entre sin bajar) y **al final** de `CICLO`.

## Límites conocidos
- Alguien con conocimientos podría hacer trampa desde su propio celular (mirar la trampa del otro o falsear su puntaje).
- iPhone borra los datos de una página si pasa una semana sin abrirla. El usuario, la cuenta y las deudas se recuperan del celular del otro; si se borran los dos a la vez, se pierde todo.
- La entrada personal y el link de la sala no llevan contraseña: el que los tenga puede entrar.
- Los links de la versión anterior (por turnos) ya no sirven: la página lo avisa.
- Con «Reducir movimiento» puesto en el celular, las animaciones se apagan.
- Al subir cambios, aumentar **siempre** el número `?v=` en `index.html`, en todos a la vez: sin eso, los celulares no se enteran del cambio.
