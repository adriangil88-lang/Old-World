// v910 Fase H5, bloque 1: HS-0024 (carga fallida), Falange, monturas Settra, IA por modelo en todo terreno.
import { row, emit, R, DATA, srcLine, engLine, ROOT } from './l_lib.mjs';
import { pts, game, U, put, cur, X, PI, CORE, FAQ, RJ } from './l_h.mjs';
const { diceAll } = X;
const WEB = 'new/web_v910.txt';
export function run() {
  const E1 = engLine(RJ, /export function skFailedMove/);
  row('HS-0024 carga fallida', 'Carga fallida de Escaramuzadores: todos los modelos avanzan a la vez hacia el objetivo la tirada completa si la coherencia lo permite (búsqueda fina λ de 1/32)', srcLine(CORE, /Failed Charge/), E1, () => {
    const s = game([{ type: 'emp_archers', models: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0, turn: 2 });
    const a = put(U(s, 'emp_archers', 0), 36, 40, -PI / 2); put(U(s, 'orc_boyz', 1), 36, 30, PI / 2); a.sp = 1; a.spPref = 1; cur(s); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face));
    const p0 = pts(a); diceAll(2); const t = s.units.find((u) => u.owner === 1); const r = R.apply(s, { t: 'charge', id: a.id, target: t.id }); const q = pts(a);
    const prog = q.map((p, i) => p0[i].y - p.y); globalThis.__DF = null; globalThis.__DQ = []; return { ok: r.ok && !a.chargeOK && R.skCoherent(a, q) && Math.min(...prog) > 1.75 && Math.max(...prog) <= 2.0 + 1e-6, note: `avance mín ${Math.min(...prog).toFixed(2)} máx ${Math.max(...prog).toFixed(2)}` };
  }, { desc: 'línea de 8 a 30", carga con 2 dados a 2 (falla): cada modelo avanza ~2" (la tirada) y sigue coherente', fix: true, mut: 'L01' });
  row('Falange', 'Falange (FAQ 1.5.3 / AJ p.37): solo está en Falange la unidad de Orden cerrado con la regla, más profunda que ancha y con modelos suficientes por fila', srcLine(WEB, /FALANGE/), engLine(RJ, /export const inPhalanx/), () => {
    const id = Object.keys(DATA.UNITS).find((k) => (DATA.UNITS[k].sr || []).includes('phalanxM') && (DATA.UNITS[k].min || 1) >= 5); if (!id) return { ok: false, note: 'sin unidad con phalanxM' };
    const d = DATA.UNITS[id], s = game([{ type: id, models: 20 }], [{ type: 'orc_boyz', models: 10 }], { f: [d.faction === 'merc' ? 'empire' : d.faction, 'orcs'], phase: 'move', active: 0, turn: 2 }); const u = U(s, id, 0); cur(s);
    u.files = 4; u.ranks = 5; const deep = R.inPhalanx(u); u.files = 10; u.ranks = 2; const wide = R.inPhalanx(u); return { ok: deep && !wide, note: `profunda=${deep} ancha=${wide} (${id})` };
  }, { desc: 'unidad con phalanxM: una formación ancha no está en Falange', fix: true, mut: 'L02' });
  for (const [b, sh, extra, pp] of [['tk_king', 'king', 12, 160], ['tk_prince', 'prince', 12, 90], ['tk_herald', 'herald', 12, 60], ['tk_hpriest', 'hpriest', 12, 140]]) {
    row('Settra: monturas', `${DATA.UNITS[b].name}: Corcel Esquelético +12 y Acorazado +16 con Contracarga`, srcLine(WEB, /W10-BARDED/), engLine('data.js', /v910 Fase H5 \(AJ Tomb Kings, Corcel/), () => {
      const a = DATA.UNITS['tk_' + sh + '_steed'], c = DATA.UNITS['tk_' + sh + '_barded']; return !!a && !!c && a.ppm === pp + 12 && c.ppm === pp + 16 && a.mount && c.sr.includes('counterCharge') && !a.sr.includes('counterCharge') && c.M === 7 && a.M === 8;
    }, { desc: 'datos de las variantes: coste, Contracarga solo en la acorazada', fix: true, mut: sh === 'king' ? 'L03' : undefined });
  }
  row('IA por modelo', 'La IA genera jugadas por modelo cerca de edificio/ruina/colina y de un objetivo (no solo bosque)', 'rules/recuento/l_ab.json', engLine(RJ, /v910 \(Fase H5\): cobertura en TODO terreno/), () => {
    const tags = (ter, locs) => { const s = game([{ type: 'emp_archers', models: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0, turn: 2 }); const a = put(U(s, 'emp_archers', 0), 36, 40, -PI / 2); put(U(s, 'orc_boyz', 1), 36, 20, PI / 2); a.sp = 1; a.spPref = 1; s.terrain = ter; s.locs = locs; cur(s); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); return R.skCands(s, a).map((c) => c.sk); };
    const bld = tags([{ id: 'b', kind: 'building', x: 36, y: 34, w: 6, h: 5 }], []), hill = tags([{ id: 'h', kind: 'hill', x: 34, y: 35, w: 9, h: 6 }], []), obj = tags([], [{ x: 40, y: 37, vp: 25, rad: 3 }]), open = tags([], []);
    return { ok: bld.includes('cobertura') && bld.includes('abrigo') && hill.includes('cobertura') && obj.includes('objetivo') && !open.includes('cobertura') && !open.includes('objetivo'), note: `edificio ${bld.filter((x) => x).join('/')}; colina ${hill.join('/')}; objetivo ${obj.join('/')}` };
  }, { desc: 'AI/skCands con edificio, colina, objetivo y campo abierto: etiquetas de candidatas', fix: true, mut: 'L04' });
}
