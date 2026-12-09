# Auditoría del mod «Old World Setup» (Workshop 3243779874, Orkimedes) — v932

El mod no trae reglas en código (su script Lua mide 487 caracteres). Trae escenografía, plantillas, marcadores,
15 saberes de magia + hechizos Legacy, dados y PDFs (reglamento, listas Legacy).

## Escenografía (decorado, paquete hd/xp_terrain.json)
Santuario de la Luna Loca, Estrado sigmarita, Bóveda de tormenta, Bosque despertado, Columna de cristal, ruinas A/C/D/E,
escombros, túmulos, mercado, rocas, nieve: ya estaban. **v932 añade el Templo de las Calaveras** (malla real del mod;
la textura original no es descargable desde el taller en este entorno → textura de hueso procedural).

## Reglas de la escenografía (Core pp.268-275)
- Decorados < 2": se ignoran para movimiento y combate; pueden tapar la línea de visión (Core p.271 «Battlefield Decoration»).
- Piezas mayores: «Combining Terrain Categories» (p.271): los jugadores acuerdan cómo se tratan. **v932**: en el editor de
  terreno, cada pieza decorativa tiene un selector «Reglas de la pieza» (Decorado, Bosque, Colina, Pantano, Ruina, Edificio,
  Muro bajo): conserva el modelo del mod y aplica las reglas de esa categoría.
- Rasgos especiales (Monolito arcano, Monumento de gloria, Ruinas oscuras, Torre; Core pp.272-275): ya estaban en el motor
  (control por proximidad/ocupación, PV, reglas propias). Ningún libro asigna reglas propias a Loonshrine, Dais, Stormvault,
  Temple of Skulls o Wyldwood, por lo que no se inventan.

## Plantillas
- Plantilla de llama y vórtices (Pilar de Fuego, Pie de Gork, Vórtice del Caos, Espíritu Elemental, Tempestad): en el motor.
- Plantillas redondas de 3" y 5" (`blast3`, `blast3s`, `blast5`, `fist`, armas con `blast`/`blast5`): en el motor (blastCount
  con radio 1,5" / 2,5"). **v932**: al fijar el punto de puntería se dibuja el círculo de la plantilla (3"/5"; vórtice: su tamaño).

## Marcadores y dados
- Marcadores de huida y resolución del combate: en el motor. Mejoras/penalizaciones: el motor aplica los efectos solo y los
  muestra como iconos junto a la unidad (fxIcons); no hay fichas físicas.
- Mesa de dados / «Dice Vortex»: el juego ya muestra los dados rodando en cada tirada (ventana de tiradas).
