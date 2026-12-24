// Oráculo 39 (v1032) — ESPECIALIDADES DEL CAZADOR DE BRUJAS («Suffer Not…», fof.txt:1962). Cada Cazador elige UNA al formar el ejército y él y la unidad a la que se une ganan:
//  La Bruja: Odio (Magos enemigos) y Resistencia mágica (−2) · El Revenante: Odio (No muertos) y Ataques flamígeros · El Mutante: Odio (Guerreros y Bestias del Caos) y Resistencia mágica (−1) · El Demonio: Odio (Daemónicos) y Ataques mágicos.
// Hallazgo del triaje de las discrepancias «A» del oráculo 16: el motor solo tenía La Bruja, sin elegir y con el Odio solo para el propio Cazador. El oráculo mide el perfil de ataque real (hatred/flaming/magical) en solitario y unido a una unidad.
// MUT=A..E rompen una regla; el oráculo debe discrepar.
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage } from '../auto/behavior/lib3.mjs';
const FOF = fs.readFileSync(new URL('../../fof.txt', import.meta.url), 'utf8').replace(/\r/g, '').replace(/\s+/g, ' ');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const anc = (re, what) => { n++; if (!re.test(FOF)) { bad(`libro: ancla ausente «${what}»`); return false; } return true; };
const UN = DATA.UNITS, OP = (id) => UN.emp_witchhunter.opts.find((o) => o.id === id);
if (MUT === 'A') OP('whr').patch.addSr = ['whRevenant']; if (MUT === 'B') OP('whd').patch.addSr = ['whDaemon']; if (MUT === 'C') OP('whm').patch.addSr = ['whMutant', 'magRes2']; if (MUT === 'D') OP('whw').patch = { delSr: ['whWitch'] }; if (MUT === 'E') OP('whd').patch.delSr = [];
anc(/Each Witch Hunter in your army must have one of the following .specialisms./, 'cada Cazador elige una especialidad');
anc(/Wizards\) and Magic Resistance \(-2\) special rules/, 'La Bruja');
anc(/\(Undead models\) and Flaming Attacks special rules/, 'El Revenante');
anc(/Beasts of Chaos\) and Magic Resistance \(-1\) special rules/, 'El Mutante');
anc(/\(Daemonic models\) and Magical Attacks special rules/, 'El Demonio');
const prof = (opts, foe, join) => { const s = game([{ type: 'emp_witchhunter', models: 1, opts }, ...(join ? [{ type: 'state_troops', models: 10 }] : [])], [{ type: foe, models: 5 }], { f: ['empire', UN[foe].faction], phase: 'combat' }); const a = U(s, join ? 'state_troops' : 'emp_witchhunter', 0), w = U(s, 'emp_witchhunter', 0); if (join) { w.hostId = a.id; (a.joined ||= []).push(w); } const t = U(s, foe, 1); engage(s, a, t); cur(s); const p = R.attackProfile(a, t); return { h: !!p.hatred, f: !!p.flaming, m: !!R.has(a, 'magical'), sr: R.D(w).sr }; };
const FOES = { wiz: 'orc_weirdboy', und: 'vc_skeletons', woc: 'woc_warriors', bm: 'bm_gor', dm: 'dm_bloodletters', plain: 'orc_boyz' };
const SP = { '': ['Bruja', { wiz: 1 }, { und: 0, woc: 0, dm: 0 }, [0, 0], 'magRes2'], whw: ['Bruja', { wiz: 1 }, { und: 0, woc: 0, dm: 0 }, [0, 0], 'magRes2'], whr: ['Revenante', { und: 1 }, { wiz: 0, woc: 0, dm: 0 }, [1, 0], null], whm: ['Mutante', { woc: 1, bm: 1 }, { wiz: 0, und: 0, dm: 0 }, [0, 0], 'magRes'], whd: ['Demonio', { dm: 1 }, { wiz: 0, und: 0, woc: 0 }, [0, 1], null] };
for (const [o, [nm, yes, no, [fl, mg], mr]] of Object.entries(SP)) for (const join of [false, true]) {
  const opts = o ? [o] : [], tag = `${nm}${join ? ' (unido a una unidad)' : ' (solo)'}`;
  for (const k of Object.keys(yes)) { const p = prof(opts, FOES[k], join); chk(`${tag}: Odio contra ${k}`, p.h); chk(`${tag}: ataques flamígeros=${!!fl}, mágicos=${!!mg} contra ${k}`, p.f === !!fl && p.m === !!mg); }
  for (const k of Object.keys(no)) chk(`${tag}: sin Odio contra ${k}`, !prof(opts, FOES[k], join).h);
  chk(`${tag}: sin Odio contra un enemigo ajeno a su especialidad (orcos)`, !prof(opts, FOES.plain, join).h);
  const sr = prof(opts, FOES.plain, false).sr; chk(`${tag}: Resistencia mágica ${mr || 'ninguna'}`, ['magRes', 'magRes2'].every((x) => sr.includes(x) === (x === mr)));
}
chk('el control (unidad sin Cazador) no tiene Odio contra un Mago', (() => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_weirdboy', models: 1 }], { f: ['empire', 'orcs'], phase: 'combat' }); const a = U(s, 'state_troops', 0), t = U(s, 'orc_weirdboy', 1); engage(s, a, t); cur(s); return !R.attackProfile(a, t).hatred; })());
console.log('LÍMITE ABIERTO: no se simula en partida completa la elección de especialidad por la IA (por defecto La Bruja) ni el aviso al rival al desplegar; la selección queda en las opciones de la unidad (grupo «wh», exclusivas).');
console.log(`Oráculo 39 (especialidades del Cazador de Brujas): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
