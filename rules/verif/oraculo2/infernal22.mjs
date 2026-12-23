// Oráculo 22 (v1023) — Cañón Infernal («Hellcannon Misfire Table», rh.txt), Cañonada de vapor (dos Averías) y Martillo de fragua de Burlok.
// Cierra los tres «LÍMITE ABIERTO» del oráculo 21. Lee la tabla del libro (D6 → «Free at Last!/Chomp!/Blooood!») y las notas de Cannonade y Furnace hammer,
// y fuerza el motor por TODOS los caminos que el libro nombra: (a) Avería en el dado de Artillería de su Doomfire, (b) fallo del chequeo de Liderazgo de Furia enjaulada
// al inicio de turno, (c) las dos Averías de la Cañonada, (d) el dado de Artillería del Martillo de fragua con Avería y con cada número.
import fs from 'node:fs';
import { N, R, DATA, cur, put, game, pair, U, dice, diceAll, msgs, fac } from '../auto/behavior/lib3.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const rd = (f) => fs.readFileSync(RT + f, 'utf8').split('\n');
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
// 1) tabla del libro
const L = rd('rh.txt'); const i0 = L.findIndex((x, k) => /Hellcannon Misfire Table\s*$/.test(x.trim()) && /D6\s+Result/.test(L[k + 1] || ''));
if (i0 < 0) bad('no se encontró la Hellcannon Misfire Table en rh.txt');
const filas = { 1: /Free at Last[^]*?within 3D6"[^]*?D6 Strength 5 hits[^]*?AP of -1[^]*?removed from play as a casualty/i, 2: /Chomp[^]*?Remove one of the Hellcannon.s Chaos Dwarf Handlers/i, 5: /Blooood[^]*?moving 3D6" as if it were subject to the Random Movement/i };
const txtTabla = L.slice(i0 + 2, i0 + 12).map((x) => x.slice(38)).join(' ').replace(/\s+/g, ' ');
for (const [k, re] of Object.entries(filas)) if (!re.test(txtTabla)) { bad(`la fila ${k} de la tabla no dice lo esperado: ${txtTabla.slice(0, 200)}`); }
// la nota del arma y Furia enjaulada
const alln = L.join(' ').replace(/\s+/g, ' ');
if (!/Doomfire[^]{0,400}Hellcannon Misfire table/i.test(alln)) bad('la nota del Doomfire ya no dice «Hellcannon Misfire table»');
if (!/Caged Fury[^]{0,300}Leadership test[^]{0,120}Hellcannon Misfire table/i.test(alln)) bad('Furia enjaulada ya no dice «Leadership test … Hellcannon Misfire table»');
// 2) motor
const FOE = 'orc_boyz', FF = 'orcs';
for (const id of ['woc_hellcannon', 'cd_hellcannon']) {
  if (!DATA.UNITS[id]) { bad('sin unidad ' + id); continue; }
  const f = fac(id);
  for (let k = 1; k <= 6; k++) {
    for (const via of ['dado', 'furia']) {
      comps++;
      const s = game([{ type: id, models: 1 }, { type: 'orc_boyz', models: 10 }].slice(0, 1), [{ type: FOE, models: 10 }, { type: FOE, models: 10 }], { f: [f, FF], phase: via === 'dado' ? 'shoot' : 'strategy', active: 0 });
      const hs = U(s, id, 0); const near = U(s, FOE, 1); put(hs, 36, 40); put(near, via === 'dado' ? 54 : 36, via === 'dado' ? 40 : 46); const far = s.units.filter((u) => u.owner === 1 && u !== near)[0]; if (far) put(far, 36, 70);
      cur(s); const x0 = hs.x, y0 = hs.y, h0 = hs.handlers ?? 3, n0 = near.models, f0 = far ? far.models : 0; const ev = [];
      const kk = MUT === 'A' && k === 3 ? 5 : k;
      if (via === 'dado') { dice([6, kk, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4]); try { R.resolveShot(s, hs, near, ev, {}); } catch (e) { bad(`${id} dado k=${k}: ERROR ${e.message.slice(0, 80)}`); continue; } }
      else { dice([6, 6, kk, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4]); try { R.beginStrategy(s, ev); } catch (e) { bad(`${id} furia k=${k}: ERROR ${e.message.slice(0, 80)}`); continue; } }
      const m = msgs(ev), dead = hs.models <= 0, moved = Math.hypot(hs.x - x0, hs.y - y0), hd = (hs.handlers ?? 3) - h0;
      const exp = k === 1 ? 'DESTROY' : k <= 4 ? 'HANDLER' : 'MOVE';
      const got = dead ? 'DESTROY' : hd === -1 ? 'HANDLER' : (moved > 0.5 || hs.cagedMove) ? 'MOVE' : 'NADA';
      if (via === 'dado' && /pierde 1 herida|pffft|explota!/i.test(m) && !/Liberado|Ñam|Sangre/.test(m)) bad(`${id} dado k=${k}: usa la tabla genérica de Averías, no la del Cañón Infernal: «${m.slice(0, 100)}»`);
      else if (exp !== got) bad(`${id} ${via} k=${k}: libro ${exp} · motor ${got} · «${m.replace(/\n/g, ' | ').slice(0, 130)}»`);
      if (k === 1 && !dead) { /* ya notificado */ }
      if (k === 1 && dead && n0 && near.models >= n0 && (far ? far.models >= f0 : true) && !/sufre el estallido/.test(m)) bad(`${id} ${via} k=1: no aplica los impactos F5 a las unidades a 3D6"`);
      if (k >= 2 && k <= 4 && hs.wounds < (DATA.UNITS[id].W ?? 1) && !dead && hd !== -1) bad(`${id} ${via} k=${k}: pierde Heridas en vez de un Sirviente`);
      if (via === 'dado' && k === 5 && !(moved > 0.5)) bad(`${id} dado k=5: «Blooood» en el disparo debe mover de inmediato 3D6" (movió ${moved.toFixed(1)}")`);
    }
  }
}
// 3) Cañonada de vapor: dos Averías = sin disparos y pierde 1 Herida; una = −1 al impacto (sin tabla)
{
  const id = 'cd_ironDaemon', f = fac(id);
  for (const [lab, d] of [['dos', [6, 6]], ['una', [6, 4]], ['base', [3, 4]]]) {
    comps++;
    const s = game([{ type: id, models: 1 }], [{ type: FOE, models: 10 }], { f: [f, FF], phase: 'shoot', active: 0 }); const a = put(U(s, id, 0), 36, 40), t = put(U(s, FOE, 1), 36 + 14, 40); cur(s);
    const w0 = a.wounds, m0 = a.mDmg || 0; dice(MUT === 'B' ? [6, 4, 4, 3, 3, 3] : [...d, 3, 3, 3, 3, 3, 3, 3, 3]); const ev = [];
    try { R.resolveShot(s, a, t, ev, {}); } catch (e) { bad('cañonada ERROR ' + e.message.slice(0, 80)); continue; }
    const m = msgs(ev), perdio = a.wounds < w0 || (a.mDmg || 0) > m0 || /pierde una Herida/.test(m), dispara = /dispara a/.test(m);
    if (lab === 'dos' && (!perdio || dispara)) bad(`cañonada con dos Averías: libro «no se disparan y pierde una Herida» · motor perdió=${perdio} disparó=${dispara}`);
    if (lab === 'una') { const nd = +(m.match(/(\d)\+,/) || [])[1]; globalThis.__una = nd; if (perdio || !dispara) bad('cañonada con una Avería: libro «−1 al impacto, sin tabla» · el motor pierde Herida o no dispara'); }
    if (lab === 'base') { const nd = +(m.match(/(\d)\+,/) || [])[1]; if (!(globalThis.__una === nd + 1)) bad(`cañonada con una Avería: libro «−1 al impacto» (de ${nd}+ a ${nd + 1}+) · motor ${globalThis.__una}+`); }
  }
}
// 4) Martillo de fragua (Burlok): dado de Artillería = Fuerza; Avería = pierde 1 Herida y no ataca
{
  const ART = [2, 4, 6, 8, 10, 'M']; const bl = rd('new/aj_dwarfs2.txt').join(' ').replace(/\s+/g, ' ');
  if (!/Before Burlok makes any attacks with this weapon, roll an Artillery dice to determine its Strength characteristic\. If a .Misfire. is rolled, Burlok loses a single Wound and makes no attacks this turn/.test(bl.replace(/[89]/g, "'"))) bad('la nota del Martillo de fragua ya no dice lo esperado');
  for (let k = 1; k <= 6; k++) {
    comps++;
    const { s, w: b } = pair('dw_burlok', { models: 1 }, 'state_troops', { models: 10 }); cur(s); const w0 = b.wounds; s.phase = 'combat';
    dice([k]); diceAll(3); const ev = []; try { R.resolveCombats(s, ev); } catch (x) { bad('Burlok ERROR ' + x.message.slice(0, 80)); continue; }
    const m = msgs(ev), mis = /Avería del martillo de fragua/.test(m), esp = ART[k - 1] === 'M';
    if (mis !== esp) bad(`Burlok dado ${k}: libro ${esp ? 'Avería' : 'F' + ART[k - 1]} · motor ${mis ? 'Avería' : 'sin Avería'}`);
    if (esp && !(b.wounds < w0)) bad('Burlok con Avería no pierde 1 Herida');
    if (!esp && b.furnaceS !== ART[k - 1]) bad(`Burlok dado ${k}: Fuerza ${b.furnaceS} en vez de ${ART[k - 1]}`);
  }
}
console.log('LÍMITE ABIERTO: «Ligado al infierno» (−1 a la tirada de la tabla de Avería, leg_chaosdwarfs) no se prueba sobre el Cañón Infernal; en «¡Sangre!» el libro solo dice «Random Movement»: la dirección y el choque los decide el motor (avanza hacia el enemigo más cercano)');
console.log(`Oráculo 22 (Cañón Infernal, Cañonada, Burlok): ${comps} casos forzados · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
