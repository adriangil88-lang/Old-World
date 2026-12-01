// v906 Fase H, bloque 7: aliados inquietos/sospechosos y acciones de apoyo de destacamentos (sondas ejecutadas propias; antes solo cubiertas por la fase B2).
import { row, srcLine, engLine } from './h_lib.mjs';
const X = await import('../verif/auto/behavior/lib3.mjs');
const { game, U, put, engage, cur, diceAll, all, msgs, R, GEOM } = X;
const CORE = 'new/core_rulebook.txt';
const pairAlly = (kind) => {
  const s = game([{ type: 'state_troops', models: 20 }, { type: 'crossbowmen', models: 8, ally: 'x' }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move', join: false });
  const m = U(s, 'state_troops', 0), a = U(s, 'crossbowmen', 0); s.allyKind[0] = kind; for (const u of [m, a]) if (u.ally) u.allyKind = kind;
  put(m, 30, 40, -Math.PI / 2); put(a, 38, 40, -Math.PI / 2); cur(s); return { s, m, a };
};
const det = () => {
  const s = game([{ type: 'state_troops', models: 20, std: true, mus: true }, { type: 'crossbowmen', models: 8, reg: 'state_troops' }], [{ type: 'orc_boyz', models: 20 }, { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move', active: 1, join: false });
  const p = U(s, 'state_troops', 0), d = U(s, 'crossbowmen', 0), [o, o2] = all(s).filter((u) => u.type === 'orc_boyz');
  put(p, 36, 24, -Math.PI / 2); put(d, 36 + GEOM.dims(p).w / 2 + GEOM.dims(d).w / 2 + 1, 24, -Math.PI / 2); put(o, 36, 12, Math.PI / 2); put(o2, 27, 24, 0); cur(s); diceAll(4); return { s, p, d, o, o2 };
};
export function run() {
  row('aliados_H', 'Aliados inquietos: cuando una de sus unidades huye, las del ejército principal a 6" no hacen chequeo de Pánico (cuentan con Levas); con aliados de confianza sí', srcLine(CORE, /sometimes an allied contingent/i), engLine('rules.js', /uneasyAlly\(gone\) && !f\.ally/), () => {
    const t = (k) => { const { s, m, a } = pairAlly(k); a.fleeing = true; diceAll(6); R.friendsPanicDestroyed(s, a, [], true); return !!m.panicTested; };
    return t('trusted') === true && t('uneasy') === false;
  }, { desc: 'friendsPanicDestroyed con ally uneasy vs trusted', mut: 'H19', nota: 'Resuelve MP-0682.' });
  row('aliados_H', 'Aliados sospechosos: −1 Ld a 6" de una unidad de la otra fuerza', srcLine(CORE, /Suspicious Allied Contingents/i), engLine('rules.js', /Aliado Sospechoso \(Core p\.281\)/), () => {
    const a1 = pairAlly('suspicious'), l1 = R.ldOf(a1.s, a1.m), a0 = pairAlly('trusted'), l0 = R.ldOf(a0.s, a0.m); return l0 - l1 === 1;
  }, { desc: 'ldOf con ally suspicious a 6" frente a trusted', mut: 'H20', nota: 'Resuelve MP-0683 (el Peligro al huir se rige por susX en la misma función de tests).' });
  row('destacamentos_H', 'Acción de apoyo: el destacamento a 3" de su regimental, libre y sin huir, presta Fuego de apoyo cuando cargan a la regimental', srcLine(CORE, /Supporting Fire/i), engLine('rules.js', /Acciones de apoyo de los destacamentos/), () => { const { s, p, d, o } = det(); const r = R.apply(s, { t: 'charge', id: o.id, target: p.id }); return r.ok && /presta Fuego de apoyo/.test(msgs(r.events || [])) && d.suppK === s.turn + ':' + s.active; }, { desc: 'charge contra la regimental → «presta Fuego de apoyo»', mut: 'H21', nota: 'Resuelve MP-0821.' });
  row('destacamentos_H', 'Un destacamento solo puede intentar una acción de apoyo por turno (la segunda carga del mismo turno no declara otra Carga de apoyo)', srcLine(CORE, /Supporting Fire: A detachment|Supporting Charge: Any detachment/i), engLine('rules.js', /x\.suppK !== s\.turn/), () => {
    const s = game([{ type: 'state_troops', models: 20 }, { type: 'state_troops', models: 8, reg: 'state_troops' }], [{ type: 'orc_boyz', models: 20 }, { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move', active: 1, join: false });
    const sts = all(s).filter((u) => u.type === 'state_troops' && u.owner === 0), p = sts.find((u) => !u.detOf), d = sts.find((u) => u.detOf), [o, o2] = all(s).filter((u) => u.type === 'orc_boyz');
    put(p, 36, 24, -Math.PI / 2); put(d, 36 + GEOM.dims(p).w / 2 + GEOM.dims(d).w / 2 + 1, 24, -Math.PI / 2); put(o, 36, 12, Math.PI / 2); put(o2, 27, 24, 0); cur(s); diceAll(4);
    R.apply(s, { t: 'charge', id: o.id, target: p.id }); const first = d.suppCharge === o.id; d.suppCharge = null; R.apply(s, { t: 'charge', id: o2.id, target: p.id }); return first && !d.suppCharge;
  }, { desc: 'dos cargas seguidas a la regimental: solo la primera provoca Carga de apoyo', mut: 'H22', nota: 'Resuelve MP-0822.' });
  row('destacamentos_H', 'Los destacamentos son unidades normales, separadas e independientes de su regimental (id propio, sin portaestandarte/músico/campeón)', srcLine(CORE, /Regimental Psychology|Detachments fight/i), engLine('rules.js', /u\.detOf = par\.id; u\.std = false/), () => { const { p, d } = det(); return d.id !== p.id && d.detOf === p.id && !d.std && !d.mus && !d.champ && d.models > 0; }, { desc: 'destacamento: unidad propia sin mando', mut: 'H23', nota: 'Resuelve MP-0823.' });
  row('destacamentos_H', 'Los hechizos, objetos y reglas que afectan a la regimental no afectan a sus destacamentos (un estandarte mágico de la regimental no se transmite)', srcLine(CORE, /Regimental Psychology|Detachments fight/i), engLine('rules.js', /u\.detOf = par\.id; u\.std = false/), () => { const { p, d } = det(); return !!(p.std || p.mus || p.champ) && !d.std && !d.mus && !d.champ && d.banner == null && d.items.length === 0; }, { desc: 'la regimental conserva su mando y el destacamento no hereda nada', mut: 'H23', nota: 'Resuelve MP-0824.' });
}
