// v882 — Fase B3 (tramo 8, cierre): correcciones con prueba que EJECUTA el caso (rules/RECUENTO_CIEGO.md «Fase B3 (v882)»)
import { T, R, game, ok, eq, U, cur, by, all, D } from '../lib3.mjs';
const dep = (type, fac, e = {}, n = 1) => { const s = game([{ type, models: n, ...e }], [{ type: 'orc_boyz', models: 10 }], { f: [fac, 'orcs'], phase: 'deploy' }); s.ready = [false, false]; cur(s); return { s, u: U(s, type, 0) }; };

T('v882-lore-yin-descarte-opcional', 'Cathay AJ p.46-47 (Lore of Yang / Lore of Yin)', 'El mago de Yin/Yang puede descartar UNO de sus hechizos tras verlos (o ninguno): popup spellPick, sin sustitución aleatoria forzada', () => {
  const a = dep('ct_shugengan', 'ct', { yy: 'yin' });
  ok(a.u.yy === 'yin' && a.u.spellAlt, 'hay decisión pendiente (spellAlt)');
  const A = a.u.spellAlt; ok(A.neh && A.neh.length >= 3, 'ofrece los hechizos de Yin: ' + JSON.stringify(A.neh));
  eq(a.u.spells.slice().sort().join(), [A.sig, ...A.rolls.slice(0, a.u.spells.length - 1)].sort().join(), 'por defecto conserva lo tirado (sin sustitución al azar)');
  const take = A.neh[0], drop = a.u.spells.find((k) => k !== A.sig);
  const r = R.apply(a.s, { t: 'spellPick', id: a.u.id, drop, take }); ok(r.ok, 'spellPick ok: ' + (r.err || ''));
  const x = by(a.s, a.u); ok(x.spells.includes(take) && !x.spells.includes(drop), 'sustituye el descartado por el elegido: ' + JSON.stringify(x.spells));
  ok(!R.apply(dep('ct_shugengan', 'ct', { yy: 'yin' }).s, { t: 'spellPick', id: 'x', drop: 'fireball', take: 'fireball' }).ok, 'id inválido rechazado');
});

import { engage } from '../lib3.mjs';
const prof = (type, items, fa, fb) => { const s = game([{ type, models: 1, items }], [{ type: 'state_troops', models: 20 }], { f: [fa, fb] }); const u = U(s, type, 0), e = U(s, 'state_troops', 1); engage(s, u, e); cur(s); return R.attackProfile(u, e); };
T('v882-virtud-heroismo-no-afecta-montura', 'FoF FAQ p.102 (Virtud no afecta a la montura) + Core p.204', 'Golpe letal y Matamonstruos de la Virtud del Heroísmo solo en los ataques del jinete, no de la montura', () => {
  const P = prof('br_duke', ['kv_heroism'], 'bret', 'empire'); const mount = P.parts.find((p) => p.n === 1 && p.S === 3), rider = P.parts.find((p) => p !== mount);
  ok(rider.kb === true && mount.kb === false, 'jinete kb=' + rider.kb + ' montura kb=' + mount.kb);
  ok(mount.msbOff === true && !rider.msbOff, 'Matamonstruos solo del jinete');
});
T('v882-arma-jinete-golpe-letal-no-pasa-a-montura', 'Core p.204 (jinete y montura usan sus propias armas)', 'El Golpe letal de un arma mágica del jinete no se extiende a la montura (caballo/dragón/dotación del carro)', () => {
  for (const [t, it, fa] of [['empire_general_h', 'headsman', 'empire'], ['tk_king_dragon', 'tk_destroyer', 'tk'], ['woc_lord_chariot', 'wocaj_glaive', 'woc']]) {
    const P = prof(t, [it], fa, fa === 'empire' ? 'orcs' : 'empire'); ok(P.parts && P.parts.length > 1, t + ' perfil dividido');
    const rest = P.parts[P.parts.length - 1]; ok(rest.kb === true, t + ' jinete kb'); ok(P.parts.slice(0, -1).every((p) => p.kb === false), t + ' montura sin kb: ' + P.parts.map((p) => p.kb));
  }
});

import { DATA } from '../lib3.mjs';
T('v882-yunque-runas-solo-dotacion', 'FoF p.40 (Yunque: runas hasta 100 pts) + FAQ FoF Dwarfs (runas de armadura: solo la dotación)', 'El Yunque del Destino puede comprar runas de arma, armadura y talismán (100 pts); las de armadura (T, Heridas) mejoran a la dotación, no al Yunque', () => {
  ok(DATA.itemBudget('dw_anvil', 'x') === 100, 'presupuesto 100: ' + DATA.itemBudget('dw_anvil', 'x'));
  const iss = (items) => DATA.armyIssues([{ type: 'dw_anvil', models: 1, items }], 1000, 'open', 'grand').filter((m) => /Yunque|runa|Runa|llevar/.test(m));
  eq(iss(['r_fortitude', 'r_iron', 'r_fury', 'r_stone']).length, 0, 'runas w/a/t válidas: ' + iss(['r_fortitude', 'r_iron', 'r_fury', 'r_stone']));
  ok(iss(['r_burning']).length > 0, 'las runas de ingeniería no son para el Yunque');
  ok(iss(['r_fortitude', 'r_iron', 'r_gromril']).some((m) => /pts|puntos|\//.test(m)), 'se respeta el límite de 100 pts (110): ' + iss(['r_fortitude', 'r_iron', 'r_gromril']));
  const s = game([{ type: 'dw_anvil', models: 1, items: ['r_fortitude', 'r_iron'] }], [{ type: 'state_troops', models: 10 }], { f: ['dw', 'empire'] }); const d = D(U(s, 'dw_anvil', 0));
  eq(d.T, 7, 'el Yunque conserva T7'); eq(d.crewT, 6, 'la dotación T5+1'); eq(d.W, 5, 'Yunque W5'); eq(d.crewW, 5, 'la dotación W4+1');
});

import { pair, wsl, resolve, diceAll } from '../lib3.mjs';
T('v882-ultimo-golpe-matademonios', 'FAQ FoF Dwarfs (Deathblow + Slayer / Slayer of Daemons / Slayer of Dragons)', 'Los impactos de Último golpe de un Matademonios (Slayer of Daemons) hieren a 4+ (se benefician de la regla Matador)', () => {
  const { s, w, l } = pair('state_troops', { models: 20 }, 'dw_dslayer', { models: 1 }, { side: 'rear' }); diceAll(6);
  const x = wsl(() => resolve(s)); const hits = x.log.filter((e) => e.def.id === w.id && e.S === 3 && e.ap === 1);
  ok(hits.length > 0, 'se produce el Último golpe'); ok(hits.every((e) => e.o.wnd === 4), 'hiere a 4+: ' + JSON.stringify(hits.map((e) => e.o)));
});

import { asks, asked, msgs, fight, join, charged } from '../lib3.mjs';
T('v882-duelista-experto-elige-retado', 'AJ Empire p.? Skilled Duellist + FAQ FoF AJ Empire', 'Harald elige a quién reta en el segundo desafío (popup en el momento) cuando hay varios posibles', () => {
  const chal = (n) => (n.title === 'Desafío' ? n.opts.find((x) => x[0] !== 'no')?.[0] : n.title === 'Duelista experto' ? '1' : undefined);
  const s = game([{ type: 'emp_harald', models: 1 }, { type: 'state_troops', models: 20 }], [{ type: 'orc_bigboss', models: 1 }, { type: 'orc_warboss', models: 1 }, { type: 'orc_warboss', models: 1 }, { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] });
  const b = U(s, 'emp_harald'), o = U(s, 'state_troops'), h = U(s, 'orc_boyz'), ch = all(s).filter((x) => x.owner === 1 && /orc_(bigboss|warboss)/.test(x.type)); o.files = h.files = 5; join(s, b, o); for (const c of ch) join(s, c, h); engage(s, o, h); charged(s, o, h, 5); cur(s); diceAll(5);
  const r = asks(s, (x) => fight(x), [0, 1], chal);
  ok(r.needs.some((n) => n.title === 'Duelista experto'), 'sale el popup para elegir al retado: ' + r.needs.map((n) => n.title).join('|'));
  ok(/Duelista experto\) lanza un segundo desafío contra/.test(msgs(r.r)), 'se lanza el segundo desafío: ' + msgs(r.r).slice(0, 200));
});

import { put, dice, GEOM } from '../lib3.mjs';
T('v882-titere-infernal-decision-del-dueno', 'RH p.80 + FAQ RH (Infernal Puppet: «they may use it»)', 'El dueño del Títere decide en el momento si lo usa (popup); si dice que no, el lanzamiento no descarta el dado más alto', () => {
  const run = (ans) => { const s = game([{ type: 'orc_weirdboy', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'shoot' }); const w = put(U(s, 'orc_weirdboy', 0), 36, 40), t = put(U(s, 'state_troops', 1), 36, 20, Math.PI / 2); w.spells = ['ring_fireball']; w.casted = []; w.wizLevel = 1; t.items = ['infernal_puppet'];
    put(t, 36, 40 - 12 - GEOM.dims(t).d / 2 - GEOM.dims(w).d / 2, Math.PI / 2); cur(s); dice(5, 5, 1); diceAll(1);
    return asks(s, (c) => { const r = R.apply(c, { t: 'cast', id: w.id, spell: 'ring_fireball', target: t.id }); return r.events || []; }, [0, 1], (n) => (n.title === 'Títere Infernal' ? ans : undefined)); };
  const si = run('y'), no = run('n');
  ok(asked(si, 'Títere Infernal'), 'se pregunta al dueño del Títere: ' + si.needs.map((n) => n.title).join('|'));
  ok(/Títere Infernal/.test(msgs(si.r)), 'con «sí» actúa el Títere'); ok(!/Títere Infernal/.test(msgs(no.r)), 'con «no» no actúa');
});

T('v882-skull-smasha-cada-paso-1-1', 'FAQ RH p.40 (Da Skull Smasha: se elige al elegir el combate en el paso 1.1)', 'El perfil de Da Skull Smasha se vuelve a elegir en cada subfase de Elegir combate y pelear (no una vez para toda la partida)', () => {
  const { s, w, l } = pair('gob_kiknik', {}, 'state_troops', {}); cur(s); s.phase = 'combat';
  const prof = (st) => asks(st, (c) => { const a = by(c, w), b = by(c, l); c.noDecide = false; cur(c); c.phase = 'combat'; return R.attackProfile(a, b); }, [0, 1], (n) => (n.title === 'Da Skull Smasha' ? 'pick' : undefined));
  const r1 = prof(s); ok(asked(r1, 'Da Skull Smasha'), 'primera vez: se pregunta');
  const r1b = prof(r1.s); ok(!asked(r1b, 'Da Skull Smasha'), 'en la misma subfase no se vuelve a preguntar');
  const st2 = r1b.s; st2.active = 1 - st2.active; st2.turn = st2.turn + (st2.active === 0 ? 1 : 0);
  const r2 = prof(st2); ok(asked(r2, 'Da Skull Smasha'), 'en la siguiente subfase de combate se elige otra vez');
});

T('v882-aquelarre-oscuro-solo-doble-1', 'FAQ RH p.? Dark Coven (natural double 1 → Miscast para el Chamán y los Magos amigos en rango de mando)', 'La Disfunción del Aquelarre Oscuro se produce con el doble 1 natural, no con el doble 6 (invocación perfecta)', () => {
  const cast = (q) => { const s = game([{ type: 'bm_bs', models: 1 }, { type: 'bm_bs', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['bm', 'empire'], phase: 'magic', lists: ['wild', 'grand'] }); const ws = all(s).filter((x) => x.type === 'bm_bs' && x.owner === 0), w = ws[0], m = ws[1]; put(w, 36, 40); put(m, 40, 40); const e = U(s, 'state_troops', 1); put(e, 36, 30, Math.PI / 2);
    w.spells = ['fireball']; w.casted = []; cur(s); dice(...q); diceAll(1); const ev = []; R.doCast(s, w, 'fireball', e, ev); return msgs(ev); };
  ok(/Aquelarre Oscuro: .* sufre también la Disfunción/.test(cast([1, 1])), 'doble 1: la Disfunción alcanza al Aquelarre');
  ok(!/Aquelarre Oscuro/.test(cast([6, 6])), 'doble 6: invocación perfecta, sin Disfunción del Aquelarre');
});

T('v882-fanatico-direccion-elegida', 'RH p.26 Fanatic Movement («During the Compulsory Moves sub-phase of the turn in which it was released … a direction chosen by its controlling player»; v885: la dirección se elige y se mueve en Movimientos obligatorios, no al soltarlo)', 'Al soltar Fanáticos no se mueven; en los Movimientos obligatorios del mismo turno el dueño elige la dirección (popup) y el Fanático se mueve hacia el objetivo elegido', () => {
  const run = (pickDir) => { const s = game([{ type: 'night_gobs', models: 20, opts: ['f1'] }], [{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'strategy', active: 1 }); const u = put(U(s, 'night_gobs'), 36, 30), es = all(s).filter((x) => x.owner === 1); put(es[0], 36, 22, Math.PI / 2); put(es[1], 60, 30, Math.PI / 2); cur(s);
    const r1 = asks(s, (c) => { const ev = []; R.beginStrategy(c, ev); return ev; }, [0, 1], (n) => (/Soltad/.test(n.title) ? '1' : undefined)); const f0 = r1.s.fanatics.find((f) => !f.dead); const at0 = f0 && [f0.x, f0.y];
    const r2 = asks(r1.s, (c) => { cur(c); const ev = []; c.phase = 'move'; R.compulsoryMoves(c, ev); return ev; }, [0, 1], (n) => (n.title === 'Dirección del Fanático' ? pickDir(n) : undefined)); return { r1, r2, at0 }; };
  const a = run((n) => n.opts[0][0]), b = run((n) => n.opts.find((o) => o[0] === 'e1')?.[0]);
  ok(a.at0 && Math.hypot(a.r1.s.fanatics[0].x - a.at0[0], a.r1.s.fanatics[0].y - a.at0[1]) < 1e-9, 'al soltarlo no se mueve todavía');
  ok(a.r2.needs.some((n) => n.title === 'Dirección del Fanático'), 'se pregunta la dirección en los Movimientos obligatorios: ' + a.r2.needs.map((n) => n.title).join('|'));
  const fa = a.r2.s.fanatics.find((f) => !f.dead), fb = b.r2.s.fanatics.find((f) => !f.dead);
  ok(fa && fb && Math.hypot(fa.x - fb.x, fa.y - fb.y) > 3, 'elegir otro objetivo cambia hacia dónde se mueve: ' + JSON.stringify([fa && [fa.x, fa.y], fb && [fb.x, fb.y]]));
});

T('v882-familiar-saber-eleccion-libre', 'Core p.343 (Lore Familiar: «may choose which spells they know from their chosen lore (including that lore\'s signature spell)») + FAQ RH Ogdruz', 'El Familiar de Saber (también el innato de Ogdruz) permite sustituir cualquier hechizo, incluida la firma, por otro del Saber (acción tomePick libre)', () => {
  const { s: a, u: w } = dep('orc_ogdruz', 'orcs');
  ok(w.tomeAlt && w.tomeAlt.free && w.tomeAlt.pool.length >= 7, 'Ogdruz: elección libre ofrecida: ' + JSON.stringify(w.tomeAlt && w.tomeAlt.pool));
  const sig = w.spells[0], take = w.tomeAlt.pool.find((k) => !w.spells.includes(k));
  const r = R.apply(a, { t: 'tomePick', id: w.id, drop: sig, take }); ok(r.ok, 'se puede descartar la firma: ' + JSON.stringify(r.err || r.error || ''));
  ok(by(a, w).spells.includes(take) && !by(a, w).spells.includes(sig), 'queda el elegido en lugar de la firma');
  ok(!R.apply(a, { t: 'tomePick', id: w.id, drop: take, take }).ok, 'no se puede duplicar un hechizo ya conocido');
});
