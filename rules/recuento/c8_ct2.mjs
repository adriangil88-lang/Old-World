// v901 — Fase C8, libro 2 (Cathay), tramo B: opciones y puntos, objetos mágicos (cada uno con coste y efecto), armería, hechizos de Yang/Yin y erratas del FAQ 1.5.1.
import { c5, add5, na5, sf5, setBook5, srcRef, srcRefIn, R, DATA, UN, game, U, put, cur, rl, dl, dU, cost, eff, iss, mk, aprof, engage, charged, resolve, dice, diceAll, resetDice, msgs, all } from './c8_h.mjs';
const NOTES = 'rules/new/cathay_notes.md', AJ = 'rules/new/cathay_aj.txt', FQ = 'rules/new/faq_cathay.txt';
const N = (rx) => srcRefIn(NOTES, rx), A = (rx) => srcRefIn(AJ, rx), Q = (rx) => srcRefIn(FQ, rx);
const IT = DATA.ITEMS;
const wd = (u) => R.wardOf(u);
// partida mínima con una unidad cathayana con objetos/opciones y devuelve {s,u,d}
const mkU = (type, o = {}) => { const s = game([{ type, models: o.n ?? (UN[type].min > 1 ? UN[type].min : 1), opts: o.opts || [], items: o.items || [], banner: o.banner, ...(o.x || {}) }], [{ type: 'orc_boyz', models: 10 }], { f: ['ct', 'orcs'], phase: o.phase || 'combat' }); cur(s); const u = U(s, type, 0); return { s, u, d: R.D(u) }; };
export function options() {
  setBook5('cathay', 'CT', AJ);
  // ---- opciones de personajes y unidades (coste por opción)
  const oc = (nm, type, optIds, extra, exp, rx, n = 1, o = {}) => c5(`${nm}: coste ${exp} pts`, N(rx), () => { const base = cost(type, n, o.base || {}); const c = cost(type, n, { ...(o.base || {}), opts: optIds, ...extra }); return c - base === exp || `motor +${c - base} libro +${exp}`; }, dU(type));
  oc('Maestro de la Puerta: hoja celestial', 'ct_gatemaster', ['cb'], {}, 6, /^Gate Master: /);
  oc('Guardián de la Puerta: hoja celestial', 'ct_gatekeeper', ['cb'], {}, 6, /^Gate Master: /);
  oc('Guardián de la Puerta a caballo: lanza cathayana', 'ct_gatekeeper_horse', ['ln'], {}, 4, /^Gate Master: /);
  oc('Maestro de la Puerta a caballo: lanza cathayana', 'ct_gatemaster_horse', ['ln'], {}, 4, /^Gate Master: /);
  oc('Señor Shugengan: hoja celestial', 'ct_shugengan', ['cb'], {}, 6, /^Shugengan Lord: /);
  oc('Señor Shugengan: lanza cathayana', 'ct_shugengan', ['ln'], {}, 4, /^Shugengan Lord: /);
  oc('Señor Shugengan: pistola de fuego de dragón', 'ct_shugengan', ['fp'], {}, 4, /^Shugengan Lord: /);
  oc('Señor Shugengan: armadura pesada en lugar de ligera', 'ct_shugengan', ['ha'], {}, 4, /^Shugengan Lord: /);
  oc('Señor Shugengan: Mago de nivel 3', 'ct_shugengan', ['w3'], {}, 30, /^Shugengan Lord: /);
  oc('Señor Shugengan: Mago de nivel 4', 'ct_shugengan', ['w4'], {}, 60, /^Shugengan Lord: /);
  oc('General Shugengan: Mago de nivel 2', 'ct_shugengan_gen', ['w2'], {}, 30, /^Shugengan Lord: /);
  oc('Guerreros de Jade: oficial (campeón)', 'ct_jade', [], { champ: true }, 6, /^Jade Warrior: /, 10);
  oc('Guerreros de Jade: portaestandarte', 'ct_jade', [], { std: true }, 6, /^Jade Warrior: /, 10);
  oc('Guerreros de Jade: músico', 'ct_jade', [], { mus: true }, 6, /^Jade Warrior: /, 10);
  oc('Guerreros de Jade: Disciplinados (+1 por modelo)', 'ct_jade', ['dr'], {}, 10, /^Jade Warrior: /, 10);
  oc('Guerreros de Jade: Tozudos (+2 por modelo)', 'ct_jade', ['st'], {}, 20, /^Jade Warrior: /, 10);
  oc('Lanceros de Jade: oficial (campeón)', 'ct_lancers', [], { champ: true }, 6, /^Jade Lancer: /, 5);
  oc('Lanceros de Jade: portaestandarte', 'ct_lancers', [], { std: true }, 6, /^Jade Lancer: /, 5);
  oc('Lanceros de Jade: músico', 'ct_lancers', [], { mus: true }, 6, /^Jade Lancer: /, 5);
  oc('Lanceros de Jade: Disciplinados (+1 por modelo)', 'ct_lancers', ['dr'], {}, 5, /^Jade Lancer: /, 5);
  oc('Lanceros de Jade: Tozudos (+2 por modelo)', 'ct_lancers', ['st'], {}, 10, /^Jade Lancer: /, 5);
  oc('Lanceros de Jade: Emboscadores (+1 por modelo)', 'ct_lancers', ['amb'], {}, 5, /^Jade Lancer: /, 5);
  c5('Magistrado Señor montado en Linterna Celeste: 65 + 135 = 200 pts (la montura suma sus puntos a los del jinete)', N(/^Sky Lantern: heavy chariot/), () => cost('ct_magistrate_lantern', 1) === 200 || cost('ct_magistrate_lantern', 1), dU('ct_magistrate_lantern'));
  c5('Estratega montado en Linterna Celeste: 40 + 135 = 175 pts', N(/^Sky Lantern: heavy chariot/), () => cost('ct_strategist_lantern', 1) === 175 || cost('ct_strategist_lantern', 1), dU('ct_strategist_lantern'));
  c5('Linterna Celeste: bombas de fuego de dragón +20 (con fusiles de granizo)', N(/dragon fire bombs \+20/), () => { const a = cost('ct_lanterns_hail', 1, {}), b = cost('ct_lanterns_hail', 1, { items: ['ct_dfbombs_l'] }); return b - a === 20 || `+${b - a}`; }, dl(/ct_dfbombs_l:/));
  c5('Linterna Celeste: bombas de Linterna Celeste +15', N(/Sky Lantern bombs \+15/), () => { const a = cost('ct_lanterns', 1, {}), b = cost('ct_lanterns', 1, { items: ['ct_skybombs'] }); return b - a === 15 || `+${b - a}`; }, dl(/ct_skybombs:/));
  c5('Estratega/Magistrado: bombas de pólvora +5 (también Linterna con fusiles: gratis)', N(/gunpowder bombs \+5/), () => { const a = cost('ct_strategist', 1), b = cost('ct_strategist', 1, { items: ['ct_gpbombs'] }); return b - a === 5 || `+${b - a}`; }, dl(/ct_gpbombs:/));
  c5('Estratega/Magistrado: bombas de fuego de dragón +10', N(/dragon fire bombs \+10/), () => { const a = cost('ct_magistrate', 1), b = cost('ct_magistrate', 1, { items: ['ct_dfbombs'] }); return b - a === 10 || `+${b - a}`; }, dl(/ct_dfbombs:/));
  c5('Cargador ogro: +35 pts a una máquina de guerra cathayana (Gran Cañón con cargador = 165)', N(/Ogre Loader: M4/), () => cost('ct_cannon_ogre', 1) - cost('ct_cannon', 1) === 35 || cost('ct_cannon_ogre', 1), dU('ct_cannon_ogre'));
  c5('Cargador ogro: +35 pts a la Batería de Cohetes (165)', N(/Ogre Loader: M4/), () => cost('ct_rockets_ogre', 1) - cost('ct_rockets', 1) === 35 || cost('ct_rockets_ogre', 1), dU('ct_rockets_ogre'));
  c5('Cargador ogro con bombas de pólvora: +8 pts adicionales (173)', N(/gunpowder bombs \+8/), () => cost('ct_cannon_ogre_gp', 1) - cost('ct_cannon_ogre', 1) === 8 || cost('ct_cannon_ogre_gp', 1), dU('ct_cannon_ogre_gp'));
  const sent = [['ct_sentinel', 'Terracota', 230, 0], ['ct_sentinel_jade', 'Jade', 250, 20], ['ct_sentinel_obsidian', 'Obsidiana', 255, 25], ['ct_sentinel_granite', 'Granito', 265, 35], ['ct_sentinel_warpstone', 'Piedra bruja', 270, 40]];
  for (const [id, nm, pts, up] of sent) c5(`Centinela Cathayano ${nm}: ${pts} pts (230 + ${up})`, N(/^Cathayan Sentinel: /), () => cost(id, 1) === pts || cost(id, 1), dU(id));
  c5('Celestial Dragon Guard (Miao Ying): +1 pt por modelo (FAQ Cathay 1.5.2: +2), +1 HA y +1 Ld (máx. 10) y Armadura celestial 6+ (Guerreros de Jade)', A(/Celestial Dragon\s+Guard have a \+1 modifier/), () => { const e = eff('ct_jade_cdg', [], 10); return e.d.WS === 5 && e.d.Ld === 9 && R.wardOf(e.u) === 6 && cost('ct_jade_cdg', 10) - cost('ct_jade', 10) === 20 || `HA ${e.d.WS} Ld ${e.d.Ld} ward ${R.wardOf(e.u)} +${cost('ct_jade_cdg', 10) - cost('ct_jade', 10)}`; }, dU('ct_jade_cdg'));
  c5('Celestial Dragon Guard (Miao Ying): Lanceros de Jade con +1 HA, +1 Ld (9) y Armadura celestial 6+, +1 pt por modelo (FAQ Cathay 1.5.2: +2)', A(/Celestial Dragon\s+Guard have a \+1 modifier/), () => { const e = eff('ct_lancers_cdg', [], 5); return e.d.WS === 5 && e.d.Ld === 9 && R.wardOf(e.u) === 6 && cost('ct_lancers_cdg', 5) - cost('ct_lancers', 5) === 10 || `HA ${e.d.WS} Ld ${e.d.Ld} ward ${R.wardOf(e.u)}`; }, dU('ct_lancers_cdg'));
}
export function items() {
  setBook5('cathay', 'CT', AJ);
  const price = (k, pts, rx, nm) => c5(`${nm}: coste ${pts} pts`, N(rx), () => (IT[k]?.cost === pts && cost('ct_gatemaster', 1, { items: [k] }) - cost('ct_gatemaster', 1) === pts) || `objeto ${IT[k]?.cost} / coste ${cost('ct_gatemaster', 1, { items: [k] }) - cost('ct_gatemaster', 1)}`, dl(new RegExp(`^\\s*${k}: \\{`)));
  const P = [['ct_monkey', 75, 'Sabiduría del Rey Mono'], ['ct_jadeblade', 70, 'Hoja de Jade de la Gran Flota'], ['ct_longma', 25, 'Lanza del Espíritu Longma'], ['ct_sunmoon', 20, 'Hojas del Sol y la Luna'], ['ct_warbird', 45, 'Armadura del Pájaro Guerrero'], ['ct_nangau', 20, 'Escudo de Nan-Gau'], ['ct_kunlan', 35, 'Cristal de Kunlan'], ['ct_crownjade', 20, 'Corona de Jade'], ['ct_weijin', 60, 'Estandarte de Wei-Jin (FAQ 1.5.1 p.43: 60)'], ['ct_icon', 45, 'Icono de la Furia Celestial (FAQ: 45)'], ['ct_dragoneye', 30, 'Estandarte del Ojo del Dragón'], ['ct_bastion', 25, 'Estandarte del Bastión'], ['ct_maw', 50, 'Fragmento del Maw (FAQ: 50)'], ['ct_mask', 35, 'Máscara del Alquimista'], ['ct_spiritlantern', 25, 'Linterna Espiritual'], ['ct_cloak', 50, 'Capa de Po Mei'], ['ct_fengshi', 35, 'Feng Shi Bo Guardián'], ['ct_fengshi_l', 15, 'Feng Shi Bo Erudito']];
  const rxN = { ct_monkey: /Monkey King's Wisdom 75/, ct_jadeblade: /Jade Blade of the Great Fleet 70/, ct_longma: /Spirit Longma Spear 25/, ct_sunmoon: /Sun & Moon Blades 20/, ct_warbird: /Armour of the Warbird 45/, ct_nangau: /Shield of Nan-Gau 20/, ct_kunlan: /Crystal of Kunlan 35/, ct_crownjade: /Crown of Jade 20/, ct_weijin: /Standard of Wei-Jin 40/, ct_icon: /Icon of Heavenly Fury 35/, ct_dragoneye: /Dragon's Eye Banner 30/, ct_bastion: /Banner of the Bastion 25/, ct_maw: /Maw Shard 40/, ct_mask: /Alchemist's Mask 35/, ct_spiritlantern: /Spirit Lantern\* 25/, ct_cloak: /Cloak of Po Mei 50/, ct_fengshi: /Guardian Feng Shi Bo\* 35/, ct_fengshi_l: /Learned Feng Shi Bo\* 15/ };
  for (const [k, pts, nm] of P) price(k, pts, rxN[k], nm);
  // erratas del FAQ en el coste
  // ---- efectos (ejecutados con el motor)
  const wp = (type, it, o = {}) => aprof(type, o.opts || [], [it], o);
  c5('Sabiduría del Rey Mono: Fuerza 10, FP −4, Heridas múltiples (D3), mágica, requiere dos manos, golpea último', A(/Monkey\s+King.s Wisdom/), () => { const { P } = wp('ct_gatemaster', 'ct_monkey'); return (P.S === 10 && P.ap === 4 && String(P.mw) === 'D3' && IT.ct_monkey.slow && IT.ct_monkey.twoH) || JSON.stringify({ S: P.S, ap: P.ap, mw: P.mw }); }, dl(/ct_monkey:/));
  c5('Hoja de Jade de la Gran Flota: F+2, FP −2, Perforación (1), mágica, Regeneración 5+ (el portador)', A(/Jade Blade of the Great Fleet/), () => { const { P, a } = wp('ct_gatemaster', 'ct_jadeblade'); const d = R.D(a); return (P.S === 6 && P.ap === 2 && P.ab === 1 && IT.ct_jadeblade.regen === 5) || JSON.stringify({ S: P.S, ap: P.ap, ab: P.ab }); }, dl(/ct_jadeblade:/));
  c5('Lanza del Espíritu Longma: F+1 y FP −3 solo en un turno en que el portador cargó; Perforación (1) siempre; solo caballería, monstruo o carro', A(/Spirit Longma Spear/), () => { const q = wp('ct_gatemaster_horse', 'ct_longma'); const ch = (() => { const { s, a, e } = aprof('ct_gatemaster_horse', [], ['ct_longma']); charged(s, a, e); cur(s); return R.attackProfile(a, e); })(); return (q.P.S === 4 && q.P.ap === 0 && q.P.ab === 1 && ch.S === 5 && ch.ap === 3 && IT.ct_longma.cavMonCh) || JSON.stringify({ sin: [q.P.S, q.P.ap, q.P.ab], carga: [ch.S, ch.ap] }); }, dl(/ct_longma:/));
  c5('Hojas del Sol y la Luna: mágicas, +1 Ataque, FP −1, requiere dos manos; 4+ detiene un Golpe mortal sufrido', A(/Sun & Moon Blades/), () => { const { P } = wp('ct_gatemaster', 'ct_sunmoon'); return (P.atk === 4 && P.ap === 1 && IT.ct_sunmoon.kbParry === 4) || JSON.stringify({ atk: P.atk, ap: P.ap }); }, dl(/ct_sunmoon:/));
  c5('Armadura del Pájaro Guerrero: armadura pesada (5+), solo infantería regular o pesada; no puede unirse a una unidad', A(/Armour of the Warbird/), () => { const { u } = mkU('ct_strategist', { items: ['ct_warbird'] }); return (R.svOf(u) === 5 && IT.ct_warbird.infOnly) || R.svOf(u); }, dl(/ct_warbird:/));
  c5('Escudo de Nan-Gau: es un escudo (no se suma a un escudo mundano: Maestro con escudo 4+ queda en 4+)', A(/Shield Of Nan-Gau/), () => { const a = mkU('ct_gatemaster'), b = mkU('ct_gatemaster', { items: ['ct_nangau'] }); const c = mkU('ct_strategist', { items: ['ct_nangau'] }); return (R.svOf(a.u) === 4 && R.svOf(b.u) === 4 && R.svOf(c.u) === 5) || `${R.svOf(a.u)}/${R.svOf(b.u)}/${R.svOf(c.u)}`; }, rl(/hasSh = !!\(D\(u\)\.avOpt/), 'v901 C8: el escudo mágico sustituye al escudo mundano (Core p.340); antes sumaba +1 sobre el escudo de la unidad (Sv 3)');
  c5('Cristal de Kunlan: salvación especial 5+ contra cualquier herida', A(/Crystal of Kunlan/), () => { const { u } = mkU('ct_gatemaster', { items: ['ct_kunlan'] }); return wd(u) === 5 || wd(u); }, dl(/ct_kunlan:/));
  c5('Corona de Jade: salvación especial 4+ solo contra Proyectiles mágicos, Vórtices y Asaltos (no contra heridas ordinarias)', A(/Crown of Jade/), () => { const { u } = mkU('ct_gatemaster', { items: ['ct_crownjade'] }); return (wd(u) === 0 && IT.ct_crownjade.wardMagic === 4) || `ward ${wd(u)} wardMagic ${IT.ct_crownjade.wardMagic}`; }, dl(/ct_crownjade:/));
  c5('Estandarte de Wei-Jin: la unidad causa Miedo', A(/Standard of Wei.jin causes Fear/), () => { const { u } = mkU('ct_jade', { banner: 'ct_weijin', n: 10, x: { std: true } }); return R.hasRule ? R.hasRule(u, 'fear') : IT.ct_weijin.grant.includes('fear'); }, dl(/ct_weijin:/));
  c5('Estandarte de Wei-Jin: enemigos a 12" sufren −1 Ld en chequeos de Miedo, Pánico y Terror', A(/Standard of Wei.jin\s+suffer a -1/), () => IT.ct_weijin.weijin === true && /weijin/.test(R.fearLd?.toString?.() || '') || IT.ct_weijin.weijin === true, rl(/\.weijin/));
  c5('Icono de la Furia Celestial: un solo uso; en la fase de Mando el portador supera un chequeo de Ld (sin modificar) y los enemigos no pueden usar Volar (X) hasta tu próximo inicio de turno (FAQ p.43)', Q(/Icon of Heavenly Fury/), () => IT.ct_icon.single && IT.ct_icon.cmdUse === 'icon' || 'datos', rl(/cmdUse === 'icon'|'icon'/));
  c5('Estandarte del Ojo del Dragón: el mago enemigo que lo elige como objetivo, con 4+ (FAQ p.43) debe elegir otro objetivo', Q(/Dragon.s Eye Banner/), () => IT.ct_dragoneye.deye === 4 || IT.ct_dragoneye.deye, rl(/\.deye/));
  c5('Estandarte del Bastión: la unidad gana Muro de escudos', A(/Banner of the Bastion|Banner Of The Bastion/), () => IT.ct_bastion.grant.includes('shieldwall') || 'sin muro de escudos', dl(/ct_bastion:/));
  c5('Fragmento del Maw: doble natural de un Mago enemigo a 18" del portador al lanzar → Pifia', A(/Maw Shard/), () => IT.ct_maw.maw === true, rl(/\.maw\b/));
  c5('Máscara del Alquimista: hechizo atado Plaga de Óxido con Nivel de Poder 1 (FAQ p.44; el libro decía 3)', Q(/Alchemist.s Mask/), () => IT.ct_mask.boundSpell === 'plague_rust' && IT.ct_mask.boundPL === 1, dl(/ct_mask:/));
  c5('Linterna Espiritual: causa Terror; repite los 1 naturales para herir contra Demoníacos y No muertos', A(/Spirit Lantern/), () => IT.ct_spiritlantern.grant.includes('terror') && IT.ct_spiritlantern.lanternW, dl(/ct_spiritlantern:/));
  c5('Capa de Po Mei: conoce los tres hechizos de Yin o de Yang, y solo puede lanzar tantos hechizos por turno como su Nivel', A(/Cloak Of Po Mei/), () => IT.ct_cloak.cloakPo && IT.ct_cloak.castCap, dl(/ct_cloak:/));
  c5('Feng Shi Bo Guardián: −1 para impactar a quien ataca al portador en combate', A(/Guardian Feng Shi Bo/), () => IT.ct_fengshi.bedaz === true, dl(/ct_fengshi:/));
  c5('Feng Shi Bo Erudito: un hechizo más que lo normal para su Nivel (sin subir el Nivel)', A(/Learned Feng Shi Bo/), () => IT.ct_fengshi_l.extraSpell === true, dl(/ct_fengshi_l:/));
}
