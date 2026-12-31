// v1078 — los avisos de impactar, herir, salvar, disparar y cargar muestran los dados que se van a tirar (D6, caras 1-6, para qué sirve cada uno).
import { T, R, DATA, game, U, ok, eq, bout, cur, put, diceAll, dlog, resetDice, msgs } from '../lib2.mjs';
const CORE = 'rules/core.txt';
// ejecuta f(c) sobre copias del estado confirmando cada aviso con OK (como la interfaz: restaura, responde y repite); devuelve los avisos en orden y el estado final
function ackRun(s, f, p = [0, 1]) {
  const needs = []; const ans = {};
  for (let k = 0; k < 400; k++) {
    const c = structuredClone(s); c.ans = { ...ans }; c.askMode = { ack: Object.fromEntries(p.map((x) => [x, true])) };
    const n0 = dlog().length; const log0 = dlog().slice();
    try { const r = f(c); c.askMode = null; c.ans = null; return { r, s: c, needs }; } catch (e) {
      if (!e.need) throw e; ok(e.need.ack === true && e.need.opts[0][0] === 'ok', 'el aviso debe ser de tipo ack con botón OK');
      needs.push({ ...e.need, rolled: dlog().length - n0 }); ans[e.need.k] = 'ok'; globalThis.__DLOG = log0;
    }
  }
  throw new Error('demasiados avisos');
}
const mk = (o = {}) => bout('state_troops', {}, 'orc_boyz', {}, { noFight: true, charge: 4, fa: 'empire', fb: 'orcs', ...o });
const stateSig = (s) => JSON.stringify([s.rng, s.units.map((u) => [u.id, u.x, u.y, u.models, u.wounds, u.fleeing])]);
const plan = (n) => (n.tbls || []).find((t) => t.k === 'plan');
T('v1078-dados-melee', CORE + ' (Combat phase: 1.2 To Hit chart, 1.3 To Wound chart)', 'Cuerpo a cuerpo: el aviso de impactar anuncia los D6 (uno por ataque, necesario 4+) y el de herir anuncia los D6 de herir y cada salvación del defensor, con su valor', () => {
  const r = mk(); const s = r.s; cur(s);
  const a = ackRun(s, (c) => { cur(c); const ev = []; R.resolveCombats(c, ev); return ev; });
  const h = a.needs.find((n) => n.title === 'Tirada para impactar'), w = a.needs.find((n) => n.title === 'Tirada para herir');
  const ph = plan(h), pw = plan(w); ok(ph && pw, 'falta la vista previa de dados');
  eq(ph.rows[0].lab, 'Impactar'); eq(ph.rows[0].need, 4); ok(/D6/.test(ph.rows[0].cnt), ph.rows[0].cnt);
  eq(pw.rows[0].lab, 'Herir'); eq(pw.rows[0].need, 5); ok(pw.rows.some((x) => /Salvaci/.test(x.lab)), 'falta la salvación');
});
T('v1078-dados-disparo', CORE + ' (Shooting: To Hit chart)', 'Disparo: el aviso anuncia los D6 (uno por disparo) y el valor necesario para impactar', () => {
  const s = game([{ type: 'emp_archers', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a0 = put(U(s, 'emp_archers'), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 30, Math.PI / 2); cur(s); diceAll(1);
  const a = ackRun(s, (c) => { cur(c); const ev = []; R.resolveShot(c, c.units.find((x) => x.id === a0.id), c.units.find((x) => x.id === t.id), ev); return ev; });
  const n = a.needs.find((x) => /impactar/.test(x.title)), p = plan(n); ok(p, 'falta la vista previa'); eq(p.rows[0].need, n.tbls.find((x) => x.k === 'grid').need.replace('+', '') * 1);
});
T('v1078-dados-montura', CORE + ' (Mounts: the mount attacks with its own Weapon Skill)', 'Un personaje montado: el aviso de impactar separa los dados del jinete y los de la montura, cada uno con su propia HA y su valor', () => {
  const r = bout('empire_lord_peg', {}, 'orc_boyz', {}, { noFight: true, charge: 4, fa: 'empire', fb: 'orcs' }); const s = r.s; cur(s);
  const a = ackRun(s, (c) => { cur(c); const ev = []; R.resolveCombats(c, ev); return ev; });
  const h = a.needs.find((n) => n.title === 'Tirada para impactar'), p = h && plan(h); ok(p, 'sin vista previa');
  ok(p.rows.some((x) => /jinete/.test(x.lab)) && p.rows.some((x) => /montura/.test(x.lab)), JSON.stringify(p.rows.map((x) => x.lab)));
});
