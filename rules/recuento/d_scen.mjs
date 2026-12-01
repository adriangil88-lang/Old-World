// v902 Fase D — categoría 3: escenarios del motor (despliegue, duración, puntuación) contra su fuente. Un escenario por fila.
import { DATA, R, emit, src, eng, engLine, ROOT } from './d_lib.mjs';
import { SCN_SRC } from './d_scen_map.mjs';
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const num = (x) => { const w = WORDS[String(x).toLowerCase()]; return w ?? +String(x).replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'); };
export function tokens(t) {
  const s = new Set(); const T = t.replace(/[“”″]/g, '"').replace(/’|‘/g, "'");
  for (const m of T.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:"|'')/g)) s.add(String(num(m[1])) + '"');
  for (const m of T.matchAll(/(\d[\d.,]*)\s*(?:Victory Points|VP\b|PV\b|puntos de victoria|points?\b|pts\b|puntos\b)/gi)) s.add('V' + num(m[1]));
  for (const m of T.matchAll(/\+\s*(\d{2,4})\b/g)) s.add('V' + num(m[1]));
  for (const m of T.matchAll(/(\d+)\s*%/g)) s.add(m[1] + '%');
  for (const m of T.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\d+)\s+(?:battle\s+|game\s+)?(?:rounds?|turns?|rondas?|turnos?)\b/gi)) s.add('R' + num(m[1]));
  for (const m of T.matchAll(/\b(\d*D\d)\b/g)) s.add(m[1].replace(/^1D/, 'D'));
  return s;
}
export function scnBlock(id) {
  const [f, rx, n, force] = SCN_SRC[id]; const L = src(f).map((x) => x.replace(/\f/g, ''));
  const hits = []; for (let i = 0; i < L.length; i++) { const t = L[i].trim(); if (t.length < 80 && !/\.{4}/.test(t) && rx.test(t)) hits.push(i); }
  if (force) return { f, line: force, text: L.slice(force - 1, force - 1 + n).join('\n') };
  if (!hits.length) return null;
  const score = (i) => (L.slice(i, i + n).join(' ').match(/Deployment|Set-?up|Victory|Game Length|Scoring|Special Rules/gi) || []).length; let h = hits.reduce((a, b) => (score(b) > score(a) ? b : a), hits[0]);
  return { f, line: h + 1, text: L.slice(h, h + n).join('\n') };
}
export const REVIEW_SC = {};
export function scnProbe(id, SC = R.SCENARIOS[id]) {
  const b = scnBlock(id); if (!b) return { ok: false, why: 'sin_fuente' };
  const st = tokens(b.text); const turns = SC.turns ?? (SC.bm ? 5 : null);
  const et = tokens(SC.desc || '' ); if (SC.turns && SC.turns < 20) et.add('R' + SC.turns);
  const miss = [...et].filter((t) => !st.has(t));
  return { ok: miss.length === 0, miss, b, turns };
}
export function scen() {
  for (const id of Object.keys(R.SCENARIOS)) {
    const SC = R.SCENARIOS[id]; const motor = engLine('rules.js', new RegExp(`^  ${id}: \\{`));
    if (!SCN_SRC[id]) { emit('escenario', `${id}: ${SC.name}`, 'sin_fuente', motor, 'SIN_FUENTE', 'leído', 'sin mapa de fuente'); continue; }
    const p = scnProbe(id); const rv = REVIEW_SC[id];
    if (!p.b) { emit('escenario', `${id}: ${SC.name}`, 'sin_fuente', motor, rv ? rv[0] : 'SIN_FUENTE', 'leído', rv ? rv[1] : 'título no localizado'); continue; }
    const mut = scnProbe(id, { ...SC, desc: (SC.desc || '') + ' +9999 PV', turns: SC.turns }); const revert = !mut.ok ? 'revert verificado (+9999 PV → discrepancia)' : 'REVERT NO DETECTADO';
    emit('escenario', `${id}: ${SC.name}`, `${p.b.f}:${p.b.line}`, motor, p.ok ? 'OK' : rv ? rv[0] : 'PARCIAL', 'ejecutado: descripción y duración del motor (rules.js SCENARIOS) vs tokens del texto fuente (pulgadas, PV, rondas, %); ' + revert, (rv ? rv[1] + '; ' : '') + (p.miss.length ? 'sin respaldo literal: ' + p.miss.join(', ') : ''));
  }
}

// ---------- revisión visual (v902): las cotas de los mapas de despliegue solo están en el diagrama del PDF; se leyeron en la imagen (pdftoppm) y se contrastaron con la geometría del motor
const V = (m) => ['OK', 'mapa leído en el PDF: ' + m];
Object.assign(REVIEW_SC, {
  glory: V('Matched Play Guide, Escenario 1: zonas A/B de 12" con 12" a cada lado de la línea central (24" libres)'),
  odo: V('Core p.290: zonas de 15" de fondo, 9" de margen en los bordes cortos y 9" hasta la línea central; Break Point'),
  gisoreux: V('fase C core_7-004 (zonas A/B de 24" en los extremos cortos, 24" libres); duración aleatoria Core p.296'),
  tower: V('Core p.298: la zona llega a 12" de la torre central (zonas de 12"); «bonus of 200 Victory Points» por controlar el rasgo (texto Victory!)'),
  koth: V('Matched Play Guide, Escenario 2 (p.21): 8" de margen lateral, 10" hasta la línea central → zonas de 14"; colina «no more than 12" x 18"»; +100 PV por turno de jugador al que controle la colina'),
  drawn: V('Matched Play Guide, Escenario 3: triángulos opuestos con 24" en el borde corto'),
  close: V('Matched Play Guide, Escenario 4: zonas con 6" de margen lateral y 12" hasta la línea central; Bottleneck (bordes cortos infranqueables)'),
  encircle: V('Matched Play Guide, Escenario 6 (p.25): zonas de 12" de fondo, desplazadas, con 12" libres en bordes cortos distintos'),
  dbl_env: V('Matched Play Guide (web tow.whfb.app, 2025-07-30), Escenario Doble 1: zonas A 24"-36" y B 36"-48" a todo lo ancho, fuerzas secundarias en reserva por el borde corto; fin recomendado límite de turnos fijo o punto de ruptura (v906 H, mapa leído en la imagen de la web)'),
  dbl_fwd: V('Matched Play Guide (web tow.whfb.app, 2025-07-30), Escenario Doble 2: zonas de 12" en los 36" centrales y de 18" en los 18" de cada costado; fin recomendado límite de turnos fijo o duración aleatoria (v906 H, mapa leído en la imagen de la web)'),
  outpost: V('Matched Play Guide, Escenario Doble 3: dos zonas A/B a ambos lados de una diagonal de esquina a esquina (banda de 9" a cada lado); elemento especial en el centro; Duración Aleatoria o Punto de Ruptura (único escenario de dobles presente en el PDF)'),
  chance: V('Matched Play Guide, Escenario 5 (p.24): cuatro cuadrantes A1/A2/B1/B2 con círculo central de 18" libre'),
  flank: V('Core p.292-293: zonas centrales A/B de 12", flancos de 18", fuerza de flanqueo hasta el 33% de los puntos, seis rondas'),
  shadow: V('Razing of Westerland (PDF p.22): zona A 7,5" arriba hasta 9" del borde, zona B 7,5" abajo, 15" libres entre ellas; 500 puntos; cinco rondas'),
  loot: V('Razing of Westerland (PDF p.24-25): atacante 7,5" arriba, defensor 7,5" abajo, 15" libres, bagaje a 22"; cuatro rondas; +100 PV por bagaje y +15 PV por punto de botín'),
  hallow: V('Razing of Westerland (PDF p.26-27): triángulos de 12" y 18"; cinco rondas; +50 PV por cuarto y +100 PV por el hito'),
  bm_pitched: V('Battle March PDF p.26: franjas de 7,5" en la mesa de 44"x30"; cinco rondas (p.27 «All games of Battle March last for five rounds»)'),
  bm_random: V('Battle March PDF p.26: tabla D6 de mapas (1 Pitched Battle, 2 Close Encounter, 3 Opposed Flanks, 4 Meeting Engagement, 5 Mountain Pass, 6 Outflank)'),
  bm_close: V('Battle March PDF p.26: cuadrantes con círculo central de 15"; cinco rondas (p.27)'),
  bm_opposed: V('Battle March PDF p.26: dos triángulos con 18" entre ellos; cinco rondas (p.27)'),
  bm_meeting: V('Battle March PDF p.27: franjas de 7,5" desplazadas 11"; cinco rondas'),
  bm_pass: V('Battle March PDF p.27: zonas de 11" en los bordes cortos con 22" entre ellas; cinco rondas'),
  bm_outflank: V('Battle March PDF p.27: triángulos con bases de 22"; cinco rondas'),
  bm_weisnicht: V('Battle March PDF p.12: franjas de 7,5" arriba y abajo con el río en el centro; primer turno por Clash of Steel; cinco rondas'),
  bm_karak: V('Battle March PDF p.15: cuartos de círculo de radio 18" en esquinas opuestas con la forja; el defensor juega primero; cinco rondas'),
  matorea: ['OK', 'texto aj_bretonnia.txt:620-626: «the defender must spend between 25% and 33% of their army’s points value on an allied contingent to act as the rescue force»; el motor usa la lista aliada como fuerza de rescate (rules.js:1745) y, sin aliados, separa unidades hasta el 30% (dentro del rango 25-33%)'],
});

Object.assign(REVIEW_SC, {
  monolith: ['OK', 'Core (Linked Battles, Dark Monolith): «a single large hill (ideally more than 12" at its widest point) in the centre of the battlefield»; el motor usa una colina de 14" (≥ 12"); duración aleatoria D6+ronda ≥ 10 desde la ronda 5'],
  laststand: ['OK', 'Core (Linked Battles, Heroic Last Stand): misma colina grande central (≥ 12"; motor 14") con monolito o monumento encima; defensor en cuadrado central de 18"'],
  waystones: ['OK', 'sc_waystones.txt:26-34: +36" de largo por lista de 2.000 puntos adicional y, «if possible», también el ancho con las zonas extendidas en proporción: implementado en v902 D (4.000 pts → mesa 108"x72", zonas de 18")'],
});

// ---------- Reglas de partida y terreno de la Guía de Juego Igualado (objetivos secundarios, rasgos especiales): una cifra de la fuente se compara con la del motor por regex de línea real
const win = (f, rx, n = 4) => { const L = src(f); for (let i = 0; i < L.length; i++) { const t = L.slice(i, i + n).join(' '); const m = rx.exec(t); if (m) return { line: i + 1, m }; } return null; };
const engOne = (f, rx) => { const L = eng(f); for (let i = 0; i < L.length; i++) { const m = rx.exec(L[i]); if (m) return { line: i + 1, m }; } return null; };
export const RULES_SC = [
  ['Rasgo especial: lo controla una unidad Básica (Core) a 6" o menos con Fuerza de Unidad 10 o más, que no huya ni esté bajo Estupidez', 'matched.txt', /within 6.{1,3}of it, that has a Unit Strength of (\d+) or more/, 'rules.js', /d0\.comp !== 'core' \|\| usOf\(u\) < (\d+)\) continue;/],
  ['Rasgo especial: alcance de control 6"', 'matched.txt', /within (6).{1,3}of it, that has a Unit Strength/, 'rules.js', /if \(dd > (\d+)\) continue;\s*$/],
  ['Rasgo especial: quien lo controla al final de la batalla gana 200 PV', 'matched.txt', /controls a special feature at the end of the battle, they wina?.{0,40}bonus of (\d+) VP/, 'rules.js', /s\.objVP\[c\.owner\] \+= (\d+); logE\(ev, `\$\{facName\(s, c\.owner\)\} controla el elemento especial: \+\d+ PV`/],
  ['Rasgo especial, tabla de propiedades: 1-2 Resistencia a la magia (−3)', 'matched.txt', /Magic Resistance \(-(3)\)/, 'rules.js', /r <= 2 \? 'Resistencia a la Magia \(−(3)\)'/],
  ['Rasgo especial, tabla de propiedades: 3-4 Odio (todos los enemigos)', 'matched.txt', /3-4 Honour Thy Forebears.{0,200}Hatred \(all enemies\)|(3)-4 Honour Thy Forebears/, 'rules.js', /r <= 4 \? 'Odio \(todos los enemigos\)'/],
  ['Rasgo especial, tabla de propiedades: 5-6 Inquebrantable', 'matched.txt', /Unbreakable special rule/, 'rules.js', /: 'Inquebrantable'\}/],
  ['Tren de bagaje: controlarlo (US 10+ a 6") da 100 PV al final de la batalla', 'matched.txt', /For each baggage train a player controls at.{0,120}bonus of (\d+) VP/, 'rules.js', /out\.push\(\{ key: 'B' \+ i, unit: c, vp: (\d+), name: 'Tren de bagaje' \}\)/],
  ['Tren de bagaje: destruir el del rival da 250 PV', 'matched.txt', /destroys their opponent.s baggage train, they win.{0,12}bonus of (\d+) VP/, 'rules.js', /destruye el tren de bagaje enemigo: \+(\d+) PV/],
  ['Tren de bagaje: una unidad con Fuerza de Unidad 5 o más puede intentar destruirlo en contacto de peana', 'matched.txt', /A unit with a Unit Strength of (\d+) or more can attempt to/, 'rules.js', /usOf\(c\) >= (\d+) && !isEngaged\(s, c\) && bagTouch/],
  ['Punto de ruptura: el jugador que rompe al ejército enemigo gana 500 PV', 'matched.txt', /Breaks the opposing army.{0,60}bonus of (\d+) Victory Points/, 'rules.js', /romper al enemigo \(punto de ruptura\) \+(\d+)/],
];
export function reglas() {
  for (const [cl, sf, srx, ef, erx] of RULES_SC) {
    const a = win(sf, srx, 5), b = engOne(ef, erx); const motor = b ? `app/js/${ef}:${b.line}` : `app/js/${ef}:?`;
    if (!a) { emit('regla', cl, 'sin_fuente', motor, 'SIN_FUENTE', 'leído', 'frase no localizada en ' + sf); continue; }
    const fa = a.m[1] ?? null, fb = b ? (b.m[1] ?? null) : null; const same = !!b && (fa == null || fb == null || +fa === +fb);
    const mut = b && fb != null && fa != null ? (+fb + 1 !== +fa ? 'revert verificado (cifra del motor +1 ≠ fuente)' : 'REVERT NO DETECTADO') : 'revert: regla sin cifra (la frase del motor debe existir)';
    emit('regla', cl, `${sf}:${a.line}`, motor, same ? 'OK' : 'PARCIAL', 'ejecutado: regex de la línea real de la fuente y del motor, cifra comparada; ' + mut, same ? '' : `fuente ${fa} ≠ motor ${fb}`);
  }
}
