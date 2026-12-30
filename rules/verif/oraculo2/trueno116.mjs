// Oráculo 116 (independiente) — MAZO DEL TRUENO (okl_thunder): «En lugar de atacar: una tirada para impactar; si acierta, plantilla de 3" sobre la unidad (un impacto por modelo bajo ella)».
// Regla de plantillas (Core p.95): el modelo con la peana entera bajo la plantilla o parcialmente bajo el agujero central (0,5") es impactado; con la peana solo en parte bajo la plantilla, impacta con 4+.
// Esperado desde la geometría real de las peanas (R.bodies, plantilla de 1,5" de radio centrada en la unidad): con dados a 6 (toda peana tocada cuenta con su 4+) y con dados a 1 (la tirada de impactar falla: sin descarga).
// MUT=N: un impacto de más · MUT=F: se exige contar solo la peana entera con dados a 6 · MUT=H: se exige descarga con la tirada de impactar fallada (1).
import { R, DATA, game, U, cur, engage, diceAll, fight, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < 25) console.log('FALLO', m); };
let nDesc = 0, nCorte = 0;
const caso = (tipo, nm, v) => {
  globalThis.__DF = undefined; globalThis.__DQ = [];
  const s = game([{ type: 'ok_tyrant', models: 1 }], [{ type: tipo, models: nm }], { f: ['ok', 'orcs'], phase: 'combat', active: 0, seed: 3 });
  const a = U(s, 'ok_tyrant', 0), b = U(s, tipo, 1); a.items = ['okl_thunder']; engage(s, a, b, 'front'); cur(s);
  let enT = 0; const cx = b.x, cy = b.y; for (const p of R.bodies(b)) { const hb = Math.min(p.bw, p.bd) / 2, hc = Math.hypot(p.bw, p.bd) / 2, d = Math.hypot(p.x - cx, p.y - cy); if (d - hb >= 1.5) continue; enT++; if (d - hb < 0.5 || d + hc <= 1.5) enT += 1e3; }
  const parte = enT % 1e3, entera = Math.floor(enT / 1e3), nn = 5; diceAll(v);
  const ev = fight(s).map((e) => e.msg || ''); const lin = ev.find((m) => /^Tirano descarga el Mazo del Trueno: (\d+) impactos/.test(m)); const x = lin && +/: (\d+) impactos/.exec(lin)[1];
  return { x, parte, entera, nn };
};

// Dado de la tirada de impactar = 6 y dados siguientes (los de las peanas parciales, 4+) = otro valor: el arnés no etiqueta los dados; se localiza por búsqueda binaria el primer índice k de dado a partir del cual la descarga ya no ocurre (el dado de impactar es el k-ésimo; las peanas parciales se tiran ANTES de la tirada de impactar) y se repite la partida con ese dado a 6 y todos los demás al valor de prueba.
const casoCorte = (tipo, nm, resto) => {
  const run = (k, solo = false) => { let n = 0; globalThis.__DQ = []; const dfn = () => (solo ? (++n === k ? 6 : resto) : (++n <= k ? 6 : resto)); globalThis.__DF = dfn; const s = game([{ type: 'ok_tyrant', models: 1 }], [{ type: tipo, models: nm }], { f: ['ok', 'orcs'], phase: 'combat', active: 0, seed: 3 }); const a = U(s, 'ok_tyrant', 0), b = U(s, tipo, 1); a.items = ['okl_thunder']; engage(s, a, b, 'front'); cur(s);
    let enT = 0; for (const p of R.bodies(b)) { const hb = Math.min(p.bw, p.bd) / 2, hc = Math.hypot(p.bw, p.bd) / 2, d = Math.hypot(p.x - b.x, p.y - b.y); if (d - hb >= 1.5) continue; enT++; if (d - hb < 0.5 || d + hc <= 1.5) enT += 1e3; }
    const o = asks(s, (c) => { n = 0; cur(c); c.phase = 'combat'; return fight(c); }, [0, 1], (q) => (/:th/.test(q.k || '') ? 'on' : undefined)); const ev = o.r.map((e) => e.msg || ''); const lin = ev.find((m) => /^Tirano descarga el Mazo del Trueno: (\d+) impactos/.test(m)); return { x: lin ? +/: (\d+) impactos/.exec(lin)[1] : undefined, parte: enT % 1e3, entera: Math.floor(enT / 1e3), total: n }; };
  const todo = run(1e9); if (todo.x === undefined) return { sin: true, ...todo }; let lo = 0, hi = todo.total; while (lo < hi) { const mid = (lo + hi) >> 1; if (run(mid).x !== undefined) hi = mid; else lo = mid + 1; }
  return { ...run(lo, true), k: lo, todo };
};
for (const tipo of ['orc_boyz', 'empire_halberdiers', 'orc_arrer_boyz']) { if (!DATA.UNITS[tipo]) continue; for (const nm of [10, 15, 20, 30, 40]) for (const v of [6, 1]) {
  let r; try { r = caso(tipo, nm, v); } catch (e) { bad(`${tipo} ${nm}: error ${e.message}`); continue; }
  checks++; if (v === 1) { if (r.x !== undefined && MUT !== 'H') bad(`${tipo} ${nm}: descarga con la tirada de impactar fallada (dado 1)`); else if (MUT === 'H' && r.x === undefined) bad(`${tipo} ${nm}: (mutación H) no hay descarga con un 1`); continue; }
  const quiere = v === 6 ? r.parte : r.entera; const nt = r.parte; if (nt <= r.nn) { if (r.x !== undefined) bad(`${tipo} ${nm}: la plantilla (${nt}) no supera los ataques normales y el motor la descargó igualmente`); continue; }
  const w = (MUT === 'F' ? r.entera : quiere) + (MUT === 'N' ? 1 : 0); nDesc++;
  if (r.x !== w) bad(`${tipo} ${nm} dados ${v}: ${r.x} impactos bajo la plantilla; por geometría ${w} (${r.entera} con peana entera/agujero, ${r.parte} tocados)`); } }

// Peana parcial con dado de 1 a 3: solo cuentan las peanas enteras bajo la plantilla o bajo el agujero central. MUT=P: se exige contar también las parciales.
for (const nm of [20, 30, 40]) for (const resto of [3]) { let r; try { r = casoCorte('orc_boyz', nm, resto); } catch (e) { bad(`corte ${nm}: error ${e.message}`); continue; } if (r.sin) continue; checks++;
  if (r.parte <= 5) continue; const w = (MUT === 'P' ? r.parte : r.entera) + 0; if (r.x !== w) bad(`orc_boyz ${nm} con dado ${resto} en las peanas parciales: ${r.x} impactos; por geometría ${w} (${r.entera} con peana entera/agujero, ${r.parte} tocados)`); nCorte++; }
console.log(`Peanas parciales con dado 3: ${nCorte} comprobaciones`);
console.log(`Mazo del Trueno: ${nDesc} descargas comprobadas contra la geometría de las peanas (dados 6), y sin descarga con la tirada fallada`);
console.log('Cubierto: nº de impactos de la plantilla del Mazo del Trueno (peana entera / agujero / parcial con 4+) y que la tirada para impactar fallada no descarga. Cubierto: peana parcial con dado 3 (solo cuentan peana entera y agujero; MUT=P; con un 1 o un 2 el flujo del combate cambia y el dado de impactar no se localiza). LÍMITE ABIERTO: la plantilla se centra en la unidad (sin posicionamiento libre del jugador) y no se prueba contra unidades con campeón o personajes unidos ni contra edificios.');
console.log(`Oráculo 116 (Mazo del Trueno): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
