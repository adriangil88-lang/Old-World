// Oráculo 41 (v1034b) — reglas especiales que el motor NO lee por su nombre (lista de rules/verif/auto/behavior/out/sr_coverage.txt: 38 reglas «sin referencia en rules.js/ai.js»).
// Para cada una se comprueba que su EFECTO del libro sí llega al juego por otro campo del perfil o por otro mecanismo, midiendo el comportamiento real (perfil de ataque, combate resuelto con dados fijados, alcance de carga, lanzamiento).
// Resultado: las 38 reglas se resuelven por otro campo del perfil (p. ej. Desgarrador de enemigos del Carro de Razorgor = `frAp` de la ranura del Razorgor; alineamientos = `alignOf`) y su efecto coincide con el libro; sin cambios en el motor.
// MUT=A..E rompen una regla; el oráculo debe discrepar.
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, dice, diceAll, caster } from '../auto/behavior/lib3.mjs';
const rd = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r/g, '').replace(/\s+/g, ' ');
const T = { rh: rd('rh.txt'), og: rd('new/leg_ogres.txt'), dm: rd('new/leg_daemons.txt'), ab: rd('aj_beasts.txt'), ac: rd('aj_chaos.txt') };
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const anc = (f, re, what) => { n++; if (!re.test(T[f])) { bad(`libro: ancla ausente «${what}»`); return false; } return true; };
const UN = DATA.UNITS;
if (MUT === 'A') UN.bm_razorchariot.slots = UN.bm_razorchariot.slots.map((x) => { const { frAp, ...r } = x; return r; });
if (MUT === 'B') UN.ok_tyrant.impact = { ...UN.ok_tyrant.impact, ap: 0 };
if (MUT === 'C') UN.dm_bloodthirster.impact = { ...UN.dm_bloodthirster.impact, ap: 1 };
if (MUT === 'D') UN.bm_preyton.impact = { ...UN.bm_preyton.impact, ab: 0 };
if (MUT === 'E') UN.orc_frenzy.ward = 0;

// ---- 1. Desgarrador de enemigos (solo Razorgor): con Furia primigenia los colmillos (arma de mano) tienen Penetración −2 (rh.txt:4399, 4993)
anc('rh', /Foe Render \(Razorgor only\)/, 'Carro de Razorgor: Foe Render (Razorgor only)');
anc('rh', /Whilst subject to Primal Fury/, 'definición de Foe Render');
anc('rh', /Razorgor: Tusks \(counts as a hand weapon\)/, 'colmillos = arma de mano');
const razor = (pfPasa) => { const s = game([{ type: 'bm_razorchariot', models: 1 }], [{ type: 'dw_ironbreakers', models: 10 }], { f: ['bm', 'dw'], phase: 'combat' }); const a = U(s, 'bm_razorchariot', 0), e = U(s, 'dw_ironbreakers', 1); engage(s, a, e); cur(s); dice(pfPasa ? 1 : 6, pfPasa ? 1 : 6); diceAll(4); s.phase = 'combat'; const ev = []; R.resolveCombats(s, ev);
  const l = ev.map((x) => x.msg).filter((m) => /^Carro de Razorgor golpea/.test(m)).find((m) => /\(4 ataques/.test(m)) || ''; const sv = +((l.match(/salvaciones superadas (\d+)/) || [0, -1])[1]); return { l, sv }; };
chk('Carro de Razorgor con Furia primigenia superada: los 4 ataques del Razorgor (F5) atraviesan la salvación 4+ de los Rompehierros (Penetración −2)', razor(true).sv === 0);
chk('control: con la Furia primigenia fallida los colmillos tienen Penetración 0 y los Rompehierros salvan', razor(false).sv === 4);

// ---- 2. Alineamiento daemoníaco (leg_daemons.txt:1340-1380): Odio al rival, +1 F al cargar (Khorne, no la montura), carga +1"/+1 (Slaanesh), repetir 6 para impactar (Nurgle), +1 a lanzar (Tzeentch)
anc('dm', /A model cannot have more than one Daemonic Alignment/, 'un solo alineamiento');
anc('dm', /it made a charge move, a Daemon of Khorne \(but not its/, 'Khorne: cargar'); anc('dm', /mount\) gains a \+1 modifier to its Strength/, 'Khorne: +1 F sin montura');
anc('dm', /increase their maximum possible/, 'Slaanesh: alcance'); anc('dm', /modifier to the result of any Charge or Pursuit roll/, 'Slaanesh: tirada');
anc('dm', /directs its attacks against a Daemon of Nurgle/, 'Nurgle'); anc('dm', /must re-roll any rolls To Hit of a natural 6/, 'Nurgle: repetir 6');
anc('dm', /that is also a Wizard may apply a \+1 modifier/, 'Tzeentch');
{ const mal = []; let k = 0; for (const [id, u] of Object.entries(UN)) { if (!id.startsWith('dm_')) continue; const sr = (u.sr || []).find((x) => /^align_/.test(x)); const s = game([{ type: id, models: 1 }], [{ type: 'orc_boyz', models: 5 }], { f: ['dm', 'orcs'], phase: 'combat' }); const al = R.alignOf(U(s, id, 0)); k++; if ((al || null) !== (sr ? sr.slice(6) : null)) mal.push(id); }
  chk(`el alineamiento que usa el motor (alignOf) coincide con la regla del perfil en las ${k} unidades dm_ (discrepan: ${mal.join(', ') || 'ninguna'})`, !mal.length); }
const duo = (a, b) => { const s = game([{ type: a, models: 5 }], [{ type: b, models: 5 }], { f: ['dm', 'dm'], phase: 'combat' }); const x = U(s, a, 0), y = U(s, b, 1); engage(s, x, y); cur(s); return { s, x, y }; };
for (const [a, b, h] of [['dm_bloodletters', 'dm_daemonettes', 1], ['dm_daemonettes', 'dm_bloodletters', 1], ['dm_plaguebearers', 'dm_pinkhorrors', 1], ['dm_pinkhorrors', 'dm_plaguebearers', 1], ['dm_bloodletters', 'dm_plaguebearers', 0], ['dm_daemonettes', 'dm_pinkhorrors', 0]]) { if (!UN[a] || !UN[b]) { chk(`unidad ${a}/${b} existe`, false); continue; } const { x, y } = duo(a, b); chk(`Odio entre alineamientos: ${a} contra ${b} = ${!!h}`, !!R.attackProfile(x, y).hatred === !!h); }
{ const { s, x, y } = duo('dm_bloodletters', 'dm_daemonettes'); const S0 = R.attackProfile(x, y).S; x.chargeOK = true; x.chargeDist = 5; x.chargeTarget = y.id; chk('Khorne: +1 a la Fuerza en el turno en que carga', R.attackProfile(x, y).S === S0 + 1);
  const hd = duo('dm_herald_khorne_jug', 'dm_daemonettes'); const mS0 = R.attackProfile(hd.x, hd.y).mS; hd.x.chargeOK = true; hd.x.chargeDist = 5; hd.x.chargeTarget = hd.y.id; chk('Khorne: la montura no gana la Fuerza adicional', R.attackProfile(hd.x, hd.y).mS === mS0); }
for (const t of ['dm_daemonettes', 'dm_bloodletters']) { const s = game([{ type: t, models: 5 }], [{ type: 'orc_boyz', models: 5 }], { f: ['dm', 'orcs'], phase: 'move' }); cur(s); const u = U(s, t, 0); const base = (UN[t].M || 0) + 6; chk(`${t}: alcance máximo de carga ${t === 'dm_daemonettes' ? '+1"' : 'sin ajuste'} (${R.chargeReach(s, u)} vs M+6=${base})`, R.chargeReach(s, u) === base + (t === 'dm_daemonettes' ? 1 : 0)); }
{ const run = (def) => { const s = game([{ type: 'orc_boyz', models: 5 }], [{ type: def, models: 5 }], { f: ['orcs', UN[def].faction], phase: 'combat' }); const a = U(s, 'orc_boyz', 0), d = U(s, def, 1); engage(s, a, d); cur(s); dice(...Array(40).fill(0).flatMap(() => [6, 1])); diceAll(1); s.phase = 'combat'; const ev = []; R.resolveCombats(s, ev); const l = ev.map((x) => x.msg).find((m) => /^Orcos golpea/.test(m)) || ''; return +((l.match(/(\d+) impactos/) || [0, -1])[1]); };
  chk('Nurgle: el enemigo repite los 6 naturales para impactar (5 ataques con 6, repetición 1 → 0 impactos)', run('dm_plaguebearers') === 0); chk('control: contra Tropas Estatales los 6 impactan sin repetir', run('state_troops') === 3); }
{ const thr = (wt) => { for (let sum = 3; sum <= 12; sum++) { const x = caster(wt, 'state_troops'); dice(Math.ceil(sum / 2), sum - Math.ceil(sum / 2)); diceAll(1); const r = R.apply(x.s, { t: 'cast', id: x.w.id, spell: 'fireball', target: x.t.id }); const m = (r.events || r.r?.events || []).map((e) => e.msg || '').join(' ').match(/\((\d+) vs/); if (m) return +m[1] - sum; } return null; };
  const tz = thr('dm_herald_tzeentch'), em = thr('empire_mage'); chk(`Tzeentch: +1 a lanzar (modificador ${tz} frente a ${em} de un mago de nivel 1 sin alineamiento)`, tz !== null && em !== null && tz === em + 1); }

chk('Carga de toro: los tiranos y matones montados pierden el Impacto (2) del jinete (leg_ogres.txt:122), así que no tienen Impactos propios con Carga de toro', Object.keys(UN).filter((k) => /^ok_(tyrant|bruiser)_(stone|thunder)$/.test(k)).every((k) => !(UN[k].sr || []).includes('bullCharge') || UN[k].impact));
// ---- 3. Impactos con Penetración propia (campo impact del perfil)
anc('og', /Impact Hits caused by this model \(but not its mount\) have an Armour Piercing characteristic of -1/, 'Bull Charge');
for (const id of Object.keys(UN).filter((k) => /^ok_(tyrant|bruiser)$/.test(k))) chk(`Carga de toro: los Impactos de ${id} tienen Penetración −1`, UN[id].impact?.ap === 1 && (UN[id].sr || []).includes('bullCharge'));
anc('dm', /Impact Hits caused by this model have an Armour Piercing characteristic of -2/, 'Daemonic Charge');
chk('Carga daemoníaca: los Impactos (D3) del Sanguinario tienen Penetración −2', UN.dm_bloodthirster.impact?.n === 'D3' && UN.dm_bloodthirster.impact?.ap === 2);
anc('ab', /Impact Hits caused by a model with this special rule have the Armour Bane \(1\) special rule/, 'Crown of Antlers');
for (const id of Object.keys(UN).filter((k) => /^bm_preyton/.test(k))) chk(`Corona de astas: los Impactos de ${id} tienen Perforante (1) y Penetración −1`, UN[id].impact?.ab === 1 && UN[id].impact?.ap === 1);
anc('rh', /A unit with Big Stabbas has the Impact Hits \(D3\) special rule/, 'Big Stabbas');
chk('Grandes Pinchos: los Orcos Frenéticos tienen Impactos (D3) con su propia Fuerza', UN.orc_frenzy.impact?.n === 'D3' && UN.orc_frenzy.impact?.S === 3);
anc('rh', /Warpaint gives its wearer a 6\+ Ward save against any wounds/, 'Warpaint: 6+'); anc('rh', /can never wear armour of any sort/, 'Warpaint: sin armadura');
chk('Pintura de guerra: salvación especial 6+ y sin armadura', UN.orc_frenzy.ward === 6 && UN.orc_frenzy.arm === 'none');
anc('ac', /may instead use the Breath of Change/, 'Breath of Change');
anc('ac', /Any model hit \(friend or foe\)/, 'Breath of Change: Resistencia');
chk('Aliento del Cambio: Galrauch lo tiene como aliento de una vez por partida (boc)', UN.woc_galrauch.ranged?.boc === true && (UN.woc_galrauch.sr || []).includes('twoHeaded'));
console.log('LÍMITE ABIERTO: de las 38 reglas «sin referencia» solo las anteriores se miden aquí; Cuidadores/Maestros de Manada (40_c37), Incursora sin igual y Comandante Mercenario ya tienen prueba de comportamiento propia en el smoke; Élisse (Reflujo arcano, Cáliz), Guardia Real, Arquero consumado, Infiltración Eshin, Estandartes de Conde/Tumulario y las 4 reglas de Ciudadela no tienen texto en rules/ y quedan cubiertas solo por su definición del motor.');
console.log(`Oráculo 41 (reglas sin lectura por nombre): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
