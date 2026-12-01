# Recuento final integrado (Fase H2, v907)

> Este archivo lo genera `rules/recuento/g_count.mjs --write`; todo número sale de ese script (que lee los TSV de veredictos). El test 260 vuelve a generarlo y exige que coincida byte a byte.

## 1. Cómo se cuenta

- Una **fila** es un veredicto individual de una fase (B2, B3, B4/B4b/B4c, C1-C8, D, E/E2, F, H). El estado de una fila es el **último veredicto** que recibió: en Core + FAQ la cadena es B4c > B4b > B4 > B3 > B2; las filas de libros/Dawn/Renegade son las de C1-C8; D es la auditoría inversa motor → fuente (objetos, hechizos, escenarios); E/E2 el juego igualado; F los límites de motor.
- Clases: **OK** (coincide con la fuente), **DEFECTO corregido** (la fila halló un fallo del motor y se corrigió; la nota lo dice con «CORREGIDO…» o cita el cierre; las pruebas 223-259 re-ejecutan la sonda sobre el motor actual), **DEFECTO abierto** (sin corrección), **PARCIAL**, **AUSENTE**, **SIN_FUENTE** (la fuente no existe o no es legible: no se inventa), **NA** (ambientación, mesa física, organización de torneo; excluido del porcentaje).
- **% exacto** = (OK + DEFECTO corregido) / (filas − NA). **% ponderado** = (OK + DEFECTO corregido + ½·PARCIAL) / (filas − NA). **% exacto con fuente** = igual que el exacto pero quitando también las SIN_FUENTE del denominador.
- Las filas se suman tal cual: una misma cláusula puede tener filas en fases distintas (p. ej. D es la auditoría inversa de lo que C y E ya leyeron hacia delante; F repite la lista de mercenarios de C). Por eso el total es de **filas de veredicto**, no de cláusulas únicas del corpus. Las filas sustituidas (73) no se cuentan; las 13 filas «TOTAL …» que B4 copió del TSV heredado («no se cuenta») tampoco.

## 2. Total

| Ámbito | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **TOTAL (todas las fases)** | 13.989 | 13.276 | 621 | 0 | 6 | 1 | 1 | 84 | 99,9 % | 100,0 % | 99,9 % |
| de ellas: los 19 libros de ejército | 9.267 | 8.924 | 326 | 0 | 0 | 0 | 0 | 17 | 100,0 % | 100,0 % | 100,0 % |

Resultado: 13.897 de 13.905 filas evaluables conformes (99,9 %); 13.276 lo eran desde el principio (95,5 %) y 621 eran defectos que se corrigieron. Abiertos: 0 DEFECTO, 6 PARCIAL, 1 AUSENTE, 1 SIN_FUENTE.

## 3. Por bloque

| Bloque | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Core (Rulebook) | 969 | 881 | 44 | 0 | 0 | 0 | 0 | 44 | 100,0 % | 100,0 % | 100,0 % |
| FAQ del Core | 305 | 299 | 2 | 0 | 0 | 0 | 0 | 4 | 100,0 % | 100,0 % | 100,0 % |
| FAQ de libros (FoF, Ravening Hordes) | 198 | 177 | 15 | 0 | 0 | 0 | 0 | 6 | 100,0 % | 100,0 % | 100,0 % |
| Legacy (7 libros) | 3.657 | 3.462 | 178 | 0 | 0 | 0 | 0 | 17 | 100,0 % | 100,0 % | 100,0 % |
| Arcane Journals (9 libros + Westerland) | 4.688 | 4.572 | 116 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Cathay | 349 | 348 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Battle March | 262 | 261 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Dawn (Cathay Dawn + escenarios Dawn) | 352 | 317 | 35 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Renegade (web) | 315 | 315 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Actualizaciones oficiales recientes (FAQ 1.5.3, Cathay 1.5.2, Marcha del Caos, Seize the Tower, terreno alterno; v907) | 298 | 191 | 86 | 0 | 6 | 1 | 1 | 13 | 97,2 % | 98,2 % | 97,5 % |
| Juego igualado (Matched Play Guide) | 392 | 348 | 44 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Composición de ejércitos del Core (E2) | 461 | 461 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| FAQ ejecutada por inventario (E2) | 459 | 459 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Objetos mágicos (D) | 695 | 695 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Hechizos y Saberes (D) | 189 | 187 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Escenarios y reglas de escenario (D) | 53 | 53 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Límites de motor (F) | 347 | 250 | 97 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |

Notas: «Arcane Journals» suma los 9 AJ de los 19 libros más Westerland (fuera de los 19). «Dawn» incluye cathay_dawn y los escenarios Dawn (shores, tower, waystones); «Cathay» es cathay_aj + cathay_notes. El Core y las FAQ incluyen las filas de Parte 0 de C6b/C7 (correcciones del núcleo halladas al auditar libros).

### 3.1 Los 19 libros de ejército, uno a uno

| Libro | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Enanos del Caos (Legacy) | 141 | 121 | 20 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Daemons del Caos (Legacy) | 643 | 610 | 29 | 0 | 0 | 0 | 0 | 4 | 100,0 % | 100,0 % | 100,0 % |
| Elfos Oscuros (Legacy) | 497 | 464 | 20 | 0 | 0 | 0 | 0 | 13 | 100,0 % | 100,0 % | 100,0 % |
| Hombres Lagarto (Legacy) | 633 | 598 | 35 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Reinos Ogros (Legacy) | 627 | 574 | 53 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Skaven (Legacy) | 532 | 519 | 13 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Condes Vampiro (Legacy) | 584 | 576 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Hombres Bestia | 463 | 452 | 11 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Bretonia | 497 | 491 | 6 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Guerreros del Caos | 569 | 547 | 22 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Enanos | 462 | 457 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Imperio | 429 | 420 | 9 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Altos Elfos | 486 | 473 | 13 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Orcos y Goblins | 662 | 634 | 28 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Reyes Funerarios | 385 | 372 | 13 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| AJ Elfos Silvanos | 379 | 375 | 4 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Battle March (Battlemarch Quickref) | 262 | 261 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Cathay (Arcane Journal + notas) | 349 | 348 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Dawn + Renegade + escenarios Dawn (dawn_renegade_sc) | 667 | 632 | 35 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| **Subtotal 19 libros** | 9.267 | 8.924 | 326 | 0 | 0 | 0 | 0 | 17 | 100,0 % | 100,0 % | 100,0 % |
| (fuera de los 19) AJ Westerland (OCR 300 dpi) | 356 | 351 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |

Desglose de `dawn_renegade_sc`:

| Parte | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Dawn (cathay_dawn + escenarios Dawn) | 352 | 317 | 35 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| Renegade (web) | 315 | 315 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |

### 3.2 Por categoría (D, E y F)

| Fase | categoría | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D · escenario | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| D · hechizo | 152 | 152 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| D · objeto | 695 | 695 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| D · regla | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| D · saber | 37 | 35 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · PV_comunes | 10 | 9 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · armas_combinadas | 10 | 8 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · composicion_core | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_aliados | 32 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_destacamentos | 136 | 136 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_listas | 131 | 131 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_mercenarios | 134 | 134 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_muster | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · core_nombrados | 22 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · dobles | 6 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · dominio | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · esc_hill | 12 | 11 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · escenario_azar | 24 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · faq_cathay | 22 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · faq_core | 249 | 249 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · faq_fof | 105 | 105 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · faq_rh | 83 | 83 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · fin_partida | 7 | 3 | 4 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · gran_refriega | 8 | 6 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · listas_pct | 135 | 135 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · puntos_torneo | 10 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · secundarios | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · secundarios_multi | 21 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E · tabla_PV | 66 | 66 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · apoyo_caballeria | 78 | 78 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · carga_terreno | 28 | 19 | 9 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · carga_vapor | 27 | 3 | 24 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · cargas_especiales | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · carro_personaje | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · desafio_montura | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · fuentes_faltantes | 8 | 6 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · golpear_primero | 62 | 62 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · mano_khaine | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · reparto_edificio | 26 | 2 | 24 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · reparto_lanza | 9 | 1 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · reparto_variopinto | 27 | 0 | 27 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F · ui_navegador | 18 | 15 | 3 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |

### 3.3 Por fase

| Fase (último veredicto) | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B2 | 12 | 9 | 0 | 0 | 0 | 0 | 0 | 3 | 100,0 % | 100,0 % | 100,0 % |
| B3 | 703 | 638 | 27 | 0 | 0 | 0 | 0 | 38 | 100,0 % | 100,0 % | 100,0 % |
| B4 | 739 | 702 | 24 | 0 | 0 | 0 | 0 | 13 | 100,0 % | 100,0 % | 100,0 % |
| C1 | 141 | 121 | 20 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C2 | 100 | 72 | 28 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C2b | 1.031 | 999 | 15 | 0 | 0 | 0 | 0 | 17 | 100,0 % | 100,0 % | 100,0 % |
| C3 | 1.039 | 972 | 67 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C3b | 130 | 115 | 15 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C3c | 100 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C4 | 1.116 | 1.095 | 21 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C5 | 1.529 | 1.490 | 39 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C6 | 1.335 | 1.309 | 26 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C6b | 49 | 44 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C7 | 1.793 | 1.737 | 56 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| C8 | 1.278 | 1.241 | 37 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| D | 937 | 935 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| E | 1.262 | 1.240 | 22 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| F | 347 | 250 | 97 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| H | 50 | 28 | 22 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| I | 134 | 108 | 9 | 0 | 4 | 1 | 0 | 12 | 95,9 % | 97,5 % | 95,9 % |
| J | 36 | 34 | 0 | 0 | 0 | 0 | 1 | 1 | 97,1 % | 97,1 % | 100,0 % |
| K | 27 | 25 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| L | 52 | 12 | 40 | 0 | 0 | 0 | 0 | 0 | 100,0 % | 100,0 % | 100,0 % |
| M | 49 | 12 | 35 | 0 | 2 | 0 | 0 | 0 | 95,9 % | 98,0 % | 95,9 % |

Core + FAQ: universo heredado de 1.437 filas (core_1…8, faq_core_1…4, faq_libros); filas sin veredicto ciego de B3/B4 (se quedarían con el «OK» del implementador): 0.

## 4. Defectos

| Fase | DEFECTO corregido | DEFECTO abierto |
|---|---|---|
| B3 | 27 | 0 |
| B4 | 24 | 0 |
| C1 | 20 | 0 |
| C2 | 28 | 0 |
| C2b | 15 | 0 |
| C3 | 67 | 0 |
| C3b | 15 | 0 |
| C3c | 12 | 0 |
| C4 | 21 | 0 |
| C5 | 39 | 0 |
| C6 | 26 | 0 |
| C6b | 5 | 0 |
| C7 | 56 | 0 |
| C8 | 37 | 0 |
| D | 2 | 0 |
| E | 22 | 0 |
| F | 97 | 0 |
| H | 22 | 0 |
| I | 9 | 0 |
| L | 40 | 0 |
| M | 35 | 0 |
| K | 2 | 0 |
| **Total** | **621** | **0** |

Los 621 DEFECTO se clasifican como corregidos porque su nota lo dice (palabras «CORREGIDO», «corregido», «cierre», «cerrado en»…); 4 filas no lo dicen con esas palabras y se aceptan con una justificación explícita comprobada en el test 260: b3_t11|core6-109, c2b|DDm-581, c3|C2B-002, c3|C2B-003.

## 5. Pendientes: PARCIAL, SIN_FUENTE y lo que haría falta

Filas pendientes (PARCIAL + AUSENTE + SIN_FUENTE + DEFECTO abierto): 8, agrupadas en 4 asuntos distintos (una misma carencia puede aparecer en varias fases: p. ej. los mercenarios están en C3, C3c, C4 y F).

1. **Escaramuza: carga fallida, choques entre modelos sin texto** — filas: `j HR-0028` (1 SIN_FUENTE).
   - Motivo: v909 H4 cerró el campeón apuntado (ranura propia y sustitución por la FAQ), la separación tras el combate, el hueco de la resurrección (popups con vista previa y decisor de la IA), el reparto por modelo de la IA con cobertura por modelo (A/B sin empeorar) y la carga fallida (cada modelo avanza la tirada hacia el objetivo; los Escaramuzadores solo forman al contacto). El libro no dice qué pasa si dos modelos chocan, si uno queda a menos de 1" del enemigo ni cómo se conserva la coherencia durante el avance fallido (Core p.121, p.184-187, FAQ, AJ y rules/new revisados).
   - Hace falta: FUENTE: texto del libro sobre choques y coherencia en la carga fallida de Escaramuzadores (hoy avance proporcional que conserva forma y coherencia).
2. **Colocación alterna de terreno: solo falta la prueba automática del DOM** — filas: `i HQ-0152` (1 PARCIAL).
   - Motivo: El flujo de interfaz existe (ventana por pieza, tirada enfrentada, deshacer, turno de la IA con el decisor aprendido) y se comprobó en el navegador con capturas 393x852 @2x en shots/v904; el motor está cubierto por filas ejecutadas. No hay sonda del DOM en la batería.
   - Hace falta: TRABAJO: una prueba de interfaz automática del editor alterno (Playwright en la batería).
3. **FAQ RH 1.5.3: Fanático como blanco de disparo y reglas sin sonda** — filas: `i HQ-0078`, `i HQ-0080`, `i HQ-0081`, `i HQ-0083` (1 AUSENTE, 3 PARCIAL).
   - Motivo: Un Fanático puede ser blanco de disparos enemigos como personaje solitario (los Fanáticos son marcadores, no unidades: falta el objetivo de disparo). Heraldo Real, Capataz eterno y Alzar a los Muertos están aplicados pero sin sonda de comportamiento ejecutable.
   - Hace falta: TRABAJO: objetivo de disparo para el Fanático y sondas de esas tres reglas.
4. **AJ La Marcha del Caos (2026): sin decisión de IA en las Recompensas y Amenaza invisible sin sonda propia** — filas: `m HU-0021`, `m HU-0044` (2 PARCIAL).
   - Motivo: v911 H6 implementó y sondeó con texto literal la Tabla de Recompensas (ventana con el número resaltado ANTES de tirar, repetición de 4/8, máximos), Dones/Mutaciones y General para el Campeón y el Jefe de la Ruina, y Peones oscuros (pánico por destrucción/huida/atravesado; sin inmunidad propia). Quedan: (1) el libro no da ninguna decisión en la tabla, así que la IA solo tira (no hay nada que aprender) y su constructor compra Recompensas extra sin tratarlas de forma especial; (2) Amenaza invisible (±1 a la llegada y 4") se sondeó en la Fase H5 (HT-0027/0028) y no se duplica.
   - Hace falta: DECISIÓN DE DISEÑO: si el constructor de la IA debe comprar Recompensas extra (+25 pts) y con qué criterio; el texto no lo dice (no se inventa).

### 5.1 NA relevantes (no cuentan en el porcentaje)

- Core + FAQ: 54 filas NA (ambientación, reconstrucciones históricas, reglas de mesa física).
- 17 filas (legacy) `c2b DDm-539` … `c2b DEm-412`: Variante generada por mkVariant (perfil heredado de la base): sin cláusula propia
- 1 fila (nuevas) `i HQ-0127`: Texto de ambientación; sin cláusulas de juego. Las Marcas del Caos se verifican en las filas de Marcas de Heraldos/Lobos y en el RH (Fase C anteriore…
- 1 fila (nuevas) `i HQ-0128`: Narrativa; las reglas de los Artefactos que llevan su nombre se verifican en las filas de objetos.
- 1 fila (nuevas) `i HQ-0129`: Narrativa; el escenario jugable (p. 18-19) se verifica en las filas «Ruinas de Hollum».
- 1 fila (nuevas) `i HQ-0130`: Fotografías de ejércitos y notas de pintura; sin cláusulas.
- 1 fila (nuevas) `i HQ-0131`: Sin mecánica.
- 1 fila (nuevas) `i HQ-0132`: Introducción histórica; sin mecánica.
- 1 fila (nuevas) `i HQ-0133`: Opción «Cualquier ejército» (free: true) del selector de listas; verificada en la fila de listas.
- 1 fila (nuevas) `i HQ-0135`: El contingente aliado del Core p.280 está implementado; sin comportamiento obligatorio que verificar.
- 1 fila (nuevas) `i HQ-0136`: La aplicación conserva el selector manual (botón de escenario) junto al botón de sorteo; ambos disponibles.
- 1 fila (nuevas) `i HQ-0137`: Acto social entre personas; en la aplicación las unidades de ambos bandos son visibles en la mesa de despliegue desde el inicio, sin información ocul…
- 1 fila (nuevas) `i HQ-0138`: Consejo de comodidad para el jugador («no es necesario»); la aplicación muestra la ficha de cada unidad en cualquier momento.
- 1 fila (nuevas) `i HQ-0142`: Cada partida se juega con las reglas individuales (verificadas en el resto del recuento).
- 1 fila (nuevas) `j HR-0018`: No hay efecto que suprimir en el motor, la cláusula se cumple por ausencia (comprobado leyendo todos los puntos donde se pone disrupted = true).

## 6. Capa heredada v732 (solo referencia, NO entra en los totales)

Los TSV `rules/recuento2/*.tsv` (19 libros) y `rules/recuento/core_*.tsv`, `faq_*.tsv` conservan los estados marcados por los implementadores en v732-v737. Sus PARCIAL/AUSENTE están obsoletos: cada libro fue releído cláusula a cláusula en C1-C8 y Core/FAQ en B3/B4. Se listan para que se vea que el recuento actual no los usa:

| Capa | Filas | OK | PARCIAL | AUSENTE | NA |
|---|---|---|---|---|---|
| Core (core_1…8) | 934 | 879 | 0 | 0 | 55 |
| FAQ (faq_core_1…4 + faq_libros) | 503 | 486 | 0 | 0 | 17 |
| 19 libros (recuento2) | 3.777 | 3.463 | 202 | 17 | 95 |

## 7. Método y validaciones

- Ficheros leídos: 33 TSV de veredictos; 14.914 filas brutas → 13.989 filas contadas.
- Validación: cabecera exacta por fichero, número de columnas por fila, veredicto ∈ {OK, DEFECTO, PARCIAL, AUSENTE, NA, SIN_FUENTE} (B3 admite OK_GREP/SIN_VERIFICAR solo como paso intermedio, ninguno sobrevive al estado final), id único por fichero y por fase (B3: último veredicto por id entre tramos; B4: reverificaciones de b4b/b4c sustituyen a b4). Errores de validación: 0.
- Core + FAQ: 1.437 ids heredados + 5 filas extra (B3 P1-a, B3 P1-b, B3 P1-c, B3 P1-d, B4 core_8|core_8-lateral), estado final por id.
- Citas: el test 260 comprueba que toda cita archivo:línea de las filas OK (motor y fuente) apunta a un archivo existente de `app/js`, `rules` o `rules/new` y a una línea ≤ longitud del archivo.
- Límites: (1) las filas OK que ninguna fase muestreó siguen sin relectura independiente (B4c midió 2,0 % de fallo sobre 100 filas; IC 95 % 0,55-7,0 %); (2) las filas de E2 «FAQ ejecutada» ejecutan las pruebas existentes que cubren cada entrada, no sondas ciegas nuevas; (3) los mapas que son imagen no se contrastan cota a cota (SIN_FUENTE); (4) el total suma filas de varias fases y no equivale a cláusulas únicas.

