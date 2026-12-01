// v904 — Fase F, bloque 3: probabilidad de carga con Potencia de vapor (Steam Tank, FoF «Temperamental», fof.txt:2796-2806).
import { H, R, DATA, row, S, M, GEOM, put, U, ok, eq, cur, resetDice, FOF } from './f_h.mjs';
const CAT = 'carga_vapor';
const SRC = () => S(FOF, /Temperamental/) + ' ; ' + S(FOF, /Phweee/);
const MOT = () => M(/const stm = has\(u, 'steamPower'\)/);
const MOT2 = () => M(/if \(stm && \(a === 1 \|\| b === 1\)/);
function scene(dist, wounds) {
  resetDice(); const s = H.game([{ type: 'steam_tank', models: 1, files: 1 }], [{ type: 'orc_boyz', models: 10, files: 5 }], { f: ['empire', 'orcs'], phase: 'move' });
  const a = U(s, 'steam_tank', 0), b = U(s, 'orc_boyz', 1); a.wounds = wounds; put(a, 36, 40, -Math.PI / 2);
  const da = GEOM.dims(a), db = GEOM.dims(b); put(b, 36, 40 - da.d / 2 - dist - db.d / 2, Math.PI / 2); R.syncJoined(s); cur(s); return { s, a, b };
}
// enumeración independiente de las 36 tiradas
function enumP(need, wounds) { let ok36 = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) { const ones = (x === 1) + (y === 1); if (ones === 2) continue; if (ones === 1 && wounds <= 1) continue; if (Math.max(x, y) >= need) ok36++; } return ok36 / 36; }
export function run() {
  const mv = DATA.UNITS.steam_tank.M;
  for (const w of [1, 2, 3, 10]) for (const d of [mv + 1, mv + 2, mv + 3, mv + 4, mv + 5, mv + 6]) {
    const need = d - mv;
    row(CAT, `Steam Tank con ${w} Herida(s), objetivo a ${d}" (hace falta ${need} en 2D6 mayor): la probabilidad de carga descarta el doble 1 (siempre) y el 1 simple con 1 Herida`, SRC(), MOT2(), () => { const { s, a, b } = scene(d, w); const r = R.chargeOdds(s, a, b); const e = enumP(need, w); ok(Math.abs(r.p - e) < 1e-9, `chargeOdds ${r.p} frente a ${e}`); ok(r.exact === true, 'exacta'); return true; }, { desc: 'chargeOdds.p comparada con la enumeración de 36 tiradas', fix: true, mut: 'F06' });
  }
  row(CAT, 'La nota de la estimación explica Temperamental (¡Bang!/¡Phweee!) para el jugador', SRC(), MOT(), () => { const { s, a, b } = scene(mv + 3, 3); const r = R.chargeOdds(s, a, b); ok(r.notes.some((n) => /Temperamental/.test(n) && /Bang/.test(n) && /Phweee/.test(n)), r.notes.join('|')); return true; }, { desc: 'chargeOdds.notes' });
  row(CAT, 'Sin Potencia de vapor (Orcos en el mismo caso) la probabilidad es la de 2D6 mayor sin recortes', SRC(), MOT(), () => { resetDice(); const s = H.game([{ type: 'state_troops', models: 10, files: 5 }], [{ type: 'orc_boyz', models: 10, files: 5 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = U(s, 'state_troops', 0), b = U(s, 'orc_boyz', 1); put(a, 36, 40, -Math.PI / 2); const da = GEOM.dims(a), db = GEOM.dims(b); const d = DATA.UNITS.state_troops.M + 3; put(b, 36, 40 - da.d / 2 - d - db.d / 2, Math.PI / 2); R.syncJoined(s); cur(s); const r = R.chargeOdds(s, a, b); let n = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (Math.max(x, y) >= 3) n++; ok(Math.abs(r.p - n / 36) < 1e-9, r.p + ' vs ' + n / 36); return true; }, { desc: 'chargeOdds.p de unidad sin vapor' });
  // la IA usa la misma estimación para decidir cargar
  row(CAT, 'La IA y la estimación comparten chargeOdds: con doble 1 imposible la probabilidad del Steam Tank a M+11 es 0', SRC(), MOT(), () => { const { s, a, b } = scene(mv + 11, 3); eq(R.chargeOdds(s, a, b).p, 0, 'p'); return true; }, { desc: 'chargeOdds.p de carga imposible' });
}
