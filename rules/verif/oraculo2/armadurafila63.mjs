// Oráculo 63 (v1039) — BANDA VARIOPINTA: armadura en COMBATE = la de la mayoría de la FILA DE COMBATE; contra DISPARO = la de la mayoría de la unidad; empate = la mejor (Core p.174 «Different Armour», core.txt:5649-5655 + FAQ).
// Devoradores (leg_ogres.txt:398-425): armadura ligera 6+; armadura pesada 5+; Ironfist mejora 1. Se coloca cada modelo del ejército con una de tres opciones (_b sin mejora, ha, if) en TODAS las disposiciones de 4–7 modelos
// (anchura 3: fila de combate = los 3 primeros) y se llama a woundAndSave (combate / disparo) buscando la tirada mínima que salva. Contacto por el frente. MUT A–E rompen la expectativa.
import { R, DATA, game, U, put, cur, engage } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, base = DATA.UNITS.ok_maneaters.Sv; n++; if (files !== 3 || base !== 6) bad(`datos: anchura ${files}, Sv ${base}; esperado 3 y 6+`);
const claves = ['_b', 'ha', 'if'];
for (const lado of ['front', 'rear', 'flank']) for (let L = 4; L <= 7; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, lado); cur(s); R.svOf(u);
  const sv = (ranged) => { for (let v = 2; v <= 6; v++) { globalThis.__DQ = [6, v, 6, v]; if (R.woundAndSave(s, u, 1, 10, 0, { ranged }).through === 0) return v; } return 7; };
  for (let c = 0; c < 3 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 3 ** i) % 3]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    const mej = (arr) => arr.filter((k) => k !== '_b').length, R = Math.ceil(L / files);
    const idxFlank = (c) => { const o = []; for (let r = 0; r < R; r++) { const i = r * files + c; if (i < L) o.push(i); else if (c > 0) o.push(L - 1); } return [...new Set(o)]; };
    const filas = lado === 'front' ? [[...Array(Math.min(files, L)).keys()]] : lado === 'rear' ? [R > 1 ? Array.from({ length: L - (R - 1) * files }, (_, j) => (R - 1) * files + j) : [...Array(L).keys()]] : [idxFlank(0), idxFlank(files - 1)];
    const frs = filas.map((f) => f.map((i) => P[i])), fr = frs[0];
    for (const ranged of [false, true]) {
      n++; const grupo = ranged ? P : fr; let mejora = mej(grupo) * 2 >= grupo.length;
      const mejoras = ranged ? [mejora] : frs.map((g) => mej(g) * 2 >= g.length);
      if (MUT === 'A') mejora = mej(grupo) * 2 > grupo.length; if (MUT === 'B' && !ranged) mejora = mej(P) * 2 >= L; if (MUT === 'C' && ranged) mejora = mej(fr) * 2 >= fr.length;
      if (MUT === 'D' && !ranged) { const g = P.slice(0, files + 1); mejora = mej(g) * 2 >= g.length; } if (MUT === 'E') mejora = mej(grupo) > 0;
      const r = sv(ranged), esps = (MUT === 'A' || MUT === 'B' || MUT === 'C' || MUT === 'D' || MUT === 'E' ? [mejora] : mejoras).map((m) => base - (m ? 1 : 0));
      if (!esps.includes(r)) bad(`${lado} ${L} modelos ${P.join(',')} (${ranged ? 'disparo' : 'combate'}): motor ${r}+; libro ${esps.join('/')}+`);
    }
  }
}
console.log('LÍMITE ABIERTO: en flanco no se distingue la columna izquierda de la derecha (se acepta cualquiera de las dos) y modelo con varias mejoras de armadura no se ejercitan aquí.');
console.log(`Armadura de la fila de combate / de la unidad: ${n} comprobaciones.`);
console.log(`Oráculo 63 (Armadura por fila): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
