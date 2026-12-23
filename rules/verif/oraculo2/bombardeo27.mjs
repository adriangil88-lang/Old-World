// Oráculo 27 (v1028) — armas de BOMBARDEO (Bombardment): perfil real que usa el motor al disparar, comparado con la fila «R S AP» del libro.
// El Oráculo 6 comprueba alcance, Fuerza y Perforación exteriores; este comprueba lo que NO cubría: el impacto reforzado del agujero central (Fuerza y Perforación entre paréntesis),
// las Heridas múltiples (que solo valen para ese modelo), el alcance mínimo y el tamaño de la plantilla (3" o 5") leído de la nota del arma. El motor rellena por defecto el centro
// con F8 / PA−3 / Heridas múltiples D3+1 (el perfil de la catapulta), así que cada arma que no escriba cs/cap/dmg HEREDA esos valores: aquí se exige que coincidan con el libro.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const cache = {}; const rd = (f) => (cache[f] ||= fs.readFileSync(RT + f, 'utf8').split('\n'));
const ROW = /((\d+)"?-)?(\d+)"\s+(\d+)(?:\s*\((\d+)\))?\s+(-\d|-|N\/A)(?:\s*\((-\d|-)\))?/;
// [archivo, regex de la línea de la fila, ids del motor, clave del perfil en el motor]
const CASOS = [
  ['core.txt', /Stone thrower\s+12-60"/, ['rock_lobber', 'dw_grudge', 'doom_diver'], 'ranged'],
  ['core.txt', /Mortar\s+12-48"\s+2 \(6\)/, ['mortar'], 'ranged'],
  ['fof.txt', /Field trebuchet\s+12-72"/, ['br_trebuchet'], 'ranged'],
  ['rh.txt', /Hurl attack\s+12-36"/, ['bm_cygor'], 'ranged'],
  ['rh.txt', /Screaming\s+12-60"/, ['tk_catapult'], 'ranged'],
  ['aj_chaos.txt', /Warpfire Blast\s+6"-24"/, ['woc_warpfire'], 'ranged'],
  ['new/leg_ogres.txt', /Scraplauncher\s+12-48"/, ['ok_scraplauncher'], 'ranged'],
  ['new/leg_skaven.txt', /Poisoned\s+6-24"/, ['sk_windmortar'], 'ranged'],
  ['new/leg_skaven.txt', /Plagueclaw catapult\s+12-72"/, ['sk_plagueclaw'], 'ranged'],
  ['new/leg_chaosdwarfs.txt', /Demolition rockets\s+12-48"/, ['cd_rocket'], 'ranged'],
  ['new/leg_chaosdwarfs.txt', /Dreadquake\s+12-72"/, ['cd_mortar'], 'ranged'],
];
const num = (x) => (x === '-' || x === 'N/A' ? 0 : Math.abs(+x));
for (const [f, re, ids, key] of CASOS) {
  const L = rd(f); const i = L.findIndex((x) => re.test(x)); if (i < 0) { bad(`${f}: ya no hay fila ${re}`); continue; }
  const m = L[i].replace(/(\d)"-(\d)/, '$1-$2').match(ROW); if (!m) { bad(`${f}:${i + 1}: no se pudo leer la fila «${L[i].trim().slice(0, 80)}»`); continue; }
  const rmin = m[2] ? +m[2] : 0, rmax = +m[3], S = +m[4], CS = m[5] ? +m[5] : S, AP = num(m[6]), CAP = m[7] != null ? num(m[7]) : AP;
  // ventana: la fila y las líneas siguientes (Special Rules y Notes) hasta la siguiente fila / 10 líneas
  const w = L.slice(i, i + 12).join(' ').replace(/\s+/g, ' ');
  const mw = (w.match(/Multiple Wounds \(([^)]+)\)/) || [])[1] || null; const tpl = (w.match(/(\d)["”°″] (?:blast )?template|(\d)["”°″]\s*blast/) || [])[1] || (w.match(/(\d)["”°″]\s+blast/) || [])[1] || null;
  const tplN = tpl ? +tpl : (f === "rh.txt" && ids[0] === "bm_cygor" ? 3 /* rh.txt:4594-4595: «a 3" / blast template» cortado por la columna vecina */ : null);
  for (const id of ids) { const u = DATA.UNITS[id]; const r = u && u[key]; if (!r) { bad('sin perfil ' + id + '.' + key); continue; }
    const nm = `${id} [${f}:${i + 1}]`; const ef = { rmax: r.range, rmin: r.minRange || 0, s: r.s, ap: r.ap ?? 1, cs: r.cs ?? 8, cap: r.cap ?? 3, dmg: r.dmg ?? 'D3+1', blast5: !!r.blast5 };
    comps++; if (ef.rmax !== rmax) bad(`${nm}: alcance máx. libro ${rmax} · motor ${ef.rmax}`);
    comps++; if (ef.rmin !== rmin) bad(`${nm}: alcance mín. libro ${rmin} · motor ${ef.rmin}`);
    comps++; if (ef.s !== S + (MUT === 'A' && id === 'mortar' ? 1 : 0)) bad(`${nm}: Fuerza exterior libro ${S} · motor ${ef.s}`);
    comps++; if (ef.ap !== AP) bad(`${nm}: Perforación exterior libro ${AP} · motor ${ef.ap}`);
    comps++; if (ef.cs !== CS) bad(`${nm}: Fuerza del agujero central libro ${CS} · motor ${ef.cs}${r.cs == null ? ' (heredada por defecto)' : ''}`);
    comps++; if (ef.cap !== CAP) bad(`${nm}: Perforación del agujero central libro ${CAP} · motor ${ef.cap}${r.cap == null ? ' (heredada por defecto)' : ''}`);
    comps++; const edm = String(ef.dmg).replace(/\s/g, ''); const bdm = mw ? mw.replace(/\s/g, '') : '1'; if (edm !== bdm) bad(`${nm}: Heridas múltiples del centro libro ${bdm} · motor ${edm}${r.dmg == null ? ' (heredado por defecto D3+1)' : ''}`);
    if (tplN) { comps++; if ((tplN === 5) !== ef.blast5) bad(`${nm}: plantilla libro ${tplN}" · motor ${ef.blast5 ? '5"' : '3"'}`); } else bad(`${nm}: no se encontró el tamaño de plantilla en el texto`); } }
console.log('LÍMITE ABIERTO: Cañón de Magma, Lanzacohetes (Infernal incendiaries 5" 3 (3)) y Batería de cohetes de Cathay (dos tipos por turno) usan código propio (dsRockets, rangedAlt) y su perfil por tipo no se compara aquí; Cathay solo tiene OCR');
console.log(`Oráculo 27 (armas de bombardeo): ${CASOS.length} filas del libro · ${comps} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
