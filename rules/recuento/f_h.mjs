// v904 — Fase F: utilidades de sondas (combate con popups, escenas) sobre el motor REAL. Importa las del arnés de comportamiento.
import * as H from '../verif/auto/behavior/lib3.mjs';
import { R, DATA, row, srcLine, engLine, E, emit } from './f_lib.mjs';
export { H, R, DATA, row, srcLine, engLine, E, emit };
export const { GEOM, game, put, U, ok, eq, asks, diceAll, dice, cur, fight, engage, charged, resetDice, msgs } = H;
export const CORE = 'new/core_rulebook.txt', FAQC = 'new/faq_core.txt', FOF = 'fof.txt', FAQFOF = 'new/faq_fof.txt', CD = 'new/leg_chaosdwarfs.txt', DAWN = 'new/cathay_dawn.txt';
// cita de fuente: fichero:línea de la primera línea que cumple rx (una sola línea del OCR)
export const S = (f, rx) => srcLine(f, rx);
export const M = (rx, f = 'rules.js') => engLine(f, rx);
// «N ataques» que el atacante `an` dirige a cada unidad (nombre → [ataques]) según los mensajes del combate
export function atkTo(ev, an) {
  const out = {}; for (const e of ev) { const m = new RegExp('^' + an.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' golpea a (.+?) \\((\\d+) ataques?, (\\d+) impactos?\\)').exec(e.msg || ''); if (m) (out[m[1]] ||= []).push(+m[2]); }
  return out;
}
export const sum = (a) => a.reduce((t, x) => t + x, 0);
// escena: la unidad a (jugador 0) trabada por su frente con DOS unidades enemigas b y c que la tocan por la izquierda y la derecha de su punta
export function twoFoes(aT, aX, foeT = 'state_troops', o = {}) {
  const fa = H.F(aT), fb = o.fb || (fa === 'empire' ? 'orcs' : 'empire'), ft = o.foeT || (fb === 'orcs' ? 'orc_boyz' : 'state_troops');
  const s = game([{ type: aT, models: aX.models ?? (DATA.UNITS[aT].min || 1), ...aX }], [{ type: ft, models: 10 }, { type: ft, models: 10 }], { f: [fa, fb], phase: 'combat', ...(o.g || {}) });
  const a = U(s, aT, 0), [b, c] = s.units.filter((u) => u.type === ft && u.owner === 1);
  put(a, 36, 30, -Math.PI / 2); const da = GEOM.dims(a), db = GEOM.dims(b), edge = 30 - da.d / 2;
  put(b, 36 - db.w / 2 + 0.2, edge - db.d / 2 - 0.02, Math.PI / 2); put(c, 36 + db.w / 2 + 0.2, edge - db.d / 2 - 0.02, Math.PI / 2);
  if (c.name === b.name) c.name += ' B'; o.setup?.(s, a, b, c); R.syncJoined(s); cur(s); return { s, a, b, c };
}
// resuelve la fase de combate; ans(n) elige la respuesta de cada popup (por defecto, la opción por defecto); devuelve {o, win} con win = popup «Reparto de los ataques» (el primero)
export function fightAns(s, ans = () => undefined, who = [0, 1]) {
  const o = asks(s, (z) => fight(z), who, ans); const wins = o.needs.filter((n) => n.title === 'Reparto de los ataques' && n.num); return { o, win: wins[0] || null, wins, maxSum: wins.reduce((t, w) => t + w.num.max, 0) };
}
