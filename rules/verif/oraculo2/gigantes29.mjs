// Oráculo 29 (v1029) — ATAQUES DE GIGANTE, «Agarrar y…» y Gigante Triturador (comportamiento real, dados forzados):
//  · Tabla de Ataques de Gigante (new/leg_ogres.txt:689-712 / rh.txt:1621): 1 Cabezazo (1 impacto, D3+1 Heridas, sin armadura ni Regeneración), 2 Panzazo (plantilla 3", F, PA −2),
//    3-4 Gran barrido (D6+1 ataques, F+1, PA −2), 5 Garrotazo (F+4, PA −4, Heridas múltiples D6), 6 Saltar (D6+1 impactos de F sin armadura; Regeneración sí).
//  · Agarrar y… (leg_ogres.txt:714-746): chequeo de Iniciativa de la unidad (infantería normal/pesada), baja de un modelo si falla; D6 1-3 se olvida, 4+ repite.
//  · Gigante Triturador (new/aj_orcs2.txt:1233-1290): tabla D6 × (cosas pequeñas / grandes / más grandes) y cada ataque (Aplastar PA −3, Cabezazo, Devorar, Gran barrido D6+1 F+1 PA −2, Vomitar F5 PA −2, Garrotazo F+3 PA −4 MW 2D3).
// MUT=A|B|C: tabla del Gigante cambiada / Agarrar y… con 4-6 / Gigante Triturador con una celda cambiada → el oráculo debe discrepar.
import { R, DATA, game, U, cur, dice, diceAll, engage, fight, asks, msgs, wsl } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 20) console.log('FALLO', m); };
const TGT = DATA.UNITS.state_troops; const IT0 = { state_troops: TGT.I, trolls: DATA.UNITS.trolls.I, arachnarok: DATA.UNITS.arachnarok.I }; const S0 = TGT.S, WS0 = TGT.WS, I0 = TGT.I;
const run = (gt, tt, q, pick, f2 = 'empire', fa = 'orcs') => { if (process.env.DBG) console.error('run', gt, tt, pick); DATA.UNITS[tt].I = 1; /* el enemigo ataca el último: el dado forzado es del Gigante */ const s = game([{ type: gt, models: 1 }], [{ type: tt, models: tt === 'river_trolls' ? 2 : tt === 'arachnarok' ? 1 : 40 }], { f: [fa, f2], phase: 'combat', active: 0 }); const a = U(s, gt, 0), d = U(s, tt, 1); engage(s, a, d, 'front'); cur(s); q(); let ev, log;
  const o = asks(s, (c) => { const w = wsl(() => { ev = fight(c); }); log = w.log; }, [0, 1], (need) => (/:gm/.test(need.k) ? pick : undefined)); return { ev, log, m: msgs(ev), d, s: o.s }; };
// ---- Gigante: tabla D6 ----
for (const gt of ['orc_giant', 'bm_giant', 'ok_giants']) { const S = DATA.UNITS[gt].S, fa = DATA.UNITS[gt].faction;
  for (let v = 1; v <= 6; v++) for (const k of [2, 5]) {
    const { log, m, d } = run(gt, 'state_troops', () => { dice([v === 3 || v === 4 || v === 6 ? [v, k] : [v]].flat()); diceAll(6); }, 'giant', fa === 'orcs' ? 'empire' : 'orcs', fa);
    const w = log.filter((x) => x.def === d || x.def?.id === d.id); const g = w.find((x) => !x.o?.alloc && x.hits >= 0 && !/pisot/i.test('')); n++;
    const want = { 1: { S, ap: 0, hits: 1, na: 1, nr: 1, dmg: 'D3+1' }, 2: { S, ap: 2 }, 3: { S: S + 1, ap: 2, hits: k + 1 }, 4: { S: S + 1, ap: 2, hits: k + 1 }, 5: { S: S + 4, ap: 4, hits: 1, dmg: 'D6' }, 6: { S, ap: 0, hits: k + 1, na: 1, nr: 0 } }[v];
    if (MUT === 'A' && v === 5) want.ap = 3;
    const hit = w.find((x) => x.S === want.S && x.ap === want.ap); if (!hit) { bad(`${gt} tabla ${v} (dado extra ${k}): ninguna tirada de herir con F${want.S} PA −${want.ap} (hay ${w.map((x) => `F${x.S}/PA${x.ap}x${x.hits}`).join(', ')})`); continue; }
    if (want.hits !== undefined && hit.hits !== want.hits) bad(`${gt} tabla ${v}: ${hit.hits} impactos, libro ${want.hits}`);
    if (want.na !== undefined && !!hit.o.noArmour !== !!want.na) bad(`${gt} tabla ${v}: sin armadura ${!!hit.o.noArmour}, libro ${!!want.na}`);
    if (want.nr !== undefined && !!hit.o.noRegen !== !!want.nr) bad(`${gt} tabla ${v}: sin Regeneración ${!!hit.o.noRegen}, libro ${!!want.nr}`);
    if (want.dmg && String(hit.o.dmg) !== want.dmg) bad(`${gt} tabla ${v}: Heridas múltiples ${hit.o.dmg}, libro ${want.dmg}`);
    if (v === 2 && !/panzazo/i.test(m)) bad(`${gt} tabla 2: no es el Panzazo`);
  } }
// ---- Agarrar y… ----
for (const gt of ['orc_giant', 'bm_giant', 'ok_giants']) { const fa = DATA.UNITS[gt].faction, I = TGT.I;
  const caso = (q, esp, etq) => { const { m } = run(gt, 'state_troops', q, 'pickup', fa === 'orcs' ? 'empire' : 'orcs', fa); const x = /(\d+) bajas/.exec(m); n++; const got = x ? +x[1] : -1; if (got !== esp) bad(`${gt} Agarrar y… ${etq}: ${got} bajas, libro ${esp}`); };
  const hi = I + 1 > 6 ? 6 : I + 1, lo = Math.min(I, 6); // falla con > I
  caso(() => { dice([hi, 4, hi, 3]); diceAll(1); }, 2, 'fallo + 4 + fallo + 3');
  caso(() => { dice([lo, 1]); diceAll(1); }, 0, 'superado + 1');
  caso(() => { dice([hi, 3]); diceAll(1); }, MUT === 'B' ? 2 : 1, 'fallo + 3 (se olvida)');
  caso(() => { dice([hi, 4, lo, 2]); diceAll(1); }, 1, 'fallo + 4 + superado + 2'); }
// Agarrar y… solo contra infantería normal/pesada: contra un monstruo no se ofrece
{ const gt = 'orc_giant'; DATA.UNITS.trolls.I = 1; const s = game([{ type: gt, models: 1 }], [{ type: 'trolls', models: 6 }], { f: ['orcs', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, gt, 0), d = U(s, 'trolls', 1); engage(s, a, d, 'front'); cur(s); diceAll(1);
  const o = asks(s, (c) => { fight(c); }, [0, 1], () => undefined); n++; if (o.needs.some((x) => /:gm/.test(x.k || ''))) bad('Agarrar y… se ofrece contra infantería monstruosa'); }
// ---- Gigante Triturador ----
const CLS = { 0: ['state_troops', 'empire'], 1: ['river_trolls', 'orcs'], 2: ['arachnarok', 'orcs'] }; // diceAll(r): el mismo dado para la tabla y para los D6 internos (D6+1 impactos = r+1)
const TAB = MUT === 'C' ? [['crush', 'crush', 'wallop'], ['grind', 'vomit', 'swing'], ['vomit', 'wallop', 'ebutt']] : [['crush', 'crush', 'wallop'], ['grind', 'vomit', 'swing'], ['vomit', 'swing', 'ebutt']];
const TXT = { crush: /Aplastar bajo el pie/, grind: /Devorar/, vomit: /Vomitar/, ebutt: /Cabezazo/, swing: /Gran barrido/, wallop: /Garrotazo/ };
const S7 = DATA.UNITS.orc_bonegrinder.S;
for (const [c, [tt, f2]] of Object.entries(CLS)) for (let r = 1; r <= 6; r++) {
  const want = TAB[Math.floor((r - 1) / 2)][c];
  const { m, log } = run('orc_bonegrinder', tt, () => { diceAll(r); }, undefined, f2, 'orcs'); n++;
  const L = m.split('\n').find((l) => /Ataque de Gigante Triturador/.test(l)); if (!L) { bad(`Triturador clase ${c} dado ${r}: sin ataque`); continue; }
  if (!TXT[want].test(L)) { bad(`Triturador clase ${c} dado ${r}: libro ${want}, el motor hizo «${L.slice(0, 120)}»`); continue; }
  const ex = { crush: [S7, 3], vomit: [5, 2], swing: [S7 + 1, 2], wallop: [S7 + 3, 4], ebutt: [S7, 0] }[want];
  if (ex) { const w = log.find((x) => x.S === ex[0] && x.ap === ex[1]); n++; if (!w) bad(`Triturador ${want}: ninguna tirada de herir con F${ex[0]} PA −${ex[1]}`); else { if (want === 'wallop' && String(w.o.dmg) !== '2D3') bad(`Triturador garrotazo: Heridas múltiples ${w.o.dmg}, libro 2D3`); if (want === 'swing' && w.hits !== r + 1) bad(`Triturador gran barrido: ${w.hits} impactos con D6=${r}, libro ${r + 1} (D6+1)`); if (want === 'ebutt' && (String(w.o.dmg) !== 'D3+1' || !w.o.noArmour || !w.o.noRegen)) bad('Triturador cabezazo: D3+1 sin armadura ni Regeneración'); } } }
for (const k in IT0) DATA.UNITS[k].I = IT0[k];
console.log(`Oráculo 29 (Gigantes): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
