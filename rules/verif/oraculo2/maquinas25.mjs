// Oráculo 25 (v1026) — PERFIL PARTIDO de las máquinas de guerra (Core p.197): fila de la máquina (T, W, puntos) + fila de la dotación (M WS BS S T W I A Ld).
// El Oráculo 3 no puede emparejar estas unidades (varias filas). Lee de los libros cada bloque «War Machine» con su fila de máquina y su fila de dotación (más la errata de FAQ
// «Goblin Hewers: Change the crew’s Wounds and Attacks characteristics to ‘2’») y comprueba en el motor: coste, T y W de la máquina, y M WS BS S I A Ld, T (crewT) y W (crewW) de la dotación.
// También lee el recuento de máquinas del motor: toda máquina de guerra del motor debe estar emparejada o estar en EXENTOS con su motivo (nada queda sin dueño).
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const files = [...fs.readdirSync(RT).filter((f) => /\.txt$/.test(f)).map((f) => f), ...fs.readdirSync(RT + 'new').filter((f) => /^(aj_|leg_|cathay_aj|renegade)/.test(f) && /\.txt$/.test(f)).map((f) => 'new/' + f)];
const bloques = [];
for (const f of files) { const L = fs.readFileSync(RT + f, 'utf8').split('\n');
  for (let i = 0; i < L.length - 1; i++) { const a = L[i].match(/(?:^|\s{2,})([A-Z][A-Za-z' &-]+?)\s{1,}-\s+-\s+-\s+-\s+(\d+)\s+(\d+)\s+-\s+-\s+-\s+(\d+|-)(?:\s|$)/); if (!a) continue;
    for (let j = i + 1; j <= i + 2; j++) { const b = L[j].match(/(?:^|\s{2,})([A-Z][A-Za-z' &-]+?)\s{2,}(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+|D\d\+\d)\s+(\d+)(?:\s|$)/); if (b) { bloques.push({ f, l: i + 1, mach: a[1].replace(/^War Machine\s+/, '').trim(), T: +a[2], W: +a[3], pts: a[4] === '-' ? 0 : +a[4], crew: b[1].trim(), cs: b.slice(2, 11).map((x) => (/D/.test(x) ? x : Number(x))) }); break; } } } }
// erratas de FAQ (leídas del texto)
const faqfof = fs.readFileSync(RT + 'new/faq_fof.txt', 'utf8').replace(/\s+/g, ' ');
const HEWER_FAQ = /Goblin Hewers: Change the crew.s Wounds and Attacks/.test(faqfof) && /characteristics to ‘2’ and change the Base Size/.test(faqfof); if (!HEWER_FAQ) bad('la FAQ de los Cortagoblins (crew W y A = 2) ya no está en faq_fof.txt');
// erratas de puntos «Nombre: Change the points to ‘N’» (web_v907.txt, FAQ oficial): máquina por nombre del libro (plural fuera)
const PTS_ERR = {}; for (const ff of ['web_v907', 'faq_fof', 'faq_rh', 'faq_cathay']) { const tx = fs.readFileSync(RT + 'new/' + ff + '.txt', 'utf8'); for (const m of tx.matchAll(/^\s*\d*\s*[MB]?\s*([A-Z][A-Za-z' -]+?):\s*Change the points to ‘(\d+)’/gm)) PTS_ERR[m[1].trim().replace(/s$/, '')] = { v: +m[2], src: ff }; }
// bloque (archivo:línea) → ids del motor
const MAP = { 'aj_dwarfs.txt:1355': ['dw_hewer'], 'new/aj_dwarfs2.txt:1355': ['dw_hewer'], 'fof.txt:440': ['dw_anvil'], 'fof.txt:1208': ['dw_bolt'], 'fof.txt:1225': ['dw_grudge'], 'fof.txt:1258': ['dw_cannon'], 'fof.txt:1275': ['dw_organ'], 'fof.txt:1288': ['dw_flame'],
  'fof.txt:2883': ['great_cannon'], 'fof.txt:2900': ['mortar'], 'fof.txt:2930': ['helblaster'], 'fof.txt:4077': ['br_trebuchet'], 'fof.txt:7087': ['he_boltthrower'], 'rh.txt:1694': ['bolt_throwa'], 'rh.txt:1711': ['doom_diver'], 'rh.txt:1750': ['rock_lobber'], 'rh.txt:6394': ['tk_casket'],
  'new/aj_bretonnia.txt:1548': ['br_bombard'], 'new/leg_chaosdwarfs.txt:569': ['cd_rocket', 'cd_rocket_hb'], 'new/leg_chaosdwarfs.txt:606': ['cd_mortar', 'cd_mortar_hb'], 'new/leg_chaosdwarfs.txt:645': ['cd_magma', 'cd_magma_hb'], 'new/leg_chaosdwarfs.txt:663': ['cd_bolt'], 'new/leg_darkelves.txt:909': ['de_boltthrower'], 'new/leg_skaven.txt:800': ['sk_warplightning'], 'fof.txt:2975': ['helstorm'], 'rh.txt:6345': ['tk_catapult'], 'new/leg_skaven.txt:836': ['sk_plagueclaw'] };
if (MUT === 'B') DATA.UNITS.sk_plagueclaw.crewW = undefined; // mutación: se deshace la corrección v1026
const vistos = new Set(); const usados = new Set();
for (const b of bloques) { const k = `${b.f}:${b.l}`; const ids = MAP[k]; if (!ids) { bad(`bloque de máquina del libro sin MAP: ${k} «${b.mach}» T${b.T} W${b.W} ${b.pts} pts / ${b.crew}`); continue; } usados.add(k);
  for (const id of ids) { vistos.add(id); const u = DATA.UNITS[id]; if (!u) { bad('sin unidad ' + id); continue; }
    const cs = b.cs.slice(); if (id === 'dw_hewer' && HEWER_FAQ) { cs[5] = 2; cs[7] = 2; } // FAQ: tripulación W y A = 2
    const er = PTS_ERR[b.mach.replace(/s$/, '')]; const hb = /_hb$/.test(id) ? 30 : 0; const pts = (er ? er.v : b.pts) + hb + (MUT === 'A' && id === 'dw_cannon' ? 5 : 0);
    const eng = { M: u.M, WS: u.WS, BS: u.BS, S: u.S, I: u.I, A: u.A, Ld: u.Ld, crewT: u.crewT ?? u.T, crewW: u.crewW ?? u.W };
    const aD = typeof cs[7] === 'string'; if (aD) { comps++; if ((u.randA || '').replace(/\s/g, '').split('+').sort().join('+') !== cs[7].split('+').sort().join('+')) bad(`${id} [${k}]: dotación Ataques aleatorios ${cs[7]} · motor ${u.randA}`); cs[7] = u.A; }
    const exp = { M: cs[0], WS: cs[1], BS: cs[2], S: cs[3], I: cs[6], A: cs[7], Ld: cs[8], crewT: cs[4], crewW: cs[5] };
    comps++; if (u.ppm !== pts) bad(`${id} [${k}]: el libro da ${b.mach} ${pts} pts · motor ${u.ppm}`);
    comps++; if (u.T !== b.T || u.W !== b.W) bad(`${id} [${k}]: máquina T${b.T} W${b.W} · motor T${u.T} W${u.W}`);
    for (const c of Object.keys(exp)) { comps++; if (eng[c] !== exp[c]) bad(`${id} [${k}] dotación «${b.crew}» ${c}: libro ${exp[c]} · motor ${eng[c]}`); } } }
for (const k of Object.keys(MAP)) if (!usados.has(k)) bad(`el MAP nombra ${k} pero el libro ya no tiene ese bloque`);
// cobertura inversa: toda máquina del motor emparejada o exenta con motivo
const EXENTOS = { helstorm: 'el bloque del Helstorm (fof.txt:2987) no trae fila de máquina legible: se comprueba en el Oráculo 3', bm_herdstone: 'Piedra de las Manadas: no es máquina de perfil partido (T/W de la piedra, sin dotación)', woc_hellcannon: 'perfil completo propio (rh.txt:3255)', cd_hellcannon: 'copia aliada del Cañón Infernal', vc_mortis: 'Motor Mortis: carro con perfil completo propio', dm_skullcannon: 'Cañón de Calaveras de Khorne: perfil completo propio (leg_daemons)', 
  ct_cannon: 'Cathay AJ: texto OCR con columnas rotas', ct_rockets: 'Cathay AJ: texto OCR con columnas rotas', ct_cannon_ogre: 'Cathay: variante con Cargador ogro', ct_cannon_ogre_gp: 'Cathay: variante con Cargador ogro', ct_rockets_ogre: 'Cathay: variante con Cargador ogro', ct_rockets_ogre_gp: 'Cathay: variante con Cargador ogro',
  dw_cannon_ff: 'variante «Función sobre forma» (Dwarf Engineering): perfil modificado por su regla', dw_organ_ff: 'variante «Función sobre forma»', dw_flame_ff: 'variante «Función sobre forma»', rc_mortar: 'Príncipes Fronterizos (Renegade Crowns): se compara con el Oráculo 3', rc_organ: 'Príncipes Fronterizos', rc_bombard: 'Príncipes Fronterizos' };
for (const u of Object.values(DATA.UNITS).filter((x) => x.cat === 'mach' && !x.variantOf)) if (!vistos.has(u.id) && !EXENTOS[u.id]) bad(`máquina del motor sin pareja ni exención: ${u.id}`);
console.log(`LÍMITE ABIERTO: ${Object.keys(EXENTOS).length} máquinas exentas con motivo (Cathay por OCR, variantes «Función sobre forma» y con Cargador ogro, Helstorm, Cañón Infernal, Motor Mortis, Cañón de Calaveras, Garra de Plaga, Príncipes Fronterizos): su perfil partido no se compara aquí`);
console.log(`Oráculo 25 (perfil partido de máquinas): ${bloques.length} bloques del libro · ${vistos.size} unidades del motor · ${comps} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
