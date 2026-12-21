# Oráculo 2 (independiente) — v945

Segundo oráculo de reglas, escrito aparte del motor y de las pruebas de comportamiento. No reutiliza la lógica del motor para calcular lo esperado.

## Qué hace
- `tablas.mjs`: **lee del texto del reglamento (`rules/core.txt`)** la tabla de Impactar (p.148) y la de Herir (p.149) y las compara **celda a celda** (200 celdas) con el motor: HA×HA con `meleeHitNeed` y F×R con `woundAndSave` y dados forzados 1–6 (un 1 natural nunca hiere; «demasiado resistente» = imposible). Prueba de mutación hecha: cambiar una celda de cualquiera de las dos tablas en el motor hace saltar el oráculo.
- `salvaciones.mjs`: armadura 2+…6+ con Perforación 0…−6 y salvación especial 2+…6+ contra los 6 resultados del dado (420 combinaciones; el AP no modifica la salvación especial; un 1 natural siempre falla), contra el texto del libro (p.142, 149-150). Sin prueba de mutación específica todavía.
- `partidas.mjs <n> <semilla0> <puntos>`: partidas IA vs IA (17 facciones, 1000 y 2000 puntos, mesa mínima) y, tras CADA acción, comprueba con geometría propia (SAT sobre la huella real: bloque, lanza o peanas sueltas de escaramuzadores): solape entre unidades (amigas o enemigas, incluso las que huyen), unidades fuera de la mesa, modelos/heridas negativos, distancia de movimiento mayor que 2×M, excepciones y partidas que no acaban.
- `repro.mjs <semilla> <puntos> [tolerancia]`: reproduce una semilla y para en la primera violación con el detalle (posiciones, dimensiones, log). `repro_trap.mjs` (TRAP=paso TID=id) imprime quién cambia x/y/cara/modelos de una unidad.

## Hallazgos corregidos en v945 (rules.js)
1. Despliegue automático: un personaje unido ocupa un rango extra de la tropa y el bloque crecía hacia atrás sobre la unidad de detrás (`autoJoin`: se adelanta, ensancha la fila o busca otro hueco) y, en ejércitos grandes sobre mesa mínima, filas solapadas (`autoDeploy`: red de seguridad con reubicación o reserva).
2. Carga que no puede alinearse (Core p.128): el giro para trabarse metía la peana dentro de la unidad cargada (hasta 0,25"); ahora «deja un hueco».
3. Unidad que gana modelos sin moverse («Levantaos», Corona de Reyes…): crece hacia atrás/de lado sin pisar a otra unidad (`growRear`).
4. Contracarga sin avance: el giro en el sitio pisaba a una unidad amiga contigua.
5. Mover tras huidas obligatorias: el destino se validaba ANTES de los movimientos obligatorios y la huida podía ocupar ese sitio; ahora se revalida y, si ya no cabe, se avisa y el jugador elige otro.
6. Escaramuzadores que se forman al cargar: no pueden quedar sobre otra unidad (busca hueco o vuelve a la formación suelta si el objetivo ya no está).

## Límites conocidos (honesto)
- Caballeros Pegaso (escaramuzadores) que cargan a una unidad que huye fuera de la mesa en una zona abarrotada pueden acabar solapados (1 caso en ~110 partidas).
- Lanza embotada («cargada sin contracarga») que se reforma en Orden cerrado puede pisar a una unidad amiga contigua en un caso (1 de 56 partidas del último lote; semilla 713, 1000 puntos).
- Unidad que recupera modelos sin hueco libre a su alrededor (todo ocupado): no hay regla en el libro sobre dónde van; se deja el bloque solapado (1 caso).
- El oráculo no recalcula todavía moral/ruptura, resultado de combate, puntos de victoria ni magia; cubre tablas de impactar/herir, salvaciones y geometría/movimiento.
- Los dos solapes residuales (lanza embotada y modelos recuperados sin hueco) no se arreglan sin romper el contacto de peana con el enemigo; hace falta decidir una regla de diseño.

## combate.mjs (v947) — resultado de combate y prueba de ruptura
- Monta combates reales (Tropas Estatales con estandarte contra Orcos; frente/flanco/retaguardia; 10–30 modelos) con todos los impactos fallados, así que el marcador es puramente el de bonificaciones estáticas.
- Marcador recalculado sin usar `sideScore`: Bonificación por filas (tabla de tipos p.105: mín. modelos por fila, máx. +2, +1 Horda; no en Disrupción), Estandarte +1, Flanco +1 / Retaguardia +2, Orden de combate +1 (FAQ p.101: FU ≥ 10), Infantería masiva +1 (FAQ p.190: mayor FU) y Disrupción por flanco/retaguardia con FU ≥ 5 (p.101).
- Ruptura (p.154): 2.268 combinaciones Ld 4–10 × 36 tiradas × escenarios, comparadas con el registro del motor (natural > Ld rompe; natural ≤ Ld pero natural + diferencia > Ld retrocede en buen orden, o rompe si la FU ganadora es más del doble; doble 1 cede terreno).
- La Banda de guerra (+filas al Ld, correcta) se neutraliza en el escenario para auditar el Ld puro.
- Mutaciones comprobadas: `>=` en vez de `>` (150 fallos), quitar Infantería masiva (6) y quitar Disrupción (3).
- No cubre aún: puntos de victoria, Pánico/Terror/Miedo, reagrupar y magia.

## moral.mjs (v947) — Reagrupar
- 7.776 combinaciones: Ld 2–10 × 12 proporciones de bajas × con/sin músico × 36 tiradas. 2D6 ≤ Ld, doble 6 siempre falla, doble 1 siempre pasa, −1 Ld por debajo de la mitad, solo un doble 1 por debajo de un cuarto, +1 Ld con músico (Ritmo estable, máx. 10).
- Mutaciones: `<=` en lugar de `<` en la mitad (134 fallos) y en el cuarto (474 fallos).
- Excluidos a propósito: el campeón (la unidad usa el Ld más alto) y la Banda de guerra.

## vp.mjs (v947) — Puntos de victoria
- Destruida 100 %, huyendo 50 % (arriba), 25 % o menos de su FU 50 % (FAQ Core p.286), El Rey ha muerto +100, victoria con ≥100 PV más, aplastante con el doble (357 comprobaciones).
- Mutaciones: destruida al 50 % (3 fallos), umbral de aplastante (126), bono del General (1).
- No cubre: trofeos de guerra, Portaestandarte de batalla, objetivos de escenario.

## magia.mjs (v947) — Lanzar y dispersar
- Lanzamiento: 2D6 + Nivel÷2 (arriba, FAQ Core p.108, que sustituye al «+ Nivel» del libro) ≥ valor de lanzamiento (leído del libro: Bola de Fuego 8+); doble 6 = invocación perfecta; doble 1 = pifia (144 combinaciones).
- Dispersión: tirada + Nivel÷2 > resultado; doble 6 desata; doble 1 supera en el Arte; invocación perfecta no dispersable (720 combinaciones).
- Mutaciones: `>=` en la dispersión (64 fallos) y quitar «la invocación perfecta no se dispersa» (716).
- No cubre: los valores de lanzamiento del resto de hechizos, resistencia a la magia, dispersión del destino, Pánico/Miedo/Terror.

## v948 — segunda tanda (Pánico, hechizos, trofeos, combates múltiples, terreno elevado)
- **panico.mjs** (671 comprobaciones): bajas graves (>25 % de la FU al empezar la fase; retrocede si queda más de la mitad de los modelos iniciales, huye si queda la mitad o menos), amigo destruido o que rompe (FU ≥ 5, a 6", no trabadas ni en huida), Miedo al cargar, Terror al ser cargado, Terror −1 Ld en la ruptura (combate.mjs).
- **hechizos.mjs** (96 hechizos): valor de lanzamiento de cada hechizo del motor comparado con el texto de los libros/listas (títulos por columna) y las erratas FAQ «Change the spell’s Casting Value». 62 hechizos del motor no se pudieron emparejar con un título (nombre distinto) y no se comparan. Excepción documentada: Velo de Penumbra (el PDF de Westerland intercala columnas).
- **magia.mjs**: + Resistencia a la magia (−1/−2/−3), no acumulable, incluida la de un personaje unido (576 casos).
- **trofeos.mjs**: estandarte capturado solo al destruir en combate (no por disparos); Portaestandarte de batalla.
- **combate2.mjs** (468): combates múltiples (solo la mayor bonificación por filas, un estandarte, flanco/retaguardia una vez por unidad enemiga, Orden de combate por unidad, Disrupción) y terreno elevado (barrido de 450 posiciones de colina).
- **Fallos reales del motor corregidos**: (1) `magRes3` no pasaba de un personaje unido a su unidad (JOIN_PASS); (2) la bonificación de terreno elevado nunca se concedía en un combate 1 contra 1 (se medía en la línea de contacto, idéntica para los dos bandos; ahora se mide en el centro de los modelos de la fila de combate y gana la fila estrictamente más alta).
- Pendiente sin cubrir: Pánico por «atravesado por unidad en huida», perseguir/alcanzar al huir (trofeo por alcance), objetivos de escenario, los 62 hechizos sin título emparejado.

## v949 — tercera tanda (cobertura total de lo pendiente)
- **hechizos.mjs** (158 de 158 hechizos, 0 sin comparar): además del emparejamiento por título, una tercera pasada ancla en una frase del texto (sabor/efecto) el «Casting Value» más cercano: Saber de Cathay (por línea; títulos desordenados del PDF), hechizos ligados de Hombres Lagarto, runas del yunque (con la errata FAQ 8+/11+ y 8+), pergaminos de incantación (ficha web_v910), objetos con hechizo ligado (Vara de los Condenados = «La Invocación», Anillo de Taal = Escudo de Roble, Ring of Fury/Armadura doblemente bendecida = Mano de Martillo, Mano de Polvo, Demonio de la Tormenta, Orbe aplacador) y «Brumas Reptantes» (el PDF de Westerland intercala columnas; excepción documentada).
- **panico2.mjs** (302): Pánico «Fled Through» (Core p.160): unidad atravesada por un amigo que huye o retrocede → chequeo de Ld, huye alejándose de la unidad enemiga más cercana que NO huye, no lo hacen las que ya huyen/trabadas, los Escaramuzadores no lo causan a unidades en formación (sí a otros Escaramuzadores), cadena. Mutaciones: sin comprobar «ya huye» (1), sin comprobar «trabada» (1), sin excepción de Escaramuzadores (1), sin Pánico (152).
- **trofeos2.mjs** (11): estandarte capturado al alcanzar a una unidad en huida por carga, contacto accidental y persecución (+50 PV); no al huir fuera de la mesa ni al morir a disparos.
- **objetivos.mjs** (156): los 12 objetivos secretos del Matched Play Guide (condiciones y PV), incluidos los indicadores por turno (Dominio mágico, Plaga del mago), Potencia de fuego y «¡Fuego de artillería!» producidos por acciones reales. 9 mutaciones detectadas.
- **escenarios.mjs** (169): duración fija (seis rondas), aleatoria (D6 + ronda ≥ 10 desde la ronda 5), punto de ruptura (25 % redondeando abajo, estrictamente por debajo, con reservas y persecuciones fuera de la mesa, ambos rotos → PV). 5 mutaciones detectadas.
- **rasgos.mjs** (60): control por proximidad (FU 5+, 6" de huella real, más cercana, empate disputado), +50 PV monolito/monumento, +100 PV ocupación, +200 PV adicionales de la Torre solitaria. 4 mutaciones detectadas.
- **Fallos reales del motor corregidos en v949**: (1) los trofeos NO se concedían al alcanzar a una unidad en huida (carga, contacto accidental, persecución) — nueva `claimTrophy`; (2) «Cazador de bestias», el mordisco de lamprea de los Gritadores, el Reloj de Arena del Matador y las garras del Carnosaurio trataban como «monster» a la infantería/caballería monstruosa (el texto dice troop type «monster» = Criaturas monstruosas y Behemoths, p.196); (3) «Corta su retirada» medía a 6" con la profundidad de la unidad sin tener en cuenta su orientación (ahora desde la esquina más cercana); (4) en la Torre solitaria el rasgo y el objetivo eran dos «objetos» distintos y la unidad solo cobraba +200 en lugar de +250 (el texto dice «además de»).
- Interpretaciones documentadas: «¡Fuego de artillería!» cuenta también si la unidad retrocede en buen orden por el Pánico (falla el chequeo); «Asesinato» exige que exista al menos un personaje enemigo.
- Sigue sin cubrir: los objetivos de escenario de las Arcane Journals/Infamy (waystones, hollum, leonen, timely, prophet, winter…), que no tienen texto en el repositorio salvo sc_*.txt; los escenarios de sc_shores/sc_tower/sc_waystones se cubrirán en una tanda propia.

## v950 — solapes residuales (decisión del jugador)
- Tras consultar el Core (p.178 «Shrinking Units», p.131 Contacto accidental, p.126 Chariot Runner: siempre «por la mínima cantidad posible» y sin romper el combate) y los foros (no tratan este caso): la unidad que se reforma (modelos recuperados, Lanza embotada) **mantiene el contacto con el enemigo** y la unidad amiga no trabada que estorba se aparta por la mínima distancia (`nudgeFriends`, con popup previo). Solo si no hay hueco, o la amiga está trabada, queda un solape mínimo avisado.
- **solapes2.mjs** (20): recuperar 4/10 modelos con amigas detrás y a los lados; Lanza embotada con amigas a los lados. Mutación: sin `nudgeFriends` el caso de recuperar modelos falla (4). El caso de la Lanza no llega a solapar en la práctica (comprobación de no regresión).

## v951 — cuarta tanda: objetos mágicos (comportamiento real)
- **items3.mjs**: localiza cada objeto en el texto INGLÉS de los libros (mismo localizador de fuentes de la Fase D, que solo busca texto) y recalcula desde su tabla «R S AP Special Rules» el perfil que debe tener el portador: F absoluta (F del modelo + modificador), FP, Perforante, Ataques flamígeros y Ataques adicionales; después lo compara con `R.attackProfile`. 99 armas comparadas (las demás son de disparo, runas, o tienen la tabla ilegible por OCR: se omiten sin comparar), 231 comprobaciones. Segunda parte: «N+ Ward Save» incondicional (14 objetos sin condiciones).
- Mutaciones: F+1 (74), FP+1 (84), Perforante+1 (11), sin flamígera (5), Ataques+1 (5), salvación+1 (14) — todas detectadas.
- **Fallo real del motor corregido**: un arma mágica sustituye a la de mano del portador (Core p.211 «Magic Weapons»: no puede usarse junto a otra arma de mano). «Armas hechizadas» (Caos), «Khopesh» (Reyes Funerarios), «Hojas de obsidiana» (Hombres Lagarto) y la Hoja infernal de los Heraldos daemónicos dan FP −1 a «una única arma de mano ordinaria» y «ceasan» con cualquier otra arma. El motor sumaba esa FP a la del arma mágica (p. ej. Señor del Caos con Maza de la Inmundicia: FP −2 en lugar de −1). Además, los objetos con perfil de disparo y de combate (Bastón del Sol Perdido, Bastón Escupespinas) no sustituían el arma de mano.
- Las pruebas antiguas (v838, C3b, C5, C7) medían el objeto como diferencia con el portador sin objeto; ahora el portador de referencia lleva un arma mágica «lisa» (`__plain`), de modo que la diferencia mide solo el objeto.
- **items4.mjs** (objetos no-arma, texto inglés frase a frase): armaduras (58: «armour value of N+», «suit of light/heavy/full plate armour» = 6+/5+/4+, «is a shield», «improves armour value by N»), modificadores incondicionales de característica, Resistencia a la magia, Regeneración y bonos de resultado de combate de estandartes (marcador real con y sin el estandarte). Se omiten las frases condicionales (únicas, por carga, por herida, contra X…): están cubiertas por las pruebas de comportamiento 118-131. Mutaciones: armadura (58), característica (13), RM (10), regeneración (6), resultado de combate — detectadas. Ahora items3.mjs también comprueba salvaciones de estandartes.
- **Aún sin oráculo independiente**: armas de disparo (tabla R/S/AP con alcance), runas enanas por runa, objetos encantados/arcanos con efectos condicionales o por tirada, y 44 armas cuya tabla es ilegible por OCR (se verifican por PDF en la Fase D).

## v952 — quinta tanda
- **runas.mjs** (25): runas de arma/armadura/talismán acumulables desde Forjadas en Fuego («For each Rune of Might inscribed upon a weapon… +1 Strength», Hender, Furia, Golpe, Velocidad, Fortaleza con máximo 10, Hierro, Adamantio, Gromril, Escudo 6+/5+/4+). Mutación: 25/25 detectadas.
- **items5.mjs** (153): coherencia de todos los objetos con su texto inglés — «Single use / once per game» ↔ marca de un solo uso del motor (en ambos sentidos), «troop type is infantry only», «General / BSB only» y «Only Wizards can purchase Arcane Items» (Core p.211). 12 objetos con bloque OCR ambiguo y 6 con la restricción de infantería atribuida por el OCR al objeto vecino están excluidos tras revisarlos uno a uno (lista en el propio script).

## v955 — geometría de escenarios contra los mapas del PDF
`escenarios2.mjs` (45 comprobaciones, mutaciones detectadas) verifica zonas, marcadores y PV de: shores, waystones (2000 y 4000 pts), seize, crossroads, ruins (Hollum), matorea, prophet, winter, zandri, shadow. Defectos reales corregidos: marcadores de playa/guarnición de Shores, zona del defensor de Waystones, zonas de Crossroads, zonas y monumento de Hollum, zonas de Matorea, Herdstone del Profeta. Pendiente: Châlons/timely/leonen (sin PDF) y «Reclaim the Tower» (Battle March, no implementado).

## v956 — «Reclaim the Tower» (Battle March, escenario nuevo)
Escenario ausente del motor, implementado a partir del PDF de 3 páginas (sin capa de texto; transcrito a mano de las imágenes): mapa idéntico a Seize the Tower (zonas de 36,5"x7,5", torre ≤5" central), 600 puntos con cualquier ejército, el ganador de la tirada elige atacante/defensor (zona A/B) y el defensor despliega primero, el ganador de la 2ª tirada elige quién juega primero, 5 rondas. «Repurposed Structure» (infantería o personaje de cualquier tamaño), «Occupied!» (D6: Snotlings / Troll / Ogro / Mago dudoso, ocupante persistente, combate inmediato con el ocupante como cargador, Mago dudoso = chequeo de Ld sin modificar → cede 2" y desaparece un modelo), +100 PV por controlar la torre. Decisión de diseño: la tabla D6 de tesoros/punto estratégico de BM NO se tira (la torre es el objetivo del escenario). `reclaim.mjs` (57 comprobaciones, mutaciones V/X/Y/Z detectadas) + test 228.

## v957 — un solo uso y PV de Dawn of the Storm Dragon
`items8.mjs` (41 comprobaciones; mutación M detectada): los 11 objetos de un solo uso con orden de la Fase de Mando (Frasco, Huevo, Corazón Infernal, Cáliz, Skalm, Estandarte de la tormenta…) no surten efecto la segunda vez, y los de hechizo atado/pergamino BM (Orbe, Taal, Llama, pergaminos…) desaparecen tras el primer lanzamiento. La Piedra lunar (hechizo de Traslado) comparte el mismo camino de código pero no pudo ejercitarse en el arnés (necesita aliado a alcance). Los 9 objetos restantes de un solo uso (Pluma, Fuegos, Compás, Vórtice, Cubo, Pergamino de Atadura, Familiar, Fichas, Sello) se gastan con marcas de uso propias, comprobadas por lectura del código.
`vpescn.mjs` (9 comprobaciones; mutaciones A/C/T detectadas): PV extra de A Timely Arrival, Assault on Leonen y Reclamation of Hollum contra cathay_dawn.txt. En Leonen se interpreta «each unit with the War Machine type that has been slain» como las máquinas del atacante (el texto no lo precisa; criterio de diseño).

## v958 — mapas de la Guía de juego igualado
`escenarios3.mjs` (26 comprobaciones; mutaciones K/C/O detectadas): las zonas de despliegue de los 6 escenarios de la Guía (Field of Glory, King of the Hill, Drawn Battlelines, Close Quarters, A Chance Encounter, Encirclement) y de The Old Outpost (dobles) se leyeron de las imágenes del PDF (p.20-26 y p.40) y coinciden con el motor (el círculo de Chance Encounter es de 18", la banda del Old Outpost de 9" a cada lado). Sin cambios en el motor.
Siguen sin mapa localizable (los libros solo dicen «as shown on the map» y no hay PDF con la imagen): The Battle of Châlons (AJ Altos Elfos), A Timely Arrival y Assault on Leonen (Dawn of the Storm Dragon). Las zonas del motor para esos tres se basan en el texto; para cerrarlo hace falta el PDF o una captura del mapa.

### v958 (2) — PV de Winter's Teeth y Piedra Lunar
- `vpwinter.mjs` (8 comprobaciones; MUT=W detectada): defensor +100 por carro que escapa y +100 si escapa el Ingeniero; atacante +100 por carro destruido (más los PV normales) y +100 si Kiknik mata al Ingeniero. Mapa del AJ Orcos p.18 contrastado con la imagen: atacante 9" arriba y abajo, defensor 12" de fondo con 12" de margen lateral y 9" libres; los carros laterales aparecen sin cota exacta en la imagen (el motor los pone a 18" del central).
- `items8.mjs`: la Piedra Lunar ya se ejercita (dos bosques, portador silvano dentro de uno): 43 comprobaciones, 0 fallos. Los dos pergaminos de Battle March ya se ejercitaban.

### v958 (3) — mapas del Core y de Battle March
`escenarios4.mjs` (43 comprobaciones; mutaciones D/M/P detectadas): zonas de despliegue leídas de las imágenes del Core (p.288-313 del PDF) y del Battle March General's Companion (p.14-19 y 26-27). Todo coincide con el motor. Notas: en Gemelwald el mapa dibuja el pueblo hacia el lado del atacante pero el texto dice «en la mitad del defensor»; el motor sigue el texto (decisión ya documentada). En Drazgog's Raiders la cota del lateral (10") se mide a ojo sobre la imagen y la zona queda centrada (10..34).
Siguen sin fuente de mapa: Châlons (AJ Altos Elfos), A Timely Arrival y Assault on Leonen (Dawn of the Storm Dragon): esos PDF ya no están en el entorno y el texto extraído no trae cotas.

## v958 (4) — PDFs hallados dentro del .7z del mod TTS

Los PDFs del Arcane Journal de Altos Elfos y de «Dawn of the Storm Dragon» estaban dentro del archivo .7z del mod. Contrastados los mapas con imágenes de página:
- **Châlons** (AJ Altos Elfos p.18–21): zonas de 12" de fondo en los bordes largos (y 0–12 / 36–48) con hueco de 24"; la Piedra de los Elfos queda FUERA de la zona del defensor (centro a 4" del borde). Corregido.
- **Leonen** (Dawn p.36): zonas triangulares opuestas (catetos 72"/24"), no franjas de 12"; añadidos colina y camino; los +50 PV usan `ptInZone` con las esquinas. Corregido.
- **Hollum** (Dawn p.38): el Monumento de Frydaal está centrado sobre el límite de la zona del defensor (y=12). Corregido.
- **Timely** (Dawn p.34): verificado, sin cambios.
- (Cerrado en v959, ver abajo.)
- `escenarios3.mjs`: 42 comprobaciones (MUT=L/F/S); `vpescn.mjs` y sondas C8 (DR-152, DR-156/157/158) y c6b_a actualizadas.
- Suite 8629/8629, SMOKE OK, MALLAS OK 0. Release tow-v958.

## v959 — Terreno impreso de Leonen y Hollum + margen de Drazgog

Mapas medidos sobre las imágenes del PDF con rejilla de 6" (la medición está en `escenarios3.mjs`, independiente del motor; MUT=T desplaza elementos y el oráculo falla).
- **Leonen (p.36):** colina (centro 49,5·12,5; 12"×15"), camino de 6" en x=60, marisma (difícil; blob dibujado ≈ 15"×11,5"), arroyo poco profundo con 11 puntos de línea central medidos (2,5" de ancho; cada 12" un elemento de 3": vado o rápidos peligrosos, alternados porque el libro deja la elección a los jugadores), aldea de pescadores (edificio ≤6" + recinto de 9" con 3 muros bajos) y 3 casas en ruinas en la zona del defensor («a number of ruined houses»: el libro no fija la cifra).
- **Hollum (p.38):** Tierras fracturadas (peligroso, contratiempo 1-3) en el recuadro x 26,5–45,5 · y 7–20 alrededor del Monumento; bosque denso (peligroso, contratiempo 1-2) con 7 manchas medidas; 5 ruinas encantadas (huella del mapa = recinto, 2 muros bajos y un edificio de ≤6"); camino de 6".
- Los iconos del mapa solo marcan huellas: la colocación interior de edificios/muros (ruinas, aldea) es la única elección no fijada por el libro.
- **Drazgog's Raiders:** el margen de 10" está IMPRESO en el mapa (flecha «10"»), no medido a ojo.
- Con el generador Wasteland/Shadowlands elegido en el menú sigue saliendo el terreno aleatorio; el mapa impreso es el modo por defecto (72"×48").

### v959 (2) — Partidas IA vs IA en Leonen y Hollum reparadas
- `partidas.mjs` se quedaba parado en la fase de despliegue en los escenarios con despliegue alterno (no llamaba a `altRun`). Ahora `SCN=leonen node partidas.mjs 8 100 2000` (o `hollum`, etc.) resuelve el despliegue alterno y juega la partida entera.
- Primera partida en Leonen (seed 101): el Duque de Bretonia, unido a los Caballeros del Reino, quedaba **solo y solapado sobre una unidad amiga** cuando su unidad huía fuera de la mesa. Core p.206 («Fleeing units»: el personaje huye con la unidad) y p.132: el personaje sale con ella. Corregido en `rules.js` (las dos ramas de «huye fuera de la mesa»). Oráculo `huida_pj.mjs` (MUT=P) y tests `oraculo2-huida-personaje-unido` y `oraculo2-terreno-leonen-hollum`.
- Segundo fallo (Leonen, seed 205): el **giro del Movimiento aleatorio** hacia el enemigo más cercano dejaba a los Centigors solapados con los Minotauros amigos. Ahora gira todo lo que pueda sin solaparse (`huida_pj.mjs`, 4 comprobaciones; deshabilitando el arreglo, el oráculo falla). Release tow-v960.

## v961-v963 — Auditoría frase a frase: disparo, armas y movimiento
- `disparo.mjs`: tirada para impactar (Core p.138-139) simulada disparo a disparo con la misma secuencia de dados que el motor: 1440 disparos, 0 discrepancias. Mutaciones M/L/C/R/P/Q detectadas.
- `armas.mjs`: las 12 filas de la tabla de armas de proyectiles del Core existen en los datos con los mismos valores. MUT=S detectada.
- `movimiento.mjs`: avance, marcha ×2, atrás/lado a mitad, giro 90° (¼ M) y «Enemy Sighted» (≤ 8", no huido), 3 unidades × límites ±: 47 comprobaciones, 0 discrepancias. Mutaciones F/M/B/T/E/H detectadas.
- `cargas.mjs` (251): alcance M + dado mayor, terreno difícil (dado MENOR y M−1), máximo M+6, carga fallida, objetivo que huye, columna, Stand & Shoot (hueco ≥ M del cargador, −1 a impactar, sin largo alcance). Mutaciones A/F/X/S/P/K/D detectadas.
- `terreno.mjs` (18): difícil −1 M, Alterada ≥25 %, peligroso D6 por modelo. Mutaciones D/Q/W detectadas.
- **Fallo real corregido (cargas.mjs):** una carga contra un objetivo que huye y no llega avanzaba en pasos de 0,5" y se quedaba hasta 0,55" corta; ahora avanza todo su alcance de carga hasta dejar justo 1" (Core p.126 y regla de 1").
- Aproximación documentada: el recuento de modelos «dentro» de terreno difícil usa una rejilla de 5×5 puntos sobre la unidad; el libro no define «dentro» para bases a caballo del borde.
- Sin verificar aún: Stand & Shoot, cobertura total por geometría, columna de marcha ×3, perfiles de armas propios de cada libro de ejército.
- `melee.mjs` (300): orden de golpe por Iniciativa efectiva (carga +1 por pulgada completa, máx. +3 al frente y +4 a flanco/retaguardia, tope 10), «Fallen Warriors», simultáneo. Mutaciones I/F/T/S detectadas; Strike First/Last con cancelación (396 comprobaciones). (Con la «Presión del combate» de la FAQ p.190 la infantería regular/pesada tiene segunda fila que lucha: el montaje usa infantería ligera para aislar la regla del libro.)
- `impacto.mjs` (8): Impactos de carga ≥3", automáticos. `especial.mjs` (115): Heridas múltiples (sin desbordar; modelo a modelo) y Golpe mortal (tipo de tropa, armadura/regeneración, Ward). `ataques.mjs` (11): Furious Charge (3"), Frenzy y Hatred (solo primera ronda). Todos con mutaciones detectadas.
- `obstinado.mjs` (5): Stubborn solo la primera Prueba de Rotura, también con más del doble de FU. Mutaciones S/N detectadas.
- `regeneracion.mjs` (16): Flammable/Warp-spawned vs Regeneración. `veneno.mjs` (4): Poisoned Attacks según la FAQ p.175 (+2 a herir con 6 natural, no herida automática). Mutaciones detectadas.
- `zancada.mjs` (120): Swiftstride según FAQ p.176 (declarar hasta M+9, +D6 opcional a la tirada de carga con popup, el personaje sin la regla anula el bonus). Mutaciones C/J/O detectadas.
- `pisoton.mjs` (240): Stomp Attacks (X) — impactos automáticos, X con dados, F sin modificar, el último ataque, tabla de herir del Core p.149. **Fallo real corregido (v964)**: Arachnarok y Esfinge de Guerra pisoteaban con la F de su dotación (F3/F4) en vez de la suya (F5). Mutaciones S/N detectadas.
- `inestable.mjs` (24): Unstable — pérdida de Heridas igual al margen de derrota (Guerreros Esqueleto) y sin regeneración (FAQ p.180). Mutación M detectada. Terror ya cubierto por panico.mjs y combate.mjs.
- `desafios.mjs` (18): Overkill de personajes en desafío (+1 por herida sin salvar de más, máx. +5). **Fallo real corregido (v965)**: el motor recortaba las heridas a las que le quedaban al personaje y nunca contaba el exceso (solo los campeones lo contaban). Mutaciones C/N detectadas.
- `aleatorio.mjs` (36): Random Movement — avanza exactamente la tirada (3D6, 2D6+1…) y el contacto cuenta como carga sin reacción. Mutación D detectada.
- `disparayhuye.mjs` (72): Fire & Flee — solo si el hueco ≥ M del cargador; la huida es el mayor de 2D6 (descarta el menor). Mutaciones O/S detectadas.
- `vanguardia.mjs` (20): Vanguard — avance ≤ M sin marcha, sin cargas en el turno 1 (FAQ p.180), Exploradores no hacen Vanguardia (FAQ p.13). Mutaciones M/C detectadas.
- `persecucion.mjs` (29): persecución y arrollar (Core p.156). **Fallo real corregido (v966)**: la persecución avanzaba en pasos de 0,25\" y perdía el resto (hasta 0,25\") antes del contacto. Mutaciones P/C detectadas.

- `estupidez.mjs` (217): Estupidez — chequeo de Ld con las 36 combinaciones de 2D6 (doble 1 pasa), sin chequeo si huye o está trabada, no mueve/dispara/carga y debe Aguantar, dura hasta el siguiente inicio de turno, contagio por personaje (FAQ: deja de sufrirla al salir). Mutaciones T/H/C/D detectadas.
- `reagrupar.mjs` (2016): Reagrupar — Ld con músico +1 (Steadying Rhythm, máx. 10), −1 por debajo del 50 %, solo doble 1 por debajo del 25 %; reforma libre y sin cargar; la que falla sigue huyendo. Mutaciones T/H/M detectadas.
- `cederterreno.mjs` (18): Ceder terreno y Seguimiento — 2" directos sin girar, parada exacta en el contacto con otra unidad o a 1" de otro enemigo, borde de mesa destruye la unidad (FAQ p.134), contención o seguimiento a contacto. **Fallo real corregido (v967)**: el motor se detenía hasta 0,5" antes del contacto o del límite de 1". Mutaciones D/B/F/E detectadas.
- `exploradores.mjs` (81): Exploradores — despliegue solo a más de 12" del enemigo fuera de la zona, sin cargas el turno 1 (sí el 2). Mutaciones D/C detectadas.
- `escaramuzadores.mjs` (108): coherencia de Escaramuzadores (≤ 1" entre peanas, un solo grupo), bajas sin romper la coherencia, ataque dirigido al campeón sustituido por otro modelo (FAQ p.13). Mutaciones G/Q/C detectadas.
- `granobjetivo.mjs` (12): Objetivo grande — sin cobertura, fila extra de disparo (se suma a colina) y LdV por encima de unidades no grandes y viceversa. Mutaciones R/C/L/H detectadas.
- `fanatico.mjs` (480): recorrido del Fanático **exacto (v970)**: antes barría en pasos de 0,5" con un margen cuadrado de 0,5"; ahora círculo de 25 mm contra la huella (primer contacto por búsqueda ternaria + bisección, salida exacta). Mutación H detectada.
- `contactoexacto.mjs` (50): contacto de peana EXACTO. **Aproximaciones eliminadas (v969)**: el motor daba por «trabadas» las unidades a menos de 0,12" y la carga/seguimiento/duelo dejaban un hueco de 0,03"/0,01"; ahora el contacto es hueco 0 (tolerancia 1e-6" solo de coma flotante, constante CONTACT en geom.js). Mutación G detectada.
- `dentroterreno.mjs` (186): «dentro del terreno» exacto. **Aproximaciones eliminadas (v968)**: la Alteración por terreno medía una rejilla 5×5 de la huella y la cobertura contaba el centro de la peana y como mucho 48 modelos; ahora cuenta cada modelo cuya peana está MÁS DE LA MITAD dentro (FAQ Core p.270; área exacta por recorte de polígonos). También la Vanguardia ya no pierde fracciones de 0,5" al frenarse. Mutaciones H/Q/C detectadas.
- Corrección de método (v968): los oráculos medían el hueco entre unidades con `R.ocDist`, que es la distancia al centro menos 0,79" (de los objetivos de escenario): de ahí la «holgura de 0,193"». Ahora usan `unitDist` (hueco real entre peanas, 0 en contacto); el motor no tenía esa holgura.
### Cierre de la auditoría v961-v966
- Reglas verificadas frase a frase contra el Core/FAQ: disparo (impactar y armas), movimiento (avanzar/marchar/columna/Reserve Move/Enemy Sighted), terreno, cargas (alcance, fallida, huida del objetivo, Defender y disparar, Zancada veloz), melé (iniciativa, impactos de carga, Golpe letal, Heridas múltiples, Furia/Frenesí/Odio, Obstinado), Regeneración, Veneno (FAQ), Inestable (FAQ), Pisotón, Overkill/desafíos, Movimiento aleatorio, Disparar y huir, Vanguardia, persecución y arrollar.
- Fallos reales del motor corregidos: v962 carga fallida contra unidad en huida (se detenía hasta 0,55" antes), v964 Pisotón del Arachnarok y la Esfinge de Guerra (F de la dotación en vez de F5), v965 Overkill de personajes en desafío (nunca se contaba), v966 persecución (perdía hasta 0,25").
- Partidas IA contra IA tras los cambios (estándar, Leonen, Hollum; 5 cada una, semillas 1000+): 0 violaciones.
- Cubiertos ya (v967): coherencia de Escaramuzadores, Exploradores, Estupidez, Gran Objetivo/LDV, Ceder terreno/Seguimiento y Reagrupar. Sin aproximaciones de geometría pendientes (v968).

## v970 — más aproximaciones eliminadas
- Fanáticos: recorrido exacto (círculo de 25 mm, primer contacto por búsqueda ternaria + bisección; antes pasos de 0,5" con margen cuadrado).
- Persecución: punto de choque exacto por bisección (antes pasos de 0,25"); si otra unidad amiga se lo impide no se mueve (FAQ Core, faq_core.txt:551).
- Carga detenida por contacto accidental: se para exactamente a 1" del bloqueador (antes en una muestra de 0,75"). Carga fallida, contracarga y movimiento aleatorio: avance máximo legal exacto (`advanceTo`; antes pasos de 0,5" y de 0,01").
- Huida contra terreno impasable: contacto exacto y giro mínimo exacto (antes giros discretos de 15° desde la muestra anterior); terreno peligroso cruzado por segmento exacto.
- Carretera: el recorrido completo se comprueba con intervalos exactos de segmento–rectángulo (antes muestras de 0,5").
- Apartar unidades amigas (Lanza embotada, modelos recuperados, Pantalla de escaramuzadores): desplazamiento mínimo exacto por ejes separadores (antes búsqueda de 0,25" en 14 direcciones).
- Tolerancia de solape: `footOverlap/polysOverlap` pasan de 0,01" a `CONTACT` (1e-6").
- Aproximaciones que QUEDAN (no son reglas sino búsqueda de huecos/IA o muestreos con garantía rigurosa): despliegue automático de la IA (pasos de 0,05"/0,25"), comprobación del camino de la carga y de la vista previa (muestras de 0,75" que no pueden saltarse una peana de ≥ 0,79"), rejilla de ofertas de punto de contacto de 0,25" en la interfaz.

## v971 — solapes en combate de Escaramuzadores (partidas IA vs IA)
Las partidas del oráculo (72 partidas: 3 escenarios × 3 semillas × 8, 0 violaciones) encontraron tres fallos reales de geometría, corregidos de forma exacta:
- **Furias sobre Matatrolls** (semilla 2002): una carga múltiple `reactOnly` formaba al objetivo secundario escaramuzador sin completar la carga; ahora no se forma (`doChargeG`), y el desplazamiento de formación se limita al máximo legal por bisección (`formUpSk`).
- **`shrinkClose`** (recuperar el contacto tras bajas) avanzaba la distancia entre cascos a lo largo de la línea de centros, lo que puede solapar; ahora busca por bisección el primer contacto exacto.
- **Bloque formado de Escaramuzadores** (semilla 3006): al formarse, el bloque puede sobresalir de la huella de los modelos sueltos y solapar al enemigo; se aparta la traslación mínima exacta (ejes separadores) y se recorta por bisección hasta el contacto de peana.

## v972 — Lanza embotada sobre otro enemigo (semilla 6000, 2000 pts)
Al embotarse la Lanza, la reforma en Orden cerrado es más profunda y podía acabar sobre un tercer enemigo (Caballeros de la Búsqueda sobre un Cañón Grande). Nueva función `ejectFoes` (traslación mínima exacta por ejes separadores + bisección hasta el contacto de peana), usada por `bluntLance` y por el bloque formado de Escaramuzadores. Partidas: 0 violaciones en 3 escenarios × semillas 5000/6000 × 1000/2000 pts.

## v973 — más aproximaciones eliminadas
- **Giro de ala** (`wheelPosesX`, geom.js): además del muestreo cada 0,1", se añaden las poses EXACTAS de contacto (esquina↔arista y vértice↔arista: círculo∩segmento o rayo∩segmento) y los puntos medios entre ellas; el rumbo previo al pivote libre se optimiza de forma continua (barrido de 1° + sección áurea; antes múltiplos de 15°). Oráculo `giroala.mjs` (barrido denso independiente; MUT=J con muestreo grueso detectado).
- **«Mínima distancia posible»** (`minMoveClear`/`nearestFeasible`/`clearCircle`): terreno desplazado por marcadores de objetivo, Axe Bite Pass y Battle March, plantilla de Vórtice y Remolino de polvo. Punto factible MÁS CERCANO exacto (proyecciones + intersecciones recta/círculo; antes 4 direcciones o anillos de 0,05"/0,1"/0,25"). Oráculo `terrenomin.mjs` (MUT=K reproduce la versión de 4 direcciones y se detecta).
- **Caballero Verde**: la rejilla de 5×5 se afina por búsqueda de patrón hasta 1e-9".
- **Reconocimiento (Battle March)**: distancia exacta a los trozos de borde dentro de la zona enemiga; `ptInZone` y los bordes de entrada/huida usan CONTACT (antes 0,05").
- **Remolino de polvo**: toque por distancia exacta centro–peana.
- Pruebas v843v-mover-esquina-trasera: referencia exacta (CONTACT, barrido de 0,0005 rad).
Quedan (listadas): colocación de la IA en despliegue (rejilla de 1": es una elección de la IA, no una regla), regreso a la mesa tras perseguir fuera (rejilla de 1"/16 direcciones), búsqueda del mago de Châlons (rejilla de 1"), rejilla de contacto de la interfaz (0,25").

## v974 — colocaciones «lo más cerca posible» exactas
- **Regreso tras perseguir fuera de la mesa** (Core p.157): `placeNearest` (punto legal más cercano EXACTO con rumbo fijo: regiones de Minkowski con esquinas redondeadas + intersecciones; la legalidad final la decide `checkPlacement`). Antes: anillos de 1" y 16 direcciones. Oráculo en `terrenomin.mjs` (fuerza bruta con el propio predicado; 0 discrepancias).
- **Châlons** (AJ Altos Elfos, Despliegue «within 3" of the Herdstone»): el Mago se coloca en el punto legal más cercano a la Piedra, dentro de la zona, con distancia peana–Piedra ≤ 3" exacta. `herdGap` medía un cuadrado de lado min(ancho, fondo) en el centro de la unidad: ahora es la distancia real de la peana (otra aproximación encontrada y eliminada).
- **Contacto de la interfaz / `chargeSpan`**: una ventana válida más estrecha que la rejilla de 0,25" (hueco casi justo entre dos unidades) pasaba inadvertida; entre dos muestras inválidas se afina a 0,05" donde la pose final es legal.
- Pendiente, no es una rejilla sino una decisión de modelado: el rodeo de la carga (Core p.131 «wheel to avoid») se modela como una sinusoide con coste π²·off²/(4L) y desplazamientos 0,5–6"; hacerlo exacto exige representar el recorrido como secuencia de giros de ala (recta + giro) en motor, IA e interfaz. El despliegue automático de la IA (rejilla de 1") es el conjunto de candidatos de una decisión de la IA, no una regla.


## v975 — rodeo exacto de una carga bloqueada (Core p.126 / p.131)
- Antes: una sinusoide con coste `π²·off²/(4L)` y desplazamientos fijos (0,5"…6") sustituía al giro de ala. Ahora `chargeDetour` representa el recorrido legal: recto `a` · UN giro de ala θ (esquina delantera izquierda/derecha) · recto `b` hasta el primer contacto, con coste `a + b + θ·ancho`.
  Para cada (lado, esquina de contacto, θ cada 0,5°) `a` y `b` salen exactos de un sistema lineal 2×2; el menor θ factible se afina por bisección; el barrido de la huella usa `wheelPosesX` (poses exactas esquina↔arista) y exige que no haya contacto con el objetivo antes del final.
- Carga conjunta (Core p.130): si el hueco exacto ya no es alcanzable (la compañera está trabada y no se puede deslizar de lado), traba en el punto de contacto alcanzable más cercano (`chargeSpan` + `chargeSnap`).
- Oráculo nuevo `rodeocarga.mjs` (re-simulación densa de cada rodeo + fuerza bruta de completitud/optimalidad; MUT=D → 2 discrepancias). Registrado en `tests/230_oraculo2_mapas_guia.mjs`.
- Despliegue automático (v975): la rejilla de 1" queda solo como PREFERENCIA de la IA (primer hueco); si no halla hueco, `exactSpotIn` decide de forma continua (placeNearest con las rectas de la zona y la legalidad de la zona como filtro exacto). Oráculo `despliegue.mjs` (51/60 escenarios solo resolubles fuera de la rejilla; MUT=G → 51 discrepancias).
- v975b: el rodeo ya cubre la Lanza (pivote en la esquina delantera de su primer rango = la punta; coste θ·ancho de ese rango; huella = casco de los rangos; FAQ FoF «if the Lance can wheel around the enemy unit, it should do so»).
  El primer contacto se resuelve sin suponer que toca la esquina de pivote: si la esquina de la pose final queda fuera del borde enemigo, el ángulo de giro sale como raíz de la separación (SAT) entre la huella y el objetivo.
  La búsqueda de θ ya no es solo una rejilla de 0,5°: entre dos muestras no factibles se minimiza la violación continua g(θ) (ventanas más estrechas que la rejilla; MUT=D sigue detectado).
- Piedra de las Manadas (AJ Bestias p.43): punto factible más cercano al centro de la zona (rectas/circunferencias frontera + intersecciones; 6" al centro medido a la peana, no al círculo circunscrito). Oráculo `herdstone.mjs` (MUT=H → 4 discrepancias).
- Carga fallida (Core p.121): `failedChargeMove` = giro de ala hacia el objetivo (coste θ·ancho) + recta con el resto del alcance, cortada en el último punto legal por barrido exacto + bisección. Antes giraba gratis y podía quedar solapando a una unidad amiga (partida 9401). Oráculo `cargafallida.mjs` (MUT=F → 15 discrepancias).

## v976
Ver las notas v975b: rodeo de carga exacto también para la Lanza y con contacto fuera del borde enemigo, Piedra de las Manadas exacta y carga fallida con giro de ala. Verificación: suite 8665/8665, SMOKE OK, MALLAS OK 0, 42 partidas IA (3 escenarios, 1000 y 2000 pts) con 0 violaciones.

## v977 — carga con modelo exacto y garantía de la búsqueda del rodeo
- `chargeDetour` es ahora la ÚNICA trayectoria de carga (libre o bloqueada): recto `a` · un giro de ala θ (coste θ·ancho del primer rango) · recto `b` hasta el primer contacto, más el giro de alineación gratuito (Core p.126) cuyo pivote es el extremo del intervalo de solape de los dos bordes frontales (esquina del cargador si cae dentro del borde enemigo; esquina enemiga si el cargador es más ancho). Los obstáculos son solo los infranqueables (ruina, edificio, imp, muro alto, bolsas) y las unidades, igual que `checkPlacement`.
- Garantía formal: para θ ∈ [1e-6, π/2] la búsqueda es una rama-y-cota con constantes de Lipschitz derivadas (|F'|=r, |Δ'|≤2r, |a'|≤(2r+|Δ|+|a|)/sinθ, …); una celda se descarta solo si g(centro) > L·h/2. θ=0 (recta) se trata de forma exacta aparte. Lo que sigue siendo numérico: el coste mínimo dentro de una ventana se afina por sección áurea y el terreno redondo usa un 128-ágono inscrito en g (la comprobación final `commit` es exacta).
- Contactos laterales: con un solo giro más recta, la fuerza bruta independiente (θ, a en rejilla fina) confirma que una unidad ancha no alcanza desplazamientos laterales mayores de ≈1" sobre un objetivo estrecho; el motor coincide.
- Piedra de las Manadas y elementos «6" at its widest point» (Core p.272): se mantiene el cuadrado de 6". El Core mide los elementos rectangulares por sus lados («12" x 18" hill»), por lo que «widest point» se lee como la mayor dimensión transversal de lados, no como la diagonal. Si se prefiere la lectura de la diagonal (≈4,24" de lado), es un cambio de una constante (`HS`/`SC.herd`).
- Verificación: oráculos cargas (251), contactoexacto (50), rodeocarga (18; MUT=D detecta), cargafallida (18), escaramuzadores (108), giroala (360): 0 discrepancias.

## Oráculo «listas» (auditoría independiente de composición)
`SEED=977 node listas.mjs` — 42.575 comprobaciones, 0 discrepancias; `MUT=B` (borde de básicas estricto) da 261 y lo detecta.
Cubre: porcentajes de personajes/básicas/especiales/raras en el borde exacto (legal) y un punto más allá (ilegal) en todas las facciones; los 18 Ejércitos de Infamia con la tabla transcrita de los textos (aj_*.txt, cathay_dawn.txt, renegade_web.txt) y los máximos de mercenarios; mínimo 3 unidades de tropa; General; destacamentos (≥5 modelos, ≤ mitad, ≤2, sin mando); un solo portaestandarte; personajes con nombre únicos.
Falsos positivos del oráculo resueltos: regla de Exploradores silvanos (0-1 por 1.000 pts pasa a Básica, correcta según FoF), clave regimental normalizada, mensajes «Especiales: máximo» / «Exiliados: Especiales máximo 33 %».
Ampliado en v978: **contingentes aliados** (tabla «Allies» transcrita de fof.txt/rh.txt/leg_*.txt/cathay → 16 facciones; ≤25 % en el borde exacto, un personaje General, ≥1 unidad que no sea personaje, un único contingente, aliado no listado; MUT=C lo detecta) y **promociones de categoría por General** («If your General is a …»: Longbeards, Hermanas de Avelorn, Bestigors, Minotauros, Ghorgon, Jabberslythe/Cygor, Centinelas/Linternas/Lanceros de Cathay, Vargheists, Hidra, Mob de Orcos Negros, Jinetes de Jabalí nómada), con el caso negativo «el personaje está en el ejército pero no es el General».
**Fallos reales hallados y corregidos en v978** (`catsOf`, data.js): las promociones de Bestias, Enanos, Altos Elfos y Cathay se activaban con que el personaje estuviera en el ejército en vez de ser el General (rh.txt:3793-3806, fof.txt:329/6037, web_v910 W10-CATHAY); y faltaba «Si tu General es un Jefe Orco Negro, 0-1 Mob de Orcos Negros Básico» (rh.txt:334).
Partidas IA de 2.000 pts: `SCN= node partidas.mjs 1 <semilla> 2000` (muy lentas: >20 min de CPU por partida).
**Infamia completa (v979)**: 2 bloques nuevos con texto transcrito de cada lista (aj_*.txt, cathay_dawn.txt, web_v910): (a) ~95 restricciones «0-1 / 0-N por 1.000 pts», «1+», «0-1» de las 20 listas (Nuln, Órdenes, Clan Real, Expedición, Lobos del Mar, Heraldos, Hueste Real, Culto Mortuorio, Sangre Minotauro, Manada Salvaje, Cacería Salvaje, Talsyn, Chracia, Guarnición, Exiliados, Cruzada, Waaagh Nómada, Horda Troll, Hordas, Flota de Jade), cada una en el límite y un paso más, para todas las variantes de la unidad (montura, Emboscadores…) a 1.000 y 2.000 pts; (b) 15 promociones fijas o por 1.000 pts (cuántas unidades suben de categoría).
**Fallos reales de v979**: Altos Elfos Guarnición limitaba los Lanzavirotes a 2 por 1.000 (el texto dice 3); el Anciano Hombre Árbol y los Parientes del Árbol con Emboscadores escapaban de sus límites; en Hordas del Caos el Señor Hechicero montado (demoníaca/corcel) no contaba para «0-1 por 1.000»; en Órdenes de Caballería el Sacerdote de Ulric estaba limitado (solo lo está el Sumo Sacerdote). Con el motor anterior el oráculo da 8-9 discrepancias; MUT=D (límite +1) da 466.
Partida IA de 2.000 pts (semilla 9811): 1 partida, 0 violaciones.
También las relaciones «0-1 por cada»: Shaggoth por Ogros Dragón, Sombra Danzante por Bailarines de Guerra, Vigías por Acechador. No cubre las reglas especiales de cada lista que no son de composición.

## Contingentes aliados × «0-X por 1.000 pts» (v985)
`node aliados.mjs` (v2) — 52 listas, 855 unidades/opciones con límite de recuento por 1.000 pts (incluye «máximo N Grandes Águilas» y similares), 16.502 comprobaciones, 0 discrepancias; `MUT=1` (mínimo 1 dentro del contingente) da 1.445 y lo detecta. Los bordes se prueban literalmente: 999 / 1.999 pts (el límite es el del tramo inferior) y 1.000 / 2.000 (el siguiente).
Texto: FAQ Core («an allied contingent is a small army within a large army … a contingent of 500 points … unable to include any units limited to 0-1 per 1,000 points»). Mide el límite X de cada lista sola (1.000 y 2.000 pts) y exige que como contingente de P pts (500, 1.000, 1.200, 1.700, 2.000, 2.300, 3.000, 3.200) el aviso salga justo cuando n > X·⌊P/1000⌋. El relleno es neutro (comprobado para que no comparta grupo de límite con la unidad probada, ni con el tope exacto) y llega a P por cambio de monedas (con 1.000/2.000/3.000 se acepta cualquier total dentro del mismo tramo ⌊P/1000⌋).
También cubre los mínimos «N+ por 1.000 pts» (Skaven: 1+ Ratas del Clan): se exigen N·⌊P/1000⌋ y 0 por debajo de 1.000.
**Fallo real hallado y corregido (v985, data.js)**: «Imperio: 0-3 Cañones y Morteros por 1.000 pts» sumaba +1 también dentro de un contingente de menos de 1.000 pts (admitía 1 cañón en un contingente de 185 pts); ahora usa ALLY_ZERO como el resto.
`node aliados_texto.mjs` (informativo, no falla): contrasta 258 reglas «0-N … per 1,000 points» del texto con el motor: 97 coinciden exactamente; 89 no se asocian a ninguna unidad por nombre; el resto son grupos de límite compartido (p. ej. «0-1 Beastlord, Great Bray-Shaman or Doombull», correcto en el motor) o reglas de otra lista, que esta asociación por nombre no distingue.
**Límites honestos**: 1.256 combinaciones no se pueden construir (ningún conjunto de unidades suma exactamente ese total; no son fallos); X se mide en cada lista, no se transcribe por libro (eso lo hace `reglas_lista.mjs` para las reglas especiales).

## Reglas especiales de lista transcritas del texto (v986)
`node reglas_lista.mjs` — transcripción A MANO (cita archivo:línea) de reglas que no son de composición «por 1.000», independiente del motor. 419 comprobaciones, 0 discrepancias; `MUT=1` (límites +1) 128, `MUT=2` (objetos invertidos) 98, `MUT=3` (mínimos) 8: todo detectado.
- 23 «If your General is …» (cuenta el GENERAL, no cualquier personaje): Orcos Negros, Bestigors/Minotauros/Ghorgon/Jabberslythe/Cygor, Longbeards, Hermanas de Avelorn, Hidra/Kharibdyss, Vargheists/Terrorgheist, Cathay (Lanceros/Centinelas/Linternas) y las 8 reglas de alineamiento de Demonios (leg_daemons.txt:76-90).
- 6 «0-1 X per Y taken», 6 grupos de límite compartido «0-N A, B or C per 1,000 points» (las variantes montadas cuentan como el mismo personaje; si todos los posibles Generales son del grupo, el General cuenta).
- 24 objetos «X may only be taken by a model in a <lista> Army of Infamy» (dentro de su lista se aceptan, fuera se rechazan; las subórdenes knights_* son la misma lista).
- 2 mínimos «1+ X per 1,000 points» (Ratas del Clan, Caballeros Andantes de la Cruzada).
- FAQ Core p.20 («An army's General must be one of the characters listed in the 'characters' section»): un Héroe (Wargor, Chamán Bray, Gran Jefe, Vigía…) puede ser el General.
**Fallo real hallado y corregido (v986)**: el motor solo admitía como General a los Señores (marcados `general`). Un ejército con solo Héroes decía «Necesitas un General», las reglas «If your General is a Wargor / Bray-Shaman» no se podían activar y un Héroe General no daba Presencia Inspiradora. Ahora `canGen`/`generalOf` aceptan Héroes (no Solitarios, ni Portaestandarte, ni mercenarios, ni Bruja Troll fuera de la Horda Troll) y `createGame` marca (`scnGen`) al Héroe de mayor Liderazgo cuando no hay ningún Señor.
Ampliado (v987): 513 comprobaciones, 0 discrepancias (`MUT=4` mínimos de Infamia: 14).
- 23 monturas «Character Mount: … may only be included as a character's mount» (existe el personaje montado, con la montura marcada, y las unidades sueltas Gran Taurus / Motor Mortis no se pueden elegir).
- 3 mínimos de lista: Caballeros del Imperio por 1.000 y Maestre de Capítulo (Órdenes de Caballería), Escorpiones de la Tumba por 1.000 y Sumo Sacerdote/Sacerdote Funerario (Culto Mortuorio), 1+ Mago (Condes Vampiro).
- 3 objetos más (Escudo de la Gorgona, Estandarte del Celoso, Herencia de la Suerte; la lista sale de la frase siguiente del texto).
- Core p.203: un Héroe con MÁS Liderazgo que el Señor es el General (3 pares sin contar Condes Vampiro, cuyo General debe ser Mago). Fallo real corregido en v987: `canGen`/`generalOf` solo aceptaban Héroes si no había Señor; ahora cuenta el mayor Liderazgo (a igualdad gana el Señor marcado y luego el más caro) y `createGame` marca (`scnGen`) al General aunque sea un Héroe.
Fixtures corregidos por el cambio: vpescn.mjs (Timely Arrival) mata ahora a un Héroe y no al General de cada fuerza.
v988 — resto de mínimos «1+» (17 más, `MUT=5`: 17): TK Gran Ejército (Rey/Príncipe, Sumo Sacerdote/Sacerdote Funerario, Guerreros/Arqueros Esqueleto), Hueste Real (Rey/Príncipe), Hombres Bestia (Gor Herd; Primal Warherd en Manada Salvaje), Bretonia (Caballeros del Reino, Hombres de Armas/Arqueros; Exiliados), Elfos Silvanos (Guardia del Claro; Guardia Eterna en Talsyn), Enanos del Caos, Hombres Lagarto, Reinos Ogros, Nuln, Heraldos. Método: quitar la unidad exigida debe provocar un aviso nuevo.
**Fallos reales corregidos (v988, data.js)**: el Gran Ejército de los Reyes Funerarios no exigía «1+ Tomb King/Prince», «1+ High Priest/Mortuary Priest» ni «1+ Skeleton Warriors/Archers» (rh.txt:5224-5232), el de Hombres Bestia no exigía «1+ Gor Herd» (rh.txt:3790) y el de Bretonia no exigía «1+ Knights of the Realm» ni «1+ Men-at-Arms/Peasant Bowmen» (fof.txt:3340-3342). Como los contingentes aliados usan las mismas listas, el presupuesto mínimo de autoAlly sube (Bretonia 275 pts, Reyes Funerarios 300 pts en modo estricto) y los tests v843/core-qa-147 se actualizaron.
v988b — cubiertos también los últimos «1+» de las listas de Infamia: Clan Real (Rey/Thane), Fuerza Expedicionaria (Ingeniero), Cruzada Errante (Paladín), Hueste Real (Carros Esqueleto), Culto Mortuorio (Sumo Sacerdote/Sacerdote Funerario) y Hordas del Caos (Bárbaros/Guerreros; Gors/Ungors): 24 mínimos «1+» en total. Además, comprobación K: en el Culto Mortuorio el Hierofante (Liche Priest) es el General aunque otro personaje tenga más Liderazgo (aj_tk.txt:828). Resultado: 539 comprobaciones, 0 discrepancias; el motor ya cumplía todas. No quedan «1+» de listas sin transcribir (los demás «1+» del texto son restricciones de tamaño o valores de lanzamiento).
