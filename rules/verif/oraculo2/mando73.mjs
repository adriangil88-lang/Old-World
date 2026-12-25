// Oráculo 73 (v1042) — BANDA VARIOPINTA Y GRUPO DE MANDO (Core p.174 «Different Armour» + Core «Command group»: campeón, portaestandarte y músico son modelos de la unidad con el equipo base y ocupan la FILA DELANTERA).
// El grupo de mando no lleva las opciones de equipo (tipo '_b') y cuenta como modelo de la fila de combate: la armadura en combate = la de la mayoría de la fila delantera INCLUYENDO sus modelos de mando; contra disparo = la de la mayoría de toda la unidad.
// Devoradores (armadura ligera 6+, pesada 5+, Ironfist −1). Se prueban unidades de 6–7 modelos con campeón, campeón+estandarte y campeón+estandarte+músico, en todos los repartos de los tipos _b/ha/if/if+ha en los modelos NO de mando.
// Las ranuras de mando las da el motor (mgCmdIdx; su posición en la fila delantera es dato del motor). Se comprueba que son '_b', que están dentro de la fila delantera y que el resultado coincide con el libro. MUT A–D rompen la expectativa.
import { R, DATA, game, U, put, cur, engage } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, base = DATA.UNITS.ok_maneaters.Sv; const claves = ['_b', 'ha', 'if', 'if+ha']; const pasos = (k) => (k === '_b' ? 0 : k.split('+').length);
const valor = (arr) => { const cn = {}; for (const k of arr) cn[pasos(k)] = (cn[pasos(k)] || 0) + 1; const mx = Math.max(...Object.values(cn)); const c = Object.keys(cn).filter((x) => cn[x] === mx).map(Number); return MUT === 'A' ? Math.min(...c) : Math.max(...c); };
for (const [nom, e] of [['campeón', { champ: true }], ['campeón+estandarte', { champ: true, std: true }], ['campeón+estandarte+músico', { champ: true, std: true, mus: true }]]) for (let L = 6; L <= 7; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, ...e, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), en = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(en, 36, 40); engage(s, en, u, 'front'); cur(s); R.svOf(u);
  const cmd = R.mgCmdIdx(u), nc = Object.keys(e).length; n++; if (cmd.length !== nc) bad(`${nom} ${L}: ${cmd.length} ranuras de mando; esperadas ${nc}`); if (cmd.some((i) => i >= files)) bad(`${nom} ${L}: ranura de mando fuera de la fila delantera (${cmd})`);
  const libres = Array.from({ length: L }, (_, i) => i).filter((i) => !cmd.includes(i));
  const sv = (ranged) => { for (let v = 2; v <= 6; v++) { globalThis.__DQ = [6, v, 6, v]; if (R.woundAndSave(s, u, 1, 10, 0, { ranged }).through === 0) return v; } return 7; };
  for (let c = 0; c < 4 ** libres.length; c++) {
    const P = Array(L).fill('_b'); libres.forEach((i, j) => { P[i] = claves[Math.floor(c / 4 ** j) % 4]; });
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    const fila = Array.from({ length: Math.min(files, L) }, (_, i) => P[i]); // fila delantera completa, mando incluido
    for (const ranged of [false, true]) { n++; let m = valor(ranged ? P : (MUT === 'B' ? fila.filter((_, i) => !cmd.includes(i)) : fila)); if (MUT === 'C' && ranged) m = valor(fila); if (MUT === 'D') m = Math.min(m, 1);
      const r = sv(ranged); if (r !== base - m) bad(`${nom} ${L} mod. ${P.join(',')} (${ranged ? 'disparo' : 'combate'}): motor ${r}+; libro ${base - m}+`); }
  }
}
console.log('LÍMITE ABIERTO: la posición exacta de las ranuras de mando dentro de la fila delantera es dato del motor (el libro no la fija); solo contacto por el frente; el grupo de mando se asume sin opciones de equipo (tipo base).');
console.log(`Oráculo 73 (Banda variopinta y grupo de mando): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
