// v909 Fase H4, bloque 1 (HR-0012): ataque dirigido al campeón de una unidad de Escaramuzadores (FAQ Core p.13 «Unusual Formations»).
import { row, R, DATA, srcLine, engLine } from './k_lib.mjs';
import { mk, pts, same, has, asks, msgs, withSr, game, U, put, cur, X, L, PI, CORE, FAQ, RJ } from './k_h.mjs';
const FQ = 'new/faq_core.txt';
export function run() {
  const F1 = srcLine(FQ, /Unusual Formations/), E1 = engLine(RJ, /export function skChampPos/);
  row('campeón', 'Identidad del campeón entre los modelos sueltos: por omisión el más cercano al centro; el jugador puede marcarlo (u.skCh)', F1, E1, () => {
    const { a } = mk(7, 'line'); const p = pts(a); const d = R.skChampPos(a, p); a.skCh = 1; const m = R.skChampPos(a, p); a.skCh = 99; const o = R.skChampPos(a, p);
    return d === 3 && m === 1 && o === 3 && R.skChampIdx(a) === 3;
  }, { desc: 'línea de 7: omisión = modelo central (3); skCh=1 manda; skCh fuera de rango se ignora', mut: 'K01' });
  row('campeón', 'El editor de posiciones guarda qué modelo es el campeón (a.ch) y la marca viaja con la ranura', srcLine(FQ, /Unusual Formations/), engLine(RJ, /Number\.isInteger\(a\.ch\)/), () => {
    const { s, a } = mk(7, 'line'); const q = pts(a).map((p) => ({ x: p.x, y: p.y - 1.5 })); const r = R.apply(s, { t: 'move', id: a.id, x: 0, y: 0, face: a.face, mp: q, ch: 5 });
    return r.ok && a.skCh === 5 && R.skChampPos(a, pts(a)) === 5;
  }, { desc: 'apply move con ch:5 deja u.skCh=5 y skChampPos=5', mut: 'K02' });
  row('campeón', 'Ataque dirigido al campeón: se retira SU modelo (no el que habría caído por bajas ordinarias)', F1, engLine(RJ, /FAQ Core p\.13: el modelo apuntado/), () => {
    const { s, a } = mk(9, 'compact'); a.skCh = 0; const p0 = pts(a); a._tgtCh = true; a.models = 8; R.skCasualties(s, a, 9, 8, []);
    const q = pts(a); return q.length === 8 && !has(q, p0[0]) && R.skCoherent(a, q) && a.skCh === undefined;
  }, { desc: 'compacto de 9, campeón en la esquina (0): tras la baja dirigida su posición ya no está, quedan 8 coherentes y la marca desaparece', mut: 'K03' });
  row('campeón', 'Si retirar al campeón rompe la coherencia, otro modelo que pudiera retirarse como baja ocupa su sitio y el campeón cae igualmente (popup para elegir)', F1, engLine(RJ, /askH\(sx, u\.owner, 'skRep'/), () => {
    const { s, a } = mk(7, 'line'); const p0 = pts(a); let need = null;
    const r = asks(s, (c) => { const u = c.units.find((x) => x.id === a.id); cur(c); u._tgtCh = true; u.models = 6; R.skCasualties(c, u, 7, 6, []); return pts(u); }, [0, 1], (n) => { need = n; return n.opts.find((o) => o[0] === '6')?.[0]; });
    const q = r.r;
    return !!need && need.k.includes('skRep') ? (q.length === 6 && has(q, p0[3]) && !has(q, p0[6]) && has(q, p0[0]) && R.skCoherent(a, q) && a.skCh === undefined && need.opts.length === 2 && !!need.skPv && need.skPv.mark.join() === '3' && Object.keys(need.skPv.alts).length === 2) : { ok: false, note: 'sin popup ' + JSON.stringify(need && need.k) };
  }, { desc: 'línea de 7, campeón en el centro: popup skRep con 2 alternativas (extremos) y vista previa; elegido el 6: se retira el modelo 7 y su sitio lo deja libre; el hueco del campeón (3) queda ocupado por otro modelo; coherente', mut: 'K04' });
  row('campeón', 'La IA decide la sustitución con su decisor aprendido (aiPick ask:skRep), sin popup y sin romper la coherencia', engLine(RJ, /v830: en el bando de la IA/), engLine(RJ, /askH\(sx, u\.owner, 'skRep'/), () => {
    const { s, a } = mk(7, 'line'); s.aiP = [true, true]; const p0 = pts(a); cur(s); a._tgtCh = true; a.models = 6; R.skCasualties(s, a, 7, 6, []); const q = pts(a);
    return q.length === 6 && has(q, p0[3]) && R.skCoherent(a, q);
  }, { desc: 's.aiP activo: la baja dirigida se resuelve sin lanzar need; 6 modelos coherentes (el hueco del campeón queda ocupado)', mut: 'K04' });
  row('campeón', 'Sin elección posible (ruta interna sin popup) la sustitución se anuncia con popup+OK ANTES de aplicarse y se resuelve con el valor por omisión', F1, engLine(RJ, /cae por un ataque dirigido; como retirarlo/), () => {
    const { s, a } = mk(3, 'line'); a.skCh = 1; const p0 = pts(a); cur(s); const ev = []; a._tgtCh = true; a.models = 2; R.skCasualties(s, a, 3, 2, ev, true);
    const q = pts(a); const m = msgs(ev);
    return q.length === 2 && has(q, p0[1]) && /se retira en su lugar el modelo/.test(m) && R.skCoherent(a, q) || { ok: false, note: m.slice(0, 160) };
  }, { desc: 'línea de 3, campeón al medio, noAsk: queda 2 modelos con el medio ocupado y mensaje de sustitución', mut: 'K04' });
  row('campeón', 'Las bajas ordinarias (no dirigidas) retiran al campeón en último lugar (grupo de mando)', srcLine(CORE, /as the unit.s .command group/), engLine(RJ, /ord2 = champ >= 0/), () => {
    const { s, a } = mk(9, 'compact'); const ci = R.skChampPos(a, pts(a)); const pc = pts(a)[ci]; a.models = 7; R.skCasualties(s, a, 9, 7, [], true); return has(pts(a), pc);
  }, { desc: 'compacto de 9, 2 bajas ordinarias: el campeón sigue en su posición', mut: 'K05' });
  row('campeón', 'Disparo real a un modelo (Ojo de halcón): el disparo dirigido al campeón marca la baja como dirigida', F1, engLine(RJ, /target\._tgtCh = true/), () => {
    let seen = false; const old = R.skCasualties;
    for (let seed = 1; seed <= 60 && !seen; seed++) {
      const s = game([{ type: 'emp_archers', models: 9, champ: true }], [{ type: 'we_glade_guard', models: 3 }], { f: ['empire', 'wood'], phase: 'shoot', active: 1, turn: 2 });
      const t = put(U(s, 'emp_archers', 0), 36, 36, PI / 2), a = put(U(s, 'we_glade_guard', 1), 36, 50, -PI / 2); t.sp = 1; t.spPref = 1; cur(s); R.skSetPts(t, R.skLayout(t, 'compact', t.x, t.y, t.face)); t.skCh = 0; const p0 = pts(t);
      let k = seed * 7919; globalThis.__DF = (n) => { k = (k * 1103515245 + 12345) & 0x7fffffff; return 1 + (k >> 8) % n; };
      try { withSr('we_glade_guard', 'hawkEye', () => { const r = asks(s, (c2) => { const ev = []; const a2 = c2.units.find((u) => u.id === a.id), t2 = c2.units.find((u) => u.id === t.id); cur(c2); R.resolveShot(c2, a2, t2, ev, { wpn: 0 }); return { m: msgs(ev), t2 }; }, [1, 0], () => 'champ', 10); if (/apunta a el campeón \(muerto\)/.test(r.r.m) && r.r.t2.models === 8 && pts(r.r.t2).length === 8 && !has(pts(r.r.t2), p0[0])) seen = true; }); } finally { globalThis.__DF = null; }
    }
    return seen;
  }, { desc: 'Guardia del Claro con Ojo de halcón disparando al campeón (marcado en la esquina): en alguna semilla el campeón muere y su posición (la marcada) desaparece de las 8 que quedan', mut: 'K06' });
}
