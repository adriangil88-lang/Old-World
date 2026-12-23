// Oráculo 23 (v1024) — «Hellbound» (Ligado al infierno, leg_chaosdwarfs.txt): lee del libro (1) las cuatro opciones «May have the Hellbound special rule … +N points» con la máquina a la que
// pertenecen y (2) el texto de la regla (Salvación especial 6+ contra heridas no mágicas, Miedo —o Terror si ya lo tenía—, Ataques mágicos, repetir un dado de dispersión/Artillería una vez
// por partida y −1 a toda tirada en una tabla de Avería) y lo comprueba en el motor: coste, reglas, Salvación especial real (woundAndSave con dados forzados), y la tabla de Avería con el −1
// (1-2 destruida, 3-5 pierde una Herida, 6 «pffft») disparando de verdad el mortero, el lanzacohetes y el cañón de magma.
import fs from 'node:fs';
import { N, R, DATA, cur, put, game, U, dice, diceAll, msgs, fac, D } from '../auto/behavior/lib3.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const L = fs.readFileSync(RT + 'new/leg_chaosdwarfs.txt', 'utf8').split('\n');
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
// 1) regla (columna derecha de la página)
const i0 = L.findIndex((x) => /A Hellbound model has a 6\+ Ward save/.test(x));
const regla = L.slice(i0 - 3, i0 + 9).map((x) => x.slice(73)).join(' ').replace(/\s+/g, ' ');
const needs = [[/6\+ Ward save against any wounds suffered that were caused by a non-magical enemy attack/, 'Salvación especial 6+ contra heridas de ataques enemigos no mágicos'], [/gains both the Fear and Magical Attacks special rules/, 'gana Miedo y Ataques mágicos'], [/already has the Fear special rule, it instead gains the Terror/, 'Terror si ya tenía Miedo'], [/once per game, a Hellbound model may re-roll one Scatter dice or one Artillery dice/, 'repetir un dado de dispersión o de Artillería una vez por partida'], [/Misfire table, it suffers a -1 modifier to the result/, '−1 a la tirada en tabla de Avería']];
for (const [re, t] of needs) if (!re.test(regla)) bad(`la regla Hellbound ya no dice «${t}»: ${regla.slice(0, 260)}`);
// 2) opciones del libro: (línea) → máquina del motor
const MAP = [[424, /Iron Daemon|Heavy chariot/, 'cd_ironDaemon', null], [580, /War machine/, 'cd_rocket', 'cd_rocket_hb'], [619, /War machine/, 'cd_mortar', 'cd_mortar_hb'], [654, /War machine/, 'cd_magma', 'cd_magma_hb']];
for (const [ln, , base, hb] of MAP) {
  const t = L[ln - 1]; const m = t.match(/Hellbound special rule\.+\s*\+(\d+) points/); if (!m) { bad(`línea ${ln} ya no es la opción Hellbound: ${t.slice(0, 90)}`); continue; }
  const cost = +m[1]; comps++;
  const b = DATA.UNITS[base]; if (!b) { bad('sin unidad ' + base); continue; }
  const v = hb ? DATA.UNITS[hb] : null, op = !hb ? (b.opts || []).find((o) => o.id === 'hb') : null;
  const got = hb ? (v ? v.ppm - b.ppm : null) : (op ? op.cost : null);
  if (got !== cost + (MUT === 'A' ? 1 : 0)) bad(`${base}: el libro da Hellbound +${cost} · motor ${got}`);
  const sr = hb ? (v?.sr || []) : (op?.patch?.addSr || []);
  const tieneFear = (b.sr || []).includes('fear'); const exp = tieneFear || base === 'cd_ironDaemon' ? 'terror' : 'fear';
  for (const r of ['hellbound', 'magical', exp]) if (!sr.includes(r) && !(hb && !v)) bad(`${base}: Hellbound debe dar «${r}» (${tieneFear ? 'ya tenía Miedo → Terror' : 'gana Miedo'}) · motor ${JSON.stringify(sr)}`);
}
// 3) Salvación especial 6+ solo contra no mágicos (woundAndSave real)
for (const id of ['cd_mortar_hb', 'cd_rocket_hb', 'cd_magma_hb']) {
  if (!DATA.UNITS[id]) { bad('sin variante ' + id); continue; }
  for (const [magical, dado, esperaSalva] of [[false, 6, true], [false, 5, false], [true, 6, false]]) {
    comps++;
    const s = game([{ type: id, models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['cd', 'orcs'], phase: 'shoot', active: 1 }); const d = U(s, id, 0); cur(s); diceAll(dado);
    let thr; try { thr = R.woundAndSave(s, d, 1, 10, 10, { magical, ranged: true }).through; } catch (e) { bad(`${id} woundAndSave ERROR ${e.message.slice(0, 80)}`); continue; }
    if ((thr === 0) !== (esperaSalva !== (MUT === 'B'))) bad(`${id}: ${magical ? 'ataque mágico' : 'no mágico'} y dado ${dado}: libro ${esperaSalva ? 'salva (6+)' : 'no salva'} · motor through=${thr}`);
  }
}
// 4) −1 a la tabla de Avería (Piedra: 1 destruida / 2-4 Herida / 5-6 falla; con −1: 1-2 destruida, 3-5 Herida, 6 falla)
const cuerpo = fs.readFileSync(RT + 'core.txt', 'utf8'); if (!/Stone Thrower Misfire Table[^]{0,40}D6\s+Result\s+1\s+Destroyed[^]{0,700}2-4\s+Malfunction[^]{0,500}5-6\s+Twang/.test(cuerpo)) bad('la tabla Stone Thrower del Core ya no es 1 / 2-4 / 5-6');
for (const id of ['cd_mortar_hb', 'cd_rocket_hb', 'cd_magma_hb']) {
  if (!DATA.UNITS[id]) continue;
  for (let k = 1; k <= 6; k++) {
    comps++;
    const s = game([{ type: id, models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['cd', 'orcs'], phase: 'shoot', active: 0 }); const a = put(U(s, id, 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36 + 22, 40); cur(s); a.hbUsed = true;
    const w0 = a.wounds, d0 = a.mDmg || 0; dice([6, k, 3, 3, 3, 4, 4, 4]); const ev = []; try { R.resolveShot(s, a, t, ev, {}); } catch (e) { bad(`${id} k=${k} ERROR ${e.message.slice(0, 80)}`); continue; }
    const ef = Math.max(1, k - 1 + (MUT === 'C' ? 1 : 0)), exp = ef === 1 ? 'DESTROY' : ef <= 4 ? 'WOUND' : 'PFFFT';
    const got = a.models <= 0 ? 'DESTROY' : (a.wounds < w0 || (a.mDmg || 0) > d0) ? 'WOUND' : /dispara a/.test(msgs(ev)) ? 'SHOT' : 'PFFFT';
    if (exp !== got) bad(`${id}: tirada ${k} en la tabla con −1 (=${ef}): libro ${exp} · motor ${got} · «${msgs(ev).replace(/\n/g, ' | ').slice(0, 100)}»`);
  }
}
// 5) repetir el dado una sola vez por partida: con hbUsed ya gastado no hay repetición (el motor no pide popup ni gasta otro dado)
{
  const id = 'cd_mortar_hb', s = game([{ type: id, models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['cd', 'orcs'], phase: 'shoot', active: 0 }); const a = put(U(s, id, 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 58, 40); cur(s); a.hbUsed = true; comps++;
  dice([6, 6]); const ev = []; R.resolveShot(s, a, t, ev, {}); if (!/destru|explota|herida|pffft/i.test(msgs(ev))) bad('con la repetición ya gastada la Avería del dado de Artillería debe seguir en pie (tabla con −1)');
}
console.log('LÍMITE ABIERTO: la repetición «una vez por partida» se prueba solo en su límite (ya gastada); el momento en que el jugador la elige es un popup (decisión del jugador) y no se fuerza aquí');
console.log(`Oráculo 23 (Hellbound / Ligado al infierno): ${comps} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
