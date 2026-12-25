// Oráculo 85 (v1046) — CAMPEONES EN COMBATE (Core «Champions In Combat», core.txt:6618-6625): «In combat, a champion that is within the fighting rank fights as normal. Enemy models that are in base contact with a champion can direct attacks
// against that champion if they wish. … A champion is not counted amongst casualties caused by enemy attacks in combat unless: They are the last remaining model in the unit. The attacks were directed against the champion by enemy models in base
// contact. Note that any excess wounds inflicted upon a champion do not ‘spill over’ onto their unit.» Cierra el LÍMITE «combate» de los oráculos 47–50.
// Malla: Orcos con y sin campeón (6–12 modelos), un único atacante con K Ataques (dado 5: todos hieren, sin salvación; sin desafío). (a) NO dirige sus ataques al campeón: bajas = min(K, tropa); el campeón solo cae si no queda tropa y sobran heridas (último modelo); (b) SÍ los dirige: el campeón muere
// (1 Herida) y el exceso no desborda a la unidad (cae solo el campeón; la tropa conserva todos los modelos).
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, msgs } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const B = DATA.UNITS.orc_boyz, S = DATA.UNITS.state_troops, sv = [B.arm, B.sr, S.A, S.arm, S.sr]; B.arm = 'none'; B.sr = [...B.sr, 'unbreakable', 'immunePsy']; S.arm = 'none'; S.sr = [...S.sr, 'unbreakable', 'strikesFirst'];
const run = (tm, champ, K, dirige) => {
  S.A = K; const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: tm, champ }], { f: ['empire', 'orcs'] });
  const a = U(s, 'state_troops', 0), b = U(s, 'orc_boyz', 1); a.models = 1; a.wounds = 1; a.files = 1; b.models = tm; b.wounds = tm; b.champ = champ; b.files = 5; engage(s, a, b); charged(s, a, b, 5); cur(s); diceAll(5);
  const q = asks(s, (x) => { fight(x); const u = U(x, 'orc_boyz', 1); return { m: u.models, ch: !!u.champ }; }, [0, 1], (p) => (p.title === 'Desafío' ? 'no' : /Dirigir ataques/.test(p.title) ? (dirige ? 'y' : 'n') : undefined)); return q.r;
};
for (const champ of [true, false]) for (let tm = 6; tm <= 12; tm++) for (let K = 1; K <= tm + 3; K++) {
  const r = run(tm, champ, K, false); n++;
  const rf = champ ? tm - 1 : tm; let eM = Math.max(0, tm - K); if (MUT === 'A') eM = Math.max(0, tm - Math.min(K, rf));
  let eCh = champ && eM > 0; if (MUT === 'B') eCh = champ && eM > 1; if (MUT === 'C') eM = Math.max(0, tm - K + 1);
  if (r.m !== eM) bad(`n=${tm} campeón=${champ} K=${K}, sin dirigir: quedan ${r.m}, el libro da ${eM} (bajas = min(K, ${rf}); el campeón solo cae si es el último)`);
  if (champ && eM > 0 && r.m > 0 && r.ch !== eCh) bad(`n=${tm} K=${K}: campeón ${r.ch ? 'vivo' : 'muerto'}, el libro dice ${eCh ? 'vivo' : 'muerto'}`);
}
for (let tm = 6; tm <= 10; tm++) for (let K = 1; K <= 6; K++) { // dirigidos: el campeón muere y nada desborda
  const r = run(tm, true, K, true); n++; let eM = tm - 1; if (MUT === 'D') eM = tm - Math.min(K, tm);
  if (r.m !== eM || r.ch) bad(`n=${tm} K=${K}, atacante en contacto dirige sus ataques al campeón: quedan ${r.m} (campeón ${r.ch ? 'vivo' : 'muerto'}), el libro da ${eM} y campeón muerto (1 Herida; el exceso no desborda)`);
}
B.arm = sv[0]; B.sr = sv[1]; S.A = sv[2]; S.arm = sv[3]; S.sr = sv[4];
console.log(`Campeones en combate: ${n} mallas (6–12 modelos × con/sin campeón × K=1…n+3 Ataques; sin dirigir y dirigidos).`);
console.log('LÍMITE ABIERTO: el campeón bajo plantilla se prueba en el test 251; varios atacantes en contacto con el campeón (reparto entre ellos) no se ejercitan.');
console.log(`Oráculo 85 (Campeones en combate): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
