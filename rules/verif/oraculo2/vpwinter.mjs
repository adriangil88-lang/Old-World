// Oráculo 2 (v958) — PV de Ambush at Winter's Teeth Pass (rules/aj_orcs.txt «Victory!»):
//  defensor +100 por cada Carro de mercancías que escapa por el borde este y +100 si escapa el Ingeniero Enano;
//  atacante +100 por cada Carro que destruye y +100 si Kiknik Toofsnatcha mata al Ingeniero Enano.
import { R, DATA, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
globalThis.__DF = undefined; globalThis.__DQ = [];
const A = [{ type: 'gob_kiknik', models: 1, gen: true }, { type: 'gob_boyz' in DATA.UNITS ? 'gob_boyz' : Object.keys(DATA.UNITS).find((k) => DATA.UNITS[k].faction === 'orcs' && DATA.UNITS[k].cat === 'inf'), models: 20 }];
const B = [{ type: 'dw_engineer', models: 1, gen: true }, { type: 'dw_warriors', models: 20 }];
const s = R.createGame({ seed: 4, armies: [A, B], factions: ['orcs', 'dw'], limit: 2500, scn: 'winter' }); cur(s); if (s.alt) R.altRun(s); s.units.forEach((u) => { u.reserved = false; }); cur(s);
const carts = s.units.filter((u) => u.type === 'goods_cart'); eq('winter: tres carros de mercancías', 3, carts.length);
const all = () => s.units.flatMap((h) => [h, ...(h.joined || [])]); const eng = all().find((m) => m.id === s.winterEngId); if (!eng) bad('winter: no hay Ingeniero Enano marcado');
const vp = (mut) => { s.phase = 'over'; mut?.(); cur(s); return [R.scoreVP(s, 0), R.scoreVP(s, 1)]; };
const kill = (u) => { u.models = 0; u.wounds = 0; };
const esc = (u) => { u.escaped = true; u.models = 0; u.wounds = 0; };
const snap = () => ({ carts: carts.map((c) => [c.models, c.wounds, c.escaped]), eng: [eng.models, eng.wounds, eng.escaped], kik: s.winterKik });
const rest = (z) => { carts.forEach((c, i) => { [c.models, c.wounds, c.escaped] = z.carts[i]; }); [eng.models, eng.wounds, eng.escaped] = z.eng; s.winterKik = z.kik; };
const z0 = snap(); const base = vp();
// 1 carro escapa: defensor +100 (los PV normales de la unidad no cuentan al escapar: no está destruida)
const e1 = vp(() => esc(carts[0])); eq('winter: defensor +100 por un carro que escapa', 100 + (MUT === 'W' ? 1 : 0), e1[1] - base[1]); eq('winter: el atacante no cobra por un carro que escapa', 0, e1[0] - base[0]); rest(z0);
const e3 = vp(() => carts.forEach(esc)); eq('winter: defensor +300 por tres carros que escapan', 300, e3[1] - base[1]); rest(z0);
const ee = vp(() => esc(eng)); eq('winter: defensor +100 si escapa el Ingeniero Enano', 100, ee[1] - base[1]); rest(z0);
// carro destruido: atacante +100 más los PV normales de destruir la unidad
const k1 = vp(() => kill(carts[0])); const pts = R.unitPts(carts[0]); eq('winter: atacante +100 por un carro destruido (más PV normales)', 100 + pts, k1[0] - base[0]); eq('winter: defensor no gana por su carro destruido', 0, k1[1] - base[1]); rest(z0);
const kk = vp(() => { s.winterKik = true; kill(eng); }); const kn = vp(() => { s.winterKik = false; kill(eng); });
eq('winter: atacante +100 si Kiknik mata al Ingeniero', 100, kk[0] - kn[0]); rest(z0);
console.log(`PV de Winter's Teeth: ${n} comprobaciones, ${fallos} fallos`); process.exit(fallos ? 1 : 0);
