// Oráculo 74 (v1043) — BANDA VARIOPINTA: REPARTO Y COLOCACIÓN DEL EQUIPO (Core p.174 + Ogros «Any model may take…» por grupo; Core p.199-201: el grupo de mando cae el último y no lleva equipo de opción).
//  (A) mgBuild: el reparto por defecto de las opciones entre los N modelos conserva el número elegido de cada opción y, entre categorías distintas (arma / armadura), 'max' (por defecto) las pone en los MISMOS modelos
//      (solape = min(a, b)) y 'min' alterna extremos (solape = max(0, a+b−N)).
//  (B) mgParse (popup de colocación): acepta exactamente las permutaciones del equipo disponible (misma longitud y mismas cuentas) y rechaza todo lo demás: otra longitud, otras cuentas, claves desconocidas, no-texto.
//  (C) mgSync: el grupo de mando queda siempre en sus ranuras de la fila delantera sin equipo ('_b'), el equipo se conserva (mismo multiconjunto) y es idempotente; una colocación con cuentas falsas se sustituye por la de por defecto válida.
// MUT A–E rompen la expectativa.
import { R, DATA, game, U, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const OPTS = DATA.UNITS.ok_maneaters.opts, os = ['if', 'ha'].map((id) => OPTS.find((o) => o.id === id)); // if (arma, grupo por defecto), ha (armadura, grupo 'a')
const mk = (N, a, b, extra = {}) => { const s = game([{ type: 'ok_maneaters', models: N, ...extra, opts: [...Array(a).fill('ha'), ...Array(b).fill('if')] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 }); const u = U(s, 'ok_maneaters', 0); cur(s); return u; };
// (A)
for (let N = 4; N <= 8; N++) for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) for (const ov of ['max', 'min']) {
  const u = mk(N, a, b); u.opts = [...Array(a).fill('ha'), ...Array(b).fill('if')]; u.mgOv = ov; const m = R.mgBuild(u, os, N); n++;
  const tot = Object.values(m).reduce((x, y) => x + y, 0), cHa = Object.entries(m).reduce((t, [k, v]) => t + (k.split('+').includes('ha') ? v : 0), 0), cIf = Object.entries(m).reduce((t, [k, v]) => t + (k.split('+').includes('if') ? v : 0), 0), both = m['if+ha'] || 0;
  const aa = Math.min(a, N), bb = Math.min(b, N); let esp = ov === 'max' ? Math.min(aa, bb) : Math.max(0, aa + bb - N); if (MUT === 'A') esp = ov === 'max' ? aa + bb - Math.min(aa, bb) : Math.min(aa, bb);
  if (tot !== N || cHa !== aa || cIf !== bb || both !== esp) bad(`mgBuild N=${N} ha=${a} if=${b} ${ov}: total ${tot}, ha ${cHa}, if ${cIf}, solape ${both}; libro/diseño: total ${N}, ha ${aa}, if ${bb}, solape ${esp}`);
}
// (B)
{ const u = mk(6, 2, 2, { champ: true, std: true }); R.mgOf(u); const base = u.mgP.slice(), claves = [...new Set(base)];
  const perms = new Set(); const rec = (cur2, rest) => { if (!rest.length) { perms.add(cur2.join('|')); return; } for (let i = 0; i < rest.length; i++) if (i === 0 || rest[i] !== rest[i - 1] || true) rec([...cur2, rest[i]], [...rest.slice(0, i), ...rest.slice(i + 1)]); };
  rec([], base.slice().sort()); let ok = 0; for (const p of perms) { n++; const r = R.mgParse(u, p); const esp = MUT === 'B' && p === [...perms][0] ? false : true; if (!!r !== esp) bad(`mgParse rechaza/acepta mal la permutación ${p}`); else ok++; }
  const malos = [base.slice(0, 5).join('|'), [...base, '_b'].join('|'), base.map((k, i) => (i === 0 ? 'xx' : k)).join('|'), base.map((k, i) => (i === 0 ? (k === '_b' ? 'ha' : '_b') : k)).join('|'), null, 7, ['a']];
  for (const v of malos) { n++; const r = R.mgParse(u, v); if ((MUT === 'C' ? !r : !!r)) bad(`mgParse acepta una colocación inválida: ${JSON.stringify(v)}`); } }
// (C)
{ const N = 6; const u = mk(N, 2, 2, { champ: true, std: true }); R.mgOf(u); const cmd = R.mgCmdIdx(u), base = u.mgP.slice();
  const perms = new Set(); const rec = (c, rest) => { if (!rest.length) { perms.add(c.join('|')); return; } for (let i = 0; i < rest.length; i++) rec([...c, rest[i]], [...rest.slice(0, i), ...rest.slice(i + 1)]); }; rec([], base.slice().sort());
  for (const p of perms) { n++; u.mgP = p.split('|'); R.mgSync(u); const P = u.mgP, ms = (x) => x.slice().sort().join('|');
    if (MUT === 'D' ? cmd.every((i) => P[i] === '_b') : cmd.some((i) => P[i] !== '_b')) bad(`mgSync ${p}: el mando no queda sin equipo: ${P}`); if (ms(P) !== ms(base)) bad(`mgSync ${p}: cambia el equipo ${P}`);
    const Q = P.slice(); u.mgP = Q; R.mgSync(u); if (u.mgP.join('|') !== P.join('|')) bad(`mgSync ${p}: no es idempotente`); }
  n++; u.mgP = ['if+ha', 'if+ha', 'if+ha', 'if+ha', 'if+ha', 'if+ha']; R.mgSync(u); const ms2 = u.mgP.slice().sort().join('|'), ms0 = base.slice().sort().join('|'); if (MUT === 'E' ? ms2 === ms0 : ms2 !== ms0) bad(`colocación con cuentas falsas: queda ${u.mgP}; debe volver a una válida (${base})`); }
console.log('Cubierto (ya no es límite): el reparto por defecto en TODAS las unidades con Banda variopinta (oráculo 78) y la colocación manual de cualquier permutación (mgParse, apartado B). "max"/"min" son los dos repartos por defecto del motor; el libro deja el reparto concreto a la lista del jugador, que lo coloca a mano. La valoración de la IA al colocar (aiPick motleyLay) es política aprendida (oráculo 79).');
console.log(`Oráculo 74 (Reparto y colocación del equipo): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
