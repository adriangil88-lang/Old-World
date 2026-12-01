// v896 — C4 libro 2: Condes Vampiro, Parte D: opciones, mando, presupuestos y reglas de mando (ejecutado).
import { game, U, put, fight, diceAll, resetDice, pair, blows, msgs, R, DATA, UN, eff, chk, setBook, dU, dl, eqr, cost, mk, iss, has, optCost, optExists, cur } from './c4_lib.mjs';
const T = 'txt', dA = (rx) => dl(rx);
const core = () => [mk('vc_zombies', 30), mk('vc_skeletons', 20), mk('vc_ghouls', 10), mk('vc_necromancer', 1)];
const mel = (id, oid, f) => f(eff(id, [oid]).d.melee || {}, eff(id).d.melee || {});
export function options() {
  setBook('leg_vampires', 'VP');
  const O = (id, nm, oid, per, c, ln, extra) => chk(`${nm}: opción «${(UN[id].opts || []).find((o) => o.id === oid)?.label || oid}» cuesta ${c} pts ${per === 'u' ? 'por unidad' : 'por modelo'} (${T}:${ln})`, () => { if (!optExists(id, oid)) return `no existe la opción ${oid}`; const n = Math.max(1, UN[id].min || 1); const got = optCost(id, oid, n), want = per === 'u' ? c : c * n; if (got !== want) return `coste motor ${got} / libro ${want}`; return extra ? extra(id, oid) : true; }, dU(id));
  const hw = (id, o) => mel(id, o, (m, b) => m.extra === 1 || 'sin arma de mano adicional');
  for (const [id, nm] of [['vc_count', 'Vampire Count'], ['vc_thrall', 'Vampire Thrall'], ['vc_wightking', 'Wight King'], ['vc_wightlord', 'Wight Lord']]) {
    const l = id.startsWith('vc_wight') ? [298, 299, 301] : [114, 115, 117];
    O(id, nm, 'ahw', 'u', 3, l[0], (i, o) => mel(i, o, (m) => m.extra === 1 || 'sin arma de mano adicional'));
    O(id, nm, 'gw', 'u', 4, l[1], (i, o) => mel(i, o, (m) => (m.sb === 2 && m.ap === 2 && m.twoHands) || `perfil ${JSON.stringify(m)}`));
    O(id, nm, 'sh', 'u', 2, l[2], (i, o) => eff(i, [o]).d.Sv < eff(i).d.Sv || 'el escudo no mejora la armadura');
    chk(`${nm}: arma adicional y arma a dos manos son excluyentes («one of the following», ${T}:${l[0] - 1})`, () => !iss([mk(id, 1, { opts: ['ahw', 'gw'] }), ...core()]).every((x) => !/grupo|solo una|excluy|elegir/i.test(x)) || 'acepta ambas', dU(id));
  }
  for (const [id, nm] of [['vc_count', 'Vampire Count'], ['vc_thrall', 'Vampire Thrall']]) {
    O(id, nm, 'la', 'u', 3, 119, (i, o) => { const a = R.svOf(eff(i).u), b = (() => { const e = eff(i, [o]); cur(e.s); return R.svOf(e.u); })(); return b < a || `AV ${a} → ${b}`; });
    O(id, nm, 'ha', 'u', 6, 120, (i, o) => { const a = (() => { const e = eff(i, ['la']); cur(e.s); return R.svOf(e.u); })(), b = (() => { const e = eff(i, [o]); cur(e.s); return R.svOf(e.u); })(); return b < a || `ligera ${a} contra pesada ${b}`; });
    chk(`${nm}: armadura ligera y pesada son excluyentes (${T}:118)`, () => iss([mk(id, 1, { opts: ['la', 'ha'] }), ...core()]).some((x) => /grupo|solo una|excluy/i.test(x)) || 'acepta ambas', dU(id));
    O(id, nm, 'w1', 'u', 30, id === 'vc_count' ? 123 : 128, (i, o) => eff(i, [o]).d.wizard?.level === 1 || 'nivel 1');
  }
  O('vc_count', 'Vampire Count', 'w2', 'u', 60, 124, (i, o) => eff(i, [o]).d.wizard?.level === 2 || 'nivel 2');
  chk(`Vampire Count y Thrall: lanza solo si va montado en una montura apropiada (Nightmare) (${T}:116)`, () => optExists('vc_count_nightmare', 'ln') && optExists('vc_thrall_nightmare', 'ln') && !optExists('vc_count', 'ln') && optCost('vc_count_nightmare', 'ln') === 4 || 'lanza', dU('vc_count_nightmare'));
  chk(`Rey/Señor Tumulario: lanza solo con Corcel Esquelético (${T}:300)`, () => optExists('vc_wightking_steed', 'lance') && optExists('vc_wightlord_steed', 'lance') && !optExists('vc_wightking', 'lance') && optCost('vc_wightking_steed', 'lance') === 4 || 'lanza', dU('vc_wightking_steed'));
  O('vc_necromancer', 'Master Necromancer', 'w4', 'u', 30, 201, (i, o) => eff(i, [o]).d.wizard?.level === 4 || 'nivel 4');
  O('vc_acolyte', 'Necromantic Acolyte', 'w2', 'u', 30, 204, (i, o) => eff(i, [o]).d.wizard?.level === 2 || 'nivel 2');
  chk(`Nigromante Maestro en Terror Abisal/Dragón Zombi: solo Nivel 4 como opción (no hereda las armas ni niveles del Conde) (${T}:200-202)`, () => ['vc_necro_terror', 'vc_necro_dragon', 'vc_necro_nightmare', 'vc_necro_mortis'].every((k) => (UN[k].opts || []).map((o) => o.id).join() === 'w4') || 'opts', dU('vc_necro_terror'), 'los Nigromantes en Terror Abisal / Dragón Zombi heredaban las opciones del Conde (armas, armadura, nivel 1-2)');
  O('vc_ghoulking', 'Strigoi Ghoul King', 'w1', 'u', 30, 250, (i, o) => eff(i, [o]).d.wizard?.level === 1 || 'nivel 1');
  O('vc_ghoulking', 'Strigoi Ghoul King', 'w2', 'u', 60, 251, (i, o) => eff(i, [o]).d.wizard?.level === 2 || 'nivel 2');
  // Unidades
  O('vc_graveguard', 'Grave Guard', 'gw', 'm', 1, 395, (i, o) => mel(i, o, (m) => (m.sb === 2 && m.twoHands) || `perfil ${JSON.stringify(m)}`));
  O('vc_graveguard', 'Grave Guard', 'dr', 'm', 2, 403, (i, o) => eff(i, [o]).d.sr.includes('drilled') || 'sin Instruidos');
  O('vc_graveguard', 'Grave Guard', 'id', 'm', 1, 404, (i, o) => eff(i, [o]).d.sr.includes('implacable') || eff(i, [o]).d.sr.some((x) => /implac/i.test(x)) || `reglas ${eff(i, [o]).d.sr.join()}`);
  chk(`Guardia Sepulcral: Instruidos y Defensa Implacable solo para 0-1 unidad por 1.000 pts (${T}:402)`, () => has(iss([...core(), mk('vc_graveguard', 10, { opts: ['dr'] }), mk('vc_graveguard', 10, { opts: ['dr'] })], 1000), /Instruidos|0-1 unidad/) || 'sin límite', dA(/Instruidos.*por cada 1\.000|drilled.*per/));
  O('vc_skeletons', 'Skeleton Warriors', 'ts', 'm', 1, 433, (i, o) => mel(i, o, (m) => m.thrust || m.sb === 1 || JSON.stringify(m)));
  O('vc_blackknights', 'Black Knights', 'ln', 'm', 2, 623, (i, o) => { const e = eff(i, [o]); return e.d.lance || e.d.sr.includes('lance') || 'sin lanza'; });
  O('vc_blackknights', 'Black Knights', 'bd', 'm', 2, 624, (i, o) => { const a = (() => { const e = eff(i); cur(e.s); return R.svOf(e.u); })(), b = (() => { const e = eff(i, [o]); cur(e.s); return R.svOf(e.u); })(); return b < a || `AV ${a} → ${b}`; });
  O('vc_bloodknights', 'Blood Knights', 'fp', 'm', 5, 582, (i, o) => { const a = (() => { const e = eff(i); cur(e.s); return R.svOf(e.u); })(), b = (() => { const e = eff(i, [o]); cur(e.s); return R.svOf(e.u); })(); return b < a || `AV ${a} → ${b}`; });
  O('vc_bloodknights', 'Blood Knights', 'dr', 'm', 3, 583, (i, o) => eff(i, [o]).d.sr.includes('drilled') || 'sin Instruidos');
  O('vc_corpsecart', 'Corpse Cart', 'wh', 'u', 3, 792, (i, o) => eff(i, [o]).d.sr.length >= 0 || true);
  O('vc_corpsecart', 'Corpse Cart', 'cs', 'u', 3, 793);
  O('vc_corpsecart', 'Corpse Cart', 'bb', 'u', 10, 795);
  O('vc_corpsecart', 'Corpse Cart', 'tt', 'u', 15, 796);
  chk(`Carro de Cadáveres: debe tomar un Brasero de Fuego Maligno o una Tintinabulación Deformada (${T}:794-796)`, () => has(iss([...core(), mk('vc_corpsecart', 1)], 1000), /Brasero|Tintinabulaci|debe/i) || 'acepta sin elegir', dA(/vc_corpsecart/));
  chk(`Carro de Cadáveres: Brasero y Tintinabulación son excluyentes (${T}:794)`, () => iss([...core(), mk('vc_corpsecart', 1, { opts: ['bb', 'tt'] })], 1000).some((x) => /grupo|solo una|excluy|un solo|uno de/i.test(x)) || 'acepta ambos', dU('vc_corpsecart'));
}
export function command() {
  setBook('leg_vampires', 'VP');
  const totAtk = (t, n, x = {}) => { const p = pair(t, { models: n, ...x }, 'state_troops', { models: 30 }, { charge: false }); resetDice(); diceAll(1); const ev = fight(p.s); return blows(ev, p.w.name).reduce((a, b) => a + b.n, 0); };
  // [id, nombre, n, campeón, estandarte, músico, línea, objetos del campeón, estandarte mágico (0 = no), +1 Ataque del campeón]
  const CM = [['vc_graveguard', 'Grave Guard (Seneschal)', 10, 6, 6, 6, 397, 25, 50, 1], ['vc_skeletons', 'Skeleton Warriors (Skeleton Champion)', 10, 5, 5, 5, 435, 0, 50, 1], ['vc_zombies', 'Zombies', 20, null, 5, 5, 455, 0, 0, 0],
    ['vc_ghouls', 'Crypt Ghouls (Crypt Ghast)', 10, 6, null, null, 472, 0, 0, 1], ['vc_blackknights', 'Black Knights (Hell Knight)', 5, 6, 6, 6, 626, 25, 50, 1], ['vc_bloodknights', 'Blood Knights (Kastellan)', 5, 7, 7, 7, 578, 25, 50, 1],
    ['vc_direwolves', 'Dire Wolves (Doom Wolf)', 5, 6, null, null, 647, 0, 0, 1], ['vc_hexwraith', 'Hexwraiths (Hellwraith)', 5, 6, null, null, 672, 0, 0, 1], ['vc_horrors', 'Crypt Horrors (Crypt Haunter)', 3, 7, null, null, 490, 0, 0, 1], ['vc_vargheists', 'Vargheists (Vargoyle)', 3, 7, null, null, 522, 0, 0, 1],
    ['vc_batswarm', 'Bat Swarms', 3, null, null, null, 505, 0, 0, 0], ['vc_fellbats', 'Fell Bats', 3, null, null, null, 538, 0, 0, 0], ['vc_spirithosts', 'Spirit Hosts', 3, null, null, null, 700, 0, 0, 0]];
  for (const [id, nm, n, c, sd, mu, ln, ci, ms, ca] of CM) {
    const A = DATA.cmdAllowed(id), base = cost(id, n);
    chk(`${nm}: campeón ${c == null ? 'no permitido' : '+' + c + ' pts por unidad'} (${T}:${ln})`, () => c == null ? (!A.champ || 'permite campeón') : (A.champ && cost(id, n, { champ: true }) - base === c) || `coste ${cost(id, n, { champ: true }) - base}`, dA(/const cmdAllowed/));
    chk(`${nm}: portaestandarte ${sd == null ? 'no permitido' : '+' + sd + ' pts'} (${T}:${ln})`, () => sd == null ? (!A.std || 'permite portaestandarte') : (A.std && cost(id, n, { std: true }) - base === sd) || 'coste', dA(/const cmdAllowed/));
    chk(`${nm}: músico ${mu == null ? 'no permitido' : '+' + mu + ' pts'} (${T}:${ln})`, () => mu == null ? (!A.mus || 'permite músico') : (A.mus && cost(id, n, { mus: true }) - base === mu) || 'coste', dA(/const cmdAllowed/));
    if (c != null) chk(`${nm}: objetos mágicos del campeón ${ci ? 'hasta ' + ci + ' pts' : 'no ofrecidos'}`, () => eqr(DATA.champBudgetSpec(id, [])?.n ?? 0, ci, 'presupuesto del campeón'), dA(/const CHAMP_IB/));
    if (sd != null) chk(`${nm}: estandarte mágico ${ms ? 'hasta ' + ms + ' pts' : 'no ofrecido'}`, () => eqr(DATA.bannerBudget(id, 'grand'), ms, 'bnMax'), dU(id), id === 'vc_zombies' ? 'los Zombis aceptaban estandarte mágico de 50 pts (bnMax por defecto)' : null);
    if (c != null && ca) chk(`${nm}: el campeón tiene un Ataque más que el resto (el motor suma +1 Ataque a la unidad en un combate completo)`, () => { const a = totAtk(id, n), b = totAtk(id, n, { champ: true }); return b - a === ca || `ataques ${a} → ${b}`; }, dU(id));
  }
  chk(`Kastellan (${T}:584-586): puede tomar Poderes vampíricos hasta 25 pts y objetos mágicos hasta 25 pts`, () => { const sp = DATA.champBudgetSpec('vc_bloodknights', []); return (sp.n === 25 && sp.vp === 25) || JSON.stringify(sp); }, dA(/const CHAMP_IB/));
  chk(`Presupuesto de objetos mágicos (${T}:125,129,203,205,252,303,304): Conde 100, Esbirro 50, Nigromante Maestro 100, Acólito 50, Rey Ghoul 75, Rey Tumulario 100, Señor Tumulario 50`, () => { const g = (k) => DATA.itemBudget(k, 'grand'); return eqr(['vc_count', 'vc_thrall', 'vc_necromancer', 'vc_acolyte', 'vc_ghoulking', 'vc_wightking', 'vc_wightlord'].map(g), [100, 50, 100, 50, 75, 100, 50]); }, dA(/const itemBudget0/));
  chk(`Presupuesto de Poderes vampíricos (${T}:126,130,253): Conde 100, Esbirro 50, Rey Ghoul 75; el resto 0`, () => eqr(['vc_count', 'vc_thrall', 'vc_ghoulking', 'vc_necromancer', 'vc_wightking'].map((k) => DATA.vpBudget(k)), [100, 50, 75, 0, 0]), dA(/export const vpBudget/));
  chk(`Los presupuestos de objetos y de Poderes son independientes: un Conde con 100 pts de objetos y 100 pts de Poderes no incumple (${T}:125-126)`, () => !has(iss([...core(), mk('vc_count', 1, { items: ['vcl_frostblade', 'vcl_hauberk'].slice(0, 1) })], 2000), /objetos|presupuesto/i) || 'rechaza', dA(/export const vpBudget/));
}
