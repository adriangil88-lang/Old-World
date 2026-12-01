# Recuento ciego (v870) — exactitud del motor frente a las reglas

Hecho antes de leer RECUENTO.md / VERIFICACION.md / PENDIENTE_UNIFICADO.md (solo se compararon después, ver «Discrepancias»). Una cláusula es OK solo si el motor real (data.js, rules.js, ai.js) la cumple exactamente; PARCIAL / AUSENTE si no. Excluidas: ambientación y reglas de mesa física.
% exacto = OK / (OK+PARCIAL+AUSENTE). % ponderado = (OK + ½·PARCIAL) / (OK+PARCIAL+AUSENTE).

## Alcance real y método (límite honesto)
Un recuento frase a frase de ≈4,6 MB de texto (OCR a dos columnas) no cabe en una sesión. Se hizo un recuento **independiente por clases de cláusula medibles de forma mecánica, más contraste manual de todo lo marcado**, no una lectura exhaustiva de cada párrafo:

| Clase | Cómo se midió |
|---|---|
| Tablas del Core | Tabla de impactar y de herir del Core/quickref comparada celda a celda con `HIT_TBL` y `woundNeed` (rules.js:2617-2631). |
| Erratas FAQ Core (faq_core.txt, 46 entradas p.101-232) | Leída cada entrada y contrastada con el comportamiento del motor real (prueba del arnés + lectura del código). Menos independiente que el resto. |
| FAQ: cambios de puntos (rh/fof/cathay) | Comparados con `ppm` / `cost` del motor. |
| Perfiles de característica (M WS BS S T W I A Ld) | Todas las filas de stat de fof.txt, rh.txt, leg_*.txt y AJ extraídas por script y buscadas en `UNITS` (montura/tripulación compuesta = no verificable). |
| Puntos por modelo | Última columna de esas filas contra `ppm` (las que dependen de montura combinada = no comparables). |
| Costes de mando (campeón / portaestandarte / músico) | Por bloque, contra `unitCost`. |
| Opciones de equipo («Options») | 798 líneas con coste extraídas por script; las 146 sin coste equivalente se revisaron una a una contra `UNITS[*].opts`, variantes y mecanismos alternos (ARROWS, mkVariant, ítems). |
| No cubierto | Dawn (escenarios, tesoros), Renegade Crowns web, texto de reglas especiales no mecánicas de los libros, Arcane Journal como prosa de reglas (solo se midió su tabla de unidades), escenarios. Siguen en RECUENTO.md / verificación previa. |

## Resultados ANTES de corregir
| Documento / bloque | Cláusulas contadas | OK | PARCIAL | AUSENTE | % exacto | % ponderado |
|---|---|---|---|---|---|---|
| Core: tablas de impactar y herir, chequeos de característica y de Ld | 4 | 4 | 0 | 0 | 100,0 | 100,0 |
| FAQ Core: erratas (46) | 46 | 46 | 0 | 0 | 100,0 | 100,0 |
| FAQ libros/Cathay: puntos | 13 | 13 | 0 | 0 | 100,0 | 100,0 |
| **Bloque Core + FAQ** | **63** | **63** | **0** | **0** | **100,0** | **100,0** |
| Forces of Fantasy (fof.txt): perfiles 213 (4 compuestos no verificables), puntos 102, mando 40 bloques, opciones 207 líneas | ≈ 560 | — | — | — | — | — |
| Renegade Crowns (rh.txt): perfiles 151, puntos 88, mando 26, opciones 241 | ≈ 480 | — | — | — | — | — |
| 7 Legends (chaos dwarfs, daemons, dark elves, lizardmen, ogres, skaven, vampires): perfiles 258, puntos 141, mando 49, opciones 254 | ≈ 700 | — | — | — | — | — |
| (estado por documento no desglosado: solo se contabiliza por bloque) | | | | | | |
| **Bloque libros (sin Dawn)** | **1.689** | **1.617** | **10** | **62** | **95,7** | **96,0** |
| Arcane Journals (10 AJ con tabla de unidades): perfiles 103, puntos 45, mando 15, opciones 90 | 253 | 252 | 0 | 1 | 99,6 | 99,6 |
| **Global** | **2.005** | **1.932** | **10** | **63** | **96,4** | **96,6** |

Desglose del bloque libros: perfiles 611 OK (11 filas compuestas montura+tripulación no verificables, excluidas); puntos 273 (269 OK, 4 PARCIAL); mando 101 OK (14 no comparables); opciones 708 (636 OK, 5 PARCIAL, 59 AUSENTE, +3 AUSENTE y 1 PARCIAL pendientes con fuente; 4 sin comprobar, excluidas).

## Lo hallado (todo con fuente) y corregido (tests 223-ciego-001…014)
AUSENTE (opciones del libro que no existían): Orcos Negros (arma adicional +1, dos manos +2, escudo +1, Tozudos y Veteranos +1 0-1); Shaggoth (arma +3 / dos manos +4 / pesada +6); Jefe Centigor Warhoof (lanza, dos manos, ligera/pesada, hachas/jabalinas, escudo); Bruja de las Ramas; Doncella de la Reina (armadura pesada); Ent Anciano (nivel 3 y 4); Sargento de armas (alabarda, arma adicional, lanza, escudo); Jinetes Salvajes (escudos); Caballeros Elegidos (armadura completa); Jinetes del Claro (Emboscadores, Disciplinados, Mov. de reserva); Vigías (Emboscadores, Vanguardia, Veteranos); Gran Chamán Bray (Emboscadores); Guardia de la Tumba (Disciplinados); Guardia Teutogen (Guardianes del Templo, AJ Imperio); Chamanes Orcos (Frenesí y Pintura de guerra); Cocatriz (vómito ácido, envenenados); armas de campeón: Veterano enano (pistola / par), Sargento estatal (par, rifle Hochland, repetición), Veterano pistolero (lanzagranadas, repetición, pistola de repetición), Barbaférrea (par drakefuego, drakogun, bombas); Girocóptero/Girobombardero (cañón de azufre +5, ametralladora +10; el Girobombardero no tenía cañón de vapor).
PARCIAL: Toro de la Perdición / Toro Sangriento (llevaban armadura ligera fija: 213/133 en vez de 210/130; ahora ninguna / ligera +3 / pesada +6); Cazador de Brujas (llevaba par de pistolas de serie por 60: ahora 55 sin proyectil, pistola +5 / par +10 aparte de ballesta/arcabuz); Warhoof (escudo fijo); Escaramuzadores Esqueleto (arcos fijos a 5: ahora 4 + arcos +1 o escudos +1); Necroesfinge (aguijón fijo sin coste: ahora +5 opcional); **Pintura de guerra del Jefe/Gran Jefe Orco no daba la Salvación especial 6+** (regla, rh.txt:2014-2030).

## Resultados DESPUÉS de corregir
| Bloque | Cláusulas | OK | PARCIAL | AUSENTE | % exacto | % ponderado |
|---|---|---|---|---|---|---|
| Core + FAQ | 63 | 63 | 0 | 0 | 100,0 | 100,0 |
| Libros (sin Dawn) | 1.689 | 1.685 | 1 | 3 | 99,8 | 99,8 |
| Arcane Journals | 253 | 253 | 0 | 0 | 100,0 | 100,0 |
| **Global** | **2.005** | **2.001** | **1** | **3** | **99,8** | **99,8** |

## Pendiente CON fuente (no corregido)
1. Taladro de vapor del Prospector (+20; fof.txt:1031,1046-1049): F+3, FP −3, Carga furiosa, a dos manos, Golpea último, y re-tirada del D6 de llegada de la unidad de Mineros en reserva. Falta arma de campeón con esas reglas y la re-tirada de llegada.
2. Orco Bruto (Orc Bully, +10 por unidad) acompañando al Lanzarrocas (rh.txt:1753-1775): modelo adicional con perfil propio en una máquina.
3. Jefe de Guerra / Gran Jefe Goblin Nocturno sobre Calamar Cavernario Gigante (+25; rh.txt:600,707,749-760): montura con Movimiento aleatorio 3D6, Piel acorazada (1), Odio a Enanos, Impactos D3, Solitario y arma Gran Boca (Perforante 1, Golpe letal solo de la montura). Requiere Golpe letal ligado a la montura.
4. Barbaférrea que sustituye el escudo: pierde su +1 de salvación personal (el motor no lleva armadura por modelo). PARCIAL.
Sin fuente: ninguno nuevo detectado. 4 líneas de opción sin comprobar una a una (Cuerno de Isha, Tatuajes talismánicos del Hechicero, Ogro Rata/Perro de Presa en AJ Bestias, Maestro Esqueleto).

## Discrepancias frente a RECUENTO.md (leído después)
1. RECUENTO.md v732 da 97,7 % exacto a libros+Dawn y el propio documento corrige a ≈76 % tras una muestra ciega. Mi medida de las cláusulas de datos (perfiles, puntos, mando, opciones) da 95,7 % antes de corregir: coherente con la cota alta, pero **ninguno de los 62 huecos de opciones aparece en el recuento previo** (Orcos Negros sin opciones, Shaggoth, Warhoof, Barbaférrea, sargentos, etc. figuraban como OK implícito).
2. La Pintura de guerra del Jefe Orco sin Salvación 6+ estaba dada por válida (la regla existía en data.js pero el parche de la opción no la aplicaba; ver sr_coverage: `warpaint` sin referencia en rules.js).
3. Core+FAQ: RECUENTO.md da 91,2 % exacto con 104 PARCIAL y 17 AUSENTE. Mi muestra (63 cláusulas, sesgada a erratas ya probadas una a una) no encuentra ningún fallo; **no desmiente** las 121 filas abiertas, no las he revisado.
4. Dawn, Renegade web y la prosa de reglas especiales de libros/AJ quedan fuera de mi medida; sus cifras siguen siendo las de RECUENTO.md.
5. Coincide con RECUENTO.md en: puntos por FAQ (Minotauros 44, Centigors 17, Ogros Dragón 59, Peregrinos 6, Guardia Eterna 12, Jinetes del Claro 17, Jinetes Salvajes 26 …) y en la fidelidad de las tablas de impactar/herir.

## v871 — Pendientes resueltos y recuento ampliado (Renegade web, Dawn, prosa de reglas especiales)
Método idéntico (cláusulas comprobables contra el texto fuente, sin leer notas de implementación antes de dictaminar). Las notas de Cathay (cathay_notes.md) se abrieron una vez por error antes de dictaminar Dawn; por eso Dawn se midió solo sobre la prosa del libro (cathay_dawn.txt), no sobre perfiles.

### Pendiente con fuente (v870): ahora resuelto
| Punto | Estado v870 | Estado v871 |
|---|---|---|
| Taladro de vapor del Prospector (+20) y re-tirada de llegada en reserva | AUSENTE | OK (tests 224 taladro-*) |
| Orco Bruto (+10) del Lanzarrocas | AUSENTE | OK (modelo real unido a la máquina) |
| Jefes Goblin Nocturnos sobre Calamar Cavernario Gigante (+25), Golpe letal de la montura | AUSENTE | OK |
| Barbaférrea sin escudo pierde su +1 de salvación | PARCIAL | OK (también en desafío) |
| 4 líneas sin comprobar (Cuerno de Isha, Tatuajes talismánicos, …) | sin medir | OK (las 2 con efecto de motor implementadas; Ogro Rata/Perro de Presa y Maestro Esqueleto ya conformes) |

### Recuento ampliado
| Clase de cláusula | Cláusulas | OK | PARCIAL | AUSENTE | Nota |
|---|---|---|---|---|---|
| Renegade web: perfil M-Ld de 20 unidades (9 características) | 171 | 171 | 0 | 0 | Ogros Imperiales: la web dice 29 pts, el AJ impreso 31; prevalece el AJ (fuente primaria impresa) |
| Renegade web: puntos por modelo / unidad | 20 | 19 | 0 | 0 | 1 conflicto de fuente documentado (arriba) |
| Renegade web: opciones y costes (armas, armaduras, mando, 4 orígenes infames, Proscrito Noble, Duelista) | ≈ 70 | ≈ 70 | 0 | 0 | |
| Renegade web: prosa de reglas (Mercenarios díscolos 5 filas, Mercenarios, Levas, Veterano, Disciplinados, Falange, Variopinto, Arcanista sin formación, Desdén noble, Estoicismo tileano, Finta y esquiva, Mantened la línea, Emboscadores, Grito de reagrupamiento, Banda de guerra) | 22 | 22 | 0 | 0 | Falange/Formación en lanza: el texto web no trae el detalle; se midió lo legible |
| Dawn: reglas de la Flota de Jade (Pólvora cathayana, Instrucción de arcabuz, Unidad y Armonía, Globos de guerra) y lista de composición | 9 | 9 | 0 | 0 | |
| Dawn: reglas de escenario (Hollum, Frydaal, Juicio de los Dioses, Triunfo del Dragón de la Tormenta, PV adicionales) | 6 | 6 | 0 | 0 | |
| Reglas especiales de perfiles sin referencia directa en rules.js (38, sr_coverage) | 38 | 38 | 0 | 0 | Todas se resuelven con otra clave (opciones, slots, handR, RULES); revisadas una a una |
| Ataques de personajes montados (jinete + montura) frente a las tablas | ≈ 85 | 78 | 0 | 7 | **Corregido**: General del Imperio a caballo (3+1), Jefe de Guerra sobre jabalí (4+1), Señor del Claro a caballo (4+1), Jefe/Gran Jefe Goblin sobre araña gigantesca (4/3 + 3), Jefe de Tribu a caballo (3+1), Sargento de armas a caballo (2+1) |

Tras corregir: 0 PARCIAL y 0 AUSENTE en las clases medidas. Pruebas: 224 (taladro, bruto, squig, Barbaférrea, Cuerno de Isha, Tatuajes) y 225 (montados, perfiles web, orígenes, mercenarios, Flota de Jade).

### Límites de esta medida (honestos)
- Los perfiles y reglas de Cathay del AJ principal vienen de imágenes: el texto OCR no permite recuento ciego de perfiles; se mantienen los valores transcritos en rules/new/cathay_notes.md.
- Dawn: objetos mágicos y Lores Yang/Yin no se recontaron en esta ronda.
- Prosa de reglas especiales de todos los libros y AJ: se comprobó la cobertura (cada regla de los perfiles tiene efecto en el motor o en datos) pero no cada cláusula de cada regla; sigue siendo la parte menos medida.

## Fase B (v873) — recuento ciego del Core y de las FAQ, con sondas numéricas contra el motor

**Límite honesto de la medición.** No se llevó un inventario cerrado de cláusulas con contador por capítulo, así que NO se da un porcentaje total exacto: sería inventado. Lo que sí se midió, celda a celda o unidad a unidad, con script contra el texto del PDF/FAQ y el motor real:

| Comprobación (página del libro) | Elementos | Resultado |
|---|---|---|
| Tabla de impactar en combate (p.148) | 100 celdas | 100 OK |
| Tabla de herir (p.149) | 100 celdas | 100 OK |
| Habilidad de Proyectiles (p.149) | 5 valores | 5 OK |
| Tabla de tipos de tropa (p.~20-22) | completa | OK |
| Límite de salvación por armadura (p.~26) | 814 perfiles | 814 OK |
| FAQ 1.5.2: valores de lanzamiento, Nivel/2, Envenenado +2 herir, Manejadores de Monstruos, Infantería masiva, Parada | muestra amplia | OK |
| Armas a distancia (p.216-220): arco de guerra, jabalina, arma arrojadiza, hacha arrojadiza, pistola | todos los perfiles | 4 defectos (abajo), ahora OK |

Ponderado (PARCIAL = 0,5) sobre lo medido: antes de corregir, las 4 familias de armas fallaban en parte (PARCIAL); tras corregir, 100 % de lo medido OK.

**Defectos hallados y corregidos (tests 228, v873):**
1. Dispersión del destino (Core p.110 «una vez por turno», turno = turno de un jugador, p.115): se limitaba por ronda; ahora por turno de jugador (`turnKey`).
2. Arco de guerra, jabalina, arma arrojadiza (F = F del portador) y hacha arrojadiza (F del portador +1) tenían Fuerza fija (F3/F4); ahora `sMod` sobre la F del portador (también en la ficha).
3. Pistola (p.218): Perforante (1), Disparo rápido, SIN disparos múltiples; 7 definiciones tenían ms:true y sin Perforante.
4. Jabalina (p.219): Mover y disparar + Disparo rápido, un solo disparo; los perfiles de Guerreros del Caos/Centigors no permitían disparar tras marchar y ofrecían «Disparos múltiples». El hacha arrojadiza (p.220) solo tiene Disparo rápido: se quitó el ms espurio.

**Partes NO leídas enteras:** Core pp.222-230 (máquinas de guerra, etc.) y pp.231+; páginas de imagen 113-114, 163-164 y 182; el texto de la FAQ en dos columnas perdió algunas líneas al extraerlo. La verificación cláusula a cláusula contra el código se hizo con búsquedas y sondas en cláusulas seleccionadas, no exhaustivamente. Las ~58 filas PARCIAL antiguas de verificación solo se comprobaron por muestreo (todas figuran corregidas). Las 121 filas abiertas de RECUENTO.md figuran todas como OK en los TSV actuales; no se halló ninguna sin cubrir.
Sin fuente / no inventado: nada se añadió sin texto de respaldo.

## Fase B2 (v874) — cierre de la lectura de Core y FAQ

Lectura real: Core pp.222-230 y 231-344 leídas en tandas contra data.js/rules.js; pp.345-353 (referencia rápida e índice) solo contrastadas con lo ya inventariado (duplican reglas). Páginas de imagen 113, 163 y 182 rasterizadas y vistas: ilustración pura, sin reglas (114 y 164 rasterizadas, no revisadas una a una). **La FAQ en PDF no está en el equipo**, así que no se pudo leer como imagen: se usó faq_core.txt (170 preguntas / 170 respuestas equilibradas) y no se reconstruyó ninguna línea dudosa por su aspecto visual.

Inventario cerrado: rules/recuento/core_1..8.tsv + faq_core_1..4.tsv (filas heredadas, todas ya OK/NA tras v737-v873) + rules/recuento/b2_core.tsv (13 filas nuevas de B2). Contador por capítulo (OK / PARCIAL / AUSENTE / NA):

| Capítulo (fichero) | OK | PARCIAL | AUSENTE | NA | % exacto | % ponderado | Conservador* exacto / ponderado |
|---|---|---|---|---|---|---|---|
| Ambientación (core_1) | 0 | 0 | 0 | 6 | n/a | n/a | n/a |
| Principios, perfiles, magia, unidades pp.90-111 (core_2) | 131 | 0 | 0 | 7 | 100 | 100 | 79,4 / 89,6 |
| Secuencia, movimiento, carga, disparo (core_3) | 174 | 0 | 0 | 3 | 100 | 100 | 79,4 / 89,6 |
| Combate, ruptura, reglas especiales (core_4) | 152 | 0 | 0 | 1 | 100 | 100 | 79,4 / 89,6 |
| Máquinas, personajes, equipo (core_5) | 159 | 0 | 0 | 5 | 100 | 100 | 79,4 / 89,6 |
| Máquinas pp.222-230, terreno, ejércitos, batalla (core_6 + b2) | 109 | 1 | 0 | 9 | 99,1 | 99,5 | 79,6 / 89,8 |
| Escenarios, campaña, enlazadas (core_7) | 55 | 0 | 0 | 25 | 100 | 100 | 79,4 / 89,6 |
| Saberes y objetos pp.317-344 (core_8 + b2) | 106 | 0 | 0 | 0 | 100 | 100 | 79,4 / 89,6 |
| FAQ Core (faq_core_1..4) | 294 | 0 | 0 | 11 | 100 | 100 | 79,4 / 89,6 |
| **Total Core + FAQ** | **1.180** | **1** | **0** | **67** | **99,9** | **99,96** | **≈79,4 / ≈89,6** |

(*) Las filas heredadas fueron marcadas OK por sus implementadores; el muestreo ciego v732 (1.000 filas, 20 lectores) halló una precisión del 79,4 % (791 OK, 202 PARCIAL, 3 AUSENTE). Esa es la cifra prudente para lo heredado; solo las 13 filas de b2_core.tsv y las sondas de la Fase B (tests 228/229) están contrastadas por mí en esta ronda. No se ha rehecho la lectura ciega de las ~1.170 filas heredadas.

Hallazgos de B2: ninguna regla del Core pp.222-344 ni de la FAQ Core estaba ausente; los 56 hechizos y 48 objetos coinciden en coste/CV/alcance; la prueba de «>25 % de la Fuerza de Unidad» de batallas enlazadas es equivalente con modelos porque la US por modelo es constante dentro de la unidad (G2 descartado como defecto). Único PARCIAL con fuente: colocación alterna de terreno (b2-011), de mesa física; no se inventa nada. Las reconstrucciones históricas son sugerencias («should/might/may») y se dejan NA. Sin cambios de motor en esta fase; pruebas nuevas 229 (4).

## Fase B3 (v875) — reverificación ciega de las filas heredadas de Core + FAQ (TRAMO 1 de N)

**Estado: NO terminada.** Este tramo cubre bloques contiguos de filas (no todas). Quedan abajo, con nombre exacto, las que faltan.

**Método.** Para cada bloque de filas leí primero la cláusula en `rules/core.txt` o `rules/new/faq_core.txt` y formé mi veredicto contra el código real (`rules.js`, `data.js`; sondas con el motor en un guion aparte) ANTES de mirar `estado/codigo/nota` del TSV; después comparé. Cuando la fila describe una regla con datos (FU, filas, puntos) la comprobé también con una consulta programática sobre todos los perfiles, no solo con el caso citado.

**Cobertura de este tramo (≈ 190 filas; el recuento es por bloques contiguos, no fila a fila):**

| Fichero / bloque | Filas leídas y comprobadas | Discrepancias con el veredicto previo (OK) |
|---|---|---|
| core_4 C4-001…038 (resultado de combate, combates múltiples, Prueba de Ruptura, seguimiento) | 38 | 0 |
| core_4 C4-061…069 (Pánico), C4-082/088/100-103/109/119/122/133/138/140 (reglas especiales con FAQ) | 18 | 1 (C4-096 Horda en variantes) |
| core_3 c3-020…025, 036…051, 079/080, 101, 125/132, 144/145/147, 165 (reagrupar, carga, disparo, pánico, Iniciativa) | 28 | 0 |
| core_2 C2-020/033/035/036/038, 051…066 (formaciones), 105…125 (hechizos, objetivo, pifias), 129…138 (dispersión) | 38 | 0 |
| core_5 C5-001…016 (FU, filas, Aplastamiento/Parada), 054…056 (Arma de guerra), 072…085 (músico, mando, Estandarte de Batalla) | 30 | 4 (C5-001, C5-005, C5-009, C5-010) |
| core_6 core6-064…073 (edificios), 101, 104…107 (Puntos de Victoria) | 14 | 1 (core6-105) |
| faq_core_1 FQ1-001…082 (los 82 renglones se releyeron contra faq_core.txt; 30 con lectura de código/sonda individual) | 30 | 1 (FQ1-070) |
| faq_core_2 F2-001/002, 025, 029…031, 036…062, 086, 088 | 24 | 2 (F2-001, F2-002) |
| **Total tramo 1** | **≈ 190** | **9 PARCIAL** |

Precisión real medida en lo cubierto: **181/190 = 95,3 %** (solo OK) y 97,6 % ponderado (PARCIAL = 0,5). Es mejor que el 79,4 % de v732, porque desde entonces se corrigió mucho, pero NO es el 100 % que daban los TSV: 9 de ~190 filas estaban mal marcadas OK. Esta cifra solo vale para las filas cubiertas; no se extrapola al total.

**Defectos hallados (todos con fuente) y corregidos (tests 230, v875):**
1. **Dead or Fled (FAQ p.286, FQ1-070, F2-001/002, core6-105).** «Cada unidad enemiga reducida al 25 % de su FU inicial o menos (o, si su FU es igual a sus Heridas, al 25 % de sus Heridas) vale el 50 % de sus puntos». El motor excluía a todo personaje (`cat !== 'char'`), así que un General en Grifo/Dragón con 1 de 6 Heridas no puntuaba. Ahora `quarterLeft()` (compartida por `unitScore` y `scoreVP`) incluye a los personajes con FU = Heridas; los de infantería/caballería (FU 1-2) no pueden quedar al 25 % sin morir.
2. **Horda en variantes (Core p.171, C4-096).** `mkVariant` copiaba el máximo de filas de la base y no sumaba el +1 de Horda cuando la variante la gana: Jinetes de Lobo (Manadas de caza, aj_orcs.txt:674-680), Jinetes de Lobo Emboscadores y Perros Primigenios (aj_beasts.txt, Primal Warhounds) tenían +1 en vez de +2. Corregido en `mkVariant`; se actualizó la prueba `core-qa-011`, que fijaba el valor erróneo.
3. **Fuerza de Unidad de personajes montados (Core p.105 y p.204-205, C5-001/009/010).** La FU se calculaba al crear el perfil base y no se rehacía tras los ajustes de montura: Señor Oscuro en Dragón Negro 3 (debe ser 9 = Heridas), Conde Vampiro en Dragón 3 (8), Gran Jefe Ogro en Cuernopétreo 10 (9), Jefe Saurio en Estegadón 6 (7); los personajes en carro tenían 1 en vez de 3 (ligero) o 5 (pesado). Afecta a Pánico por amigo destruido (FU ≥ 5), alterar por flanco (FU ≥ 5), «más del doble de FU» en rupturas y control de objetivos. Normalización al final de `data.js`. Excepción documentada: Settra (se une a Carros de la Guardia «como carro ligero», aj_tk.txt:923; FU 3 fijada a mano).
4. **Infantería pesada con 5 por fila (Core p.104, C5-005).** Las dos Falanges mercenarias (`rc_sellswords_ph`, `rc_vsellswords_ph`) copiaban `minRank` 5 de la infantería regular al pasar a infantería pesada (4 por fila).

**Notas honestas / no se cambia:**
- core6-104 (resultado por diferencia de PV): el motor usa la tabla del Matched Play Guide (posterior al Core); el Core dice «≥ 100 PV más gana, el doble = aplastante». Decisión documentada («lo más reciente manda»), no defecto.
- Las notas de «mayoría simplificada a unidad» (C4-082/093/099/123/133) afectan solo a unidades mixtas (8 perfiles con `mixRear`); no se halló un caso de reglas especiales distintas entre los dos tipos de modelo que cambie el resultado; se dejan como OK con la salvedad.
- Las notas antiguas «No comprobado…» de F2-025/043/086/088 se comprobaron: la Hoja Berserker es mágica (cualquier objeto `cat:'w'`), el arma de aliento se bloquea tras marchar (`shootCheck`), la colina exige las cuatro esquinas (`hillRank` con `corners(u).every`), y el orden cerrado de un modelo de frente existe (FAQ, `files>=1`).

**Filas NO cubiertas en este tramo (pendientes de la B3, por este orden):**
- core_3: c3-001…019 (salvo 020…025), 026…035, 052…078 (carga: redirección, contacto accidental, alineación, obligatorios), 081…100, 102…124, 126…131, 133…143, 146, 148…164, 166…177.
- core_4: C4-039…060 (captura, persecución fuera de mesa, combate raro, terreno y combate), C4-070…153 salvo las listadas arriba.
- core_2: C2-001…019, 021…032, 034, 037, 039…050, 067…104, 126…128.
- core_5: C5-017…053, 057…071, 086…166.
- core_6: core6-001…063, 074…100, 102, 103, 108…110.
- core_7 (82 filas) y core_8 (108 filas) enteros; core_1 (NA).
- faq_core_2: F2-003…024, 026…028, 032…035, 063…085, 087, 089…094 (95 filas a medias: las cifras de valores de lanzamiento ya se comprobaron en la Fase B2).
- faq_core_3 (72 filas) y faq_core_4 (61 filas) enteros; faq_libros (200 filas) entero; b2_core (13 filas, ya contrastadas en B2).
- Las FQ1 no listadas arriba como «con lectura de código» se releyeron contra el texto pero no se sondearon una a una.

## Fase B3 (v876) — TRAMO 2 de la reverificación ciega de lo heredado de Core + FAQ

**Estado: B3 sigue [~] (no terminada).** Mismo método que el tramo 1: por bloque, leí la cláusula en `rules/core.txt` / `rules/new/faq_core.txt`, formé mi veredicto contra el código real (`rules.js`, `data.js`; sondas con el motor real en guiones aparte) ANTES de abrir `estado/codigo/nota` del TSV, y después comparé. Los bloques con datos (costes de objetos, FU de monstruos y máquinas, tablas de impactar/herir) se contrastaron además con una consulta sobre todos los perfiles u objetos.

**Honestidad sobre la profundidad.** «Leído + código» = leí el texto y localicé y leí el código que lo ejecuta (o lo sondeé con el motor); «leído + datos» = texto contra `data.js`/`ITEMS`; «leído + pruebas» = texto leído y comportamiento cubierto por pruebas del arnés que ya existían, sin releer yo el código línea a línea. Las filas son por bloques contiguos (como en el tramo 1), no una a una con sonda propia.

| Fichero / bloque | Filas | Profundidad | Discrepancias con el veredicto previo (OK) |
|---|---|---|---|
| core_3 c3-001…019 (duración de hechizos, Permanece en juego, Mago y armadura) | 19 | leído + código | 0 |
| core_3 c3-026…113 (regla de 1", cargas, reacciones, movimiento de carga, redirigir, contacto accidental, huida, ceder terreno, terreno) | 88 | leído + código (doChargeG, runAway, pushAway, chargeTargets, rallyTest) | 4 (c3-052, c3-053, c3-107, c3-165) |
| core_3 c3-114…143 (disparo: quién, LDV, modificadores, 7+, herir, salvaciones) | 30 | leído + código (shootCheck, hitRoll, woundNeed) | 0 |
| core_3 c3-146, 148…177 (pánico por disparo, magia en disparo, colina, combate: fila de combate, apoyo, Iniciativa, división de ataques) | 31 | leído + código parcial | (c3-165 contada arriba) |
| core_4 C4-039, 054…060 (persecución a huido, terreno en combate) | 8 | leído + código | 0 |
| core_4 C4-071…093, 101/102, 105…146, 149…153 (reglas especiales universales: Emboscadores…Giro rápido, Escaramuzadores) | 62 (sin las 10 ya hechas en el tramo 1) | leído; código leído en unas 35 (Contracarga, Disparar y huir, Evasivo, Zancada veloz, Etéreo, Volar, Moverse a través de cobertura, Movimiento de reserva, Timmm-berrr, Banda de guerra, Arrastrado, Aparatoso, Ponderoso/Disparo rápido); el resto leído + pruebas | 4 (C4-081, C4-090, C4-112, C4-133) |
| core_8-052…106 (objetos: armas, armaduras, talismanes, estandartes, pociones, pergaminos) | 55 | leído + datos (39 costes contra `ITEMS`: 39/39; 13 armas con sus modificadores) | 0 |
| faq_core_3 FAQ #27, 28, 30, 31, 33, 37, 52, 53, 55 | 9 | leído + código | (0 nuevas; #55 depende de la corrección de Moverse a través de cobertura) |
| **Total tramo 2** | **302** | | **8 filas PARCIAL** |

Precisión real medida en lo cubierto del tramo 2: **294/302 = 97,4 %** (solo OK) y **98,7 %** ponderado (PARCIAL = 0,5). Acumulado tramos 1+2: **475/492 = 96,5 %** (solo OK) y **98,2 %** ponderado. Siguen sin extrapolarse al total: lo no cubierto no tiene veredicto ciego.

**Defectos hallados (todos con fuente) y corregidos (tests 231, v876):**
1. **Cargar a través de terreno (Core p.128, p.169, p.170, p.174; c3-052, C4-090, C4-081, C4-112).** `pathInForest` se aplicaba a todos: un volador (Harpías, Águilas…) cargaba a través de un bosque con −1 M y descartando el dado más alto, aunque Volar (X) dice «sin penalización»; el Etéreo sufría −1 M al mover/cargar, Terreno peligroso y Alterada (Core p.169: «todo terreno es terreno abierto para el movimiento»); y Moverse a través de cobertura perdía 1" de M al cargar (la regla solo exime de «modificadores al Movimiento»: el dado más alto se sigue descartando). Nuevos `chargeTerr` y `mcAll`; `previewMove`, `terrainEffects`, `terrainDisrupted` y la huida (`pushAway`) también eximen al Etéreo.
2. **Zancada veloz al huir (FAQ Core p.176; C4-133).** La FAQ dice que la unidad «may choose to apply a +D6 modifier» a la tirada de Carga, Huida o Persecución; carga y persecución ya preguntaban, pero la huida (y el seguir huyendo en Movimientos obligatorios) lo sumaba siempre. Ahora `swiftFlee` abre un popup en el momento (la IA, con su decisor aprendido `ask:swf`); importa porque cuanto más lejos huye, más cerca del borde (si lo cruza, se destruye).
3. **Iniciativa de carga (Core p.146 y p.124; c3-165).** Se contaba la distancia recta declarada, no la pulgada completa MOVIDA (con rueda cuenta la del modelo exterior). Ahora `chargeDist = max(recta, min(recorrido real, alcance de carga))`.

**Notas honestas / no se cambia:**
- Rueda de carga y centro de la trayectoria: la distancia movida se mide centro a centro más el arco de la rueda (misma cuenta con la que el motor decide si la carga llega); no es una medición física modelo a modelo.
- `pathInForest` sigue mirando el segmento entre centros, no «cualquier parte de la unidad» (Core p.128 dice «any part of the unit»): una unidad ancha que roza el terreno sin que lo cruce su eje no sufre la penalización. Sin cambiar: haría falta barrer la huella entera por la ruta y la rueda (límite de motor; lo recojo para la fase F).
- Impetuoso/Frenesí (cargas obligadas) no pueden redirigir la carga (`!forced`): el Core no lo prohíbe pero tampoco define a quién se carga; se deja.
- Se borraron por error dos guiones de sondeo sin referencias del arnés (`rules/verif/auto/behavior/_p2.mjs`, `_p5.mjs`); no formaban parte de ninguna prueba.

**Filas NO cubiertas hasta ahora (pendientes de la B3, por este orden):**
- core_2: C2-001…019, 021…032, 034, 037, 039…050, 067…104, 126…128 (los hechizos C2-083…106 se releyeron en texto pero sin sonda propia: no cuentan).
- core_4: C4-040…053 (persecución contra nuevas unidades, hechizos de asalto, plantillas, perfil dividido, característica 0), C4-070, 094 (Carga furiosa), 095 (Odio), 097 (Howdah), 098 (Ignora cobertura), 099 (Inmune a la psicología), 147 (Coherencia), 148 (Escaramuzadores sin bonificación de filas).
- core_5: C5-017…053, 057…071, 086…166.
- core_6: core6-001…063, 074…100, 102, 103, 108…110.
- core_7 (82 filas) entero; core_8-001…051 (hechizos: CV, alcance y 56 hechizos ya contrastados en B2 solo en coste/CV/alcance; efectos sin releer).
- faq_core_2: F2-003…024, 026…028, 032…035, 063…085, 087, 089…094; faq_core_3 salvo las 9 anteriores (63 filas); faq_core_4 (61 filas); faq_libros (200 filas); b2_core (13, ya contrastadas en B2).
- FQ1 no listadas arriba como «con lectura de código» del tramo 1.

## Fase B3 (v877) — TRAMO 3 (parcial) de la reverificación ciega

**Estado: B3 sigue [~].** No se alcanzó el objetivo de 300 filas: el trabajo se concentró en sondear el motor real (acciones públicas, no estado construido) y en dos defectos con fuente. Cobertura con veredicto ciego propio y lectura de código: core_2 (magia y pruebas de característica, pp.90-111, sin sondas propias en los hechizos individuales C2-083…106), core_4 C4-040…053, core_5 C5-017…053 y 057…071 (tipos de tropa, pp.191-199), más lectura de armas (C5-145…157, solo datos de `W`) y de escenarios. No cuento filas por bloque que no sondeé.

**Discrepancias con el veredicto previo (OK):** 3 filas (C5-017, C5-019, C5-029), todas corregidas (tests 232):
1. `joinCheck` bloqueaba en bloque a monstruos con `isMonster` (incluye monInf/monCav): la regla Torpe era inalcanzable y personajes a pie no podían unirse a infantería monstruosa. (El arnés usaba `join()` que se salta `joinCheck`, y por eso no se vio; ahora la prueba pasa por `joinCheck`.)
2. `loneProtected` consideraba protectores a los enjambres (Core p.191: Insignificante).

**Precisión de este tramo:** la medición no es extrapolable por la cobertura parcial; sobre las ≈115 filas con lectura de código, 3 discrepancias: ≈97 %. Acumulado 1+2+3 (aprox. 607 filas): ≈96,7 % solo OK. Cifra aproximada porque no registré el recuento fila a fila de este tramo.

**Notas honestas:** no se arregló `pathInForest` (huella entera, Core p.128): sigue en la fase F; `vortexClear` discretiza la búsqueda; texto de Gisoreux sin corregir; fila de Última Resistencia ronda 5: decisión documentada.

**Pendientes exactos:** core_2 todo lo no citado arriba como leído (en especial C2-083…106 con sondas y C2-126…128); core_4 C4-070, 094, 095, 097, 098, 099, 147, 148; core_5 C5-086…166 (salvo datos de armas leídos); core_6 entero (core6-001…063, 074…100, 102, 103, 108…110); core_7 entero salvo la regla de unirse a unidades; core_8 001…051; faq_core_2 F2-003…024, 026…028, 032…035, 063…085, 087, 089…094; faq_core_3 (63 filas); faq_core_4 (61); faq_libros (200); b2_core (13).


## Fase B3 (v878) — tramo 4 (cobertura; sin contador por fila exacto)

**Método:** por bloque, lectura de la cláusula en core.txt / new/faq_core.txt, localización del código (rules.js, data.js, geom.js) y veredicto propio antes de mirar el TSV; sondas con el arnés solo cuando el código no bastaba. Profundidad honesta: «texto + código/datos» en las filas citadas abajo; el resto, resumen + localización. No se llevó contador por fila: no se afirma una cifra exacta de filas cubiertas.

**Defectos (PARCIAL) hallados y corregidos (4):**
- Proximidad (Core p.272): la distancia a Monolito/Monumento/Piedra de manada se medía con hipotenusa − semiancho; ahora huella real (`polyDist`). También `herdNear` y la psicología de manada.
- Colocación de terreno (b2-011): faltaba la separación de 12" entre elementos de terreno en `genTerrain` (mesa ≥72").
- Volar (X) (Core p.170): los voladores ignoraban los efectos si acababan el movimiento en terreno; ahora sufren peligroso (chequeo) y Alterada (≥25 % en bosque/pantano); pasar por encima no cuesta nada. `terrainDisrupted` ya solo exime a Etéreo.

**Pruebas:** tests/233_v878_recuento_B3_t4.mjs (6). Arnés 2149/2149.

**Pendientes exactos (no cubiertos a nivel de código en este tramo):** core_6 074…110 (detalle), core_7 completo salvo 019/020, core_8 001…051, faq_core_2 063…094, faq_core_3 (63), faq_core_4 (61), faq_libros (200), b2_core salvo b2-011, core_2 C2-083…106 y C2-126…128, core_4 C4-070/094/095/097/098/099/147/148, core_5 C5-086…166 salvo armas. Notas del TSV obsoletas (core6-056…063, core_7-019/020, b2-011, Volar) sin actualizar.

## Fase B3 (v879) — tramo 5: FAQ pendientes
Veredictos ciegos en `rules/recuento/b3_t5_veredictos.tsv` (377 filas: faq_core_2 59, faq_core_3 61, faq_core_4 59, faq_libros 198).
**Contadores exactos:** OK 240 (de ellas 6 con discrepancia contra el TSV previo), OK_GREP 112 (solo existencia de la mecánica/dato por búsqueda, comportamiento no sondeado), AUSENTE 3 (F2-083, FC4-19, F59; los tres corregidos), NA 9, SIN_VERIFICAR 13 (faq_libros C10, C11, C21, C25, Q09, R10, R11, R20, R35, R38, R41, RQ11, RQ16: NO cuentan como OK). Discrepancias contra el TSV: 11 (3 defectos + 8 de clasificación NA/OK). Filas decididas: 364 de 377 (96,6 %); precisión del TSV previo sobre las decididas: 353/364 = 97,0 %.
**Profundidad honesta:** faq_core_2/3 y faq_core_4 por lectura de código (sin sondeo salvo los 3 defectos); faq_libros: datos con consulta masiva sobre data.js (OK) y el resto por búsqueda de la mecánica (OK_GREP). Las 13 SIN_VERIFICAR quedan pendientes.
**Defectos corregidos (3):** Torrente de Duendes sin impactos al atravesarlo; Refuerzos sin límite 2×M; ¡Cuidado, señor! ignorado por ataques a modelo concreto (la elección del modelo sigue siendo automática: personaje de más puntos; sin popup).
**Pruebas:** tests/234_v879_recuento_B3_t5.mjs (4). Arnés 2153/2153.

## Fase B3 (v880) — tramo 6
Alcance: core_6 (95 filas; ya hechas 064-073, 101, 104-107), core_7 (78 filas; ya hechas 019/020) y las 13 SIN_VERIFICAR de faq_libros. Veredictos: `rules/recuento/b3_t6_veredictos.tsv` (186 filas).
**Contadores exactos:** OK 7, OK_GREP 146 (solo existencia/lectura de la referencia, comportamiento no sondeado), NA 33, SIN_FUENTE 0, PARCIAL 0, AUSENTE 0; discrepancias con el TSV previo: 5 (core_7-048/049/055/056 y C25).
**Profundidad honesta:** los veredictos OK_GREP no son lectura completa del código de cada regla; la lectura profunda se centró en los defectos hallados. core_7 062-080 (hechizos de Reinos de la Magia/Magia de Batalla) quedan en OK_GREP.
**Defectos corregidos (4):** modelo objetivo automático (popup + decisor IA), Baliza celestial ±1, Atrincheramiento automático, tablas de batallas enlazadas sin mostrar antes de tirar.
**Límite conocido:** core6-030 (colocación alterna de terreno) es recomendación de mesa, no modelada como flujo.
**Pruebas:** tests/235_v880_recuento_B3_t6.mjs (4).

## Fase B3 (v881) — tramo 7, lectura profunda
Registro en `rules/recuento/b3_t7_veredictos.tsv`: 145 filas (108 OK con archivo:línea, 35 OK_GREP, 2 DEFECTO). Corregidos: modal de nominaciones previas (Atrincheramiento) y Runa de Vacilación en persecución trasera; ordinales en `pnOpts`. Pendientes exactos en `COLA_AUDITORIA.md`.

## Fase B3 (v882) — tramo 8 (B3 sigue abierta)
Veredictos ciegos con cita de código en `rules/recuento/b3_t8_veredictos.tsv`: 82 filas faq_libros (71 OK, 9 DEFECTO corregidos con prueba ejecutable en tests/237, 2 PARCIAL). Defectos: C18, F28, Q01, Q03, Q19, R17/RQ15, R19, R28, RQ10 (más R03 PARCIAL). SIN_FUENTE: 0.
Pendiente exacto: faq_libros RQ12, RQ17-RQ25, RQ27-RQ30; core6-001…110; core_7-004…057/060; core_5 C5-086…087, 089…090, 092…094, 096…112, 114…117, 119…121, 125…126, 128…135, 137…139, 141…145, 151, 153…157, 160…163; core_8 OK_GREP (011-013, 015-024, 029, 031-036, 038, 039, 041-043, 045, 047, 049-051); C4-070. La precisión ciega global no se calcula hasta cerrar B3.

## Fase B3 (v883) — tramo 9 (B3 sigue abierta)

| Grupo | Filas | OK | PARCIAL | DEFECTO (corregido) | NA | AUSENTE | SIN_FUENTE |
|---|---|---|---|---|---|---|---|
| faq_libros RQ12, RQ17-RQ25, RQ27-RQ30 | 14 | 12 | 0 | 2 | 0 | 0 | 0 |
| core6-001…110 | 110 | 101 | 1 | 4 | 4 | 0 | 0 |
| core_7-004…057 y 060 | 55 | 24 | 11 | 1 | 19 | 0 | 0 |
| core_8 (011-013, 015-024, 029, 031-036, 038, 039, 041-043, 045, 047, 049-051) | 30 | 21 | 9 | 0 | 0 | 0 | 0 |
| **Total** | **209** | **158** | **21** | **7** | **23** | 0 | 0 |

(Los 10 defectos corregidos incluyen 3 que afectan a varias filas o a filas fuera de la lista: Ráfaga, Disrupted, Ruptura.)

No leído / no cerrado en este tramo:
- core_5 C5-086…087, 089…090, 092…094, 096…112, 114…117, 119…121, 125…126, 128…135, 137…139, 141…145, 151, 153…157, 160…163: sin tocar.
- C4-070: sin tocar. Repaso con file:line de C20, RQ01-RQ09, RQ13, RQ14, RQ26: sin hacer.
- PARCIAL core_7: 014, 015, 017, 027, 035, 036, 037, 044, 050, 051, 057 (texto leído, código solo por ancla heredada).
- PARCIAL core_8: 018, 024, 035, 039, 045, 047, 049, 050, 051 (VL y cifras comprobados en data.js; mecánica del efecto no releída). Las filas OK de core_8 se comprobaron contra data.js (VL, alcance, tipo, cifras) y contra la existencia del efecto en rules.js, no contra una relectura de cada efecto.
- PARCIAL core6-030 (colocación alterna de terreno no modelada). core6-091, 096, 099, 100, 109 leídas con menos profundidad.

## Fase B3 (v884) — tramo 10
| Bloque | Filas | Estado |
|---|---|---|
| core_5 prioridad 1 | 59 | 56 OK, 3 PARCIAL (C5-109, 114: mover por las filas no modelado; C5-133: arma propia del campeón sin elección separada) |
| Corregidas con código | 10 mecánicas | ver VERIFICACION v884 |
- Honestidad: en unas 40 filas OK de core_5 la evidencia del TSV es por función (no file:line re-medido tras las ediciones); sin prueba propia salvo las 3 de tests/239.
- core_7 014 corregida (Torre solitaria); 015, 017, 027 OK (rules.js ~1909/1951, main.js:1079, main.js ~712-760). core_7 035 solo parcialmente releída (rules.js:9518 Riquezas perdidas, 9491 cuartos).
- NO LEÍDO / PENDIENTE: C4-070; core_7 035 (completar), 036, 037, 044, 050, 051, 057; core_8 018, 024, 035, 039, 045, 047, 049, 050, 051; core6-030 (colocación alterna de terreno, no implementada) y relectura de core6-091, 096, 099, 100, 109; repaso file:line de C20, RQ01-RQ09, RQ13, RQ14, RQ26; prueba Playwright de popups del tramo 9 (capturas shots/v883): no hecha.

## Fase B3 (v885) — tramo 11
| Bloque | Filas | Resultado |
|---|---|---|
| C4-070, core_7 (7), core_8 (9) | 17 | 13 OK, 4 DEFECTO corregidos (C4-070, core_7-037, core_8-024, 045) |
| core_5 PARCIAL (109, 114, 133) | 3 | 3 OK tras implementar |
| core6-030, 091, 096, 099, 100, 109 | 6 | 3 OK, 3 DEFECTO/AUSENTE corregidos (030, 096, 109) |
| C20 + RQ01-09, 13, 14, 26 | 13 | 11 OK, 2 DEFECTO corregidos (RQ01, RQ02) |
| core_5 re-medidas con file:line | 41 | 41 OK (5 con evidencia parcial) |
- Total tramo: 80 filas, 71 OK, 9 DEFECTO corregidos.
- Acumulado B3 (tramos 5-11, último veredicto por id): 762 filas únicas: 661 OK, 14 OK_GREP, 38 NA, 27 DEFECTO corregidos, 6 PARCIAL, 3 AUSENTE, 13 SIN_VERIFICAR. Precisión ciega bruta (OK de primera lectura) no calculable con rigor porque los tramos antiguos mezclan OK_GREP y relecturas; 27 defectos sobre 762 filas = 3,5 % de defectos hallados al releer.
- No leído / no cerrado: filas Core+FAQ de core_1…4 y faq_* no incluidas en los TSV b3 (≈1277 filas de origen frente a 762 únicas); 14 OK_GREP, 13 SIN_VERIFICAR, 6 PARCIAL y 3 AUSENTE de tramos previos; punto 7 de navegador incompleto (ver VERIFICACION v885). Colocación alterna: la IA elige por muestreo legal, no por decisor aprendido (el editor previo a la partida no lo ofrece).

## Fase B3 (v886) — tramo 12 (final) y TABLA FINAL
- Tramo 12: `recuento/b3_t12_veredictos.tsv` (34 filas): resueltas todas las SIN_VERIFICAR (C10, C11, C21, C25, Q09, R10, R11, R20, R35, R38, R41, RQ11, RQ16), las 2 PARCIAL (Q19, R03), C5-089/090/092/106/128/157 con file:line, y 7 filas de core_7/core_8/C5. 1 DEFECTO corregido (R10: Corcel del Caos para Exaltado, Aspirante, Señor Hechicero y Hechicero Exaltado, RH p.58-59). Además, defecto del motor hallado en navegador: Esquivar no se ofrecía cuando el perseguidor ya estaba trabado con el personaje (movePursuer0, rules.js ~8541).
- Ventanas nuevas de creación: tirada D6 de reservas del Encuentro y par D6 de Líneas de batalla muestran su tabla/aviso antes de tirar (rules.js createGame:12-15, SITE).
- Navegador (393x852, shots/v885): Esquivar (c_esquivar_00), «Elegir al disparar» (d_*), aviso D3 de reservas (e_reservas_d3_0), D6 de reservas en creación (f_*), Moverse por las filas (g_*), Batalla campal D6 (h_batalla_campal_d6), colocación alterna de terreno (i_terreno_alterno_*). Dados controlados con una copia parcheada de dist/artifact.html para Esquivar y reservas; la tirada de colocación alterna y la de batalla campal usan Math.random y se comprobaron con la tirada que salió (no forzada).

### TABLA FINAL B3 (tramos 5-12, último veredicto por id, ids normalizados sin prefijo de fichero)
| Clase | Filas únicas | % de 736 |
|---|---|---|
| OK (con file:line o dato de data.js) | 670 | 91,0 |
| DEFECTO (hallado al releer y corregido) | 28 | 3,8 |
| NA (no aplicable al motor) | 38 | 5,2 |
| OK_GREP / SIN_VERIFICAR / PARCIAL / AUSENTE | 0 | 0 |
| **Total** | **736** | 100 |
- Denominador: 736 ids únicos (764 filas con duplicados de prefijo `faq_libros:`/bare entre tramos). Filas de origen heredadas: 1450 (core_1…8 + faq_core_1…4 + faq_libros); 714 no tienen veredicto ciego B3.
- Por qué 714 sin veredicto ciego: B3 se concentró en lo que B2 dejó sin evidencia file:line, con evidencia por función, discrepancia o filas de mecánica compleja (core_5/6/7/8, faq_libros); el resto de core_1…4 y faq_core_* mantiene el veredicto heredado de B2 (OK con referencia de código), sin relectura ciega. No es una verificación independiente.
- Calidad de la evidencia de las 670 OK: 592 con file:line, 65 por consulta masiva a data.js (cifras de datos, sin leer mecánica) y 13 con evidencia no localizable por patrón.
- Precisión ciega: 28 defectos en 698 filas evaluables (736 menos 38 NA) = 4,0 % hallados al releer (IC 95 % de Wilson 2,8-5,7 %); es decir, el veredicto previo era correcto en ~96 % (94,3-97,2 %) de lo releído. Sesgo: la muestra no es aleatoria (se priorizaron filas sospechosas), así que NO se extrapola a las 714 sin releer; para esas, con el mismo ratio, cabría esperar del orden de 20-40 defectos latentes no descubiertos.
- No resuelto / documentado como límite: bloque `blast3` de rules.js (~6035) código muerto sin ruta que lo active; IA de colocación alterna de terreno con el decisor aprendido no viable (el editor corre antes de crear la partida, no hay estado sobre el que simular); la tirada D6 «Batalla campal» (#sScnP) sí muestra tabla y número; el D6 de Battle March (#sScnD6) tenía solo un aviso (toast) y ahora abre popup con tabla y número (main.js ~1112; no probado en navegador, solo cargado sin errores).

## Fase C1 (v887) — Enanos del Caos Legacy (leg_chaosdwarfs.txt)
**Estado: C sigue [~]. De los tres libros del tramo C1 solo se terminó UNO (Enanos del Caos); Demonios del Caos y Elfos Oscuros NO se han leído.**
- Método: leí `new/leg_chaosdwarfs.txt` entero (931 líneas), formé veredicto contra el código real y solo después abrí `recuento2/leg_chaosdwarfs.tsv` (266 filas heredadas, muchas con notas v732 obsoletas). Mi inventario agrupa por unidad/regla (141 cláusulas) y no coincide fila a fila con las 266. Comprobaciones ejecutadas: perfiles/puntos/mín. de 13 unidades contra el libro por script; `unitCost` de 18 combinaciones de opciones/campeón/estandarte/músico (todas iguales al cálculo del libro); `armyIssues` para límites por 1.000 pts y portaestandarte.
- Tabla (141 cláusulas): OK 121, DEFECTO (corregido) 20, PARCIAL 0, AUSENTE 0, NA 0, SIN_FUENTE 0. Pendientes: 0 en este libro.
- Discrepancias con lo heredado: el heredado marcaba PARCIAL «Taur'ruk tt char», «Cargador ogro», «Carriage Hauler», «viales ilimitados», «Lammasu del Forjademonios sin Vuelo» y «base del Deathshrieker»; las tres primeras eran defectos reales (corregidos), las demás ya estaban resueltas (viales ilimitados `cnt`, M9 de los Lammasu, base 50x75).
- Lo que NO leí / no verifiqué por efecto en el motor: las reglas de Core que el libro solo asigna (Levies, Warband, Horde, Skirmishers, Fast Cavalry, Fire & Flee, Drilled, Veteran, Shieldwall, Regimental, Detachment, Large Target, Stomp, Terror, Fear, Flaming…) están comprobadas solo como ASIGNACIÓN al perfil (su efecto pertenece a la auditoría de Core); la Orden de Orcos Negros y el Hellcannon aliados (perfil de otros libros); `cd_blunderbuss`, `cd_hailshot`, `cd_centaurs`, `cd_manburner`, `cd_taurus` son entradas antiguas ocultas (`list '_none'`) sin migración, no ofrecidas en el editor.
- Opciones del jugador (popup en el momento): Pergamino de Atadura (nuevo), Blood of Hashut (ya existente), Destrucción desmedida (ya existente). Automáticas con aviso: Cuerpo ardiente (announce), Recarga lenta y tirada Darkforged (tabla antes de tirar).
- Tests: `tests/242_v887_recuento_C1.mjs`.


## Fase B4 (v888): recuento ciego por fila de lo heredado sin veredicto

Veredictos en `recuento/b4_veredictos.tsv` (702 ids de `b4_pendientes_ids.txt` + 41 filas-resumen heredadas «TOTAL…», registradas como NA). Método: texto de la fuente primero, después el código real; no se miró el estado/nota heredados (salvo un vistazo accidental a F2-042…062, con veredicto formado sobre el código).

| Fichero | Filas | OK | DEFECTO (corregido) | PARCIAL | AUSENTE | NA | SIN_FUENTE |
|---|---|---|---|---|---|---|---|
| core_1 | 7 | 0 | 0 | 0 | 0 | 7 | 0 |
| core_2 | 139 | 133 | 0 | 1 | 0 | 5 | 0 |
| core_3 | 178 | 174 | 0 | 2 | 0 | 2 | 0 |
| core_4 | 151 | 142 | 4 | 3 | 0 | 2 | 0 |
| core_5 | 82 | 81 | 0 | 0 | 0 | 1 | 0 |
| core_6 | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| core_7 | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| core_8 | 56 | 55 | 0 | 0 | 0 | 1 | 0 |
| faq_core_1 | 82 | 81 | 0 | 0 | 0 | 1 | 0 |
| faq_core_2 | 34 | 31 | 1 | 0 | 0 | 2 | 0 |
| faq_core_3 | 10 | 9 | 0 | 0 | 0 | 1 | 0 |
| faq_core_4 | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| faq_libros | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| Total | 743 | 706 | 5 | 6 | 0 | 26 | 0 |

(Los DEFECTO se reclasificaron tras corregirlos: C4-088, C4-138, F2-042 y los de Impetuoso/Disparar y huir/tope de F.)

PARCIAL abiertos (no cerrados, límites): C2-070 (paso al frente en la fase de Disparo), c3-069 (contacto accidental fuera de cargas, p.131), c3-154 (muerte instantánea según cada fuente), C4-027 (unidad rodeada no cede terreno), C4-045 (persecución contra combate sin resolver), C4-049 (unidad sin contacto posible sale del combate al final del turno).

No leído / limitación: muchas evidencias se escribieron a partir de anclas de grep y relectura del tramo, no leyendo cada línea completa; las filas-resumen son NA. No se hizo captura Playwright (no hay popup nuevo salvo el de contención de Impetuoso, con prueba de motor).


## Fase B4b (v889): 6 PARCIAL de B4, captura de popups y auditoría de calidad de B4

Veredictos de esta fase en `recuento/b4b_veredictos.tsv` (columna `origen`: `parcial` = 7 filas de la parte 1; `muestra` = 160 filas de la auditoría; `relectura` = 18 filas de core_2 releídas por activar la regla «un fichero con 3 fallos»). Los veredictos corregidos se trasladaron además a `recuento/b4_veredictos.tsv` (nota «v889 …» con el veredicto anterior).

### Parte 1 — los 6 PARCIAL de B4 (todos cerrados)

| Id | Resultado | Qué se hizo |
|---|---|---|
| C2-070 | DEFECTO corregido | Paso al frente en la fase de Disparo (Core p.146): las bajas sufridas antes de disparar en esa fase se descuentan de los tiradores (`stLost` en `resolveShot0`) |
| c3-069 | OK | Contacto accidental fuera de cargas (Core p.131): ya cubierto por la rama de choque con la unidad que huía (movimiento termina y no reforma) |
| c3-154 | DEFECTO corregido | Muerte instantánea según cada fuente: Tragar entero del Ghorgon implementado (acción `swallow`, tabla de Iniciativa antes de tirar, baja de un modelo entero sin salvaciones, el Ghorgon recupera 1 Herida; una vez por turno; IA y botón) |
| C4-027 | DEFECTO corregido | Ceder terreno: 2" directamente lejos de todos los enemigos (`giveDir`); unidad rodeada (no puede romper contacto con todos) no se mueve, aviso «Unidad rodeada» y sigue trabada |
| C4-045 | DEFECTO corregido | Persecución contra un combate pendiente: el perseguidor se une a ese combate como cargador (Core p.157) |
| C4-049 | OK (con refuerzo) | «No More Foes» / contacto imposible: `nmf` en `shrinkClose` y `finishG` |

Otros defectos hallados por el camino (también corregidos con prueba): C4-026 (empuje de ceder terreno), C2-126 (pergamino de disipación contra hechizo ligado, Core p.109), C2-020 (un dado no se repite más de una vez: impactar en combate y disparo, herir y salvación; Core p.94).

### Parte 2 — captura Playwright (393x852, `shots/v887/`)

Guion `/tmp/v889_pw.js` (estados generados desde el motor con `/tmp/claude-0/b4b/v889_states.mjs`; dados con cola `window.__DC`). Resultado en `shots/v887/*.txt` (secuencia de popups) y `*.png`:

- **Persecución antes de la huida** (`pursuit_*`, `impet_*`): orden observado: Prueba de Rotura → «Persecución» (Contenerse / Perseguir) → «Huida» → «Persecución» (tirada de 2D6). El popup de Contención llega ANTES de la tirada de huida.
- **Impetuoso se puede contener** (`impet_05.png`): la unidad Impetuosa (Orcos) recibe el popup con «Contenerse (test de Liderazgo)».
- **Disparar y huir solo a distancia >= M** (`ffNear_00.png` a 2,1" no la ofrece; `ffFar_00.png` a 6,6" sí). Se usó modo `hot` (dos humanos) para que el defensor reciba el popup; en modo `ai` la reacción del rival la decide el decisor aprendido.
- **Unidad rodeada** (`surr_12.png`, `surr_13.png`): aviso previo «Unidad rodeada» y efecto automático con OK.
- **Tragar entero** (`swallow_00.png`…): tabla de Iniciativa antes de la tirada, tirada con aviso y efecto automático.
- Texto corregido al revisar la captura: el popup de contención decía «el enemigo huye» aunque el rival podía ceder terreno o retroceder; ahora dice «perderá el contacto (huye, retrocede en buen orden o cede terreno)».
- Imposibles: ninguno de los casos pedidos quedó sin captura; no se capturó Frenesí (no puede contenerse: no hay popup).

### Parte 3 — auditoría de calidad de B4

Muestra reproducible: semilla 20261130, `/tmp/claude-0/b4b/sample.py` (reparto proporcional por fichero con restos mayores sobre las 706 filas OK de B4, baraja por fichero con `random.Random(20261130)`; la de 160 contiene la de 80). Para CADA fila: texto de la fuente primero y después el código real (no el ancla ni la nota previa).

| Muestra | Filas | OK | DEFECTO | PARCIAL | Tasa de fallo | IC 95 % de Wilson |
|---|---|---|---|---|---|---|
| Primera (80) | 80 | 74 | 5 | 1 | 7,5 % (6/80) | 3,5 – 15,4 % |
| Ampliada (160) | 160 | 152 | 6 | 2 | 5,0 % (8/160) | 2,6 – 9,6 % |

Por fichero (160): core_2 27 OK / 2 DEFECTO / 1 PARCIAL (de 30); core_3 38/1/1 (de 40); core_4 30/2/0 (de 32); core_5 17/1/0 (de 18); core_8 13/0/0; faq_core_1 18/0/0; faq_core_2 7/0/0; faq_core_3 2/0/0.

Con 80 filas la tasa superó el 5 % y se amplió a 160 (5,0 %, no superior); en la ampliación core_2 llegó a 3 fallos (C2-126, C2-020, C2-032), con lo que se releyó core_2: 18 de las 103 filas OK restantes (mecánicas), sin fallos nuevos. Defectos y parciales de la muestra: C2-126, C2-020 (core_2), c3-140 (cadena de repeticiones en la salvación), c3-177 PARCIAL (bajas en exceso y ataques de apoyo), C2-032 PARCIAL (Fuerza/Heridas a 0), C4-026, C4-085 (aviso de Miedo en combate con Ld base en vez de fearLd), C5-034 (Ruedas herradas: D3 Heridas solo con un 1 natural). Corregidos con prueba: todos menos los dos PARCIAL (documentados, pendientes).

Pruebas nuevas: `tests/244_v889_b4b.mjs` (13): paso al frente, Tragar entero, ceder terreno (normal, rodeada, diagonal), persecución a combate pendiente, pergamino/ligado, un dado una repetición (combate, disparo, herir, salvación), Ruedas herradas, aviso de Miedo.

### Tabla final B3 + B4 (denominador 1450 filas heredadas de Core+FAQ)

Cada fila cuenta una vez; si tiene veredicto de B4 manda el de B4 (más reciente), si no el de B3.

| Fichero | Filas | OK | OK_GREP | DEFECTO (corregido) | PARCIAL | AUSENTE | SIN_VERIFICAR | NA | Sin veredicto | veredicto de B3 | veredicto de B4 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| core_1 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 0 | 7 |
| core_2 | 139 | 130 | 0 | 3 | 1 | 0 | 0 | 5 | 0 | 0 | 139 |
| core_3 | 178 | 173 | 0 | 2 | 1 | 0 | 0 | 2 | 0 | 0 | 178 |
| core_4 | 154 | 143 | 0 | 8 | 0 | 0 | 0 | 2 | 1 | 2 | 151 |
| core_5 | 165 | 158 | 1 | 1 | 0 | 0 | 0 | 1 | 4 | 79 | 82 |
| core_6 | 111 | 101 | 0 | 4 | 1 | 0 | 0 | 5 | 0 | 110 | 1 |
| core_7 | 81 | 43 | 0 | 1 | 11 | 0 | 0 | 26 | 0 | 80 | 1 |
| core_8 | 107 | 73 | 33 | 0 | 0 | 0 | 0 | 1 | 0 | 51 | 56 |
| faq_core_1 | 83 | 81 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 82 |
| faq_core_2 | 95 | 89 | 0 | 1 | 0 | 1 | 0 | 2 | 2 | 59 | 34 |
| faq_core_3 | 71 | 70 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 61 | 10 |
| faq_core_4 | 60 | 55 | 0 | 0 | 0 | 1 | 0 | 4 | 0 | 59 | 1 |
| faq_libros | 199 | 167 | 10 | 14 | 0 | 1 | 0 | 7 | 0 | 198 | 1 |
| **Total** | **1450** | **1283** | **44** | **34** | **14** | **3** | **0** | **64** | **8** | **699** | **743** |


- «OK» incluye lo que B3 llamó OK; «OK_GREP» (44) = OK con evidencia solo por función/ancla. DEFECTO = hallados al releer y corregidos (34 en total entre B3 y B4). PARCIAL 14: 11 de core_7 (escenarios/campaña, B3), 1 de core_2 (C2-032), 1 de core_3 (c3-177), 1 de core_6 (B3).
- Sin veredicto ciego de ninguna fase (8): C4-133, C5-001, C5-005, C5-009, C5-010, FQ1-070, F2-001, F2-002 (los tres últimos son «Dead or Fled» p.286, duplicados).
- Lo que sigue sin verificación independiente: el veredicto de los implementadores de las filas no muestreadas de B4 (530 de las 700 OK de B4: 700 menos 152 de la muestra y 18 releídas) y de B3-OK no releídas; el 5,0 % (IC 2,6-9,6 %) se extrapola a ellas como tasa de error esperada (≈ 27 filas, 14-51) con muestreo estratificado proporcional, no ponderado por riesgo. core_2 tiene 85 filas OK sin releer (las definicionales/datos), por activar la regla de 3 fallos.

## Fase B4c (v890)

Cierra lo pendiente de B4b. Veredictos por fila en `rules/recuento/b4c_veredictos.tsv` (196 filas: 187 OK, 9 DEFECTO; cada una con file:line real, sin «OK por grep»). Método ciego: veredicto desde el texto (core_rulebook.txt / faq_core.txt) antes de mirar notas previas.

### Defectos hallados y corregidos (9)

| Id | Defecto | Corrección | Prueba |
|---|---|---|---|
| c3-177 | Las bajas en exceso reducían también ataques de otras filas (Core p.149 + FAQ p.147) | solo reducen los ataques de apoyo (rules.js:6749-6751) | 245 |
| C2-032 | F, R o H a 0 no mataba al modelo (Core p.97) | `chZero`/`zeroSweep` (rules.js:2640-2641), aviso previo con OK | 245 |
| C4-133 | Rápida zancada (Swiftstride): una unidad con un modelo sin la regla la conservaba (FAQ p.176) | `swiftU` exige todos los modelos (rules.js:426) | 245 |
| C5-001 | FU de personajes montados (y unidos) mal sumada (Core p.190, p.204) | datos de 97 personajes montados con FU 1 y `usOf` (rules.js:700) | 245 |
| C5-009 | Tres carros heréticos con FU de copia equivocada | data.js | 245 |
| C5-010 | Gorger, Preyton y otras criaturas monstruosas sin FU = Heridas | data.js | 245 |
| C4-137 | Inestable (Core p.178): reparto de Heridas sobrantes | `unstableWounds` (rules.js:654) con popup «Heridas por Inestable» | 245 |
| core_8-lateral | Cualquier objeto daba Ataques mágicos al portador (Core p.337) | `magAtkI` solo armas y runas (rules.js:2416) | 245 |
| 53 (faq_core_3) | Miedo con personaje unido: FAQ p.12 | `causesFearU`/`fearUS`/`fearsFrom` (rules.js:5242-5244) | 245 |

Sin defecto: C5-005, FQ1-070, F2-001, F2-002 (OK con file:line; los tres últimos son «Dead or Fled» p.286, duplicados).

### Las 85 filas OK de core_2 restantes

Releídas una a una: 85 OK, 0 defectos. Con las 18 de B4b, core_2 queda releído entero (103 de 103).

### Auditoría de calidad (semilla 20261201)

Muestra de 100 filas OK de B4 de ficheros no muestreados antes, reparto proporcional por fichero con restos mayores (`/tmp/claude-0/b4c/sample.py`): 98 OK, 2 DEFECTO (C4-137, faq_core_3 «53»). Tasa de fallo 2,0 % (2/100), IC 95 % de Wilson 0,55 – 7,0 %. Ningún fichero llegó a 3 fallos, así que no se releyó ningún fichero entero. Además se halló un defecto lateral en core_8 (magAtkI), fuera de la muestra.

### Tabla final B3 + B4 (denominador 1450)

| Fichero | Filas | OK | OK_GREP | DEFECTO (corregido) | PARCIAL | AUSENTE | NA | Sin veredicto | veredicto de B3 | veredicto de B4 |
|---|---|---|---|---|---|---|---|---|---|---|
| core_1 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 0 | 7 |
| core_2 | 139 | 130 | 0 | 4 | 0 | 0 | 5 | 0 | 0 | 139 |
| core_3 | 178 | 173 | 0 | 3 | 0 | 0 | 2 | 0 | 0 | 178 |
| core_4 | 154 | 142 | 0 | 10 | 0 | 0 | 2 | 0 | 2 | 152 |
| core_5 | 165 | 159 | 1 | 4 | 0 | 0 | 1 | 0 | 79 | 86 |
| core_6 | 111 | 101 | 0 | 4 | 1 | 0 | 5 | 0 | 110 | 1 |
| core_7 | 81 | 43 | 0 | 1 | 11 | 0 | 26 | 0 | 80 | 1 |
| core_8 | 107 | 73 | 33 | 0 | 0 | 0 | 1 | 0 | 51 | 56 |
| faq_core_1 | 83 | 82 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 83 |
| faq_core_2 | 95 | 91 | 0 | 1 | 0 | 1 | 2 | 0 | 59 | 36 |
| faq_core_3 | 71 | 69 | 0 | 1 | 0 | 0 | 1 | 0 | 61 | 10 |
| faq_core_4 | 60 | 55 | 0 | 0 | 0 | 1 | 4 | 0 | 59 | 1 |
| faq_libros | 199 | 167 | 10 | 14 | 0 | 1 | 7 | 0 | 198 | 1 |
| **Total** | **1450** | **1285** | **44** | **42** | **12** | **3** | **64** | **0** | **699** | **751** |

- DEFECTO 42 = 34 de B3/B4/B4b + 8 de B4c que son filas de la tabla (c3-177, C2-032, C4-133, C5-001, C5-009, C5-010, C4-137, «53»); el hallazgo lateral core_8-lateral no es una de las 1450 filas.
- PARCIAL 12 restantes: core_6 1 y core_7 11 (escenarios/campaña, heredados de B3, no de B4). B4 queda con 0 pendientes.
- Pruebas: `tests/245_v890_b4c.mjs` (11, ejecutan cada caso corregido y fallan al revertir). Suite completa 2245/2245.
- Capturas Playwright 393x852 de los popups nuevos (Fuerza a 0, Heridas por Inestable 4/5, 6/8, 8/8): `shots/v888/`.
- Límite: las filas OK de B4 no muestreadas siguen extrapoladas de la muestra (tasa 2,0 %, IC hasta 7,0 %).

## Fase C2 (v891)
- Libros: leg_daemons (Demonios del Caos) y leg_darkelves (Elfos Oscuros); fuentes en `rules/new/leg_daemons.txt` y `rules/new/leg_darkelves.txt` (no en `rules/`). Veredictos en `rules/recuento/c2_veredictos.tsv` (ids DD-001… y DE-001…), emitidos ANTES de abrir `rules/recuento2/`.
- Resultado: 100 veredictos (Demonios 54: 14 DEFECTO corregidos, 40 OK; Elfos Oscuros 46: 14 DEFECTO corregidos, 32 OK); 0 PARCIAL pendientes. Los 12 DEFECTO de «tamaño de unidad» de Elfos Oscuros se agrupan en un solo fallo de causa.
- Defectos de Demonios: Machacasangre sin los ataques del Juggernaut (3 en vez de 9); tipo de tropa de Sanguinarios (pesada), Chillones (bestias de guerra), Hellflayer y Carro de Buscadores (carro ligero) y FU del Cañón de Calaveras (carro pesado, 5); Ataques mágicos ausentes en los carros; Orden cerrado del Carro Buscador Exaltado; Carro Ardiente de tamaño 1; Tótem de Derramamiento por Alineación (Furias, Moledor, Príncipe de Khorne); Emboscadores/Vanguardia de los Sabuesos con cupo común; 0-1 Heraldo por unidad contando Furias/Moledor alineados; Lanzallamas Exaltado exige campeón.
- Defectos de Elfos Oscuros: 12 unidades con máximo inventado (la fuente dice «10+»/«5+»); Odio (todos los enemigos) de la Bruja Sanguinaria y el Asesino Oscuro (solo tenían Odio a Altos Elfos).
- Ninguna corrección añade decisiones del jugador ni acciones automáticas nuevas, por lo que no hay popups nuevos que fotografiar (Playwright: `errors: []`).
- Pruebas: `tests/246_v891_c2.mjs` (9; ejecutan cada caso y fallan al revertir, comprobado). Suite 2254/2254.
- Cotejo posterior con `recuento2`: los PARCIAL antiguos de v732 que seguían abiertos (Azote de sangre/Plaguebearer flail, Grito de Guerra, límites 0-1 compartidos, Machacasangre, Hellflayer, Cañón de Calaveras) ya estaban corregidos o se corrigen aquí; no queda ninguna discrepancia abierta que no esté en el TSV.
- Límite honesto: el inventario es de 100 filas agrupadas por unidad, objeto o regla, no una fila por cláusula del libro (los Dones, Iconos y objetos se verificaron por lotes con sondas de coste y efecto); no se muestreó una muestra de OK como en B4.

## Fase C2b (v892)
- Rehecho a nivel de cláusula el recuento de leg_daemons y leg_darkelves (veredictos CIEGOS desde el texto y el código antes de abrir `c2_veredictos.tsv`). Fichero: `rules/recuento/c2b_veredictos.tsv` (ids DDm-/DEm-).
- Totales. Demonios del Caos: 586 filas (569 OK, 12 DEFECTO corregidos, 1 PARCIAL, 4 NA de variantes mkVariant). Elfos Oscuros: 453 filas (430 OK, 3 DEFECTO corregidos, 3 PARCIAL, 13 NA de variantes, 2 SIN_FUENTE: puntos y Ld cortados en el texto fuente).
- Defectos de Demonios (corregidos): Hojas infernales ausentes en Machacasangre, Heraldo en Trono de Sangre y dotación del Cañón (las ruedas no las llevan); Carro Ardiente era carro ligero (es pesado); Heraldos de Tzeentch en Disco/Carro perdían las Llamas; Palanquín de Nurgle sin Espada de la Plaga ni garras; Engendros de Slaanesh sin ataque extra/cola venenosa; Probóscide modificaba la I del jinete y no la de la Mosca; Canto de Sirena se usaba sin decisión (ahora popup de uso y de víctima, IA con decisor); Icono de Hechicería utilizable por cualquier unidad (solo Horrores Rosas); Viento de Plaga dañaba a Daemons de Nurgle; Lanzallamas Exaltado sin Dones/HP5 (CHAMP_IB 50, resuelto según fuente).
- Defectos de Elfos Oscuros (corregidos): Dragón Negro sin las fauces dentadas (Perforante 2, Heridas múltiples 2); Estandarte de Sangre Fría se gastaba sin consultar (ahora popup).
- PARCIAL: Lanzallamas Exaltado con H3 como modelo aparte; Mirada pétrea con tope de 3 modelos en contacto (Medusa y Santuario); Látigo de Agonía aplica −1 R a toda la unidad y no solo al modelo herido.
- Cotejo con `c2_veredictos.tsv`: los 28 defectos de C2 (máximos de unidad, tipos de tropa, Odio, Totem, cupos) coinciden con lo ya corregido; C2 no vio ninguno de los 14 defectos nuevos de C2b. Sin discrepancias de signo contrario (ningún OK ciego contradice un DEFECTO de C2).
- Pruebas: `tests/247_v892_c2b.mjs` (ejecutan los casos; se comprobó que fallan al revertir carro ardiente, hojas infernales, Viento de Plaga, Dragón Negro y Sangre Fría). Popup de Canto de Sirena probado en Playwright 393x852: `shots/v890/c2b_siren_0.png`. Suite 2267/2267; pw `errors: []`; ask_test salida 0.
- Límite honesto: muchas filas OK por regla/opción/perfil se apoyan en la comparación automática de perfiles y costes (cmp_dm, cmp_de, sondas unitCost) y en el gancho de regla citado, no en una prueba ejecutada por cada una; la regeneración de las citas file:line se revalidó con anclas de texto tras editar rules.js/data.js.

## Fase C3 (v893) — Hombres Lagarto y Reinos Ogros
- Recuento ciego a nivel de cláusula, generado por `rules/recuento/run_c3.mjs` (módulos `c3_lib/c3_rules/c3_lm/c3_og/c3_fixes.mjs`) hacia `rules/recuento/c3_veredictos.tsv` (1.039 filas). Cada fila ejecuta una sonda sobre el motor real (partida construida con `game`, `R.D`, `R.svOf`, `armyIssues`, `cmdAllowed`, `unitCost`): metodo `ejecutado` en todas salvo 2 `leido` y 0 `comparador`.
- leg_lizardmen: 540 filas (515 OK, 23 DEFECTO corregidos, 1 SIN_FUENTE: la lista de mercenarios; 1 OK leído). leg_ogres: 496 filas (453 OK, 41 DEFECTO corregidos, 1 SIN_FUENTE, 1 OK leído). Cierre de C2b: 3 filas.
- Defectos corregidos de Hombres Lagarto: tope inventado de tamaño en nueve unidades (el libro dice «N+»); Sacerdote Skink en Stegadón Ancestral costaba 320 con el nivel 2 ya incluido más +30 (ahora 290 nivel 1) y sin Vasallo arcano; Escaramuzadores con cerbatanas conservaban el escudo; Exploradores y Vanguardia de Escaramuzadores sin cupo común; Guerreros Saurios con estandarte mágico; Jefe de Patrulla/Jefe del Cielo con +1 Ataque y sin HP+1; Estandarte de Piel de Skaven daba Odio contra todos (ahora solo Skaven; `hatredFac` admitido también en estandartes); Sangrevieja, Sacerdote Skink y Cicatrices en Carnosaurio admitían portaestandarte; el Slann no podía ser General y Portaestandarte; M terrestre del Ripperdáctilo 10 en vez de 2; máximo inventado de Cuidadores de Razordón.
- Defectos corregidos de Ogros: tope inventado de tamaño en siete unidades; personajes ogros sin fuerza de unidad 3 (y Caldero de Carnicero/Matarife como carro pesado en vez de infantería monstruosa); tabla de mando de Gnoblars, Trappers, Yhetees y Gorger; Thunderfist sin HP+1; Exploradores/Vanguardia de Yhetees sin cupo común; equipo de Maneaters por unidad entera en vez de por modelo (Tropa variopinta).
- Cierre de C2b: Mirada pétrea ya no tiene tope de 3 modelos (leg_darkelves.txt:736-741 no lo da; un chequeo por modelo en contacto de peana). Siguen PARCIAL: Lanzallamas Exaltado H3 (el motor no tiene Heridas distintas por modelo de campeón) y Látigo de Agonía solo al modelo herido (R a nivel de unidad). No se inventó una mecánica de estado por modelo.
- Pruebas: `tests/248_v893_c3.mjs` (ejecutan los casos; se comprobó que fallan al revertir cupo de Yhetees, Thunderfist, Piel de Skaven, mando ogro y tope de la Mirada pétrea). No se añadieron popups nuevos, por lo que no hay capturas nuevas.
- Límite honesto: en Ogros no se recontaron con sonda propia objetos mágicos, hechizos del Gran Maw y perfiles de armas de las máquinas (solo composición, perfiles, costes, tipos de tropa, bases, tamaños, reglas, opciones, mando y presupuestos); en ambos libros las reglas de efecto (Rugido primigenio, Furia del sapo, Cuerpo de caldero, etc.) se comprueban por presencia de la regla en el perfil efectivo, no por escenario de combate. Mercenarios: SIN_FUENTE.

## Fase C3b (v894) — huecos de C3 en Ogros y Hombres Lagarto + estado por modelo de C2b
- `rules/recuento/c3b_veredictos.tsv` (130 filas: 81 leg_ogres `OGb-`, 43 leg_lizardmen `HLb-`, 3 leg_daemons y 3 leg_darkelves `C2c-`), generado por `rules/recuento/run_c3b.mjs` (módulos `c3b_lib/c3b_og/c3b_lm/c3b_mech.mjs`). Cada veredicto se añade al TSV en cuanto se emite; las exploraciones usan `C3B_OUT` para no pisar el TSV oficial. Método: 122 `ejecutado` (se construye la partida y se ejecuta el efecto: combate completo, disparo, lanzamiento, reacción de carga, tirada de percance o de salvación) y 8 `leído` (valor real del motor o línea de código; marcado en la columna método).
- Ogros (objetos y máquinas): armas (Mazo del Trueno, Ablandador, Arrancacráneos, Cuchilla de Sangre), protecciones (Panza del Maw, Mastodonte, Esquirla, Colgante de Azabache), estandartes (Piel de Dragón, Maw rúnico, Tótem Caníbal, Estandarte de Toro), objetos encantados/arcanos (León, Cicatrices, Laureles, Libro de Cocina ×3, Corazón del Infierno, Hoz), los siete Grandes Nombres y el presupuesto, hechizos del Gran Maw (Rompedientes: +1/+2 R con tope 10, alcance 12", fin de turno; Tripas de Troll: Regeneración 6+/5+, alcance 15", hasta el siguiente Inicio de turno), Bendiciones del Dios Volcán (4+ de salvación solo contra flamígero), Cañón de Hierro (bala maciza, Heridas múltiples D3+1 ejecutadas, tabla de averías 1/2-3/4-6 con rondas), Lanzachatarra (12-48", plantilla 5", Heridas múltiples (2) solo en el modelo central, averías), dotación de ambos carros, Carga de Toro/de ogro/de colmillotriste/atronadora, Esqueleto de piedra, Frío entumecedor, Pisotón, Correr con la manada, Hambre voraz, Trampas, Largamente insignificante, Gnoblar vigía y Caldero del Carnicero (Mando, Liderazgo, regeneración, pierde 1 Herida si falla, trabado/segunda vez).
- Hombres Lagarto: Hoja de Tzunki, Cimitarra, Bastón del Sol Perdido, Hoja de Piraña, Escudo del Estanque Espejo, Piel de Sangre Fría, Collar de Glifos (incluido MR −2), Aura de Quetzl, Estandarte Solar de Chotec, Piel de Skaven, Tótem de la Profecía, Jaguar, Capa de Plumas, Veneno de la Rana Luciérnaga, Uno Cornudo, Cubo de la Oscuridad, Larva Itxi, Manos Ahuecadas, las siete Disciplinas, Apoteosis (10+/12+, Miedo→Terror), Monsoon (empapada −1), Sangre fría, Hojas de obsidiana, Golpe cortante, Cuidadores de bestias, Lanzar rocas, Acuático, Rugido primigenio y los hechizos ligados del Motor de los Dioses.
- Defectos corregidos (15 filas DEFECTO): Cuchilla de Sangre (una curación por fase, flag `heal1`); Panza del Maw (una Herida por herida no salvada); Libro de Cocina Halfling (popup de elección del hechizo, también Encantamientos con alcance de amigo, +3" real); Giantbreaker (`mustAccept`: no puede rechazar, ya no está obligado a lanzar retos); Kineater (solo el General); Grandes Nombres (no gastan el presupuesto de objetos, uno solo por personaje y solo portadores válidos); dotación del Cañón de Hierro con el perfil de cada miembro (Rinoceronte F5 I2 Penetración 2, Cañonero F4 I2, Gnoblar F2 I3; antes 4 ataques F4 I3); Escudo del Estanque Espejo (refleja Proyectiles mágicos, no los disparos ordinarios); Estandarte Solar de Chotec (la reacción «Defender y disparar» ya no se ofrece); Veneno de la Rana Luciérnaga (no afecta a armas mágicas); Golpe cortante del Ripperdáctilo (solo la montura, y ahora sí se aplicaba).
- Estado por modelo (cierre de los PARCIAL de C2b): Lanzallamas Exaltado: el campeón tiene H3 mediante una Herida extra (`chX`) fuera de la reserva de la unidad; el campeón es el último modelo en caer (Core p.199-201), así que la Herida extra solo entra cuando la reserva se agota, y en un desafío se gasta primero (`champWd: 3` en las opciones `ex/ex2/ex3`; `chXof/chW0/chApply` en rules.js). Látigo de Agonía: el −1 R es del modelo herido (marca `ms[]` con el índice del modelo herido de la reserva): las primeras heridas restantes de ese modelo se tiran contra R−1 y el resto contra R normal; la marca desaparece cuando el modelo muere; un modelo que muere no queda marcado. Suposición declarada: la fuente no dice cómo se reparten las heridas entre modelos; se asigna primero al modelo ya herido (regla del núcleo) y la reserva de heridas mantiene al modelo herido como el último.
- Pruebas: `tests/249_v894_c3b.mjs` (17 pruebas: cada sonda corregida se ejecuta y falla al revertir; se comprobó revirtiendo el bloqueo del Estandarte Solar). Prueba existente `v843j-breakdown` actualizada a la marca por modelo del Látigo. Popup nuevo (elección del Libro de Cocina Halfling) probado en Playwright 393x852: `shots/v892/c3b_cookbook_popup.png`.
- Límite honesto de C3b: no están recontados con sonda propia los Dones/estandartes de Ogros no citados arriba, el Carnicero/Matarife con Lore de Gran Maw en la fase de Mando, Ironfist/pistolas ogras/arpones/Garras del Gorger/aliento del Panzafuego, el Stonehorn/Colmillotrueno completos (Trampa de cadena, Buitre de sangre, Aliento helado), Motley Crew (sin definición en leg_ogres.txt) y de los Hombres Lagarto el Stegadón, Bastiladón, Troglodonte (solo Rugido), Salamandra/Razordón (solo Cuidadores), Carnosaurio, Furia del sapo, Guardianes del Templo y Pantalla de Skirmish. Quedan como hueco para una fase siguiente. Las filas `leído` (Jaguar, Cogitación apaciguadora, Alma de Piedra, Deliberaciones errantes, Lanzar rocas, Acuático, Gnoblar vigía, Largamente insignificante-pánico) no ejecutan el escenario.

## Fase C3c (v895) — huecos que dejó C3b en Ogros y Hombres Lagarto
- Veredictos: `rules/recuento/c3c_veredictos.tsv` (100 filas: 87 OK, 12 DEFECTO corregidos, 1 SIN_FUENTE; ids OGc-/HLc-; todos método `ejecutado`, sondas en `c3c_og.mjs`/`c3c_lm.mjs`, ejecutor `run_c3c.mjs`). Las 12 filas «leído/comparador» de C3b se convirtieron en sondas ejecutadas.
- Ogros (46 OK, 4 DEFECTO): Puño de hierro (+1 Ataque extra y escudo, ya no incompatible con arma mágica; el motor suprimía el ataque extra con arma mágica), pistolas ogras, arpones, mandíbulas del Gorger, aliento del Firebelly, jinetes de Stonehorn/Thundertusk, Compañía de Mercenarios (Core 5631-5666, FAQ 668-672), estandartes/dones (unicidad de objeto mágico en todo el ejército). Gnoblar Vigía 2+: ruta pmSel ejecutada; la ruta tplChampSplit NO se ejecuta (declarado).
- Hombres Lagarto (41 OK, 8 DEFECTO, 1 SIN_FUENTE): la dotación del Stegadón/Bastiladón (y Jefe/Sacerdote sobre Stegadón) ya no envenena en combate (la jabalina no sirve cuerpo a cuerpo); los 6 naturales del disparo envenenado usan los dados reales (+2 a herir, FAQ 1.5.2); Troglodonte con Ataque del Oráculo y veneno solo en su perfil; Furia del sapo (ataque extra solo de la montura, repetir 1); Carnosaurio (Heridas múltiples (D3) contra monstruos, Frenesí sanguinario solo montura y se dispara); Guardias del Templo sin +1 I de lanza (la regla es alabarda).
- Límites declarados (C3 NO se marca cerrado): HL-017/OG-015 SIN_FUENTE de mercenarios en el texto de ejército; ruta tplChampSplit del Gnoblar Vigía sin ejecutar; coherencia de la Pantalla de Escaramuza satisfecha por construcción (clampSp, el motor no valida coherencia general); Jefe Skink sobre Terradón/Ripperdáctilo: veneno posiblemente aplicado a la montura (visto, no investigado).
- Pruebas: `tests/250_v895_c3c.mjs` (+13). Verificado por reversión de la dotación envenenada y del conteo de 6 naturales: la sonda falla.

## Fase C4 (v896) — leg_skaven y leg_vampires a nivel de cláusula, y PARTE 0 (huecos de C3)
- Veredictos: `rules/recuento/c4_veredictos.tsv` (1.116 filas: **leg_skaven 532** = 518 OK + 13 DEFECTO corregidos + 1 SIN_FUENTE; **leg_vampires 584** = 576 OK + 8 DEFECTO corregidos; 0 AUSENTE, 0 PARCIAL, 0 DEFECTO_ABIERTO). Método: 1.115 `ejecutado` (cada fila lee el valor de una partida real del motor: perfil por R.D, coste por cost(), composición por armyIssues, y escenarios de combate/lanzamiento/mando con el harness `rules/verif/auto/behavior`) y 1 `ejecutado` por sonda ajena (Orbe, `tests/160_it_misc4.mjs`). Ejecutor: `rules/recuento/run_c4.mjs` (`--strict` sale con 1 si queda un DEFECTO_ABIERTO); sondas en `c4_sk.mjs`, `c4_sk2.mjs` (Skaven) y `c4_vp.mjs` … `c4_vp6.mjs` (Vampiros; el analizador del texto es `c4_vpparse.mjs`, los predicados de regla `c4_rules.mjs`). El recuento se hizo a ciegas sobre `rules/new/leg_skaven.txt` (SK-001…) y `leg_vampires.txt` (VP-001…) antes de mirar notas previas.
- Cobertura: perfiles, costes, tipo de tropa, peana, tamaño, armadura y reglas especiales de todas las entradas; composición del ejército (50 %/25 %/50 %/25 % y límites por 1.000 pts, Portaestandarte de Batalla, aliados, mercenarios); opciones y mando (campeón/estandarte/músico, presupuestos de objetos y Poderes); 18 objetos Skaven y 24 objetos/Poderes vampíricos con efecto ejecutado; hechizos (Rayo de Disformidad, Salto Escurridizo, Nube de Corrupción, Saber de la Rata Cornuda; Danza Macabra, Vigor Infernal, Alzar a los Muertos y el Zombi Resucitado); reglas con efecto (Escabullirse, Banda de guerra, Inestable/Indómito/Estandarte del Conde, Nehek por tipo de tropa, Los Recién Muertos, Treno quejumbroso, Muerte del General, La Sed, Segadores Espectrales, Carruaje espectral, Infestado, Furia Bestial, Orgullo Marcial, Armas Malditas, Brasero, Tintinabulación, Tomo, Reliquia, Golpe Cortante, Embaucar, Horror Volador, Señor de la Noche…).
- DEFECTOS corregidos Skaven (13 filas): Portaestandarte de Batalla (solo el Jefe Skaven, +25); Liderazgo de unidad con Maestros de Manada/Moldeador (handR.ld) y Liderazgo del campeón (Fangleader/Clawleader); presupuesto de 25 pts del Maestro Moldeador; Ratas Gigantes con Maestros de Manada usaban «A salvo del daño» (ahora Tropa variopinta: reparto equitativo); Armas de Piedra Bruja con efecto real (FP −1 y mágicas solo con arma de mano común) y que no se sumen a la Hoja Llorosa ni a la de Nurglitch; un personaje unido no podía usar objetos de la Fase de Mando (Brebaje, Skalm): `useItem` busca también en `joined` y el panel «Objetos» los lista; el veneno del Horno de la Plaga se limita a la dotación; Catapulta de Garra de Plaga con dotación R4 (corregido en `data.js`, sin fila DEFECTO propia: se comprueba en el perfil de la dotación).
- DEFECTOS corregidos Vampiros (8 filas): regla inventada «rally» en Reyes/Señores Tumularios (quitada); Motor Mortis sin Regeneración; Espectro Maldito A1→A2 (jinete + corcel); Portaestandarte de Batalla +10 → +25 (solo Esbirro Vampiro o Señor Tumulario, también en Trono del Aquelarre); Zombis sin estandarte mágico; Nigromante Maestro sobre Terror Abisal/Dragón Zombi heredaba armas y niveles del Conde; la Reliquia Maldita (Motor Mortis) daba +1 M/I a cualquier No-muerto (ahora solo Muertos Vivientes necrománticos); Señor de la Noche elegía solo la unidad (ahora popup de elección y curación por «Resurrecting the Fallen»).
- SIN_FUENTE (1): Mercenarios Skaven (txt:76-78): el libro da el cupo del 20 % pero no enumera ninguna unidad (`mercsFor('sk') = []`).
- Popup nuevo: «Señor de la Noche» (elige la unidad que recupera D6 Heridas) con su tabla de Ld antes de tirar; captura en `shots/v896/c4_senor_noche_popup.png` (393×852). La captura del panel «Objetos» con un personaje unido no se pudo obtener (el panel de fase no se re-renderiza al forzar el estado desde fuera); el camino de motor queda cubierto por la sonda `SK-505` (Brebaje) y por `tests/251_v896_c4.mjs`.
- PARTE 0 (a) Jefe Skink sobre Terradón/Ripperdáctilo: confirmado y corregido. El veneno es solo del jinete (`riderPoison`): en el paso de Iniciativa de la montura el perfil conservaba `poison` y su ataque se envenenaba; ahora `attackProfile` exige un lote envenenado en el paso. Con 6 natural al impactar la herida lleva +2 (no automática, FAQ 1.5.2). Pruebas `v896-p0a-*` (fallan al revertir; comprobado).
- PARTE 0 (b) Gnoblar Vigía, ruta de `tplChampSplit`: ejecutada (leg_ogres.txt:954-957). Con 2-4 modelos de tropa el campeón bajo la plantilla hace «¡Cuidado, señor!» (1 lo recibe, 2+ otro modelo), sin la regla lo recibe sin tirar, con 5+ se repite la tirada; también por la ruta real de un disparo de la Catapulta de Calaveras. No falló nada (el código ya cumplía); se expuso `R.tplChampSplit` para poder ejecutarla. Hueco conocido de motor, fuera del texto de este libro: las plantillas de llama no pasan por `tplChampSplit` (el campeón no recibe ni evita el impacto como pide Core p.199); se deja anotado en F de la cola.
- Cierre de C3: HL-017/OG-015 quedan SIN_FUENTE (no hay unidades mercenarias enumeradas en el libro); la Pantalla de Escaramuza queda satisfecha por `clampSp`; el Jefe Skink y el Gnoblar Vigía quedan cerrados arriba. C3 se marca cerrado.
- Pruebas: `tests/251_v896_c4.mjs` (28: una por DEFECTO corregido + la de «sin DEFECTO_ABIERTO» con ≥250 filas por libro + Parte 0). Suite 2343/2343.

## Fase C5 (v897) — aj_beasts2, aj_bretonnia y aj_chaos2 a nivel de cláusula
- Veredictos: `rules/recuento/c5_veredictos.tsv` (1.536 filas: **aj_beasts2 463** = 452 OK + 11 DEFECTO corregidos; **aj_bretonnia 497** = 491 OK + 6 DEFECTO corregidos; **aj_chaos2 576** = 547 OK + 22 DEFECTO corregidos + 7 NA; 0 AUSENTE/PARCIAL abiertos, 0 DEFECTO_ABIERTO, 0 SIN_FUENTE). Recuento ciego: el veredicto sale del texto fuente (`rules/new/aj_*.txt`) y del código; no se consultaron `recuento/aj_beasts.tsv`, `aj_chaos.tsv` ni `recuento2`. Las 1.489 filas OK son `ejecutado` (la sonda falla si se revierte el arreglo); las filas DEFECTO llevan la etiqueta «CORREGIDO v897».
- Infraestructura: `recuento/c5_lib.mjs` (`c5(cláusula, fuente, fn, loc, fix, nota)`; con `fix` la fila es DEFECTO corregido, y una sonda fallida sería DEFECTO_ABIERTO), `c5_ab.mjs`, `c5_ar.mjs`, `c5_ac.mjs`, `run_c5.mjs --only=ab|ar|ac`. Todas las citas `file:line` y `txt:n` están resueltas (0 con `?` o `:0`).
- DEFECTOS corregidos Bestias (11): Perros Primigenios sin Solitario; Gors Deformes sin estandarte mágico; Preyton armadura 5+; categoría de Cáliz de la Lluvia Oscura, Cornucopia de la Obesidad y Azote de los Cargados; Cuchilla de Latón (6 natural al herir sin salvación); Sangre de Minotauro (Portaestandarte de Batalla solo Gorebull/Wargor y el General Gorebull); Aquelarre Oscuro (la FAQ gana: solo el doble 1 natural de un Chamán de la Manada Salvaje); Portaestandarte de la Manada Salvaje (solo Wargor). Raíz Estranguladora queda en CV 8+ porque la FAQ RH v1.5.2 (faq_rh.txt:133) gana al libro (9+); un intento previo de ponerla a 9+ rompió `rh-errata-043` y se revirtió.
- DEFECTOS corregidos Bretonia (6): Ganar los espolones; Varita de Golpe de Llama (categoría y solo Mago); Portaestandarte de Batalla solo Paladín en Exiliados y Barón no en Cruzada Errante; Monje del Grial I2.
- DEFECTOS corregidos Caos (22): Frydaal Sv 3+ y Ensorcelled; tope de Ld 10 del Comandante/Capitán; Frydaal marcado como General aunque haya un Señor; Barda Forjada por Demonios (+1 A a la montura del portador y de la unidad a la que se une, solo el turno que carga); Especiales de Lobos del Mar; Carro de Elegidos Ensorcelled; Engendro Gigante AV 5; Dragón Warpfire AV 4 y Saber del Caos; variantes montadas en Lobos del Mar y Heraldos (4 filas) y Frydaal frente a Hueste montada; Emboscadores del Aspirante +10 y variante Corcel con Emboscadores; Ld 8 del campeón de Cazacabezas y Primera Espada; y el escenario nuevo.
- Escenario nuevo `ruins` («Las Ruinas de Hollum», AJ Caos: Imperio atacante contra Frydaal defensor, 2.500 pts, 6 turnos, monumento central, Emboscadores del defensor por el borde sur, Juicio de los Dioses y bonificación de PV). Es distinto de «La Reclamación de Hollum» (Dawn, Catay contra Caos, 3.500); ambos conviven. Requisito `SCN_REQ.ruins` y aviso si el defensor no tiene ninguna unidad con Emboscadores. Seis partidas completas de la IA con `ruins` (alt) terminan sin errores.
- Decisión: Frydaal (a pie) puede alistarse en Heraldos pese a Hueste montada («must be fielded as presented here»).
- Tablas de frente/peana: `front_table_v843n.tsv`, `base_table_v843o.tsv` y `FRONT_TABLE` de render.js reciben `woc_aspiring_steed_amb` y `bm_razorgors` (849 unidades; tests 175 y 178 actualizados).
- Pruebas: `tests/252_v897_c5.mjs` (42: una por DEFECTO corregido + la de «sin DEFECTO_ABIERTO, ≥250 filas por libro y todo OK ejecutado» + barda solo cargando + ruins). Suite 2385/2385. Sin popups `askH` nuevos; captura del selector con el escenario en `shots/v895/c5_ruins_setup.png` (393×852).

## Fase C6 (v898) — aj_dwarfs2, aj_empire2 y aj_highelves a nivel de cláusula
- Recuento ciego (veredicto desde texto fuente y código, antes de mirar notas previas ni `recuento2`): `recuento/c6_veredictos.tsv`, 1.335 filas = aj_dwarfs2 462 (457 OK, 5 DEFECTO corregidos), aj_empire2 429 (420 OK, 9 DEFECTO) y aj_highelves 444 (432 OK, 12 DEFECTO). 0 DEFECTO_ABIERTO, 0 PARCIAL, 0 AUSENTE; toda fila OK es «ejecutada». Generadores: `recuento/c6_ad*.mjs`, `c6_ae*.mjs`, `c6_ah*.mjs`, ejecutor `run_c6.mjs` (`--only=ah`, `--strict`).
- Defectos corregidos. Enanos: Clan Real (Núcleo y Portaestandarte de batalla: sólo Thane o Herrero Rúnico +25), runas de arma del Buscador de Fatalidad, 0-1 Mercenarios Enanos Imperiales, Carro de Bugman a otro Carro de Bugman. Imperio: Harald Sv 3+, General Hans (Mercenarios revoltosos sólo si es el General), Guardia Teutógena infantería pesada, Grandes espadas sin «gt», Ingeniero en Carro de Guerra (185 y arma que se suma), Nuln (Sargento gratis), Caballeros Pantera como Mercenarios, Stirhügel (150 + 50 PV). Altos Elfos: Châlons (`way:true`: la Piedra se evalúa en su posición, 200 PV), unidades exclusivas de Chracia/Guarnición restringidas por lista (`UNITS[k].list`), Portaestandarte de batalla (sólo Noble/Caudillo/Comandante, +25 también montado), orden de combate del Carro del Caudillo (`_late` sólo en el paso 0: los 4 Leones I4 se perdían y el Auriga atacaba dos veces), Ishaya (arco F4 con Volea, Ataques mágicos, Voz de mando 12" salvo si es General: `isGenChar`).
- Decisiones: FAQ > libro (Ring of Fury PL 1; «Warriors of the Wilderness» = bosque adicional de 3"-9"); el valor 8+ de la Mano de Khaine pertenece al libro FoF (fuera de alcance); sin cambios de unidades, así que las tablas de frente/peana no se tocan.
- Pruebas: `tests/253_v898_c6.mjs` (27: una por DEFECTO + la de «sin DEFECTO_ABIERTO, ≥250 filas por libro y todo OK ejecutado»). Sin popups nuevos (no se añadió ninguna decisión opcional ni acción automática), por lo que no hay capturas nuevas.
- Lecciones de arnés: `game()` con escenarios alternativos deja unidades en `s.pend` y reinicia `s.terrain` (reasignar con `scnFeat:true`); el Aura inspiradora ensucia sondas de Ld (`scnNoGen`); `mrOf` excluye objetos; `_late` mezclaba pasos de ranura con «golpea último»; el Alcance de mando depende de ser el General; los personajes unidos no están en `s.units`; la regex de `srcRef` se aplica por línea del fichero real.


## Fase C6b (v899) — huecos de C6 (Châlons, primer turno/duración, Merwyrm, Leones de Guerra, campeón bajo plantilla de llama)
- Recuento: `recuento/c6b_veredictos.tsv`, 50 filas CB-001…CB-050 = 44 OK, 5 DEFECTO corregidos, 1 NA (Mano de Khaine CV 8+, FoF; anotada en la cola para F/G). Todas las filas OK/DEFECTO son ejecutadas (escenarios reales con dados dirigidos). Scripts propios `recuento/c6b_*.mjs` con variable `C6B_OUT` (no tocan otros TSV).
- Cerrado: (a) zonas de despliegue de Châlons (12" y fila de 12" del defensor) con sondas de `deployMove` en el límite; (b) primer turno, rondas y duración de seis rondas, rendición, como partida jugada (en C6 AH-415 pasaba por el dato del escenario, no por el efecto); (c) Merwyrm (impacto, pisotón, cola, aliento I−1, terror, Perforante de arma) y Leones de Guerra (miedo, moverse a cubierto, orden cerrado, hendiente) en combate; (e) ¡Cuidado, señor! del campeón bajo plantillas de llama.
- Defectos corregidos: CB-023 `natAb` aplicaba el Perforante (1) de las zarpas (de ARMA) a Impactos y Pisotones (FAQ Core p.11): marca `abW` en data.js; CB-042/046/048/049 las plantillas de llama (aliento, columna de fuego, extras de Aliento del Cambio y plan de hechizos de llama) no pasaban por `tplChampSplit`: `flameHits` marca `t._tc`, y aliento/extras/`tplExtras` hacen el reparto (5+ de tropa: 1 el campeón recibe el impacto, 2+ otro modelo; menos de 5: el campeón). Tirada automática con registro, sin popup nuevo (igual que el resto de plantillas); no hay capturas nuevas.
- Reversión de C6 (d): con copia/restauración y cmp idéntico, las 26 pruebas por fila y la agregada de `253_v898_c6.mjs` fallan al revertir; ninguna dejó de fallar. Incidente: un import estático izado de `c6b_lib` truncó `c6_veredictos.tsv`; se regeneró (`C6_RESET=1 node run_c6.mjs --strict`, 1.336 líneas, mismos recuentos 1.309 OK + 26 DEFECTO), por lo que sus referencias archivo:línea reflejan el código actual.
- Pruebas: `tests/254_v899_c6b.mjs` (51: agregada + una por fila ejecutada). Revertir cada corrección o dato (zona 34/14, turnos 5, impacto, pisotón, abW, I−1, terror, miedo, cubierto, `flameHits`, `tplChampSplit`…) hace fallar la fila correspondiente (40 mutaciones, todas las filas salvo la NA cubiertas).
- Lecciones de arnés: un import estático se iza antes de fijar `process.env` (usar import dinámico o lib autónoma con guardas); localizar el dado de «¡Cuidado, señor!» buscando con k seises previos; `asks()` clona el estado; para probar «campeón fuera de la plantilla» girar la columna, no alejarla del alcance.

## Fase C7 (v900)
- PARTE 0: las armas de aliento (Merwyrm, Dragón Negro, etc.) y la columna de fuego hieren a TODA unidad con modelos bajo la plantilla (Core p.166, p.95, p.229), también amigas («¡fuego amigo!»), con el mismo perfil, el −1 I / −1 HA por unidad herida y el reparto de campeón (`tplChampSplit`). Con un humano en la mesa aparece el popup informativo «Plantilla de aliento» con OK ANTES de aplicar impactos. CB-021 reforzada: el pisotón se resuelve el último por efecto. Cierra el hueco declarado en C6b.
- Recuento ciego a nivel de cláusula, `recuento/c7_veredictos.tsv` (variable `C7_OUT`, guardas propias): aj_orcs2 662, aj_tk2 385, aj_wood2 381, aj_westerland_ocr300 361 (OCR: se cita la línea y se distinguen errores de OCR con aj_westerland.txt y faq_rh.txt), más 11 de la Parte 0 = 1.800 filas: 1.737 OK (todas ejecutadas), 56 DEFECTO corregidos, 1 PARCIAL, 6 SIN_FUENTE, 0 abiertos.
- Defectos corregidos (motor): Machácalos de la Hueste Real (buscaba «chariot» en `tt`, valores reales lightChar/heavyChar), Carro de los Dioses se une a Carros de la Guardia, Kiknik sigiloso también con Manadas de caza, Luchadores solitarios (sin Reprimir impetuosidad), Carro de Jabalíes Orco Negro (colmillos como ranura), armadura mágica con valor propio frente a escudo/barda (Armadura Dead 'Ard 3+ con escudo), PX por unidad que huye/personaje retirado, control de cuarto con dos enemigos igual de cerca = disputado, Jinetes Bárbaros Sv 5+ (escudo recalculado), Poción de Fervor (tope 10 sin contar dos veces), Portaestandarte de batalla de Elfos Silvanos y de la Hueste Real, Fighting to Safety (Kralmaw), Tablillas de Tahoth, Lenguaje de los Sacerdotes, Apophas/Nekaph y otros datos.
- Huecos: ninguno con fuente. SIN_FUENTE: profundidades del despliegue de un escenario (imagen) y cuatro filas del OCR del Westerland (asterisco «extremadamente común» y costes ilegibles en ambos OCR de Bastón de Quietud, Pergamino de Disrupción y Tomo de Hechicería). PARCIAL: límite de puntos del defensor (2.500 vs 3.500), opción global de la interfaz.
- Reversión verificada con copia/restauración y `cmp` idéntico (14 mutaciones: Poción de Fervor, Sv de Jinetes, empate bmCtl, noQuell, sigiloso hp, Settra/carro, PX huida, ranuras de colmillo, plantilla de aliento, adj de `svOf`, iDown, aliento nocivo, campeón bajo plantilla): cada una abre la fila esperada. Los defectos de datos antiguos (AO/AT/AW) se comprobaron con su sonda fallando antes de corregir; no se reconstruyó cada reversión.
- Pruebas: `tests/255_v900_c7.mjs` (agregada + una por fila). Capturas a 393×852: `shots/v898/c7_plantilla_aliento_popup.png` y `shots/v898/c7_machacalos_popup.png`.
- Lecciones de arnés: `.eng` se regenera desde app/js; la caché optView/DV se indexa por tipo+opciones (usar id nuevo en clones); `diceAll()` antes de `createGame` cuelga (llamar `resetDice()`); `game()` fuerza primer turno/terreno; las sondas por índice de línea se rompen al desplazar el código (buscar por regex); `prof()` se cachea (usar un combate real); los hechizos tienen fase (encantamiento/maleficio en estrategia, transporte en movimiento); `asks()` autocontesta popups. Observación latente (no corregida): objetos con `svb` se acumulan con la opción de escudo.


## Fase C8 (v901)
- Recuento ciego cláusula a cláusula de tres fuentes completas: battlemarch_quickref (BM), cathay (CT) y dawn_renegade_sc (DR: cathay_dawn, renegade_web, sc_shores, sc_tower, sc_waystones). Tabla: `rules/recuento/c8_veredictos.tsv` (1.279 filas, una por cláusula, con file:line real y método «ejecutado» donde hay efecto de juego).
- Cifras por fuente: BM 263 (261 OK, 1 DEFECTO, 1 NA); CT 349 (348 OK, 1 DEFECTO); DR 667 (629 OK, 35 DEFECTO, 3 SIN_FUENTE). Total: 1.238 OK, 37 DEFECTO corregidos, 1 NA, 3 SIN_FUENTE, 0 PARCIAL/AUSENTE abiertos, 0 DEFECTO_ABIERTO.
- Defectos corregidos (motor): agua rápida (chequeo de Fuerza con popup, arrastre D3" y tabla «Corriente del agua rápida» al crear la partida), Camino bien mantenido (D3" al marchar, popup), Mirada de los Dioses con repetición como recompensa, repetición de dado de Artillería, recompensas de Hollum (Vanguardia/Tozudo hasta 3 unidades, lista de 500 pts con Emboscadores), Piedras élficas (una por cada 2.000 pts, 36" entre sí, puntuación por piedra, mesa más ancha), punto de ruptura por fuerza en dobles y unidades que persiguen fuera de mesa, `isTheGeneral` en los PV, desplazamiento de marcadores a 0,25", y varios datos de unidades, opciones y reglas de Dawn.
- SIN_FUENTE (3): costes de Beichai, Manto y Anillo de Azabache (ilegibles/ausentes). Límites declarados: la lista extra de 500 pts del defensor de Hollum se genera automáticamente desde PRESETS; el prefijo de la máquina de la Flota de Jade es ilegible en el OCR; la altura de la mesa de Piedras no se amplía (el libro dice «si es posible»).
- Reversión: `/tmp/p/revert_check.py` aplica 21 mutaciones y cada DEFECTO corregido abre al menos una fila (lista «sin mutación que los abra» vacía).
- Lecciones de arnés: `game()` borra el terreno (reconstruir con mk()); `apply()` anula `s.ans` (reponer `x.ans=keep` entre aplicaciones); `diceAll(1)` en bucles agota memoria (usar dado cíclico); el PDF de dos columnas exige regex dentro de una sola línea; las rutas de ack de la IA no muestran popup al humano si el turno lo encadena la IA (capturar con `active=1` y `endPhase`).

## Fase D (v902)
- auditoría INVERSA motor → fuente de lo que el motor expone: `recuento/d_veredictos.tsv` (939 filas, 0 abiertas), `tests/257_v902_d.mjs`.
- Cifras: objeto 695 (692 OK, 3 SIN_FUENTE: ct_beichai, ct_mantle, ct_ringjet, coste ilegible/ausente), hechizo 152 (152 OK; 35 VL de FAQ, FAQ>libro en Remolino Fétido y Pie de Gork), saber 37 (35 OK, 2 DEFECTO corregidos), escenario 45 (40 OK, 5 PARCIAL), regla de partida 10 (10 OK).
- Defectos corregidos: tablas D6 de Elementalismo (5 Ráfaga de viento / 6 Sendero místico) y Waaagh (1 Mirada vengativa / 2 Mano de Gork) estaban invertidas (data.js LORES). Mesa de las Piedras: con 4.000 puntos crece también en anchura (108x72, zonas de 18"; «si es posible» = se hace, filosofía del juego: reglas al máximo), sonda de C8 actualizada.
- Hueco C8 (b) svb: los yelmos mágicos («may be worn with other armour») se suman al escudo de la opción normal; los escudos mágicos lo sustituyen: el motor ya lo hacía, probado. Hueco C8 (a): capturas 393x852 `shots/v900/d_recompensa_gaze_0.png` y `d_recompensa_art_0.png`.
- Límites: 5 escenarios PARCIAL (cotas de mapa de khazid, zandri, winter, seize, timely: PV y rondas coinciden, mapas no localizados en los PDF); mejoras de facción/opciones de unidad (Fase E), tablas de terreno generales, semántica de efectos más allá de fichas numéricas (Fase C), nombres en español (sin fuente), saberes de Dawn (cathay_dawn.txt no tiene hechizos).
- Lecciones de arnés: columnas de PDF (una regex por línea), `\f` en líneas, encabezados desordenados por OCR (verificar en PDF), anclajes forzados por fichero para objetos duplicados, mutación de coste con varios deltas para comprobar la reversión.



## Fase E (v903) — Juego igualado (Matched Play Guide)

Archivos: `rules/recuento/e_lib.mjs`, `e_parse.mjs`, `e_mpg1.mjs`, `e_lists.mjs`, `e_scen.mjs`, `e_comp.mjs`, `e_run.mjs` (ejecutor), `e_mut.py` (verificación de reversión: copia/restaura + cmp), salida `e_veredictos.tsv` (276 filas MP-0001..MP-0276, `E_OUT` con guardas contra los TSV de otras fases). Prueba: `rules/verif/auto/behavior/tests/258_v903_e.mjs` (una prueba por fila + agregados).

Filas por categoría y veredicto: tabla de PV 66 OK; Puntos de Torneo 10 DEFECTO corregido; PV comunes 9 OK + 1 corregido; porcentajes por lista (Gran Ejército, Infamia, Legends, Cathay, Renegados) 135 OK; El rey de la colina 11 OK + 1 corregido; fin de partida 3 OK + 4 corregidos; secundarios 4 OK + 1 corregido; Gran Refriega 6 OK + 2 corregidos; Armas Combinadas 8 OK + 1 corregido + 1 PARCIAL («1+ es una restricción»: sin sonda ejecutable); composición Core 8 OK; las 5 cotas de mapa PARCIAL de la Fase D (khazid, zandri, winter, seize, timely) pasan a SIN_FUENTE razonada (el mapa es imagen; no hay cota literal en los .txt).

Defectos corregidos en el motor: (1) Puntos de Torneo ausentes (`TP_TABLE/tpOf/tpPair` en rules.js; nota en la pantalla final, main.js); (2) elemento especial de la Guía (`sec: 'sfeat'`, +200 PV, opción en el menú) y «Un encuentro fortuito» en juego igualado lo incluye por omisión; (3) El rey de la colina: sin movimientos de Vanguardia; (4) Romper al ejército rival: +500 PV y, si los dos están rotos, resultado máximo MV / mínimo MD (antes se aplicaba la regla del Core: victoria aplastante automática); (5) rendición: el rival cuenta con PV iguales al tamaño de la partida; (6) Gran Refriega: los personajes con nombre y los magos con nombre quedan fuera de los límites; (7) Armas Combinadas: los Mercenarios sin otra restricción se limitan a 0-2 (+1 por cada 1.000 pts sobre 2.000).

Revert verificado con `python3 rules/recuento/e_mut.py` (35 mutaciones, todas detectadas). 11 filas llevan etiqueta «sin verificar» (su mutación no está en e_mut.py).

No auditado / pendiente: selección aleatoria de escenario entre los no jugados, objetivos secundarios múltiples simultáneos (`sec` sigue siendo una cadena), Dominio de la Guía (cuartos de mesa por Fuerza de Unidad) y Doubles/torneos por equipos; geometría de los mapas de los 6 escenarios (imágenes) leída pero no contrastada cota a cota; captura Playwright del modal final con Puntos de Torneo no obtenida (el popup de tirada de despliegue lo tapa; sí se capturó la partida de juego igualado con elemento especial en `shots/v901/e_partida_sfeat.png`).

Lecciones: los porcentajes por lista se sondean por búsqueda binaria del aviso del motor (más fiable que leer INF); una sonda con `>=` puede ser tautológica (la de «El Rey ha muerto» no detectaba la mutación hasta exigir igualdad exacta); la regex de fuente debe caer en una sola línea del OCR.


## Fase E2 (v903b): lo que la Fase E dejó sin hacer

Archivos nuevos: `recuento/e2_feat.mjs` (sorteo de escenario, secundarios múltiples, Dominio, Dobles/Puesto Avanzado, equipos), `e2_core.mjs` (composición del Core), `e2_faq.mjs` (FAQ); `e_run.mjs` los carga; `e_mut.py` ahora acepta lista de sustituciones y `python3 e_mut.py M52 M53` para un subconjunto. `e_veredictos.tsv`: 1283 filas (MP-0001..MP-1283; las 276 de la Fase E se conservan, solo cambian línea de motor y etiqueta de mutación/fila PARCIAL cerrada).

Mecánicas nuevas del motor (rules.js/main.js/data.js): (1) `pickScenario/markPlayed/scnPool` (Guía p.17 «Choosing Scenarios»: al azar entre los no jugados; ninguno se repite hasta jugarlos todos; en dobles se usa por omisión el de dobles) + botón «Al azar entre los no jugados» con popup que muestra el estado de cada escenario ANTES de aplicarlo (se guardan los jugados en `tow_scn_played`); (2) objetivos secundarios múltiples: `s.secs` (lista), `SEC_GROUPS` (una sola opción por familia), el obligatorio del escenario se conserva siempre (`SC.mustSec` para el Puesto Avanzado también fuera del juego igualado); menú multiselección; (3) Dominio de la Guía `gdom` (cuartos por Fuerza de Unidad de los modelos completamente dentro, sin huidas; +100, +50 si más del doble, +100 si incontestado), distinto del «Conquistar nuevas tierras» del Core (`dom`); (4) escenario «The Old Outpost» (Doubles Scenario 3; banda diagonal de 9" a cada lado, característica especial al centro; ZONE_CHOICE/FIRST_WIN); (5) corrección: una restricción «1+» ya no cuenta como carácter libre de Armas Combinadas (FAQ Guía p.17; `isOnePlus/ownRestricted` en data.js; antes el Ingeniero de la Expedición contaba en el 0-3).

Filas E2 por categoría (todas ejecutadas salvo las indicadas): Core: muster 6 OK + 2 NA, listas 131 OK, nombrados 22 OK, mercenarios 134 OK, aliados 32 OK + 2 PARCIAL, destacamentos 136 OK + 4 PARCIAL (469); FAQ: faq_core 249, faq_fof 105, faq_rh 83, faq_cathay 22 (459 OK; cada fila ejecuta las pruebas del arnés que cubren la entrada del inventario, sin pruebas nuevas «a ciegas»); escenario al azar 24 OK + 1 NA; secundarios múltiples 21 OK; Dominio 20 OK; dobles 5 OK + 1 DEFECTO corregido + 2 PARCIAL + 1 SIN_FUENTE; equipos 4 NA. Guía: 276 + 77 filas nuevas; Core 469; FAQ 459.

SIN_FUENTE / PARCIAL / NA razonados: Dobles Escenarios 1 y 2 (SIN_FUENTE: el PDF solo trae el 3); eventos por equipos (capitán, emparejamiento, suma de PT: NA, organización de torneo con varios jugadores humanos); PARCIAL: mapa A/B del Puesto Avanzado (solo imagen), fin «recomendado», aliados incómodos/sospechosos (efectos fuera de la composición), cuatro cláusulas de combate de destacamentos.

Revert verificado: 63 mutaciones en `e_mut.py` (las 11 filas «sin verificar» M04, M25-27, M31, M36, M38, M43, M50, M51 cerradas; fila PARCIAL de Armas Combinadas «1+» con sonda ejecutable, M51; nuevas M52-M63). Capturas 393x852 @2x en `shots/v901/`: `e2_fin_puntos_torneo_dominio.png` (modal final con Puntos de Torneo y Dominio; se evitó el popup de despliegue con AUTOACK activo durante el despliegue y desactivado después), `e2_popup_escenario_azar.png`, `e2_menu_secundarios_multi.png`, `e2_partida_puesto_avanzado.png`.

No auditado: reglas de combate de Dobles (solo composición); geometría exacta de las zonas A/B del Puesto Avanzado frente al diagrama del PDF (revisada solo a ojo en la captura); torneos por equipos.

Lecciones: las filas de FAQ no se pueden ejecutar dentro de run.mjs durante la importación (contaminan el estado global: `E_NOFAQ=1` en el test 258, que lee esas filas del TSV); las regex de motor de fases anteriores (c8_dr7, d_scen) se rompen al añadir un elemento a un `Set` literal; una sonda con `R.X` inexistente es vacuamente verdadera (comprobar que las funciones están exportadas); cuando el empate de distancia depende de las dimensiones, hay que calcularlas (`GEOM.dims`) o la prueba no ejercita el desempate.

## Fase F (v904) — Límites de motor

Auditoría fila a fila (`rules/recuento/f_veredictos.tsv`, ids FL-0001…FL-0349, módulos `f1…f8`, biblioteca `f_lib.mjs`, mutaciones `f_mut.py` F01-F13 sin patrones sin detectar). Todas las filas OK/DEFECTO se ejecutan contra el motor real y citan archivo:línea de fuente y de motor.

| Categoría | Filas | Veredictos |
|---|---|---|
| reparto_edificio (guarnición, 8 tipos) | 26 | 24 DEFECTO corregido, 2 OK |
| reparto_lanza | 9 | 8 DEFECTO corregido, 1 OK |
| reparto_variopinto (9 tipos) | 27 | 27 DEFECTO corregido |
| cargas_especiales (conjunta, escaramuza, modelo único, Impetuosidad) | 19 | 17 OK, 2 PARCIAL (escaramuza se mueve como bloque) |
| carga_vapor (Steam Tank, 36 tiradas) | 27 | 24 DEFECTO corregido, 3 OK |
| apoyo_caballeria (27 tipos con lanza de caballería × 3) | 78 | 78 OK |
| golpear_primero (61 tipos + cancelación) | 62 | 62 OK |
| carro_personaje (43 carros con personaje) | 43 | 43 OK |
| desafio_montura | 1 | OK |
| carga_terreno (huella) | 28 | 9 DEFECTO corregido, 19 OK |
| mano_khaine | 3 | OK (CV 7+ por FAQ FoF p.186) |
| ui_navegador (popups CD, Hauler, aiPlace, Darkforged, listas guardadas) | 18 | 15 OK, 3 DEFECTO corregido |
| fuentes_faltantes | 8 | 1 DEFECTO (blast3), 3 OK, 1 PARCIAL, 3 SIN_FUENTE |

Defectos corregidos (rules.js / data.js / main.js): reparto de ataques por modelo en guarnición, Lanza y Banda variopinta (ranuras sintéticas, `u._mgOv`, equipo por pase de Iniciativa); `chargeFootInTerrain` barre la huella de la unidad (Core p.128, descarta el dado mayor y −1 M); `chargeOdds` exacta con Potencia de vapor (doble 1 = fallo; un 1 con ≤1 Herida = fallo); `haulerTow` (Carriage Hauler: popup Sí/No por máquina, cuenta como movida con Destrucción desmedida o carga); `savedListNotes` + aviso al reanudar una partida con lista inválida; eliminadas las ramas muertas blast5/blast3s/blast3/fist del ternario de hechizos.

Hallazgos sin cambio de motor: Mano de Khaine ya usaba 7+ (FAQ > libro); Comandante Ingeniero y Banner of the King SÍ tienen fuente (fof.txt:2735-2742, rh.txt:5331; la nota de RECUENTO.md:39 estaba obsoleta) y están implementados. Pendiente de decisión: Ogros Imperiales 29 (web, 2026-07-10) frente a 31 (AJ impreso; criterio v871); el motor mantiene 31. SIN_FUENTE: listas de mercenarios de Lizardmen (HL-017), Ogros (OG-015) y Skaven (el libro solo da el 20 %).


## Fase G (v905) — Recuento final integrado

Informe completo: `rules/RECUENTO_FINAL.md`, generado por `rules/recuento/g_count.mjs --write` (todo número sale de ese script, que lee los 27 TSV de veredictos de B2, B3, B4/B4b/B4c, C1-C8, D, E/E2 y F, valida cabeceras, columnas, veredictos e ids únicos por fichero y resuelve el estado final por fila: en Core + FAQ gana el último de B4c > B4b > B4 > B3 > B2; las filas sustituidas, 9, y las 13 filas «TOTAL …» que B4 copió del TSV heredado no se cuentan).

**Total: 13.680 filas de veredicto; 13.041 OK, 512 DEFECTO corregidos, 0 DEFECTO abiertos, 13 PARCIAL, 0 AUSENTE, 27 SIN_FUENTE, 87 NA → 99,7 % exacto, 99,8 % ponderado (99,9 % si se quitan las SIN_FUENTE del denominador).** El 95,9 % de las filas eran OK desde el principio; el resto fueron defectos hallados y corregidos. Los 19 libros: 9.279 filas, 326 corregidas, 1 PARCIAL, 10 SIN_FUENTE, 99,9 %.

| Bloque | Filas | % exacto | % ponderado |
|---|---|---|---|
| Core (Rulebook) | 970 | 99,9% | 99,9% |
| FAQ del Core | 305 | 100,0% | 100,0% |
| FAQ de libros (FoF, Ravening Hordes) | 199 | 100,0% | 100,0% |
| Legacy (7 libros) | 3.659 | 99,8% | 99,8% |
| Arcane Journals (9 libros + Westerland) | 4.702 | 99,9% | 99,9% |
| Cathay | 349 | 100,0% | 100,0% |
| Battle March | 263 | 100,0% | 100,0% |
| Dawn (Cathay Dawn + escenarios Dawn) | 352 | 99,1% | 99,1% |
| Renegade (web) | 315 | 100,0% | 100,0% |
| Juego igualado (Matched Play Guide) | 355 | 97,7% | 98,0% |
| Composición de ejércitos del Core (E2) | 469 | 98,7% | 99,4% |
| FAQ ejecutada por inventario (E2) | 459 | 100,0% | 100,0% |
| Objetos mágicos (D) | 695 | 99,6% | 99,6% |
| Hechizos y Saberes (D) | 189 | 100,0% | 100,0% |
| Escenarios y reglas de escenario (D) | 50 | 100,0% | 100,0% |
| Límites de motor (F) | 349 | 98,3% | 98,7% |

Los 19 libros uno a uno (Enanos del Caos, Daemons, Elfos Oscuros, Hombres Lagarto, Ogros, Skaven, Vampiros, 9 AJ, Battle March, Cathay, Dawn+Renegade) están en la §3.1 del informe: todos ≥ 99,5 %; el más bajo es AJ Elfos Silvanos (1 PARCIAL, 1 SIN_FUENTE) con 99,5 %; Westerland (fuera de los 19) 98,6 % por 5 SIN_FUENTE de OCR.

**Pendientes (40 filas = 12 asuntos distintos, lista con motivo y qué haría falta en §5 del informe):** Ogros Imperiales 29 (web) / 31 (AJ impreso, se mantiene 31 desde v871; decisión del usuario); Escenarios Dobles 1 y 2 (SIN_FUENTE, el PDF solo trae el 3); escaramuza que carga como bloque (PARCIAL; mecánica modelo a modelo); mercenarios de Lizardmen HL-017, Ogros OG-015 y Skaven (SIN_FUENTE); cotas de mapa de khazid, zandri, winter, seize y timely (SIN_FUENTE; imagen); costes de ct_beichai, ct_mantle y ct_ringjet (SIN_FUENTE; OCR); puntos/Ld cortados de Elfos Oscuros; mapas y costes ilegibles de Westerland; límite de puntos por bando de El Profeta y el Cazador; fin «recomendado» y zona 9" de Dobles; colocación alterna de terreno (mesa física); 6 PARCIAL de aliados inquietos/sospechosos y destacamentos sin sonda propia en E2. NA relevantes: torneo por equipos (4 filas), listas compartidas, etc.

**Hallazgos del recuento:** (1) `c8 DR-139` citaba `data.js:0` (el localizador `dU` de `c8_dr4.mjs` devolvía 0 si la unidad no se declara con `u(`); corregido a `data.js:4615` y el localizador ahora cae a la búsqueda por nombre. (2) 4 DEFECTO no decían «corregido» con esas palabras (DDm-581, C2B-002, C2B-003, core6-109); se aceptan con una prueba explícita en el test 260. (3) 46 de 13.752 citas de motor (0,3 %) apuntan a una línea en blanco por deriva de ediciones posteriores; todas existen. (4) La capa heredada v732 (recuento2/*.tsv, core_*, faq_*) conserva PARCIAL/AUSENTE obsoletos; el informe las muestra aparte y no entran en el total. Ningún DEFECTO abierto: las sondas de B-F se re-ejecutan en los tests 223-259 sobre el motor actual (todas verdes), así que no hubo nada que corregir en el motor.

**Límites:** el total suma filas de varias fases (D es la auditoría inversa de lo que C y E leyeron hacia delante; F repite los mercenarios de C), no cláusulas únicas; las filas OK sin muestrear siguen sin relectura independiente (B4c: 2,0 % de fallo, IC 95 % 0,55-7,0 %); las 459 filas «FAQ ejecutada» de E2 ejecutan pruebas existentes.

Test `260_v905_g.mjs` (8 pruebas): cabeceras/columnas/veredictos/ids únicos, sin DEFECTO ni AUSENTE abiertos, todo pendiente agrupado, citas file:line de todas las filas OK (16.617 citas de archivo y 5.711 `txt:N` del libro, 0 fuera de rango), conteos por fase, pendientes contra el motor (Ogros 31, mercenarios vacíos, costes ct_*), y `RECUENTO_FINAL.md` idéntico a lo que genera el script.

## Fase H (v906): cierre de pendientes con la fuente más reciente

Fecha: 2026-11-30. Fuente web: tow.whfb.app (índice comunitario de reglas, no de Games Workshop, con datos oficiales fechados); extractos en `rules/new/web_v906.txt`. Filas: `rules/recuento/h_veredictos.tsv` (HP-0001…HP-0051, 51 filas; 0 DEFECTO abierto), sondas `h1_data, h2_doubles, h4_maps, h7_misc, h9_close` (ejecutor `h_run.mjs`), mutaciones H01-H23 verificadas con `h_mut.py` (copia/restaura/cmp), pruebas `tests/261_v906_h.mjs`.

- **Ogros Imperiales**: 29 pts/modelo (web, actualizada 2026-07-10) sobre los 31 del AJ impreso; pruebas 225, DR-427 y AE-243 ajustadas.
- **Mercenarios**: Badlands Ogre Bulls para Hombres Lagarto, Reinos Ogros, Skaven, Enanos del Caos y Elfos Oscuros (Legacy Army List web, 2024-12-27/30, y AJ Orcos y Goblins).
- **Dobles 1 y 2** (MPG pp.38-39, web 2025-07-30): escenarios `dbl_env` (zonas 24"-36"/36"-48", fuerzas secundarias en reserva con entrada por el borde corto desde el turno 1, máquinas de la secundaria desplegables con la primaria mediante popup; la IA decide con el decisor aprendido) y `dbl_fwd` (12" en el centro, 18" en los costados); fin recomendado por defecto y sorteo con los tres escenarios de dobles.
- **Mapas** leídos visualmente: khazid (defensor 72"x12", puerta de radio 12"), zandri (V de 18"/6" y defensor 12" con margen 12"), winter (48"x12" con margen 12"; la lectura 36"/18" era error de OCR), Profeta y Cazador (Piedra a 6"), Westerland (Shadowlands), Outpost 9" confirmado, timely confirmado.
- **Costes**: Cathay (40/20/30), Elfos Oscuros (puntos/Ld), Westerland (35/30/30) confirmados.
- **Límite por bando** en El Profeta y el Cazador (2.500 atacante / 3.500 defensor).
- **Sondas propias** de aliados inquietos/sospechosos y de acciones de apoyo de destacamentos (MP-0682/0683/0821-0824).
- **Siguen abiertos** (la escaramuza modelo a modelo se cierra en H3, v908): escaramuza modelo a modelo (FL-0076/0077), cotas de Seize the Tower (sin PDF; SIN_FUENTE razonada HP-0042), colocación alterna de terreno con flujo de interfaz (b2-011), revisión de las filas NA restantes, diff de la FAQ 1.5.3 (≈49 entradas candidatas) y el AJ «The March of Chaos» (2026) no aplicados.

## Fase H2 (v907): FAQ 1.5.3, Cathay 1.5.2, Marcha del Caos, Seize the Tower, terreno alterno y revisión de NA

Fecha: 2026-11-30. Fuentes: FAQ y Erratas 1.5.3 (7-jul-2026: Reglamento, Forces of Fantasy y Ravening Hordes; solo las entradas resaltadas en magenta = nuevas o cambiadas en la revisión), FAQ Cathay 1.5.2 (18-mar-2026), PDF de «Seize the Tower» (feb-2025) y el índice oficial tow.whfb.app (fichas del AJ «The March of Chaos», 2026). Extractos con URL y fecha en `rules/new/web_v907.txt`. Filas: `rules/recuento/i_veredictos.tsv` (HQ-0001…HQ-0152; 0 DEFECTO abierto), sondas `i1_faq_core … i9_terrain`, reversiones `i_mut.py` (I01-I21, todas detectadas), prueba `262_v907_i.mjs`.

- **FAQ 1.5.3 aplicada** (la FAQ manda sobre el libro): puntos (Cañón 95, Órgano 115, Llamas 120, Pistoleros 15, Caballeros 20, Círculo Interior 28, Jinetes Halcón 41, Lanceros 8, Arqueros 9, Guardia Marina 10, Lanzavirotes 70, Guardia del León 17, Merwyrm 200, Ogros Imperiales 29, Trolls 39/47/43…), perfiles (Gigantes F7/R7, Troll Hag HA3, Jabberslythe HA5, Ushabti HP2…), tamaños mínimos, peana del Dragón del Caos 100x150, reglas (Furia/Contracarga/Armadura del Caos añadidas, Formación dispersa de gyrocópteros, Pericia marcial +1 HA, Marea Vil 5D6 F1 FP −2, Fetiche del Árbol Bruja repite 1 naturales, Icono de Rakaph, Muerte de un Fanático con choque y terreno, Atrincherada solo el frente, Tanque de Vapor con cañón y ametralladora, Falange exigida para la excepción de Carga inicial, Aura de las Hadas una sola vez, Batidores veteranos 0-1, Heraldo Real y desafío, Cofre de Almas sin Movimiento de reserva, Alzar a los Muertos a más de 1").
- **Cathay 1.5.2**: Vientos elementales 1-2 sin efecto / 3-4 Yang / 5-6 Yin (antes 1-3 / 4-6); Guardia Celestial del Dragón +2 pts y una sola unidad (Guerreros o Lanceros de Jade).
- **Seize the Tower**: el PDF contiene todas las reglas (página 2); mesa de 44x30, zonas A/B de 36,5"x7,5", torre en el centro (22,15), cinco rondas, 50/25/25/100 PV: filas ejecutadas con reversión (I14-I16). Pasa de SIN_FUENTE a OK.
- **Colocación alterna de terreno** (Core p.268): flujo completo en la interfaz (ventana por pieza, tirada enfrentada, deshacer, turno de la IA con ventanas antes/después), la IA elige con el decisor aprendido (`aiTerrainPick`, tipo `terr`); filas con reversión (I17-I19); capturas 393x852 @2x en `shots/v904/terrain-alt-*.png`.
- **AJ La Marcha del Caos (2026)**: cuatro unidades (Cultistas, Magister Cultista, Campeón de la Ruina, Jefe de la Ruina) con perfiles y puntos de la ficha oficial, reglas Esclavos del Caos (literal) y Peones oscuros (resumen) y lista «Hordas del Caos» PARCIAL. **No implementado por falta del texto literal** (solo resúmenes): Amenaza invisible, Sacrificio, reglas de ejército, opciones y monturas.
- **Revisión de las 29 NA**: 17 variantes heredadas de C2b pasan a OK por sonda (la unidad existe), CB-050 (Mano de Khaine 7+) pasa a OK, las 8 de narrativa/organización se confirman NA, y los torneos por equipos (MP-0352…0354) dejan de ser NA porque hay fuente (`matched.txt:1726-1900`): AUSENTE honesto (la aplicación no tiene modo de equipos).
- **SIN_FUENTE**: La Guerra de la Furia de Settra (la FAQ solo da la corrección; falta el AJ original), lista de Cathay actualizada (cuadro ilegible), texto literal de la Marcha del Caos.
- **Escaramuza modelo a modelo (FL-0076/0077)**: no iniciada; sigue PARCIAL con el diseño pendiente (desplazamientos por modelo, acción con validación, editor móvil, candidatas para el decisor).
- **Pruebas ajustadas**: 170 (la elección del extremo de bajas casEnd se contesta por omisión al comparar con la partida sin avisos), 175/178 (853 unidades), 202 (Magister), 260 (29 TSV, AUSENTE permitido si está en PENDING), c8 (Cathay 1.5.2).
- **Lección**: una prueba que compara «con avisos» y «sin avisos» solo es válida si ambas rutas leen igual las respuestas; casEnd ignora `ans` fuera del modo de preguntas.


## Fase H3 (v908): Escaramuza modelo a modelo (FL-0076 / FL-0077)

Fecha: 2026-11-30. Fuentes: Core p.184-187 (`core.txt:5979-6060`), FAQ Core (`new/faq_core.txt:143-160, 706-733, 745-753`). Filas: `rules/recuento/j_veredictos.tsv` (HR-0001…HR-0036; 0 DEFECTO abierto: 30 OK, 4 PARCIAL, 1 SIN_FUENTE, 1 NA), sondas `j1_modelo`, `j2_combate`, `j3_ui_ia` (`j_run.mjs`, biblioteca `j_lib.mjs`), reversión `j_mut.py` (J01…J29, copia/restaura/cmp, cada una hace fallar al menos una fila), prueba `tests/263_v908_j.mjs`.

- **Estado por modelo**: `u.mp = [{f,l}]` (desplazamiento adelante/lateral respecto al centro, caja ajustada) activo solo con `u.sp > 0`; el bloque que se mueve rígido lo conserva; cambiar filas, separación o formar lo borra. `geom.js`: `skActive`, `mpRects`, casco convexo para `corners` (las demás unidades no pasan por los huecos, Core p.184).
- **Coherencia y bajas**: cada modelo a 1" (3" Extendida/Dispersa) de otro y un solo grupo (`skGroups`); termina el movimiento coherente (`skShapeCheck`); las bajas no rompen la coherencia (`skCasualties`: ventana «skCas» lejanos/cercanos/retaguardia, la IA por `ask:skCas`); si se pierde, se retiran los modelos fuera del grupo mayor con aviso (`syncJoined`, `skForce`).
- **Movimiento**: acción `move` con `mp` (también marcha y despliegue `deployMove`): cada modelo con su ruta (grafo de visibilidad), ninguno más de M (M-1 con terreno difícil para toda la unidad, impasable bloquea), a ≥1" de enemigos, sin girar ni formar.
- **Carga y combate (FAQ)**: el cargador registra las posiciones reales antes de formar; el bloque formado queda con el borde contra el enemigo (proyección en la dirección de la carga) y los modelos se asignan por cercanía (`skFormGreedy`: fila de combate primero, luego detrás); los que no llegan son baja con popup+OK antes de que ocurra. Cargados: igual con límite M. Tras el combate los modelos se separan lo mínimo (¼", errata p.185). Sin bonificación de filas ni Desorganización; sin arcos de flanco/trasero; plantilla centrada en el modelo más cercano al centro (FAQ).
- **Refuerzos**: `skEdgeRow` coloca cada modelo a ≤1" del borde (anunciado); resurrección: `skAdd` en coherencia.
- **Editor táctil** (`main.js`: `startSkEdit`, `skSetModel`, `confirmSkEdit`; `render.js`: capa con cadena de coherencia, rectángulos verdes/rojos, números y alcance): botones «Colocar modelos uno a uno» (despliegue), «Mover modelos uno a uno» y «Marchar modelos uno a uno», disposiciones (línea, arco, cuña, compacta, escalonada), reiniciar, ✓ y ✕, validación en vivo. Capturas 393x852 @2x en `shots/v905/skedit_move_invalido.png`, `skedit_move_valido.png`, `skedit_tras_mover.png` (resultado en `shots/v905/skedit.json`).
- **IA**: `skCands` (disposiciones, cobertura, repliegue, legalizadas por `skLegalize`) entra en `moveCandidates` y se puntúa con la valoración aprendida; el despliegue (`skArrange`) pasa por `askH` con la función que aplica cada disposición sobre la copia (`aiPick 'ask:skl'`, decisor aprendido, sin heurística fija). Cachés: `mpSig` en `planKey`/`unitSig` (la máscara de visión de los demás dependía de caché sin las posiciones por modelo).
- **Abierto (declarado)**: HR-0012 (campeón/personaje apuntado: no hay ranura propia), HR-0028 SIN_FUENTE (carga fallida, avance del bloque), HR-0029 (separación tras el combate automática), HR-0030 (hueco de resurrección automático), HR-0036 (el decisor casi no elige las jugadas por modelo con los pesos actuales: falta reentrenar).
- **Pruebas ajustadas**: 260 (30 TSV, fase J, 55 filas sustituidas: FL-0076/0077 y HQ-0143/0144/0145 pasan a filas HR-). Suite: 8421 pruebas, 0 fallos.

## Fase H4 (v909): cierre de los pendientes de la Escaramuza modelo a modelo (HR-0012, 0028, 0029, 0030, 0036)

Fecha: 2026-11-30. Orden de la usuaria: «Hazlo todo perfecto y exacto». Fuentes: FAQ Core p.13 «Unusual Formations» (`new/faq_core.txt:706-719`), errata p.185 «Skirmishers in Combat» (`new/faq_core.txt:143-149`), FAQ RH Resurrección (`rh.txt:278-280`), Core p.121 «Failed Charge», p.184-187 (`core.txt:5979-6060`). Filas: `rules/recuento/k_veredictos.tsv` (HS-0001…HS-0028; 0 DEFECTO abierto: 25 OK, 2 DEFECTO corregido, 1 SIN_FUENTE), sondas `k1_champ`, `k2_sep_res`, `k3_charge`, `k4_ia` (`k_run.mjs`, biblioteca `k_lib.mjs`/`k_h.mjs`, salida `K_OUT`), reversión `k_mut.py` (K01…K14, K16, K17; copia/restaura/cmp; cada una hace fallar al menos una fila), A/B de la IA en `k_ab.json`, prueba `tests/264_v909_k.mjs`. Las filas HR-0012/0029/0030/0036 pasan a OK (`j_veredictos.tsv`, coherente con el test 263); HR-0028 sigue SIN_FUENTE solo por el residuo.

- **HR-0012 (campeón apuntado)**: el campeón tiene identidad propia entre los modelos sueltos: `u.skCh` = ranura de `u.mp` (la marca el jugador en el editor con el botón «C», viaja con la ranura; por omisión, el modelo más cercano al centro del grupo, FAQ Core p.13 «centro»). Un ataque dirigido (disparo a un modelo concreto, hechizo, golpe a campeón) marca `_tgtCh` y `skCasualties` retira SU modelo. Si sin él la unidad pierde la coherencia, por la FAQ «se sustituye por otro modelo de la unidad que pudiera retirarse como baja»: el campeón cae igualmente, el hueco queda ocupado por otro modelo y se retira un modelo que pueda caer sin romper la coherencia; lo elige el jugador (popup «Sustituir al campeón» con vista previa sobre el mapa) o la IA (`ask:skRep`, decisor aprendido); con una sola opción se anuncia con popup+OK antes. Las bajas ordinarias retiran al campeón el último.
- **HR-0029 (separación)**: al acabar el combate los modelos se separan «moviendo lo mínimo posible» (¼" entre peanas); el libro deja libre dónde: popup «Separación tras el combate» con vista previa de cada opción (uniforme, hacia atrás, hacia delante, flanco izquierdo, flanco derecho; solo las válidas) para el jugador y decisor aprendido (`ask:skSep`) para la IA. Sin alternativas se anuncia. Por omisión (código) se mantiene el comportamiento anterior (uniforme).
- **HR-0030 (resurrección)**: `skHoles` calcula los huecos válidos (a 1" o menos de otro modelo, un solo grupo, sin solapes, a ≥1" del enemigo, distintos entre sí) y `skAdd` ofrece el popup «Hueco del modelo recuperado» (vista previa) al jugador o `ask:skAdd` a la IA; con un único hueco se anuncia.
- **HR-0036 (IA por modelo)**: sin heurística fija ni forzado. La causa era la característica de cobertura de la valoración (`ai.js` f[17]), que medía la unidad entera y no veía las posiciones sueltas; ahora mide la cobertura de cada modelo (`covAt` sobre `modelPts`). El sondeo de 24 escenarios pasa de 2/24 a 6/24 jugadas por modelo elegidas (en bosque; a campo abierto sigue prefiriendo el bloque) y el A/B de 48 partidas contra la IA anterior (mismos pesos, `exp/ab.mjs`) da 0,552 de media (0,646 y 0,458): no empeora. `app/weights.json` no cambia (reentrenar no hizo falta: el decisor ya las elige al verlas mejor cubiertas).
- **HR-0028 (carga fallida)**: buscado en Core, FAQ, Arcane Journals y `rules/new`. Core p.121: la unidad que falla «avanza directamente hacia el objetivo tantas pulgadas como la tirada»; p.186: cada modelo se mueve individualmente, el más cercano primero, lo más directamente posible; solo se forman «una vez hecho el contacto». DEFECTO corregido: antes los Escaramuzadores (atacantes y cargados) se formaban en bloque y el cargado perdía modelos antes de saber si la carga llegaba. Ahora forman y pierden modelos solo si la carga llega al contacto (anunciado antes); si falla conservan su formación suelta y cada modelo avanza lo que pueda hasta la tirada sin pasar de 1" del enemigo (`skFailedMove`, proporcional λ=1, ¾, ½, ¼ si rompe forma o coherencia). Queda SIN_FUENTE (HS-0024) solo el residuo: choques entre modelos y coherencia durante el avance fallido, que el libro no regula.
- **Pruebas ajustadas**: 260 (31 TSV, fase K, `HR-0012/0029/0030/0036` OK y `HR-0028` SIN_FUENTE), 264 nuevo; sonda c8_dr5 con ventana de líneas ampliada (el motor creció). `RECUENTO_FINAL.md` regenerado con `node rules/recuento/g_count.mjs --write`; PENDING reducido a HR-0028/HS-0024.
- **Capturas** (393x852 @2x, `shots/v906/`): `k_campeon_sustituir.png` (popup «Sustituir al campeón» con vista previa), `k_separacion_popup.png` y `k_separacion_opcion.png` (separación tras el combate), `k_resurreccion_hueco.png` (hueco del modelo recuperado), `k_editor_campeon.png` (editor con el botón «Campeón: modelo N»). Suite: 8454 pruebas, 0 fallos; Playwright `errors: []`; `ask_test` salida 0.

## Fase H5 (v910): Settra, La Marcha del Caos, Cathay, Falange, Seize the Tower, torneos por equipos, HS-0024 e IA por modelo (HT-0001…HT-0054)

Orden del usuario: «Hazlo todo exacto». Nada queda PARCIAL/SIN_FUENTE si hay forma de resolverlo. Fuentes buscadas en internet el 2026-11-30 (tow.whfb.app, FAQ 1.5.2/1.5.3, Wahapedia, Warhammer Community) y guardadas con URL y fecha en `rules/new/web_v910.txt`.

- Filas: 54 en `rules/recuento/l_veredictos.tsv` (ids HT-). Veredictos: DEFECTO 40, SIN_FUENTE 2, OK 12. Categorías: {'HS-0024 carga fallida': 1, 'Falange': 1, 'Settra: monturas': 4, 'IA por modelo': 8, 'March of Chaos': 9, 'Seize the Tower': 6, 'Settra: Pergaminos': 10, 'Torneo por equipos': 10, 'Cathay composición': 5}.
- Método: sondas `l1_h5…l7_h5.mjs` (ejecutor `l_run.mjs`, biblioteca propia `l_lib.mjs`, variable `L_OUT`) sobre el motor real; cada fila con mutación (`l_mut.py`, L01…L38) falla al revertirla (copia/restaura + cmp, «revert verificado»).
- Cerradas con probe: HS-0024 (carga fallida: búsqueda fina de λ en 1/32; el texto literal solo fija «avanza directamente hacia el objetivo tantas pulgadas como la tirada» y coherencia), Falange (definición operativa AJ p.37 + FAQ 1.5.3: Orden cerrado, más profunda que ancha y con modelos suficientes por fila), Seize the Tower (primer turno, zona, estandartes +25 PV, topes de 500 pts), Settra (Corcel Esquelético +12 y Acorazado +16 con Contracarga; seis Pergaminos de Incantación con chequeo de Liderazgo), La Marcha del Caos (Cultistas, Magister, Campeón/Jefe de la Ruina, Amenaza invisible, Sacrificio, Hordas, Aliados desconfiados), Cathay (lista actualizada y aliados), torneos por equipos (menú, popups, emparejamiento, TP y desempates, IA con el decisor aprendido).
- IA por modelo (`app/js/ai.js` f[17] y `skCands` en rules.js): cobertura por modelo en bosque, colina, muro, ruina, edificio, torre y pantano más candidatas de objetivo y de abrigo junto a edificio; pesos sin cambios. A/B de 48 partidas contra la IA v909: puntuación media 0,615 (`l_ab.json`). Una variante con término de objetivo empeoraba (0,417) y se descartó. A campo abierto la IA no usa la jugada por modelo (no se fuerza).
- Quedan abiertos (con motivo): HQ-0094 (Peones oscuros: implementado, sin sonda de pánico), HT-0014 (tablas de Recompensas/Dones/Mutaciones del Caos: sin fuente accesible), HT-0052 (seis unidades nuevas de Cathay: sin perfil accesible), y lo de fases anteriores no tocado (Fanático, colocación alterna).
- Dispositivos: sin hardware; Playwright con Chromium emulando iPhone 14 Pro (393x852, ×3, táctil) e iPad (1024x768, ×2); WebKit no está instalado. Capturas en `shots/v907/`. NO es hardware real.

## Fase H6 (v911): Tablas del Caos, Cathay (Leva, Artilleros, Fusileros, Astromantes), Peones oscuros y textos literales (HU-0001…HU-0049)

Orden de la usuaria (19:21 local, 2026-11-30): «buscar online y hacerlo exacto». Fuentes (tow.whfb.app, Warhammer Community, BoLS) guardadas con URL y fecha en `rules/new/web_v911.txt` (secciones W11-*; 40+ consultas registradas al final del fichero). El FAQ gana al libro y el dato más reciente gana (p. ej. Astromante Supremo: nivel 2 base y nivel 4 +60, sin nivel 3, según la página de 2026-03-27 frente a BoLS/Almanack antiguos).

- Filas: 49 en `rules/recuento/m_veredictos.tsv` (ids HU-). Veredictos: DEFECTO (corregido) 35, OK 12, PARCIAL 2. Sustituyen a HT-0014 y HT-0052 (marcadas SIN_FUENTE en v910: error, las páginas existen) y a HQ-0094 (PARCIAL).
- Método: sondas `m1_h6…m3_h6.mjs` (ejecutor `m_run.mjs`, biblioteca propia `m_lib.mjs`, variable `M_OUT`, el TSV se creó primero y se vuelca por tandas) sobre el motor real; 43 mutaciones M01…M43 en `m_mut.py` (copia/restaura + cmp); cada una hace fallar al menos una fila («revert verificado»). Prueba `tests/266_v911_m.mjs`.
- Tablas del Caos (HT-0014): Tabla de Recompensas 2D6 (2 Maldición de la Ambición … 12 Campeón de los Dioses) con los efectos y máximos literales; 3 tiradas incluidas + hasta 3 compradas a +25 (`rw1…rw3`); ventana ANTES de cada tirada con la tabla y TU número resaltado (se espía el dado: mismo resultado y mismo `rng` con y sin avisos); 4 y 8 repetidos se vuelven a tirar; 11 repetido mejora la Regeneración; D3 de Precisión Mortal y de Campeón de los Dioses con su propia ventana (el texto no dice cuándo se tira el D3 de Precisión Mortal: se tira una vez al obtener el resultado; decisión de diseño anotada). La IA no tiene decisión en la tabla (el libro no da ninguna). Campeón y Jefe de la Ruina: siempre pueden ser General, Dones y Mutaciones (los 17) hasta 50 pts en total (la Runa de la Bestia Ascendente solo el Jefe), textos corregidos (el «hasta 50 pts» era de Dones/Mutaciones, no de Recompensas). Aviso: la tabla no está pensada para Juego Igualado (solo texto; el organizador puede permitirla).
- Gran Cathay (HT-0052): Leva Campesina (lanzas largas / arcos; 4 pts; Anciano +8, estandarte +5, músico +5, armadura ligera +1, Escaramuzadores gratis con arcos, Emboscadores +1 0-1/1.000), Equipos de Artilleros Grulla (16 pts, 3-8, base 25x50, escudos torre: +3 solo contra el arco frontal, nada contra flanco/retaguardia, mecánica nueva con el atacante en curso `ATTU`), Fusileros Granizo de Hierro (12 pts, 4-12, bombas +2, Tirador +6), Astromante (65 pts, nivel 1; nivel 2 +30) y Astromante Supremo (125 pts, nivel 2; nivel 4 +60), ambos con Caballo cathayano +16, Yang/Yin gratis (bandera `ctYY`) y Maestría de los vientos elementales; el Supremo entra en el 0-1 por 1.000 pts con Shugengan/Maestro de la Puerta/Magistrado Señor. «Cathayan Dragon» no tiene entrada propia: es el tipo de Miao Ying (ya implementado).
- Peones oscuros / Esclavos del Caos (HQ-0094): sondas de pánico por destrucción, por rotura y huida y de «atravesado» con control sin la regla; DEFECTO corregido: la propia unidad con Peones oscuros ya NO es inmune al Pánico (el texto solo exime a las amigas). Magister: no puede ser General y solo se une a Peones oscuros.
- Texto literal: Amenaza invisible, Unión Impía, Aliados desconfiados, La Sombra Crece, Cultistas, opciones del Campeón y del Jefe de la Ruina y Falange (segmentos literales, W11-PHALANX) contrastados; sin cambios de motor salvo lo dicho.
- Tests actualizados por las unidades nuevas: 175/178 (874 unidades), 176 (tablas de peanas y frentes en `rules/verif/auto/out/`), 170 (rnd catalogado: `peekDie`, `chaosRewards`), 202 (saberes de Astromantes), 260 (33 TSV, 73 filas sustituidas, filas HU-).
- Capturas 393x852 @2x en `shots/v908/` (ventana de Recompensas con el número resaltado; unidades de Cathay).
- Quedan abiertos (con motivo): HU-0021 (IA sin decisión en la tabla: el libro no da ninguna; el constructor de la IA no trata las Recompensas compradas de forma especial) y HU-0044 (Amenaza invisible se sondeó en H5; no se duplica). Figuras 3D de las unidades nuevas: se usan las más parecidas de VASSAL/TTS (alias), no hay figura propia.
