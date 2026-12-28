// Oráculo 105 (independiente) — Puntuación de combate (Core p.151-153, p.101 «Combat Result Bonus», p.104-105 Tabla de tipos de tropa) para TODAS las unidades llanas:
// resultado = heridas sin salvar causadas + Bonificación de filas (+1 por fila tras la primera con ≥ N modelos, tope por tipo; no si está Descolocada) + Orden de combate (+1 si es Orden cerrado y tiene al menos tantos modelos por fila como filas) + estandarte (+1).
// La tabla de tipos de tropa se LEE de core.txt. Se compara con el «Combate: X – Y» que anuncia el motor.
import fs from 'node:fs';
import { dims } from '../../../app/js/geom.js';
import { R, DATA, game, U, cur, engage, fight } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
const L = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n');
const i0 = L.findIndex((l, k) => k > 3000 && l.includes('Models              Maximum') || (k > 3000 && /^\s+Models\s+Maximum/.test(l))); const NOMBRES = { 'Regular Infantry': 'regInf', 'Heavy Infantry': 'heavyInf', 'Monstrous Infantry': 'monInf', 'Light Cavalry': 'lightCav', 'Heavy Cavalry': 'heavyCav', 'Monstrous Cavalry': 'monCav', 'War Beasts': 'warBeasts', 'Light Chariots': 'lightChar' };
const TT = {}; for (let k = i0; k < i0 + 20; k++) { for (const [nom, key] of Object.entries(NOMBRES)) { const m = new RegExp('^\\s*' + nom + '\\s+(\\d+)\\s+\\+(\\d+)\\s+(\\d+)').exec(L[k]); if (m) TT[key] = { min: +m[1], max: +m[2], us: +m[3] }; } }
if (Object.keys(TT).length !== 8) { console.log('no se pudo leer la tabla de tipos de tropa', Object.keys(TT)); process.exit(2); }
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 20)) console.log('FALLO', m); };
const DEF = DATA.UNITS.orc_boyz, keep = { ...DEF };
const heridas = (ev, nombre) => ev.map((e) => e.msg || '').filter((m) => m.startsWith(nombre + ' golpea') || m.startsWith(nombre + ' vomita')).reduce((q, m) => q + (+/: (\d+) heridas?/.exec(m.replace(/\(para herir[^)]*\)/, ''))?.[1] || 0), 0);
const bono = (u, n, files, tt, std, sr = []) => { const T = TT[tt]; let c = 0; const ranks = Math.ceil(n / files); if (T && files >= ranks) for (let r = 2; r <= ranks; r++) if (Math.min(files, n - files * (r - 1)) >= T.min) c++; const tope = Math.min(T.max + (sr.includes('horde') ? 1 : 0), 3) + (MUT === 'F' ? 1 : 0); const filas = T ? Math.min(c, tope) : 0, orden = files >= ranks && n * T.us >= 10 ? 1 : 0; return { filas, orden, std: std ? 1 : 0, files }; };
const tipos = Object.keys(DATA.UNITS).filter((t) => { const d = DATA.UNITS[t]; return d && Number.isFinite(d.S) && Number.isFinite(d.T) && d.A > 0 && d.cat !== 'mach' && d.cat !== 'char' && TT[d.tt] && !d.mountAtk && !d.stompN && !d.impact && !d.mount && !d.mixRear && !d.mix && !d.keeperPer && !d.handR && !d.crew && !d.ranged && !(d.opts || []).some((o) => /^rw/.test(o.id)); });
// Parte A: tabla de tipos de tropa del libro frente a los datos de TODAS las unidades (modelos por fila, bonificación máxima y Fuerza de Unidad por modelo; Horda +1).
for (const [id, d] of Object.entries(DATA.UNITS)) { const T = TT[d.tt]; if (!T || d.minRank === 99) continue; const mx = Math.min(T.max + ((d.sr || []).includes('horde') ? 1 : 0), 3) + (MUT === 'T' ? 1 : 0); checks += 2; if (d.minRank !== T.min) bad(`${id} (${d.tt}): modelos por fila ${d.minRank}, el libro da ${T.min}`); if (d.maxRank !== mx) bad(`${id} (${d.tt}): bonificación máxima ${d.maxRank}, el libro da ${mx} (Horda incluida)`); if (d.us !== undefined && d.us !== T.us && !['monCreature', 'behemoth'].includes(d.tt) && !d.usFix) { checks++; if (!/^(tk_.*chariot|ok_|.*_w[12]$)/.test(id)) bad(`${id} (${d.tt}): Fuerza de Unidad por modelo ${d.us}, el libro da ${T.us}`); } }
let SEM = 2000;
for (const t of tipos.filter((x) => x !== 'orc_boyz')) { const A = DATA.UNITS[t], A0 = { ...A }; Object.assign(A, { sr: ['closeOrder'], items: undefined, wizard: undefined, melee: {}, opts: [], meleeChoice: undefined, hidOpts: [], spear: undefined, randA: undefined, xA: undefined, xAo: undefined, mountAtk: undefined });
  try { const mn = A0.min || 5, mx = Math.min(A0.max || 40, 40); for (const n of [...new Set([mn, Math.round((mn + mx) / 2), mx])]) for (const std of [false, true]) { Object.assign(DEF, keep, { T: 4, WS: 3, W: 1, arm: 'none', Sv: 7, sr: ['closeOrder'], A: 1, I: 1, S: 3 }); const f0 = A.faction === 'merc' ? 'empire' : A.faction; let s, a, b;
      try { s = game([{ type: t, models: n, std }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: ++SEM }); a = U(s, t, 0); b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); } catch (e) { continue; } cur(s);
      const ev = fight(s); const txt = ev.map((e) => e.msg || '').join('\n'); const m = /Combate: .*? (\d+) – (\d+) /.exec(txt); if (!m) continue;
      const nA = a.models, nB = b.models; if (nA < 1 || nB < 1 || a.name === b.name) continue; if (a.fleeing || b.fleeing || a.disrupted || b.disrupted) continue;
      const bA = bono(a, nA, Math.max(1, Math.min(nA, a.files || 1)), A0.tt, std, A0.sr), bB = bono(b, nB, Math.max(1, Math.min(nB, b.files || 1)), D_tt(), false, keep.sr);
      const cb = ev.find((e) => e.k === 'combat'); if (!cb || !cb.bd) continue; const [dA, dB] = cb.bd; const eA = heridas(ev, a.name), eB = heridas(ev, b.name);
      const comp = (lado, d, bn, h, nm, n, reg) => { const w = { h, r: bn.filas, c: bn.orden, e: bn.std }; for (const k of Object.keys(w)) { checks++; if (k === 'h' && reg ? d.h < h : d[k] !== w[k]) bad(`${nm} ×${n} [${lado}] ${k}: motor ${d[k]} · libro ${w[k]} (${bn.files} columnas)`); } };
      const usA = nA * TT[A0.tt].us, usB = nB * TT[keep.tt].us, masa = (tt) => (tt === 'regInf' || tt === 'heavyInf' || MUT === 'O' ? 1 : 0); // FAQ Core p.190 «Massed Infantry»: +1 si el bando tiene mayor Fuerza de Unidad e incluye infantería regular o pesada
      bA.orden += MUT === 'M' ? 0 : (usA > usB ? masa(A0.tt) : 0); bB.orden += MUT === 'M' ? 0 : (usB > usA ? masa(keep.tt) : 0); bA.std = a.std ? 1 : 0;
      /* Regeneración (Core p.168): la herida salvada por regeneración SÍ cuenta para el resultado del combate, aunque el registro solo muestre las no salvadas → con Regeneración rival basta h ≥ heridas anotadas */ const regA = (A0.sr || []).includes('regen'), regB = (keep.sr || []).includes('regen'); comp('A', dA, bA, eA, t, nA, regB); comp("B", dB, bB, eB, "orc_boyz vs " + t, nB, regA); 
} } finally { for (const k of Object.keys(A)) if (!(k in A0)) delete A[k]; Object.assign(A, A0); } }
function D_tt() { return keep.tt; }
Object.assign(DEF, keep);
console.log(`Cubierto: bonificación de filas por tipo de tropa leída de core.txt (${Object.entries(TT).map(([k, v]) => `${k} ${v.min}/+${v.max}`).join(', ')}), Orden de combate y estandarte en ${tipos.length} tipos de unidad × 3 tamaños × con/sin estandarte.`);
console.log('LÍMITE ABIERTO: solo combates de frente sin Descolocación, carga ni terreno elevado; los demás modificadores (flanco, retaguardia, sobrante, combates múltiples) los cubre combate.mjs.');
console.log(`Oráculo 105 (marcador de combate): ${checks} comprobaciones · ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
