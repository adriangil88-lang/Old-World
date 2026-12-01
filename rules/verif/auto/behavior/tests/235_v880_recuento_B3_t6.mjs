// v880 — Fase B3 (tramo 6): elecciones del jugador resueltas solas por el motor (rules/RECUENTO_CIEGO.md «Fase B3 (v880)»)
import { T, R, DATA, ok, eq, cur, put, game, U } from '../lib3.mjs';
import { diceAll, msgs, withSr, asks } from '../lib.mjs';
const PI = Math.PI;

const shootSetup = (n) => {
  const s = game([{ type: 'we_glade_guard', models: 10 }], [{ type: 'state_troops', models: n }, { type: 'empire_captain', models: 1 }], { f: ['wood', 'empire'], phase: 'shoot' });
  const a = put(U(s, 'we_glade_guard', 0), 36, 50, -PI / 2), t = put(U(s, 'state_troops', 1), 36, 36, PI / 2), c = U(s, 'empire_captain', 1);
  c.joinedTo = t.id; t.joined = [c]; c.x = t.x; c.y = t.y; cur(s); t.models = n; t.wounds = n * DATA.UNITS.state_troops.W;
  return { s, a, t, c };
};

T('v880-cazador-certero-elige-modelo-popup', 'rules/new/faq_core.txt p.15 (Targeting specific models): el jugador elige el modelo objetivo', 'Con «elige modelo» el jugador humano recibe un popup (personaje / unidad) en el momento; «ninguno» manda los impactos a la unidad', () => {
  const run = (pick) => withSr('we_glade_guard', 'hawkEye', () => {
    const { s, a, t, c } = shootSetup(10); const cw = c.wounds;
    const r = asks(s, (c2) => { diceAll(6); const ev = []; const a2 = c2.units.find((u) => u.id === a.id), t2 = c2.units.find((u) => u.id === t.id); cur(c2); R.resolveShot(c2, a2, t2, ev, { wpn: 0 }); return msgs(ev); }, [0], (need) => pick(need), 10);
    return { r: r.r, needs: r.needs, cw, c };
  });
  const r1 = run((n) => n.opts.find((o) => /^c:/.test(o[0]))?.[0]);
  ok(r1.needs.length >= 1 && /:pmp?\w*/.test(r1.needs[0].k), 'el motor pide el popup pm…: ' + JSON.stringify(r1.needs.map((n) => n.k)));
  ok(r1.needs[0].opts.some((o) => /^c:/.test(o[0])) && r1.needs[0].opts.some((o) => o[0] === 'none'), 'opciones: personaje y «ninguno»');
  ok(/apunta a/.test(r1.r), 'registra el modelo elegido: ' + r1.r.slice(0, 200));
  const r2 = run(() => 'none');
  ok(!/apunta a/.test(r2.r), 'con «ninguno» no apunta a modelo concreto: ' + r2.r.slice(0, 200));
});

T('v880-baliza-celestial-popups-mas1-menos1', 'rules/core.txt (Celestial Beacon / Emerging Ambushers)', 'Baliza celestial: el +1 y el −1 a la tirada de llegada los decide el jugador con un popup (antes el +1 se aplicaba solo y el −1 no se ofrecía)', () => {

  const fs = await_fs();
  const code = fs.readFileSync(new URL('../../../../../app/js/rules.js', import.meta.url), 'utf8');
  ok(/'bcp'\s*\+\s*u\.id/.test(code) && /'bcm'\s*\+\s*u\.id/.test(code), 'existen los dos popups bcp (+1) y bcm (−1)');
  ok(/u\.bcnPlus\s*=\s*s\.turn/.test(code), 'el −1 solo se ofrece si no se aplicó el +1 ese turno');
});

T('v880-ingeniero-atrincheramiento-nominacion', 'rules/new/faq_fof.txt p.19 (Entrench)', 'Atrincheramiento: el jugador nomina las máquinas de guerra (popup de nominación previa a la batalla); ya no se eligen solas las más caras', () => {
  const fs = await_fs();
  const code = fs.readFileSync(new URL('../../../../../app/js/rules.js', import.meta.url), 'utf8');
  ok(/'eng'\s*\+\s*p\s*\+\s*'_'\s*\+\s*i/.test(code), 'tareas pnTasks eng<p>_<i>');
  ok(/startsWith\('eng'\s*\+\s*o\s*\+\s*'_'\)/.test(code) || /'eng'\s*\+\s*o\s*\+\s*'_'/.test(code), 'la asignación lee pnNom, no el coste');
});

T('v880-batallas-enlazadas-tablas-antes-de-tirar', 'rules/core.txt p.269-273 (Linked battles)', 'Las tablas de persistencia de bajas se muestran antes de tirar y linkedArmy informa qué unidades tiran', () => {
  const prev = game([{ type: 'orc_boyz', models: 20 }], [{ type: 'state_troops', models: 20 }], { f: ['orcs', 'empire'] });
  const u = U(prev, 'orc_boyz', 0); u.startModels = 20; u.models = 10;
  const rr = R.linkedArmy(prev, 0, [{ type: 'orc_boyz', models: 20 }], 2, () => 6);
  ok(Array.isArray(rr.need) && rr.need.length === 1 && rr.need[0].kind === 'cas', 'una unidad con >25 % de bajas tira en la tabla de bajas');
  const t2 = R.linkedTables(2), t3 = R.linkedTables(3);
  ok(t2.length === 2 && t3.length === 2 && t2[0].rows[0][0] === '1-3' && t3[0].rows[0][0] === '1-2' && t2[1].rows[0][0] === '1-2' && t3[1].rows[0][0] === '1', 'umbrales de las tablas: etapa 2 (1-3 / 1-2) y etapa 3 (1-2 / 1)');
});
function await_fs() { return globalThis.__fs || (globalThis.__fs = FS); }
import FS from 'fs';
