// Oráculo 63 (v1040) — BANDA VARIOPINTA: armadura en COMBATE = la de la mayoría de la FILA DE COMBATE; contra DISPARO = la de la mayoría de la unidad; empate = la mejor (Core p.174 «Different Armour», core.txt:5649-5655 + FAQ).
// Devoradores (leg_ogres.txt:398-425): armadura ligera 6+; armadura pesada 5+; Ironfist mejora 1. Se coloca cada modelo con uno de cuatro tipos (_b sin mejora, ha, if, if+ha = dos mejoras) en TODAS las disposiciones de 4–6 modelos
// (anchura 3: fila de combate = los 3 primeros) y se llama a woundAndSave (combate / disparo) buscando la tirada mínima que salva. Contacto por el frente. MUT A–E rompen la expectativa.
import { R, DATA, game, U, put, cur, engage } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, base = DATA.UNITS.ok_maneaters.Sv; n++; if (files !== 3 || base !== 6) bad(`datos: anchura ${files}, Sv ${base}; esperado 3 y 6+`);
const claves = ['_b', 'ha', 'if', 'if+ha']; // v1040: 'if+ha' = un modelo con Ironfist Y armadura pesada (−2)
const pasos = (k) => (k === '_b' ? 0 : k.split('+').length);
for (const lado of ['front', 'rear', 'flank']) for (let L = 4; L <= 6; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, lado); cur(s); R.svOf(u);
  const sv = (ranged) => { for (let v = 2; v <= 6; v++) { globalThis.__DQ = [6, v, 6, v]; if (R.woundAndSave(s, u, 1, 10, 0, { ranged }).through === 0) return v; } return 7; };
  for (let c = 0; c < 4 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 4 ** i) % 4]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    const valor = (arr) => { const cn = {}; for (const k of arr) cn[pasos(k)] = (cn[pasos(k)] || 0) + 1; const mx = Math.max(...Object.values(cn)); return Math.max(...Object.keys(cn).filter((x) => cn[x] === mx).map(Number)); }, R = Math.ceil(L / files);
    const idxFlank = (c) => { const o = []; for (let r = 0; r < R; r++) { const i = r * files + c; if (i < L) o.push(i); else if (c > 0) o.push(L - 1); } return [...new Set(o)]; };
    const filas = lado === 'front' ? [[...Array(Math.min(files, L)).keys()]] : lado === 'rear' ? [R > 1 ? Array.from({ length: L - (R - 1) * files }, (_, j) => (R - 1) * files + j) : [...Array(L).keys()]] : [idxFlank(0), idxFlank(files - 1)];
    const frs = filas.map((f) => f.map((i) => P[i])), fr = frs[0];
    for (const ranged of [false, true]) {
      n++; const grupo = ranged ? P : fr; let mejora = valor(grupo);
      const mejoras = ranged ? [mejora] : frs.map((g) => valor(g));
      if (MUT === 'A') { const cn = {}; for (const k of grupo) cn[pasos(k)] = (cn[pasos(k)] || 0) + 1; const mx = Math.max(...Object.values(cn)); mejora = Math.min(...Object.keys(cn).filter((x) => cn[x] === mx).map(Number)); } // empate = la peor
      if (MUT === 'B' && !ranged) mejora = valor(P); if (MUT === 'C' && ranged) mejora = valor(fr);
      if (MUT === 'D' && !ranged) mejora = valor(P.slice(0, files + 1)); if (MUT === 'E') mejora = Math.min(1, mejora);
      const r = sv(ranged), esps = (['A', 'B', 'C', 'D', 'E'].includes(MUT) ? [mejora] : mejoras).map((m) => base - m);
      if (!esps.includes(r)) bad(`${lado} ${L} modelos ${P.join(',')} (${ranged ? 'disparo' : 'combate'}): motor ${r}+; libro ${esps.join('/')}+`);
    }
  }
}
// v1042 — FLANCO IZQUIERDA/DERECHA: la fila de combate de un flanco es la COLUMNA de ese lado (Core: los modelos en contacto). Convención del motor y de la interfaz: columnas vistas desde detrás de la unidad, izquierda → derecha;
// con la pantalla en y hacia abajo y el frente (cos φ, sin φ), la izquierda es (sin φ, −cos φ): el atacante a la izquierda combate contra la columna 0, a la derecha contra la última. Se mide sin aceptar «cualquiera de las dos»: cada lado una columna exacta.
for (const lado of ['izquierda', 'derecha']) for (const L of [5, 6]) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'flank'); const izq = () => (e.x - u.x) * Math.sin(u.face) - (e.y - u.y) * Math.cos(u.face) > 0; if (izq() !== (lado === 'izquierda')) e.x = 2 * u.x - e.x; if (izq() !== (lado === 'izquierda')) bad('montaje del flanco'); cur(s); R.svOf(u);
  const sv = () => { for (let v = 2; v <= 6; v++) { globalThis.__DQ = [6, v, 6, v]; if (R.woundAndSave(s, u, 1, 10, 0, { ranged: false }).through === 0) return v; } return 7; };
  const Rn = Math.ceil(L / files);
  for (let c = 0; c < 4 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 4 ** i) % 4]); u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    let col = lado === 'izquierda' ? 0 : files - 1; if (MUT === 'F') col = files - 1 - col; const idx = []; for (let r = 0; r < Rn; r++) { const i = r * files + col; if (i < L) idx.push(i); else if (col > 0) idx.push(L - 1); }
    const grupo = [...new Set(idx)].map((i) => P[i]); const cn = {}; for (const k of grupo) cn[pasos(k)] = (cn[pasos(k)] || 0) + 1; const mx = Math.max(...Object.values(cn)); const mejora = Math.max(...Object.keys(cn).filter((x) => cn[x] === mx).map(Number));
    n++; const r = sv(); if (r !== base - mejora) bad(`flanco ${lado} ${L} modelos ${P.join(',')}: motor ${r}+; libro ${base - mejora}+ (columna ${col})`);
  }
}
console.log('LÍMITE ABIERTO: la convención izquierda/derecha (izquierda = (sin φ, −cos φ) con y hacia abajo) es la del motor y su interfaz; el libro no numera las columnas.');
console.log(`Armadura de la fila de combate / de la unidad: ${n} comprobaciones.`);
console.log(`Oráculo 63 (Armadura por fila): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
