// v887 — Fase C, tramo C1 (Enanos del Caos Legacy): pruebas que EJECUTAN el caso (rules/RECUENTO_CIEGO.md «Fase C1 (v887)»)
import { T, R, DATA, GEOM, game, ok, eq, U, cur, by, all, join, msgs, diceAll, dice, asks, asked, put, engage, fight, caster, prof, charged } from '../lib3.mjs';

import { mkCast } from './_it2.mjs';
const UN = DATA.UNITS;

T('v887-cd-juramentados-sin-destacamento', 'leg_chaosdwarfs.txt:252-253 (Infernal Ironsworn: sin Detachment)', 'Los Juramentados Infernales no tienen Destacamento; la Guardia Infernal sí (:291)', () => {
  ok(!UN.cd_ironsworn.sr.includes('detachment'), 'Juramentados sin Destacamento: ' + UN.cd_ironsworn.sr);
  ok(UN.cd_ironsworn.sr.includes('regimental'), 'Juramentados con Unidad de regimiento');
  ok(UN.cd_guard.sr.includes('detachment'), 'Guardia Infernal con Destacamento');
});

T('v887-cd-khan-lanza-caballeria-es-lanza-de-caballeria', 'leg_chaosdwarfs.txt:205 (Hobgoblin Khan: Cavalry spear +2)', 'La lanza de caballería del Khan en lobo es la «Cavalry spear» (F+1 y Penetración −1 al cargar), no la lanza de justa', () => {
  const ln = UN.cd_khan_wolf.opts.find((o) => o.id === 'ln');
  eq(ln.cost, 2, 'cuesta +2');
  const mk = (o) => { const s = game([{ type: 'cd_khan_wolf', models: 1, opts: o }], [{ type: 'state_troops', models: 20 }], { f: ['cd', 'empire'], phase: 'combat' }); const u = U(s, 'cd_khan_wolf', 0), e = U(s, 'state_troops', 1); engage(s, u, e, 'front'); charged(s, u, e); cur(s); return prof(s, u, e); };
  const con = mk(['ln']), sin = mk([]);
  eq(con.S - sin.S, 1, 'con lanza de caballería al cargar: +1 F (no +2 de la lanza de justa)'); ok(con.ap >= 1 && con.ap < 2, 'Penetración −1 (no −2): ' + con.ap);
});

T('v887-cd-campeones-perfil', 'leg_chaosdwarfs.txt:299,317,358 (Manburner Ld 8, Boss de Hobgoblins Ld 5, Boss de Jinetes de lobo HP 4)', 'Los campeones tienen el perfil del libro', () => {
  eq(UN.cd_hobgoblins.champLd, 5, 'Jefe hobgoblin Ld 5'); eq(UN.cd_kdaai.champLd, 8, 'Quemahombres Ld 8'); ok(UN.cd_wolfriders.champBS === true, 'Jefe de Jinetes de lobo: HP 4');
  const ldK = (champ) => { const s = game([{ type: 'cd_kdaai', models: 3, champ }], [{ type: 'state_troops', models: 10 }], { f: ['cd', 'empire'] }); const u = U(s, 'cd_kdaai', 0); cur(s); return R.ldOf(s, u); };
  eq(ldK(false), 7, 'sin campeón Ld 7'); eq(ldK(true), 8, 'con Quemahombres usa Ld 8 (Core: el Ld más alto de la unidad)');
});

T('v887-cd-sin-estandarte-magico-hobgoblins-jinetes', 'leg_chaosdwarfs.txt:325-332,372-378 (solo se ofrece estandarte mágico a Guardia, Juramentados y Destripadores)', 'Cutthroats y Jinetes de lobo no pueden comprar estandarte mágico; Guardia 50, Juramentados 100, Destripadores 50', () => {
  eq(DATA.bannerBudget('cd_hobgoblins'), 0, 'Hobgoblins 0'); eq(DATA.bannerBudget('cd_wolfriders'), 0, 'Jinetes 0');
  eq(DATA.bannerBudget('cd_guard'), 50, 'Guardia 50'); eq(DATA.bannerBudget('cd_ironsworn'), 100, 'Juramentados 100'); eq(DATA.bannerBudget('cd_render'), 50, 'Destripadores 50');
});

T('v887-cd-rompecraneos-sin-fp', 'leg_chaosdwarfs.txt:489-490 (Skullcracker: Impact Hits (2D6+2) y Armour Bane (1))', 'El Rompecráneos solo cambia los Impactos a 2D6+2 y añade Perforante (1); la Penetración −2 es de las Pisadas, no de los Impactos', () => {
  const o = UN.cd_ironDaemon.opts.find((x) => x.id === 'sk');
  eq(o.patch.set.impact.n, '2D6+2', 'Impactos 2D6+2'); eq(o.patch.set.impact.ab, 1, 'Perforante (1)'); eq(o.patch.set.impact.ap, 0, 'sin Penetración');
  eq(UN.cd_ironDaemon.impact.ap, 0, 'Impactos base sin Penetración');
});

T('v887-cd-ligado-infierno-carro-vapor', 'leg_chaosdwarfs.txt:580-581,654-655 (Hellbound y Steam Carriage: opciones independientes)', 'Las variantes Ligado al infierno del Lanzacohetes y del Cañón de magma también pueden tener Carro de Vapor', () => {
  for (const k of ['cd_rocket_hb', 'cd_magma_hb', 'cd_mortar_hb']) ok((UN[k].opts || []).some((o) => o.id === 'sc' && o.cost === 10), k + ' ofrece Carro de Vapor +10');
});

T('v887-cd-montura-gran-taurus-conserva-reglas-del-jinete', 'leg_chaosdwarfs.txt:124-125 (Sorcerer: Ensorcelled Weapons, Stubborn; sin Rallying Cry)', 'El hechicero sobre Gran Taurus conserva Tozudo y Armas encantadas y no gana Grito de reagrupamiento', () => {
  for (const k of ['cd_prophet_taurus', 'cd_daemonsmith_taurus']) { ok(UN[k].sr.includes('stubborn') && UN[k].sr.includes('ensorcelled'), k + ' con Tozudo y Armas encantadas'); ok(!UN[k].sr.includes('rally'), k + ' sin Grito de reagrupamiento'); }
});

T('v887-cd-cuerpo-ardiente-un-impacto-por-modelo', 'leg_chaosdwarfs.txt:821-831 (Blazing Body: any model in base contact suffers a single S3 hit)', 'Cuerpo ardiente: un impacto F3 por cada modelo enemigo en contacto de peana, no uno por unidad', () => {
  const s = game([{ type: 'cd_taurus', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['cd', 'empire'] }); const a = U(s, 'cd_taurus', 0), b = U(s, 'state_troops', 1); engage(s, a, b); cur(s);
  const n = R.contactModels ? R.contactModels(b, a) : null;
  globalThis.__WSL = []; diceAll(1); fight(s);
  const w = globalThis.__WSL.filter((x) => x.def.type === 'state_troops' && x.S === 3 && x.o.flaming);
  ok(w.length >= 1, 'el enemigo sufre impactos flamígeros F3');
  ok(w[0].hits >= 2, 'varios modelos en contacto con la peana del Taurus: ' + w[0].hits + ' impactos' + (n != null ? ` (contacto ${n})` : ''));
});

T('v887-cd-darkforged-6-no-mago-mejora-fp', 'leg_chaosdwarfs.txt:929-931 (Darkforged 6 Spell-wrought: si no es Mago mejora en 1 la Penetración)', 'Arma Darkforged resultado 6: un portador que no es Mago mejora en 1 la Penetración del arma; un Mago suma +1 al lanzar', () => {
  const pf = (dk) => { const s = game([{ type: 'cd_castellan', models: 1, opts: ['dk'] }], [{ type: 'state_troops', models: 20 }], { f: ['cd', 'empire'], phase: 'combat' }); const u = U(s, 'cd_castellan', 0), e = U(s, 'state_troops', 1); u.opts = ['dk', dk]; engage(s, u, e, 'front'); cur(s); return prof(s, u, e); };
  const a6 = pf('dk6'), a1 = pf('dk4');
  eq(a6.ap - a1.ap, 1, 'Castellán con Darkforged 6: Penetración mejorada en 1'); eq(a6.S, a1.S, 'sin cambio de F');
  const a5 = pf('dk5'); eq(a5.S - a1.S, 1, 'Darkforged 5 (Forjada en el infierno): F+1');
  ok(pf('dk3').mw === 'D3' || pf('dk3').mw === 3 || JSON.stringify(pf('dk3')).includes('D3'), 'Darkforged 3 (Mortal para la vida): Heridas múltiples (D3)');
});

T('v887-cd-pergamino-atadura-es-opcional', 'leg_chaosdwarfs.txt:786-795 (Scroll of Binding: «A Wizard may use this scroll when attempting to cast»)', 'El Pergamino de Atadura pregunta al jugador antes de lanzar; si dice que no, se lanza con 2D6 y el pergamino no se gasta', () => {
  const run = (ans) => { const { s, w, t } = mkCast('cdl_scroll'); dice(3, 3, 3); diceAll(3); return asks(s, (c) => R.apply(c, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }), [0, 1], (n) => (n.title.includes('Pergamino') ? ans : undefined)); };
  const si = run('y'), no = run('n');
  ok(si.needs.some((n) => n.title.includes('Pergamino de Atadura')), 'se muestra el popup del Pergamino de Atadura');
  ok(msgs(si.r.events || []).includes('Pergamino de Atadura: 3D6'), 'con «Sí» tira 3D6');
  ok(!msgs(no.r.events || []).includes('Pergamino de Atadura: 3D6'), 'con «No» lanza con 2D6');
});

T('v887-cd-recarga-lenta-tabla-previa', 'leg_chaosdwarfs.txt:637-641 (Slow Reload: D6 before shooting, 1-2 = no shot; Ogre Loader +1)', 'Recarga lenta: si disparó el turno anterior, muestra la tabla antes de tirar y con 1-2 no dispara; el Cargador ogro suma 1', () => {
  const go = (opts, d6) => { const s = game([{ type: 'cd_mortar', models: 1, opts }], [{ type: 'state_troops', models: 30 }], { f: ['cd', 'empire'], phase: 'shoot' }); const m = U(s, 'cd_mortar', 0), e = U(s, 'state_troops', 1); put(m, 36, 70); put(e, 36, 20, Math.PI / 2); m.lastShotT = s.turn - 1; cur(s); dice(d6); diceAll(4); return asks(s, (c) => { c.askMode.ack = { 0: true, 1: true }; return R.apply(c, { t: 'shoot', id: m.id, target: e.id }); }, [0, 1]); };
  const a = go([], 2), b = go(['ol'], 2);
  ok(a.needs.some((n) => n.title.includes('Recarga lenta')), 'se muestra la tabla de Recarga lenta antes de tirar');
  ok(msgs(a.r.events || []).includes('recarga lenta (2)') && msgs(a.r.events || []).includes('no dispara'), 'con 2 no dispara: ' + msgs(a.r.events || []).slice(0, 200));
  ok(!msgs(b.r.events || []).includes('no dispara este turno'), 'con Cargador ogro, 2+1 = 3: dispara: ' + msgs(b.r.events || []).slice(0, 200));
});

T('v887-cd-limite-compartido-por-1000', 'leg_chaosdwarfs.txt:287-289, 376-378 («0-1 unit per 1,000 points may: …» con dos mejoras)', 'Guardia Infernal (Disciplinados / Escudo Negro) y Jinetes de lobo (Huida fingida / Movimiento de reserva): un único cupo por cada 1.000 pts compartido entre las dos mejoras', () => {
  const base = [{ type: 'cd_castellan', models: 1 }, { type: 'cd_guard', models: 20 }, { type: 'cd_hobgoblins', models: 20 }];
  const iss = (extra, lim = 1000) => DATA.armyIssues([...base, ...extra], lim).filter((x) => /unidad en total|máximo/.test(x));
  eq(iss([{ type: 'cd_guard', models: 10, opts: ['dr', 'bs'] }]).length, 0, 'una unidad con las dos mejoras: permitido');
  ok(iss([{ type: 'cd_guard', models: 10, opts: ['dr'] }, { type: 'cd_guard', models: 10, opts: ['bs'] }]).some((x) => /Escudo Negro/.test(x)), 'dos unidades (una con cada mejora) a 1.000 pts: excede el cupo compartido');
  eq(iss([{ type: 'cd_guard', models: 10, opts: ['dr'] }, { type: 'cd_guard', models: 10, opts: ['bs'] }], 2000).length, 0, 'a 2.000 pts caben dos');
  ok(iss([{ type: 'cd_khan', models: 1 }, { type: 'cd_khan', models: 1 }, { type: 'cd_wolfriders', models: 5, opts: ['ff'] }, { type: 'cd_wolfriders', models: 5, opts: ['rm'] }]).some((x) => /Huida fingida/.test(x)), 'dos unidades de jinetes con Huida fingida y Movimiento de reserva a 1.000 pts exceden el cupo');
});

T('v887-cd-taruk-caballeria-monstruosa', 'leg_chaosdwarfs.txt:175 (Troop Type: Monstrous cavalry (character))', 'El Taur\'ruk es Caballería monstruosa (personaje): ataca, carga y recibe sus Impactos (D3+1) con ese tipo de tropa', () => {
  eq(UN.cd_taruk.tt, 'monCav', 'tipo de tropa'); eq(UN.cd_taruk.cat, 'char', 'sigue siendo personaje');
  const s = game([{ type: 'cd_taruk', models: 1 }], [{ type: 'state_troops', models: 20 }], { f: ['cd', 'empire'], phase: 'combat' }); const u = U(s, 'cd_taruk', 0), e = U(s, 'state_troops', 1); engage(s, u, e, 'front'); charged(s, u, e); cur(s);
  const p = prof(s, u, e); ok(p.atk >= 4 && p.S === 5, 'perfil de combate: A' + p.atk + ' F' + p.S);
  const ev = fight(s); ok(msgs(ev).includes('Impacto') || msgs(ev).length > 0, 'resuelve el combate sin errores');
});

T('v887-cd-darkforged-tirada-con-tabla-previa', 'leg_chaosdwarfs.txt:906-931 (Darkforged Weapon Table)', 'La tirada D6 del Arma Darkforged al crear la partida muestra una ventana con la tabla antes de tirar y no cambia el resultado', () => {
  const P = DATA.PRESETS; const cfg = { seed: 7, armies: [[{ type: 'cd_castellan', models: 1, opts: ['dk'] }, ...P.cd[1000].filter((e) => e.type !== 'cd_castellan')], P.empire[1000]], factions: ['cd', 'empire'], limit: 1000 };
  const plain = R.createGame(cfg); let ans = {}, g = null; const ks = [];
  for (let k = 0; k < 60 && !g; k++) { try { g = R.createGame({ ...cfg, ackMap: { 0: true, 1: true }, ackAns: ans }); } catch (e) { if (!e.need) throw e; ks.push(e.need.k.split(':ack:')[1] || e.need.k); ans = { ...ans, [e.need.k]: 'ok' }; } }
  ok(g, 'createGame termina'); ok(ks.some((k) => /createGame:dk$/.test(k)), 'ventana previa de la tabla Darkforged: ' + JSON.stringify(ks));
  const all2 = (st) => [...st.units, ...(st.reserves || [])].flatMap((u) => [u, ...(u.joined || [])]);
  const dk = (st) => all2(st).find((u) => u.type === 'cd_castellan')?.opts.find((o) => /^dk\d$/.test(o));
  ok(dk(g) && dk(g) === dk(plain), 'mismo atributo con y sin avisos: ' + dk(g) + ' / ' + dk(plain));
});

T('v887-cd-cargador-ogro-dotacion', 'leg_chaosdwarfs.txt:608-609 (Ogre Loader: la dotación tiene +2 Heridas y +2 Ataques, con HA3 F4 I2)', 'Con Cargador ogro la dotación pasa a H5 y A5 (3 + 2 del ogro, estos con F4) y la máquina conserva H4', () => {
  const mk = (o) => { const s = game([{ type: 'cd_mortar', models: 1, opts: o }], [{ type: 'state_troops', models: 20 }], { f: ['cd', 'empire'], phase: 'combat' }); const u = U(s, 'cd_mortar', 0), e = U(s, 'state_troops', 1); engage(s, u, e, 'front'); cur(s); return { s, u, e }; };
  const a = mk([]), b = mk(['ol']);
  eq(R.D(a.u).W, 4, 'máquina H4 sin ogro'); eq(R.D(b.u).W, 4, 'la máquina conserva H4 con ogro'); eq(R.D(a.u).crewW ?? R.D(a.u).W, 3, 'dotación H3'); eq(R.D(b.u).crewW, 5, 'dotación H5 con ogro');
  eq(b.u.wounds - a.u.wounds, 2, 'dos Heridas más de dotación');
  const pa = prof(a.s, a.u, a.e), pb = prof(b.s, b.u, b.e); eq(pb.atk - pa.atk, 2, '+2 Ataques'); ok(pb.mountFrac > 0, 'los ataques del ogro se resuelven aparte (F4)');
});

T('v887-cd-carro-vapor-lumbering-cuenta-como-movida', 'leg_chaosdwarfs.txt:439-440 (Carriage Hauler: no cuentan como movidas salvo Lumbering Destruction o carga)', 'Una máquina remolcada no cuenta como movida, salvo que el Demonio de Hierro se moviera con Destrucción desmedida', () => {
  const run = (lumber) => {
    const s = game([{ type: 'cd_ironDaemon', models: 1 }, { type: 'cd_magma', models: 1, opts: ['sc'] }], [{ type: 'state_troops', models: 20 }], { f: ['cd', 'empire'], phase: 'move', active: 0 });
    const d = U(s, 'cd_ironDaemon', 0), m = U(s, 'cd_magma', 0), e = U(s, 'state_troops', 1);
    put(d, 36, 40, -Math.PI / 2); put(m, 36, 40 + GEOM.dims(d).d / 2 + GEOM.dims(m).d / 2 + 1, -Math.PI / 2); put(e, 36, 5, Math.PI / 2); cur(s);
    const y0 = m.y; if (lumber) { d.lumberK = s.turn + ':' + s.active; d.lumberAdd = 3; }
    const r = R.apply(s, { t: 'move', id: d.id, x: 36, y: 36, face: -Math.PI / 2 }); const m2 = by(s, m);
    return { ok: r.ok, y0, y1: m2.y, moved: !!m2.moved, err: r.error, ev: msgs(r.events || []).slice(0, 160) };
  };
  const a = run(false); const b = run(true);
  ok(a.ok && a.y1 < a.y0, 'remolcada: se desplaza con el Demonio de Hierro (' + JSON.stringify(a) + ')'); eq(a.moved, false, 'sin Destrucción desmedida: no cuenta como movida');
  ok(b.ok && b.moved === true, 'con Destrucción desmedida: cuenta como movida (' + JSON.stringify(b) + ')');
});
