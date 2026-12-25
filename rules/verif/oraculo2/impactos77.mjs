// Oráculo 77 (v1045) — IMPACTOS DE CARGA PROPIOS POR OBJETO Y ESTANDARTE (cierra el LÍMITE «impactos propios del jinete por objeto» del oráculo 54).
// Libro: Core p.172 «Impact Hits (X)»: solo un modelo que carga y movió 3" o más, en contacto de peana; impactan solos con la Fuerza SIN modificar del modelo, a Iniciativa 10.
// 'Eadbuttin' 'At (rh.txt:1922): Impact Hits (1) con PA −2. Corona de Astas (aj_wood.txt:3021): Perforante (1) e Impact Hits (D3) con PA −2. Aspecto del Jabalí (aj_wood.txt:2583): Impact Hits (1) (+1 PA a las armas al cargar).
// Estandarte de la Cólera del Dragón (aj Cathay): la unidad gana Ataques flamígeros e Impact Hits (1): cada modelo en contacto de peana. FAQ Core p.12: los Impactos propios del jinete se hacen APARTE de los de la montura.
// Por cada objeto: cuadrícula (herir 1–6 × salvar 1–6) con la tabla de heridas y la salvación del libro, el umbral de 3" (2, 2,9, 3, 5) y el reparto jinete/montura. Defensor T4 Sv 3+. MUT A–F rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, engage, charged, cloneType } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 40) console.log('FALLO', m); };
cloneType('empire_knights', 'kn_t4', { T: 4, Sv: 3 });
const run = (def, dist, dq, df = 1) => {
  const s = game([def], [{ type: 'kn_t4', models: 5 }], { f: [def.f, 'empire'], phase: 'combat', active: 0 });
  const a = U(s, def.type, 0), h = U(s, 'kn_t4', 1); put(a, 36, 40); put(h, 36, 33, Math.PI / 2); engage(s, a, h, 'front'); charged(s, a, h, dist); a.impactPend = { t: h.id, dist };
  globalThis.__DQ = dq ? [...dq, ...Array(60).fill(1)] : undefined; globalThis.__DF = () => df; cur(s);
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], () => undefined);
  return [...JSON.stringify(o.r).matchAll(/Impactos de carga de ([^:]*): (\d+) impactos → (\d+) bajas/g)].map((m) => [m[1], +m[2], +m[3]]); };
const needW = (S) => (S >= 6 ? 2 : S >= 5 ? 3 : S === 4 ? 4 : S === 3 ? 5 : 6); // T4: S≥T+2 → 2+, T+1 → 3+, = → 4+, T−1 → 5+, ≤T−2 → 6+ (el 1 natural siempre falla, el 6 siempre hiere)
const herida = (S, w) => w !== 1 && (w === 6 || w >= needW(S));
const salva = (sv, ap) => sv !== 1 && sv >= 3 + ap;
// un impacto (con la Perforante `ab` el 6 natural al herir mejora la PA)
const baja = (S, ap, ab, w, sv) => { if (!herida(S, w)) return 0; const apx = ap + (ab && w === 6 ? ab : 0); return salva(sv, apx) ? 0 : 1; };
const OBJ = [
  { it: 'eadbuttin', t: 'orc_bigboss', f: 'orcs', n: '1', ap: 2, ab: 0 },
  { it: 'eadbuttin', t: 'orc_warboss_boar', f: 'orcs', n: '1', ap: 2, ab: 0 },
  { it: 'crown_antlers', t: 'we_captain', f: 'wood', n: 'D3', ap: 2, ab: 1 },
  { it: 'k_boar', t: 'we_captain', f: 'wood', n: '1', ap: 0, ab: 0 },
];
for (const o of OBJ) {
  const S = DATA.UNITS[o.t].S; const def = { type: o.t, models: 1, items: [o.it], f: o.f };
  // datos del objeto contra el libro
  const I = DATA.ITEMS[o.it], dat = I.impactIt || (I.headbutt ? { n: '1', ap: 2 } : null); n++;
  if (!dat || String(dat.n) !== o.n || (dat.ap || 0) !== o.ap || (dat.ab || 0) !== (o.ab || 0) && !(o.it === 'crown_antlers' && I.ab === 1)) bad(`${o.it}: datos ${JSON.stringify(dat)}; libro Impactos (${o.n}) PA −${o.ap}${o.ab ? ' Perforante 1' : ''}`);
  // umbral de 3": a menos de 3" no hay impactos; a 3" o más sí
  for (const d of [2, 2.9, 3, 5]) { n++; const r = run(def, d, null, 6); const esp = d >= 3 ? 1 : 0; const h = r.filter((x) => x[0].includes(DATA.UNITS[o.t].name.split(' ')[0]) || true).length;
    const hay = MUT === 'A' ? d >= 2 : d >= 3; if ((r.length > 0) !== hay) bad(`${o.it} en ${o.t}, carga de ${d}": ${r.length ? 'hay' : 'no hay'} Impactos; libro ${hay ? 'sí' : 'no'} (≥ 3")`); }
  // un impacto o D3 con todos los dados iguales y parejas (herir, salvar)
  if (o.n === '1') for (let w = 1; w <= 6; w++) for (let sv = 1; sv <= 6; sv++) { n++; const r = run(def, 5, [w, sv]); const my = r.find((x) => true);
    const ap = MUT === 'B' ? 0 : o.ap, e = MUT === 'C' && w === 6 ? 0 : baja(S, ap, o.ab, w, sv);
    if (!my || my[1] !== 1 || my[2] !== e) bad(`${o.it} (${o.t}) herir ${w} salvar ${sv}: motor ${JSON.stringify(my)}; libro 1 impacto F${S} PA −${o.ap} → ${e} bajas`); }
  else { for (let w = 1; w <= 6; w++) for (let sv = 1; sv <= 6; sv++) for (const d of [1, 2]) { n++; const r = run(def, 5, d === 1 ? [1, w, ...(herida(S, w) ? [sv] : [])] : [2, w, ...(herida(S, w) ? [sv] : []), w, ...(herida(S, w) ? [sv] : [])]); const my = r.find((x) => true); const ap = MUT === 'B' ? 0 : o.ap; let e = 0; for (let k = 0; k < d; k++) e += baja(S, ap, MUT === 'D' ? 0 : o.ab, w, sv); /* dados idénticos por impacto: se repite el mismo par; el dado de salvar solo se gasta si hiere */
      if (!my || my[1] !== d || my[2] !== e) bad(`${o.it} (${o.t}) D3=${d}, herir ${w} salvar ${sv}: motor ${JSON.stringify(my)}; libro ${e} bajas`); }
    for (let d = 1; d <= 3; d++) for (let v = 1; v <= 6; v++) { n++; const r = run(def, 5, [d, ...Array(2 * d).fill(v)]); const my = r.find((x) => true);
    const ap = MUT === 'B' ? 0 : o.ap; let e = 0; for (let k = 0; k < d; k++) e += baja(S, ap, MUT === 'D' ? 0 : o.ab, v, v); if (MUT === 'E') e = Math.max(0, e - 1);
    if (!my || my[1] !== d || my[2] !== e) bad(`${o.it} (${o.t}) D3=${d}, todos los dados ${v}: motor ${JSON.stringify(my)}; libro ${d} impactos F${S} PA −${o.ap} Perforante 1 → ${e} bajas`); } }
}
// FAQ Core p.12 — el jinete con Impactos propios los hace APARTE de los de la montura: Señor en Gran Ciervo con Corona de Astas → impacto de la montura (1) + D3 del jinete, dos resultados separados
{ n++; const r = run({ type: 'we_lord_stag', models: 1, items: ['crown_antlers'], f: 'wood' }, 5, [3], 6); const sin = run({ type: 'we_lord_stag', models: 1, f: 'wood' }, 5, null, 6);
  const esp = MUT === 'F' ? 1 : 2; if (r.length !== esp || sin.length !== 1) bad(`Gran Ciervo con Corona: ${r.length} resultados de Impactos (${JSON.stringify(r)}) y sin objeto ${sin.length}; libro ${esp} (montura aparte del jinete) y 1`); }
// Estandarte de la Cólera del Dragón: cada modelo en contacto de peana hace 1 Impacto (F del modelo, PA 0), solo si movió 3" o más
{ const def = { type: 'ct_jade', models: 10, std: true, banner: 'ct_dragonwrath', f: 'ct' }, S = DATA.UNITS.ct_jade.S;
  for (const d of [2, 3, 5]) { n++; const r = run(def, d, null, 6); const filas = Math.min(DATA.UNITS.ct_jade.files || 5, 10); const hay = r.length > 0; if (hay !== (d >= 3)) bad(`Cólera del Dragón carga ${d}": ${hay ? 'hay' : 'no hay'} Impactos; libro ${d >= 3 ? 'sí' : 'no'}`); else if (hay && r[0][1] !== 5) bad(`Cólera del Dragón: ${r[0][1]} Impactos con 5 modelos en contacto; libro 5 (uno por modelo)`); }
  n++; if (run({ type: 'ct_jade', models: 10, std: true, f: 'ct' }, 5, null, 6).length) bad('Guerreros de Jade sin estandarte hacen Impactos de carga; libro: ninguno'); }
console.log('Cubierto (ya no es límite): los Impactos propios del jinete por objeto (\'Eadbuttin\' \'At, Corona de Astas, Aspecto del Jabalí) y el Estandarte de la Cólera del Dragón. LÍMITE ABIERTO: el texto de la Corona de Astas del OCR no conserva el «(D3)» (aj_wood.txt:3021 está dañado); se toma D3 del libro de bestias (Preyton) como el oráculo 62.');
console.log(`Oráculo 77 (Impactos por objeto): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
