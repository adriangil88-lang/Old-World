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
