// v909 Fase H4, bloques 2 y 3 (HR-0029, HR-0030): separación tras el combate y hueco de la resurrección elegidos por el jugador.
import { row, emit, R, DATA, srcLine, engLine } from './k_lib.mjs';
import { mk, pts, same, has, asks, msgs, game, U, put, cur, PI, CORE, RJ } from './k_h.mjs';
const FQ = 'new/faq_core.txt';
// unidad trabada (bloque rígido sp=0, sin mp) lista para separarse; enemigo lejos
function block(n = 9) { const m = mk(n, 'compact'); R.formUpSk(m.a, null); cur(m.s); m.a.sp = 0; delete m.a.mp; m.e.y = 60; return m; }
export function run() {
  const F1 = srcLine(FQ, /moving the smallest amount possible/) , E1 = engLine(RJ, /^function reSpreadSk/);
  row('separación', 'Tras el combate los modelos se separan moviendo lo mínimo posible (¼" entre peanas): hay varias formas y todas son válidas', F1, E1, () => {
    const { s, a } = block(9); const o = R.skSepOpts(s, a); const ks = o.map((x) => x.k);
    const mx = (q) => Math.max(...q.pts.map((p, i) => Math.hypot(p.x - R.modelPts(a)[i].x, p.y - R.modelPts(a)[i].y)));
    return ks[0] === 'uni' && ks.length >= 4 && ks.includes('front') && ks.includes('rear') && o.filter((q) => q.pts).every((q) => mx(q) < 1.5 && R.skCoherent({ ...a, mp: null }, q.pts));
  }, { desc: 'bloque de 9: opciones uni/front/rear/left/right, cada una con desplazamiento máximo < 1,5" y coherente', mut: 'K07' });
  row('separación', 'El jugador elige cómo se separa (popup en el momento con vista previa de cada opción)', F1, engLine(RJ, /'Separación tras el combate'/), () => {
    const { s, a } = block(9); const p0 = R.modelPts(a).map((p) => ({ x: p.x, y: p.y })); let need = null;
    const r = asks(s, (c) => { const u = c.units.find((x) => x.id === a.id); cur(c); R.reSpreadSk(c, u); return { sp: u.sp, p: R.modelPts(u).map((p) => ({ x: p.x, y: p.y })), mp: !!u.mp }; }, [0, 1], (n) => { need = n; return 'rear'; });
    const q = r.r.p, ref = R.skSepOpts(s, a).find((x) => x.k === 'rear');
    return !!need && need.k.includes('skSep') && need.opts.length >= 4 && !!need.skPv && Object.keys(need.skPv.alts).length === need.opts.length && r.r.sp === 0.25 && r.r.mp && q.length === 9 && q.every((p, i) => same(p, ref.pts[i]));
  }, { desc: 'asks con la opción rear: aparece el popup skSep con vista previa y la unidad queda con las posiciones de esa opción (sp=0,25)', mut: 'K08' });
  row('separación', 'La opción elegida cambia el resultado (no es siempre la misma)', F1, E1, () => {
    const { s, a } = block(9); const get = (k) => asks(s, (c) => { const u = c.units.find((x) => x.id === a.id); cur(c); R.reSpreadSk(c, u); return R.modelPts(u).map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(';'); }, [0, 1], () => k).r;
    return get('front') !== get('rear') && get('left') !== get('right') && get('uni') !== get('front');
  }, { desc: 'front≠rear, left≠right, uni≠front', mut: 'K08' });
  row('separación', 'La IA elige la separación con su decisor aprendido (aiPick ask:skSep), sin popup', engLine(RJ, /v830: en el bando de la IA/), E1, () => {
    const { s, a } = block(9); s.aiP = [true, true]; cur(s); R.reSpreadSk(s, a); return a.sp === 0.25 && R.modelPts(a).length === 9 && R.skCoherent({ ...a }, R.modelPts(a));
  }, { desc: 's.aiP activo: reSpreadSk no lanza need y deja la unidad separada y coherente', mut: 'K08' });
  row('separación', 'Sin enemigos cerca y sin elección posible, la opción por omisión es la separación uniforme (comportamiento anterior intacto) y no se pide popup en modo código', F1, E1, () => {
    const { s, a } = block(9); const p0 = R.modelPts(a).length; R.reSpreadSk(s, a); return a.sp === 0.25 && R.modelPts(a).length === p0;
  }, { desc: 'sin askMode: la separación se aplica con la opción uni sin popup', mut: 'K08' });
  row('separación', 'Una unidad todavía trabada no se separa (sigue formada)', srcLine(CORE, /Skirmishers in Combat|skirmish formation/i), E1, () => {
    const { s, a } = block(9); a.sp = 0; const e = s.units.find((u) => u.owner === 1); put(e, a.x, a.y + 12, -PI / 2); cur(s); for (let k = 0; k < 400 && !R.isEngaged(s, a); k++) e.y -= 0.05; if (!R.isEngaged(s, a)) return { ok: false, note: 'no se logra el contacto' }; R.reSpreadSk(s, a); return a.sp === 0 && !a.mp;
  }, { desc: 'enemigo en contacto: reSpreadSk deja sp=0 y sin mp', mut: 'K09' });
  // ---- resurrección ----
  const F2 = srcLine(FQ, /in coherency \(i\.e\./) !== 'new/faq_core.txt:?' ? srcLine(FQ, /in coherency/) : 'new/faq_core.txt:719', E2 = engLine(RJ, /^export function skHoles/);
  row('resurrección', 'Huecos válidos para los modelos recuperados: cada uno a 1" o menos de otro, un solo grupo, distintos entre sí', 'rh.txt:278-280', E2, () => {
    const { s, a } = mk(7, 'compact'); a.models = 8; const P = pts(a); const h = R.skHoles(s, a, P);
    return h.length >= 3 && h.every((q) => R.skCoherent({ ...a, mp: null }, [...P, q])) && h.every((q, i) => h.every((o, j) => i === j || Math.hypot(o.x - q.x, o.y - q.y) >= 1 - 1e-6));
  }, { desc: 'compacto de 7: ≥3 huecos, todos coherentes y separados ≥1" entre sí', mut: 'K10' });
  row('resurrección', 'El jugador elige el hueco del modelo recuperado (popup en el momento con vista previa)', 'rh.txt:278-280', engLine(RJ, /'Hueco del modelo recuperado'/), () => {
    const { s, a } = mk(7, 'compact'); const P = pts(a); a.models = 8; const holes = R.skHoles(s, a, P); let need = null;
    const r = asks(s, (c) => { const u = c.units.find((x) => x.id === a.id); cur(c); u.models = 8; const ok = R.skAdd(c, u); return { ok, p: pts(u) }; }, [0, 1], (n) => { need = n; return '2'; });
    return !!need && need.k.includes('skAdd') && need.opts.length === holes.length && !!need.skPv && r.r.ok && r.r.p.length === 8 && same(r.r.p[7], holes[2]);
  }, { desc: 'skAdd con askMode: popup skAdd con una opción por hueco; elegido el 3º, el modelo nuevo queda en ese hueco', mut: 'K11' });
  row('resurrección', 'La IA elige el hueco con su decisor aprendido (aiPick ask:skAdd), sin popup', engLine(RJ, /v830: en el bando de la IA/), engLine(RJ, /^function skAdd/), () => {
    const { s, a } = mk(7, 'compact'); s.aiP = [true, true]; cur(s); a.models = 8; const ok = R.skAdd(s, a); const q = pts(a); return ok && q.length === 8 && R.skCoherent({ ...a, mp: null }, q);
  }, { desc: 's.aiP activo: skAdd no lanza need y deja 8 modelos coherentes', mut: 'K11' });
}
