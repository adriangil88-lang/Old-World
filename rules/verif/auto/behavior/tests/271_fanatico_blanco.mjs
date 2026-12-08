// v913 H7 — FAQ RH 1.5.3 «Death of a Fanatic»: «a Fanatic can be targeted by enemy shooting as if it were a lone character» (rules/new/web_v907.txt:116)
import { T, R, DATA, game, U, ok, eq, dice, diceAll, put, cur, msgs } from '../lib2.mjs';
const mk = () => {
  const s = game([{ type: 'night_gobs', models: 10 }], [{ type: 'handgunners', models: 10 }], { f: ['orcs', 'empire'], phase: 'shoot', active: 1 });
  const sh = s.units.find((u) => u.owner === 1 && R.rangedOf(u)); put(sh, 36, 44, -Math.PI / 2);
  const gob = s.units.find((u) => u.owner === 0); put(gob, 10, 5, Math.PI / 2);
  const F = { id: 'f1', owner: 0, x: 36, y: 30, rel: 'x', dead: false }; s.fanatics = [F]; s.fanSeq = 1; cur(s); return { s, sh, F };
};
T('v913-fanatico-blanco-legal', 'rules/new/web_v907.txt:116 (FAQ RH 1.5.3 Death of a Fanatic)', 'Un Fanático suelto aparece entre los objetivos legales de disparo del rival, y no del propio dueño', () => {
  const { s, sh, F } = mk(); const ts = R.legalShootTargets(s, sh); ok(ts.some((t) => t.id === 'fan:f1'), 'el Fanático no es objetivo legal: ' + ts.map((t) => t.id));
  const own = s.units.find((u) => u.owner === 0 && R.rangedOf(u)); if (own) { put(own, 36, 40); ok(!R.legalShootTargets(s, { ...own, owner: 0 }).some((t) => t.id === 'fan:f1'), 'el dueño no puede dispararle'); }
  F.dead = true; ok(!R.legalShootTargets(s, sh).some((t) => t.id === 'fan:f1'), 'un Fanático muerto no es objetivo');
});
T('v913-fanatico-blanco-impacto', 'rules/new/web_v907.txt:116', 'Un impacto herido mata al Fanático (R3, 1 Herida, sin salvación) y se retira como baja, sin pánico', () => {
  const { s, sh, F } = mk(); diceAll(6); const n0 = s.units.length; const r = R.apply(s, { t: 'shoot', id: sh.id, target: 'fan:f1' });
  ok(r.ok !== false, 'el disparo no se resolvió: ' + JSON.stringify(r).slice(0, 200)); ok(F.dead, 'el Fanático sigue vivo tras impactos y heridas seguros'); eq(s.units.length, n0, 'la unidad transitoria queda en la mesa');
});
T('v913-fanatico-blanco-fallo', 'rules/new/web_v907.txt:116', 'Con todos los dados a 1 el disparo falla y el Fanático sobrevive; la unidad transitoria se retira siempre', () => {
  const { s, sh, F } = mk(); diceAll(1); const n0 = s.units.length; const r = R.apply(s, { t: 'shoot', id: sh.id, target: 'fan:f1' });
  ok(r.ok !== false, 'no se resolvió'); ok(!F.dead, 'el Fanático murió con todo fallos'); eq(s.units.length, n0, 'la unidad transitoria queda en la mesa');
});
T('v913-fanatico-blanco-ldv', 'rules/new/web_v907.txt:116', 'Un Fanático fuera de la línea de visión o del alcance no es objetivo legal', () => {
  const { s, sh, F } = mk(); F.y = 5; ok(!R.legalShootTargets(s, sh).some((t) => t.id === 'fan:f1'), 'fuera de alcance debe ser ilegal');
});
