// v904 — Fase F, bloque 4: apoyo de caballería (lanza de caballería), Golpear primero, carro con personaje (perfil dividido), desafíos con montura.
import { H, R, DATA, row, S, M, GEOM, put, U, ok, eq, cur, resetDice, CORE, FAQC } from './f_h.mjs';
import { engage, charged, game } from '../verif/auto/behavior/lib3.mjs';
const FAQ_MOUNT = () => S(FAQC, /Challenges (&|and) Mounts|Split Profile/i);
const UN = Object.entries(DATA.UNITS);
const SPEARCAV = UN.filter(([k, d]) => d.spear && d.cat === 'cav' && !d.unique && (d.min || 1) <= 6).map(([k]) => k);
const SFS = UN.filter(([k, d]) => (d.sr || []).includes('strikeFirst')).map(([k]) => k);
const CHCH = UN.filter(([k, d]) => (d.sr || []).includes('chariot') && d.cat === 'char').map(([k]) => k);
const SOP = () => S(CORE, /cancel one another out/);
function sc(t, n, fl, side = 'front') {
  resetDice(); const f = DATA.UNITS[t].faction, fb = f === 'orcs' ? 'empire' : 'orcs', tb = fb === 'orcs' ? 'orc_boyz' : 'state_troops';
  const s = game([{ type: t, models: n }], [{ type: tb, models: 20 }], { f: [f, fb], phase: 'combat' }); const a = s.units.find((x) => x.owner === 0 && x.models > 0), d = U(s, tb, 1); a.models = n; a.files = fl; engage(s, a, d, side); cur(s); return { s, a, d };
}
export function run() {
  // A) Lanza de caballería: «cannot make a supporting attack during a turn in which it charged»; sin apoyo contra flanco/retaguardia (Errata p.145)
  const SP = S(CORE, /cannot make a supporting attack during a turn in which it charged|cavalry spear.s Strength/);
  for (const t of SPEARCAV) {
    const MOTSP = () => M(/\(d\.spear && !u\.chargeOK\)/);
    // apoyo = ataques con 9 modelos/3 filas menos los de 3 modelos/1 fila (misma fila de combate)
    const sup = (o) => { const f9 = sc(t, 9, 3, o.side || 'front'); if (o.chg) charged(f9.s, f9.a, f9.d, 3); const p9 = R.attackProfile(f9.a, f9.d).atk; const f3 = sc(t, 3, 3, o.side || 'front'); if (o.chg) charged(f3.s, f3.a, f3.d, 3); const p3 = R.attackProfile(f3.a, f3.d).atk; return { p9, p3, sup: p9 - p3 }; };
    row('apoyo_caballeria', `${t}: sin cargar, de frente: la segunda y tercera fila atacan de apoyo (Fight in Extra Rank)`, S(CORE, /Fight in Extra Rank/) + ' ; ' + SP, MOTSP(), () => { const r = sup({}); ok(r.sup > 0, `apoyo ${r.sup}`); return true; }, { desc: 'attackProfile.atk(9 modelos) − atk(3 modelos) sin cargar', mut: 'F07' });
    row('apoyo_caballeria', `${t}: el turno en que carga NO hace ataques de apoyo (Core: «cannot make a supporting attack during a turn in which it charged»)`, SP, MOTSP(), () => { const r = sup({ chg: true }); eq(r.sup, 0, `apoyo tras cargar ${r.sup}`); return true; }, { desc: 'attackProfile.atk(9) − atk(3) tras cargar', mut: 'F07' });
    row('apoyo_caballeria', `${t}: contra el flanco enemigo no hay ataques de apoyo (Errata Core p.145)`, S(CORE, /Fight in Extra Rank/) + ' ; ' + S(FAQC, /supporting attack/i), M(/\(!e \|\| sideOfS\(e, u\) === 'front'\) \/\* Errata p\.145/), () => { const r = sup({ side: 'flank' }); eq(r.sup, 0, `apoyo de flanco ${r.sup}`); return true; }, { desc: 'attackProfile.atk(9) − atk(3) contra el flanco', mut: 'F08' });
  }
  // B) Golpear primero: Iniciativa 10 salvo Golpear al final (se anulan) y salvo soporífero
  for (const t of SFS) {
    row('golpear_primero', `${t} (Golpear primero): Iniciativa efectiva 10 en combate contra una unidad normal`, S(CORE, /Strike First|set (its|their) Initiative to 10|is engaged/) , M(/if \(first && !last\) i = 10;/), () => { const { s, a, d } = sc(t, Math.max(DATA.UNITS[t].min || 1, 3), 5); const sr = DATA.UNITS[t].sr, i = R.effI(a, [d]); const last = sr.includes('strikeLast') || DATA.UNITS[t].melee?.last; if (last) ok(i <= 9, 'se anulan Golpear primero y al final: ' + i); else eq(i, 10, 'I efectiva'); return true; }, { desc: 'effI con Golpear primero', mut: 'F09' });
  }
  row('golpear_primero', 'Golpear primero y Golpear al final se anulan (Core): la Iniciativa es la normal', SOP(), M(/if \(first && !last\) i = 10;/), () => { const { a, d } = sc('state_troops', 10, 5); a.sr2 = 1; const base = R.effI(a, [d]); const sr = DATA.UNITS.state_troops.sr; DATA.UNITS.state_troops.sr = [...sr, 'strikeFirst', 'strikeLast']; try { R.prof?.cache?.clear?.(); const i = R.effI(a, [d]); ok(i <= 9, 'se anulan ' + i); } finally { DATA.UNITS.state_troops.sr = sr; } return true; }, { desc: 'effI con ambas reglas' });
  // C) Carro con personaje (perfil dividido): armadura mejor, impactos con F del carro
  const CH = S(CORE, /Split Profile \(Chariot Mount\)|whichever is better|whichever is the highest/);
  for (const t of CHCH) {
    const d0 = DATA.UNITS[t];
    row('carro_personaje', `${t}: impactos de carga con la F del carro (perfil dividido) y T única combinada (la mayor)`, CH, M(/D\(def\)\.mountSv != null && \(!def\.armPick/), () => { ok(d0.impact == null || (d0.impact.S != null && d0.impact.S >= 1), 'F de los Impactos definida'); ok(Number.isFinite(d0.T) && d0.T >= 3, 'T numérica ' + d0.T); if (d0.mountSv != null) { const { a } = sc(t, 1, 1); a.armPick = 'own'; const o = R.svOf(a); a.armPick = 'mount'; const m = R.svOf(a); a.armPick = 'auto'; const b = R.svOf(a); eq(b, Math.min(o, m), 'armadura «auto» = la mejor de propia y montura'); eq(m, d0.mountSv, 'armadura de la montura'); } return true; }, { desc: 'datos de impacto/T y svOf auto', mut: d0.mountSv != null ? 'F10' : undefined });
  }
  // D) Desafíos con montura: la montura (y la dotación del carro) solo ataca al rival del desafío
  row('desafio_montura', 'Desafío con montura: la montura ataca al otro participante (Core «Challenges & Mounts»; FAQ Core)', S(CORE, /Challenges & Mounts/) + ' ; ' + FAQ_MOUNT(), M(/duelPower = /), () => { const s = game([{ type: 'empire_general_h', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' }); const a = U(s, 'empire_general_h', 0), e = U(s, 'orc_boyz', 1); put(a, 36, 30); put(e, 36, 26); engage(s, a, e, 'front'); cur(s); const p = R.attackProfile(a, e); ok(p.mountFrac > 0, 'la montura tiene ataques propios'); return true; }, { desc: 'attackProfile.mountFrac' });
}
