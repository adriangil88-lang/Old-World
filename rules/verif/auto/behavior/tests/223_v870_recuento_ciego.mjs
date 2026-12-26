// v870 — Recuento ciego: opciones de equipo de las entradas de ejército (FoF / RH / Legends «Options») que faltaban o venían fijadas en el perfil base
import { T, ok, eq, DATA } from '../lib.mjs';
const { UNITS, unitCost, optView, optList } = DATA;
const F = 'rules/fof.txt / rules/rh.txt (Options de la entrada)';
const cost = (k, n, o = [], ch = 0) => unitCost(k, n, 0, 0, ch, [], null, null, null, 0, o);
const delta = (k, n, id, ch = 0) => cost(k, n, [id], ch) - cost(k, n, [], ch);
const has = (k, id) => optList(k).some((o) => o.id === id);
T('ciego-001', F + ':rh.txt:789', 'Orcos Negros: arma adicional +1, arma a dos manos +2, escudo +1 por modelo; Tozudos y Veteranos +1 (0-1 unidad)', () => {
  for (const k of ['black_orcs', 'cd_blackorcs']) { eq(delta(k, 10, 'ahw'), 10, 'ahw'); eq(delta(k, 10, 'gw'), 20, 'gw'); eq(delta(k, 10, 'sh'), 10, 'sh'); eq(delta(k, 10, 'stb'), 10, 'stb'); eq(delta(k, 10, 'vt'), 10, 'vt');
    ok(optView(UNITS[k], ['gw']).melee.twoHands, 'a dos manos'); ok(optView(UNITS[k], ['sh']).Sv < UNITS[k].Sv || UNITS[k].Sv <= 2, 'escudo mejora la salvación'); ok(optView(UNITS[k], ['stb']).sr.includes('stubborn'), 'Tozudos'); ok(optList(k).find((o) => o.id === 'stb').lim === 1, '0-1'); }
});
T('ciego-002', F + ':rh.txt:4415', 'Shaggoth: una de arma adicional +3 / dos manos +4 y armadura pesada en vez de ligera +6', () => {
  eq(delta('bm_shaggoth', 1, 'ahw'), 3); eq(delta('bm_shaggoth', 1, 'gw'), 4); eq(delta('bm_shaggoth', 1, 'ha'), 6);
  eq(optView(UNITS.bm_shaggoth, ['ha']).arm, 'heavy'); ok(optView(UNITS.bm_shaggoth, ['gw']).melee.ab >= 2, 'conserva Perforante (2) de la regla Bane (2)'); const g = optList('bm_shaggoth').filter((o) => ['ahw', 'gw'].includes(o.id)); ok(g.every((o) => o.group === g[0].group), 'solo una de las dos');
});
T('ciego-003', F + ':rh.txt:3915', 'Toro de la Perdición / Toro Sangriento: equipo base solo arma de mano (210 / 130); una de armadura ligera +3 o pesada +6', () => {
  for (const [k, p] of [['bm_doombull', 210], ['bm_gorebull', 130]]) { eq(cost(k, 1), p, k); eq(UNITS[k].arm, 'none'); eq(delta(k, 1, 'la'), 3); eq(delta(k, 1, 'ha'), 6); eq(optView(UNITS[k], ['la']).arm, 'light'); eq(optView(UNITS[k], ['ha']).arm, 'heavy');
    const a = optList(k).filter((o) => ['la', 'ha'].includes(o.id)); ok(a[0].group && a[0].group === a[1].group, 'una de las dos'); }
});
T('ciego-004', F + ':fof.txt:1940', 'Cazador de Brujas: equipo base mano + armadura ligera (55) sin armas de proyectil; pistola +5 / par +10 aparte de ballesta o arcabuz', () => {
  const u = UNITS.emp_witchhunter; eq(cost('emp_witchhunter', 1), 55); ok(!u.ranged, 'sin proyectil de serie');
  eq(delta('emp_witchhunter', 1, 'ps'), 5); eq(delta('emp_witchhunter', 1, 'bp'), 10); eq(optView(u, ['bp']).ranged.shots, 2, 'par de pistolas'); eq(optView(u, ['ps']).ranged.shots, 1, 'pistola');
  const v = optView(u, ['xb', 'ps']); eq(v.ranged.range, 30, 'ballesta'); eq(v.ranged2.range, 12, 'más una pistola'); const g = optList('emp_witchhunter'); ok(g.find((o) => o.id === 'xb').group !== g.find((o) => o.id === 'ps').group, 'grupos distintos (ballesta/arcabuz y pistola)');
});
T('ciego-005', F + ':rh.txt:3967', 'Jefe Centigor Warhoof: solo arma de mano de serie; lanza +2 / dos manos +4; ligera +2 / pesada +4; hachas o jabalinas +2; escudo +2', () => {
  const k = 'bm_centigor_chief'; ok(!UNITS[k].avOpt, 'sin escudo de serie'); eq(UNITS[k].arm, 'none'); eq(cost(k, 1), 75);
  for (const [id, c] of [['cs', 2], ['gw', 4], ['la', 2], ['ha', 4], ['ta', 2], ['jv', 2], ['sh', 2]]) eq(delta(k, 1, id), c, id);
  eq(optView(UNITS[k], ['ha']).arm, 'heavy'); ok(optView(UNITS[k], ['sh']).avOpt.shield === 1, 'escudo');
});
T('ciego-006', F + ':fof.txt:4876,6196,4831,3462,6812', 'Bruja de las Ramas (arma +3 / dos manos +4), Doncella de la Reina (pesada +3), Ent Anciano (nivel 3 +30 / 4 +60), Sargento de armas (+2 cada una), Jinetes Salvajes (escudos +1)', () => {
  eq(delta('we_branchwraith', 1, 'ahw'), 3); eq(delta('we_branchwraith', 1, 'gw'), 4); eq(delta('he_handmaiden', 1, 'ha'), 3); eq(optView(UNITS.he_handmaiden, ['ha']).arm, 'heavy');
  eq(delta('we_ancient', 1, 'w3'), 30); eq(delta('we_ancient', 1, 'w4'), 60); eq(optView(UNITS.we_ancient, ['w4']).wizard.level, 4);
  for (const id of ['hb', 'ahw', 'sh']) eq(delta('br_sergeant', 1, id), 2, id); eq(delta('br_sergeant_mtd', 1, 'cs'), 2); ok(!has('br_sergeant', 'cs'), 'la lanza de caballería solo si va montado');
  eq(delta('we_wild_riders', 5, 'sh'), 5); eq(delta('woc_chosen_knights', 5, 'fp'), 15); eq(optView(UNITS.woc_chosen_knights, ['fp']).arm, 'plate');
});
T('ciego-007', F + ':rh.txt:5706', 'Escaramuzadores Esqueleto: equipo base solo armas de mano (4 pts); UNA de arcos de guerra +1 / escudos +1', () => {
  for (const k of ['tk_skirmishers', 'tk_skirmishers_amb']) { eq(UNITS[k].ppm, 4); ok(!UNITS[k].ranged, 'sin arcos de serie'); eq(delta(k, 10, 'wb'), 10); eq(delta(k, 10, 'sh'), 10); ok(optView(UNITS[k], ['wb']).ranged.range === 24, 'arco de guerra 24"');
    const g = optList(k).filter((o) => ['wb', 'sh'].includes(o.id)); ok(g[0].group === g[1].group, 'una de las dos'); }
});
T('ciego-008', F + ':fof.txt:775,824,2278,2468,919', 'Armas de campeón: Veterano enano (pistola gratis / par +5), Sargento estatal (par +5 / Hochland +8 / repetición +5), Veterano pistolero (lanzagranadas +5 / repetición +5 / pistola de repetición gratis), Barbaférrea (par drakefuego +10 / drakogun +10 / bombas +15)', () => {
  const chk = (k, id, c) => { const o = optList(k).find((x) => x.id === id); ok(o && o.needChamp && o.cap === 1 && o.cnt, k + ':' + id); eq(o.cost, c, k + ':' + id); };
  for (const k of ['dw_quarrellers', 'dw_thunderers', 'dw_rangers']) { chk(k, 'vp', 0); chk(k, 'vb', 5); }
  for (const k of ['crossbowmen', 'handgunners']) { chk(k, 'sbp', 5); chk(k, 'shl', 8); chk(k, 'srh', 5); }
  chk('pistoliers', 'vgb', 5); chk('pistoliers', 'vrh', 5); chk('pistoliers', 'vrp', 0); chk('dw_ironbreakers', 'ibp', 10); chk('dw_ironbreakers', 'ibg', 10); chk('dw_ironbreakers', 'ibb', 15);
  const v = optView(UNITS.crossbowmen, ['shl']); ok(v.ranged.multi.some((m) => m.range === 36 && m.chW), 'el rifle largo lo lleva solo el campeón'); const i = optView(UNITS.dw_ironbreakers, ['ibg']); ok(i.ranged.multi.some((m) => m.range === 18 && m.s === 5), 'drakogun 18" F5');
});
T('ciego-009', F + ':rh.txt:4512', 'Cocatriz: vómito ácido +20 (Arma de aliento F3, Penetración −1) y Ataques envenenados +10, ambos opcionales', () => {
  eq(delta('bm_cockatrice', 1, 'av'), 20); eq(delta('bm_cockatrice', 1, 'pa'), 10); const v = optView(UNITS.bm_cockatrice, ['av']); ok(v.ranged.range === 18 && v.ranged2.breath && v.ranged2.s === 3 && v.ranged2.ap === 1, 'mirada + aliento'); ok(optView(UNITS.bm_cockatrice, ['pa']).sr.includes('poisoned'), 'envenenados'); ok(!UNITS.bm_cockatrice.sr.includes('poisoned'), 'no de serie');
});
T('ciego-010', F + ':fof.txt:5203,5298', 'Jinetes del Claro (Emboscadores +2, Disciplinados +2, Movimiento de reserva +1) y Vigías (Emboscadores +1, Vanguardia +1, Veteranos +1), por modelo, 0-1 unidad por 1.000 pts', () => {
  for (const [k, id, c, r] of [['we_glade_riders', 'amb', 2, 'ambush'], ['we_glade_riders', 'dr', 2, 'drilled'], ['we_glade_riders', 'rm', 1, 'reserveMove'], ['we_waywatchers', 'amb', 1, 'ambush'], ['we_waywatchers', 'vg', 1, 'vanguard'], ['we_waywatchers', 'vt', 1, 'veteran']]) {
    const o = optList(k).find((x) => x.id === id); ok(o && o.per1000, k + ':' + id); eq(delta(k, 5, id), 5 * c, k + ':' + id); ok(optView(UNITS[k], [id]).sr.includes(r), k + ':' + r); }
});
T('ciego-011', F + ':rh.txt:419,462,2014', 'Pintura de guerra: Salvación especial 6+ para el Jefe/Gran Jefe Orco con Frenesí (+5) y para los Chamanes Orcos (Frenesí gratis, +5); sin armadura', () => {
  for (const k of ['orc_warboss', 'orc_bigboss', 'orc_weirdboy', 'orc_weirdnob']) { const v = optView(UNITS[k], ['fz', 'wp']); eq(v.ward, 6, k + ' ward'); ok(v.sr.includes('warpaint') && v.sr.includes('frenzy'), k); }
  eq(delta('orc_weirdnob', 1, 'wp'), 5); eq(delta('orc_weirdnob', 1, 'fz'), 0); ok(optList('orc_weirdnob').find((o) => o.id === 'wp').req.includes('fz'), 'requiere Frenesí');
  for (const k of ['orc_warboss', 'orc_bigboss']) eq(optView(UNITS[k], ['fz', 'wp']).arm, 'none', 'sin armadura');
});
T('ciego-012', F + ':rh.txt:3869,5580', 'Gran Chamán Bray: Emboscadores +10 por unidad; Guardia de la Tumba: Disciplinados +1 por modelo (ambos 0-1 por 1.000 pts)', () => {
  eq(delta('bm_gbs', 1, 'amb'), 10); ok(optView(UNITS.bm_gbs, ['amb']).sr.includes('ambush')); ok(optList('bm_gbs').find((o) => o.id === 'amb').per1000, '0-1 por 1.000');
  for (const k of ['tk_guard', 'tk_guard_hb', 'tk_guard_ph']) { eq(delta(k, 10, 'dr'), 10, k); ok(optView(UNITS[k], ['dr']).sr.includes('drilled'), k); }
});
T('ciego-013', F + ':fof.txt:1114,1162;rh.txt:6299', 'Girocóptero y Girobombardero: cañón de vapor de serie; cañón de azufre +5 / ametralladora +10 por modelo en su lugar. Necroesfinge: aguijón venenoso opcional +5 (no de serie)', () => {
  ok(UNITS.dw_gyrobomber.ranged && UNITS.dw_gyrobomber.ranged.breath, 'el Girobombardero lleva cañón de vapor'); for (const k of ['dw_gyro', 'dw_gyrobomber']) { eq(delta(k, 2, 'bg'), 10, k); eq(delta(k, 2, 'cg'), 20, k); const g = optList(k).filter((o) => ['bg', 'cg'].includes(o.id)); ok(g[0].group === g[1].group, 'una de las dos');
    const b = optView(UNITS[k], ['bg']).ranged; ok(b.range === 18 && b.s === 5 && b.ap === 2 && b.shots === 'D3+1' && b.flaming, k + ' azufre'); const c = optView(UNITS[k], ['cg']).ranged; ok(c.range === 24 && c.s === 4 && c.shots === 'D6' && c.ab === 1, k + ' ametralladora'); }
  const n = UNITS.tk_necrosphinx; eq(delta('tk_necrosphinx', 1, 'es'), 5); ok(n.slots.length === 2 && optView(n, ['es']).slots.length === 3, 'el aguijón solo con la opción');
});
T('ciego-014', 'rules/new/aj_empire2.txt:1232', 'Guardia Teutogen: Guardianes del Templo +1 por modelo (0-1 unidad); repite los 1 naturales para impactar solo con la opción', () => {
  eq(delta('teutogen', 10, 'gt'), 10); ok(optList('teutogen').find((o) => o.id === 'gt').lim === 1, '0-1'); ok(optView(UNITS.teutogen, ['gt']).sr.includes('guardTemple')); ok(!UNITS.teutogen.sr.includes('guardTemple'), 'no de serie');
});
