// Oráculo 2 — Armas de proyectil del Core (p.150-155, tabla «R / S / AP / Special Rules»): cada fila del TEXTO debe existir con el mismo perfil en algún perfil de unidad del motor.
// MUT=S: el oráculo lee mal la Fuerza (S+1) → debe discrepar.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const L = fs.readFileSync(new URL('../../new/core_rulebook.txt', import.meta.url), 'utf8').split('\n');
const ini = L.findIndex((l) => /Longbow\s+30"/.test(l)), fin = L.findIndex((l, k) => k > ini && /Throwing axe\s+9"/.test(l));
const rows = []; let cur = null;
for (let k = ini; k <= fin + 2 && k < L.length; k++) {
  const l = L[k], m = /(?:^|\s{2,})((?:Brace of )?[A-Za-z][A-Za-z ]*?)\s{2,}(\d+)"\s+(S\+1|S|\d)\s+(-\d?|-)\s+(.*)$/.exec(l);
  if (m && !/Special Rules/.test(l)) { cur = { name: m[1].trim(), R: +m[2], S: m[3], AP: m[4] === '-' ? 0 : -m[4], sp: m[5].replace(/\s{2,}.*/, '').trim() }; rows.push(cur); }
  else if (cur && /^\s{20,}[A-Z][A-Za-z &()]*\)?,?\s*$/.test(l.slice(0, 80)) && /Quick|Ponderous|Move|Volley|Multiple/.test(l)) { cur.sp += ' ' + l.trim().replace(/\s{2,}.*/, ''); cur = null; }
}
const prof = (r) => { const sr = new Set(); let ab = 0, ms = 0; for (const p of r.sp.split(/,\s*/).map((x) => x.trim()).filter(Boolean)) { let q; if ((q = /^Armour Bane \((\d)\)/.exec(p))) ab = +q[1]; else if ((q = /^Multiple Shots \((\d)\)/.exec(p))) ms = +q[1]; else if (p === 'Quick Shot') sr.add('quickShot'); else if (p === 'Volley Fire') sr.add('volley'); else if (p === 'Ponderous') sr.add('ponderous'); else if (p === 'Move & Shoot') sr.add('moveShoot'); } return { sr, ab, ms }; };
// todos los perfiles de proyectil que existen en los datos del motor (unidades, opciones de equipo y objetos)
const PROF = [], seen = new Set(); (function walk(o, d) { if (!o || typeof o !== 'object' || seen.has(o) || d > 8) return; seen.add(o); if (typeof o.range === 'number' && typeof o.s === 'number') PROF.push(o); for (const k of Object.keys(o)) walk(o[k], d + 1); })(DATA, 0);
let n = 0, fallos = 0;
for (const r of rows) {
  if (!/^\d$/.test(r.S) && !r.S.startsWith('S')) continue; if (r.S.startsWith('S')) continue; // fuerza del portador: no comparable
  const p = prof(r), S = +r.S + (process.env.MUT === 'S' ? 1 : 0);
  const hit = PROF.some((w) => { if ( w.range !== r.R || w.s !== S || (w.ap || 0) !== r.AP || (w.ab || 0) !== p.ab) return false; const ws = new Set(w.sr || []); for (const x of p.sr) if (!ws.has(x)) return false; return p.ms ? w.shots === p.ms : w.shots === 1; });
  n++; if (!hit) { fallos++; console.log('FALLO', `${r.name}: ${r.R}" S${r.S} AP-${r.AP || ''} «${r.sp}» no existe en el motor`); }
}
console.log(`Armas de proyectil del Core: ${n} filas comparadas, ${fallos} sin perfil equivalente`);
process.exit(fallos || n < 8 ? 1 : 0);
