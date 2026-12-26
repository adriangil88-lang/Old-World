// v883 — Fase B3 (tramo 9): correcciones con prueba que EJECUTA el caso (rules/RECUENTO_CIEGO.md «Fase B3 (v883)»)
import { T, R, game, ok, eq, U, cur, by, all, D, engage, join, fight, blows, msgs, diceAll, dice, asks, asked, put, charged } from '../lib3.mjs';
T('v883-lobos-piel-personaje-no-se-transfigura', 'FAQ RH AJ WoC (Skin Wolves: «If a character joins a unit of Skin Wolves, can they be transfigured by the Warped Form? No»)', 'La Transfiguración de la Forma deformada afecta a los Lobos de Piel pero no al personaje unido (Ataques, F/Penetración)', () => {
  const s = game([{ type: 'woc_skinwolves', models: 5 }, { type: 'woc_aspiring', models: 1 }], [{ type: 'state_troops', models: 20 }], { f: ['woc', 'empire'] });
  const w = U(s, 'woc_skinwolves', 0), c = U(s, 'woc_aspiring', 0), e = U(s, 'state_troops', 1); join(s, c, w); engage(s, w, e); cur(s);
  const a0 = R.attackProfile(by(s, c), e).fs.a, w0 = R.attackProfile(w, e).fs.a, p0 = R.attackProfile(by(s, c), e), q0 = R.attackProfile(w, e);
  w.fx = [{ k: 'wfBarb', by: 0 }];
  eq(R.attackProfile(by(s, c), e).fs.a, a0, 'el personaje conserva sus Ataques (Protuberancias)');
  eq(R.attackProfile(w, e).fs.a, w0 + 1, 'los Lobos sí ganan +1 Ataque');
  w.fx = [{ k: 'wfClaws', by: 0 }]; const pc = R.attackProfile(by(s, c), e), pw = R.attackProfile(w, e);
  ok(pw.ap === q0.ap + 1 && pw.ab >= 2 && pc.ap === p0.ap && pc.ab === p0.ab, 'Garras agrandadas: lobos Penetración+1 y Perforante 2, personaje no: ' + [pw.ap, q0.ap, pw.ab, pc.ap, p0.ap, pc.ab]);
});

import { put as put2 } from '../lib3.mjs';
T('v883-caliz-plaga-aquelarre-ambos-resultados', 'FAQ RH AJ Beastmen (Dark Coven + Plague Chalice: «both outcomes can apply … the caster and any other members of their coven will then also suffer the effects of a roll on the Miscast table»)', 'Doble natural (no 1) con el Cáliz: invocación perfecta + impacto del Cáliz + Pifia para el lanzador Y para los Magos de su aquelarre', () => {
  const cast = (chal) => { const s = game([{ type: 'bm_bs', models: 1 }, { type: 'bm_bs', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['bm', 'empire'], phase: 'magic', lists: ['wild', 'grand'] }); const ws = all(s).filter((x) => x.type === 'bm_bs' && x.owner === 0), w = ws[0], m = ws[1]; put2(w, 36, 40); put2(m, 40, 40); const e = U(s, 'state_troops', 1); put2(e, 36, 30, Math.PI / 2);
    if (chal) w.items = ['plague_chalice']; w.spells = ['fireball']; w.casted = []; cur(s); dice(3, 3); diceAll(6); const ev = []; R.doCast(s, w, 'fireball', e, ev); return msgs(ev); };
  const c = cast(true), n = cast(false);
  ok(/Cáliz de la Plaga: invocación perfecta/.test(c), 'invocación perfecta del Cáliz: ' + c.slice(0, 200));
  ok(/Aquelarre Oscuro: .* sufre también la Disfunción \(doble natural con el Cáliz/.test(c), 'el lanzador sufre también la Disfunción');
  ok(/Aquelarre Oscuro: .* sufre también la Disfunción(?! \(doble)/.test(c), 'el otro Mago del aquelarre también');
  ok(!/Aquelarre Oscuro/.test(n), 'sin el Cáliz, un doble 3 no provoca nada');
});

T('v883-rafaga-lanzavirotes-popup', 'Core p.223 (Repeater bolt thrower: «Instead of shooting normally… can rapid fire»)', 'El lanzavirotes de repetición pregunta al jugador en el momento si dispara en ráfaga (antes se decidía solo por un criterio fijo)', () => {
  const run = (ans, rapid) => { const s = game([{ type: 'he_boltthrower', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['he', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'he_boltthrower', 0), 36, 50), t = put(U(s, 'orc_boyz', 1), 36, 30, Math.PI / 2); cur(s); diceAll(4);
    return asks(s, (c) => R.apply(c, { t: 'shoot', id: a.id, target: t.id, rapid }), [0, 1], (n) => (n.title.startsWith('Ráfaga') ? ans : undefined)); };
  const y = run('y'), n = run('n');
  ok(asked(y, 'Ráfaga'), 'se pregunta: ' + y.needs.map((x) => x.title).join('|'));
  ok(/disparos|Disparos|tiros/.test(msgs(y.r.events || [])) && msgs(y.r.events || []) !== msgs(n.r.events || []), 'con «sí» y «no» el resultado difiere');
  ok(!asked(run('n', true), 'Ráfaga'), 'con la elección explícita en la barra de disparo no vuelve a preguntar');
});

T('v883-terreno-peligroso-no-bosque-alterada-al-acabar', 'Core p.101 (Difficult Terrain: «a unit that ends its movement … with a quarter or more of its models within difficult terrain becomes Disrupted») + Core p.271 (Dangerous Terrain cuenta como difícil)', 'Un terreno peligroso o difícil que no es bosque ni pantano (colina peligrosa del escenario) también deja Alterada a la unidad al acabar el movimiento', () => {
  const mv = (flag) => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', terrain: [{ id: 'h1', kind: 'hill', ...flag, x: 36, y: 36, w: 20, h: 3 }] }); const u = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2); put(U(s, 'orc_boyz', 1), 60, 6, Math.PI / 2); cur(s); dice(5, 5, 5); diceAll(5); const r = R.apply(s, { t: 'move', id: u.id, x: 36, y: 37, face: -Math.PI / 2 }); return { r, u }; };
  for (const f of [{ danger: true }, { diff: true }]) { const m = mv(f); ok(m.r.ok, 'mueve: ' + m.r.error); ok(m.u.disrupted === true, 'Alterada con ' + JSON.stringify(f)); }
  const m = mv({}); ok(m.r.ok && !m.u.disrupted, 'colina normal (terreno abierto): no Alterada');
});

T('v883-resultado-core-100-pv-y-doble', 'Core p.285 (Victory Points: «at least 100 Victory Points more … twice as many … crushing victory. Any other result is a draw»)', 'En juego abierto gana quien saca ≥100 PV más (victoria aplastante si tiene el doble o más); en composiciones de juego equilibrado se usa la tabla de torneo del Matched Play Guide', () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'] });
  eq(s.cmp, 'open', 'la partida lleva su composición (open por defecto)');
  eq(R.resultLabel(99, 2000, 'open', 300, 201), 'D', '99 PV de diferencia: empate');
  eq(R.resultLabel(100, 2000, 'open', 300, 200), 'V', '100 PV más (sin doble): victoria');
  eq(R.resultLabel(250, 2000, 'open', 450, 200), 'CV', 'el doble o más: aplastante');
  eq(R.resultLabel(150, 2000, 'open', 349, 199), 'V', 'menos del doble: victoria');
  eq(R.resultLabel(250, 2000, 'combined', 450, 200), 'D', 'juego equilibrado (Matched Play): con 2.000 pts 250 PV de diferencia es empate');
  eq(R.resultLabel(1524, 2000, 'melee', 2000, 476), 'CV', 'ejemplo del Matched Play Guide: 1.524 PV en 2.000 pts = victoria aplastante');
});

T('v883-punto-ruptura-victoria-aplastante', 'Core p.290 (Break Point – Victory!: «If the game ends with one army having broken, the unbroken army achieves a crushing victory. Should both armies fall below their break point at the same time, use Victory Points»)', 'Un ejército roto da la victoria aplastante al otro (sin PV inventados); si se rompen los dos a la vez se decide por Puntos de Victoria', () => {
  const mk = (kill) => { const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 1 }); s.gend = 'break'; s.initUs = [20, 20]; s.first = 1; cur(s);
    for (const p of kill) for (const u of all(s).filter((x) => x.owner === p)) { u.models = 1; u.wounds = u.models * (D(u).W || 1); }
    s.phase = 'combat'; endPT(s); return s; };
  const endPT = (s) => { R.endPlayerTurn(s, []); };
  const a = mk([1]); eq(a.broken.join(), 'false,true', 'el ejército 1 está roto'); eq(a.winner, 0, 'gana el ejército entero'); eq(a.result, 'CV', 'victoria aplastante');
  ok(a.vp[0] < 500, 'ya no se suman 500 PV por romper al rival: ' + a.vp);
  const b = mk([0, 1]); ok(b.broken[0] && b.broken[1], 'se rompen los dos'); ok(b.result !== 'CV' || Math.abs(b.vp[0] - b.vp[1]) >= 100, 'con los dos rotos manda la tabla de PV: ' + b.result + ' ' + b.vp);
});

T('v883-batalla-sorpresa-reserva-d3-con-aviso', 'Core p.308 (Surprise Encounter, Reserves: «Roll a D3 to randomly determine which of the three zones reserves arrive within»)', 'La tirada de D3 de la zona de entrada de las reservas se avisa antes de tirar y decide la zona', () => {
  const run = (d3) => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', turn: 2, keepRes: true }); const u = U(s, 'state_troops', 0);
    s.units.splice(s.units.indexOf(u), 1); s.reserves = [u]; u.stirRes = true; s.stir = true; s.active = 0; s.stirZ = [[{ x0: 0, x1: 24, r: 0 }, { x0: 24, x1: 48, r: 0 }, { x0: 48, x1: 72, r: 0 }], [{ x0: 0, x1: 24, r: 1 }]];
    if (d3 !== undefined) dice(d3 * 2 - 1);
    return asks(s, (c) => { c.askMode.ack = { 0: true, 1: true }; cur(c); return R.apply(c, { t: 'enter', id: u.id, x: 12 }); }, [0, 1], () => 'ok'); };
  const a = run(), z = run(3);
  ok(a.needs.some((n) => /D3|Batalla sorpresa/.test(n.title + (n.msg || ''))), 'aviso previo de la tirada D3: ' + a.needs.map((n) => n.title).join('|'));
  const x = by(z.s, U(z.s, 'state_troops', 0)).x; ok(x >= 48 - 0.01, 'con D3=3 entra por la tercera zona (x>=48): ' + x);
});
