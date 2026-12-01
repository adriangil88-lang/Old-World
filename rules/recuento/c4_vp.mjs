// v896 — C4 libro 2: Condes Vampiro (rules/new/leg_vampires.txt). Los perfiles, tipos de tropa, peanas y reglas se leen del TEXTO de la fuente (c4_vpparse.mjs) y se comparan con el motor real.
import { game, U, put, engage, fight, diceAll, dice, resetDice, pair, blows, msgs, R, DATA, UN, eff, chk, add, setBook, dU, dl, rl, eqr, statsRow, cost, mk, iss, has, optCost, optExists, bk, cur, by, withoutSr, join, resolve, caster, castThr, shotOf, mkFoe } from './c4_lib.mjs';
import { ruleCheck } from './c4_rules.mjs';
import { parse } from './c4_vpparse.mjs';
const T = 'txt';
const SRC = parse(); const rowOf = (name) => { for (const b of SRC) for (const r of b.rows) if (r.name === name) return { b, r }; return null; };
const RU = (s) => s.split(/,\s*(?![^()]*\))/).map((x) => x.trim()).filter(Boolean);
// [id, nombre en la fuente, reglas (si la lista de la fuente es compartida), AV, min, max (99 = N+)]
const V = [
  ['vc_count', 'Vampire Count', 'Dark Vitality, Flammable, Indomitable (2), Lore of Undeath, Necromantic Undead, Regeneration (5+)', 7, 1, 1], ['vc_thrall', 'Vampire Thrall', 'Banner of the Count, Dark Vitality, Flammable, Indomitable (1), Lore of Undeath, Necromantic Undead, Regeneration (5+)', 7, 1, 1],
  ['vc_necromancer', 'Master Necromancer', null, 7, 1, 1], ['vc_acolyte', 'Necromantic Acolyte', null, 7, 1, 1], ['vc_ghoulking', 'Strigoi Ghoul King', null, 7, 1, 1], ['vc_cairnwraith', 'Cairn Wraith', null, 7, 1, 1],
  ['vc_wightking', 'Wight King', 'Indomitable (1), Killing Blow, Necromantic Undead, Regeneration (5+)', 5, 1, 1], ['vc_wightlord', 'Wight Lord', 'Killing Blow, Necromantic Undead, Regeneration (6+), Wight Banner', 5, 1, 1], ['vc_banshee', 'Tomb Banshee', null, 7, 1, 1],
  ['vc_graveguard', 'Grave Guard', null, 4, 10, 99], ['vc_skeletons', 'Skeleton Warrior', null, 5, 10, 99], ['vc_zombies', 'Zombie', null, 7, 20, 40], ['vc_ghouls', 'Crypt Ghoul', null, 7, 10, 99], ['vc_horrors', 'Crypt Horror', null, 7, 3, 99],
  ['vc_batswarm', 'Bat Swarm', null, 7, 3, 99], ['vc_vargheists', 'Vargheist', null, 7, 3, 99], ['vc_fellbats', 'Fell Bat', null, 7, 3, 99], ['vc_spirithosts', 'Spirit Host', null, 7, 3, 6],
  ['vc_bloodknights', 'Blood Knight', null, 3, 5, 99], ['vc_blackknights', 'Black Knight', 'Cleaving Blow, Close Order, First Charge, Necromantic Undead, Regeneration (6+), Swiftstride', 4, 5, 99], ['vc_direwolves', 'Dire Wolf', null, 7, 5, 20], ['vc_hexwraith', 'Hexwraith', null, 7, 5, 10],
  ['vc_terrorgheist', 'Terrorgheist', null, 6, 1, 1], ['vc_varghulf', 'Varghulf', null, 6, 1, 1], ['vc_mortis', 'Mortis Engine', null, 4, 1, 1], ['vc_corpsecart', 'Corpse Cart', null, 4, 1, 1], ['vc_blackcoach', 'Black Coach', null, 3, 1, 1],
];
const TT = { 'Regular infantry (character)': 'char', 'Heavy infantry': 'heavyInf', 'Regular infantry': 'regInf', 'Monstrous infantry': 'monInf', 'Swarms': 'swarm', 'Heavy cavalry': 'heavyCav', 'War beasts': 'warBeasts', 'Light cavalry': 'lightCav', 'Heavy chariot': 'heavyChar', 'Heavy Chariot': 'heavyChar', 'Behemoth': 'behemoth', 'Monstrous creature': 'monCreature' };
const BASE = (s) => s.replace(' mm', '').split(' x ').map(Number);
export function units() {
  setBook('leg_vampires', 'VP');
  for (const [id, nm, rulesO, av, mn, mx] of V) {
    const f = rowOf(nm); if (!f) { add('DEFECTO_ABIERTO', 'leído', '', `no se encuentra «${nm}» en la fuente`); continue; }
    const { b, r } = f; const ln = r.line; const st = r.st.map((x) => (x === 0 ? 0 : x)); const pts = r.pts;
    const rules = RU(rulesO || b.f.rules);
    const fly = rules.map((x) => /^Fly \((\d+)\)$/.exec(x)).find(Boolean); if (fly) st[0] = +fly[1]; // el motor usa el Movimiento de Volar (X) como M
    const cav = /cavalry/.test(b.f['Troop Type']); if (cav && typeof st[7] === 'number') st[7] += 1; // el Ataque de la montura se suma al del jinete
    const chariot = /chariot/i.test(b.f['Troop Type']); const tt = TT[b.f['Troop Type']]; const base = BASE(b.f['Base Size']); const us = b.f['Unit Size'];
    if (chariot) chk(`${nm}: perfil del carro T${st[4]} H${st[5]} y F de impactos ${st[3]} (txt:${ln}); el valor sale de R.D de una partida real`, () => { const d = eff(id).d; return (d.T === st[4] && d.W === st[5] && d.impact?.S === st[3]) || `T${d.T} H${d.W} impacto F${d.impact?.S}`; }, dU(id));
    else chk(`${nm}: perfil M WS BS S T W I A Ld = ${st.map((x) => x ?? '·').join(' ')} (txt:${ln})${fly ? ' [M = Volar (X)]' : ''}; el valor sale de R.D de una partida real`, () => statsRow(id, st), dU(id));
    if (typeof pts === 'number') chk(`${nm}: coste al mínimo de ${mn} modelo(s) = ${pts} pts (txt:${ln})`, () => eqr(cost(id, mn), pts * (id === 'vc_zombies' ? 20 : id === 'vc_graveguard' || id === 'vc_skeletons' || id === 'vc_ghouls' ? 10 : id === 'vc_blackknights' || id === 'vc_bloodknights' || id === 'vc_direwolves' || id === 'vc_hexwraith' ? 5 : id === 'vc_horrors' || id === 'vc_vargheists' || id === 'vc_fellbats' || id === 'vc_batswarm' || id === 'vc_spirithosts' ? 3 : 1) + (id === 'vc_spirithosts' || id === 'vc_batswarm' ? 0 : 0), 'coste'), dU(id));
    chk(`${nm}: tipo de tropa ${b.f['Troop Type']}${id === 'vc_mortis' ? ' (solo montura de personaje, txt:770: el tipo efectivo es el de vc_necro_mortis)' : ''}`, () => eqr(id === 'vc_mortis' ? UN.vc_necro_mortis.tt : UN[id].tt, tt, 'tt'), dU(id));
    chk(`${nm}: peana ${base.join('x')} mm`, () => eqr([UN[id].baseW, UN[id].baseD], base, 'base'), dU(id));
    chk(`${nm}: tamaño de unidad ${us} (txt:${b.f['ln_Unit Size']})`, () => (mx === 99 ? (UN[id].min === mn && (UN[id].max || 0) >= 40 ? true : `min/max ${UN[id].min}/${UN[id].max}`) : eqr([UN[id].min || 1, UN[id].max || 1], [mn, mx], 'min/max')), dU(id));
    chk(`${nm}: armadura efectiva AV ${av}+`, () => { const e = eff(id); cur(e.s); return eqr(R.svOf(e.u), av, 'AV'); }, dU(id));
    for (const rr of rules) chk(`${nm}: regla especial «${rr}» (txt:${b.f.ln_rules})`, () => ruleCheck(id, rr), dU(id));
  }
}
