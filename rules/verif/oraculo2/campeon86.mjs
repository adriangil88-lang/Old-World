// Oráculo 86 (v1046) — VARIOS ATACANTES EN CONTACTO CON UN CAMPEÓN (Core «Champions In Combat», core.txt:6618-6625: «Enemy models that are in base contact with a champion can direct attacks against that champion if they wish»;
// el campeón cae solo por esos ataques dirigidos, y el exceso no desborda). Cierra el LÍMITE del oráculo 85 (un solo atacante). Se barre el desplazamiento horizontal del atacante (0, ¼, ½, ¾ y 1 peana): el número c de modelos en contacto
// de peana se calcula aquí con geometría de rectángulos alineados (independiente de polyDist del motor): contacto si el hueco entre peanas ≤ 0,3". Esperado: ataques dirigidos = min(n, c·A); el campeón cae si c ≥ 1; el resto (n − dirigidos)
// va a la tropa: bajas = min(n − dirigidos, modelos de tropa); sin desbordar.
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, msgs, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const B = DATA.UNITS.orc_boyz, S = DATA.UNITS.state_troops, sv = [B.arm, B.sr, S.A, S.arm, S.sr]; B.arm = 'none'; B.sr = [...B.sr, 'unbreakable', 'immunePsy']; S.arm = 'none'; S.sr = [...S.sr, 'unbreakable', 'strikesFirst']; S.A = 2;
const bwA = S.baseW / 25.4, bwE = B.baseW / 25.4;
const run = (am, f, dxf) => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10, champ: true }], { f: ['empire', 'orcs'] });
  const a = U(s, 'state_troops', 0), b = U(s, 'orc_boyz', 1); a.models = am; a.wounds = am; a.files = am; b.models = 10; b.wounds = 10; b.champ = true; b.files = 5; b.champFile = f; engage(s, a, b); charged(s, a, b, 5);
  if (dxf) a.x += dxf * bwA; cur(s); diceAll(5);
  // contactos (geometría propia): centros de la fila delantera de cada unidad
  const pa = R.modelPts(a).slice(0, Math.min(a.files, a.models)), pe = R.cellPts(b)[f];
  const alin = (u) => Math.abs(Math.sin(u.face)) > 0.99 ? 'y' : 'x'; // eje en el que se extiende la fila
  const axis = alin(a); let c = 0; for (const p of pa) { const d1 = Math.abs(axis === 'y' ? p.x - pe.x : p.y - pe.y), d2 = Math.abs(axis === 'y' ? p.y - pe.y : p.x - pe.x); const g1 = Math.max(0, d1 - (bwA + bwE) / 2), g2 = Math.max(0, d2 - (S.baseD / 25.4 + B.baseD / 25.4) / 2); if (Math.hypot(g1, g2) <= 0.3) c++; }
  const q = asks(s, (x) => { fight(x); const u = U(x, 'orc_boyz', 1); return { m: u.models, ch: !!u.champ }; }, [0, 1], (p) => (p.title === 'Desafío' ? 'no' : /Dirigir ataques/.test(p.title) ? 'y' : undefined));
  return { r: q.r, c };
};
for (const f of [0, 1, 2, 3, 4]) for (const am of [3, 4, 5]) for (const dxf of [0, 0.25, 0.5, 0.75, 1]) {
  const { r, c } = run(am, f, dxf); n++; const nA = am * S.A; let dir = Math.min(nA, c * S.A); if (MUT === 'A') dir = Math.min(nA, S.A); if (MUT === 'B') dir = nA;
  let eCh = c >= 1, eM = 10 - (eCh ? 1 : 0) - Math.min(nA - dir, 9); if (MUT === 'C') eM = 10 - Math.min(nA, 9) - 1;
  if (c === 0) { eCh = false; eM = 10 - Math.min(nA, 9); }
  if (r.m !== Math.max(0, eM) || (r.m > 0 && r.ch !== !eCh)) bad(`campeón en la fila ${f}, ${am} atacantes (A${S.A}), desplazamiento ${dxf} peana: contactos ${c}; motor quedan ${r.m} (campeón ${r.ch ? 'vivo' : 'muerto'}); libro quedan ${Math.max(0, eM)} (dirigidos ${dir}, campeón ${eCh ? 'muerto' : 'vivo'})`);
}
B.arm = sv[0]; B.sr = sv[1]; S.A = sv[2]; S.arm = sv[3]; S.sr = sv[4];
console.log(`Varios atacantes en contacto con el campeón: ${n} mallas (campeón en las 5 columnas × 3–5 atacantes × 5 desplazamientos).`);
console.log('LÍMITE ABIERTO: geometría con unidades alineadas y de frente (sin giro); la decisión de dirigir (popup) se responde «sí».');
console.log(`Oráculo 86 (Varios atacantes y el campeón): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
