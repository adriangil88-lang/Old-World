// Oráculo 21 (v1023) — AVERÍAS de máquinas de guerra: lee de los libros (1) cada «… Misfire Table» (D6 → resultado) y (2) cada nota de arma que dice qué tabla usa
// («This weapon uses the X Misfire table» / «loses a single Wound (instead of rolling on a Misfire table)»). Después DISPARA cada máquina del motor con el dado de
// Artillería forzado a «Misfire» y la tirada de la tabla forzada a 1-6, y compara lo que ocurre (destruida / pierde una Herida / no dispara este turno / ni la ronda
// siguiente / ni en toda la partida / rayo F6 aleatorio) con lo que dice el texto. La tabla MAP solo dice qué máquina del motor es cada arma del libro.
import fs from 'node:fs';
import { N, R, DATA, cur, put, game, U, dice, msgs, fac } from '../auto/behavior/lib3.mjs';
const RT = new URL('../../', import.meta.url).pathname;
const MUT = process.env.MUT || '';
const rd = (f) => fs.readFileSync(RT + f, 'utf8').split('\n');
const atomsOf = (t) => { // texto de una fila de tabla → átomos
  const a = new Set(); const x = t.replace(/\s+/g, ' ');
  if (/destroyed|removed from play/i.test(x)) a.add('DESTROY');
  if (/loses (one|a single) Wound|lose one Wound/i.test(x)) a.add('WOUND');
  if (/remainder of the game/i.test(x)) a.add('GAME');
  else if (/(cannot|can not) shoot[^.]*(next round|before the end of the next)/i.test(x)) a.add('NEXT');
  if (/(fails to shoot|does not shoot|not shoot) this turn|fails to shoot this turn/i.test(x)) a.add('THIS');
  if (/Strength of 6 in a random direction/i.test(x)) a.add('BOLT6');
  if (/Free at Last|Chomp|Blooood/i.test(x)) a.add('HELLTABLE');
  return a;
};
const parseTable = (L, nombre) => { // «<nombre> Misfire Table» seguido de «D6 Result» y filas «1 …», «2-4 …», «5-6 …»
  const i = L.findIndex((x, k) => new RegExp('^\\s*' + nombre + ' Misfire Table\\s*$', 'i').test(x.replace(/\s{3,}.*$/, '')) && /D6\s+Result/.test(L[k + 1] || '') );
  if (i < 0) return null; const rows = []; let cur_ = null;
  for (let k = i + 2; k < i + 30; k++) {
    const raw = L[k] || ''; const m = raw.match(/^\s*(\d)(?:-(\d))?\s+(.+)$/); const cut = (x) => x.trim().replace(/\s{4,}\S.*$/, '').trim();
    if (m) { cur_ = { lo: +m[1], hi: +(m[2] || m[1]), txt: cut(m[3]) }; rows.push(cur_); }
    else if (cur_ && /^\s{6,}\S/.test(raw)) cur_.txt += ' ' + cut(raw); else if (rows.length >= 3 && !raw.trim()) break;
  }
  const out = {}; for (const r of rows) for (let d = r.lo; d <= r.hi; d++) out[d] = atomsOf(r.txt); return Object.keys(out).length === 6 ? out : null;
};
const TABLAS = {};
const FILES = { core: 'core.txt', rh: 'rh.txt', skaven: 'new/leg_skaven.txt', ogres: 'new/leg_ogres.txt' };
TABLAS['Stone Thrower'] = parseTable(rd('core.txt'), 'Stone Thrower'); TABLAS['Black Powder'] = parseTable(rd('core.txt'), 'Black Powder');
TABLAS['Ironblaster'] = parseTable(rd(FILES.ogres), 'Ironblaster'); TABLAS['Scraplauncher'] = parseTable(rd(FILES.ogres), 'Scraplauncher Catapult');
TABLAS['Warp Lightning'] = parseTable(rd(FILES.skaven), 'Warp Lightning'); 
let fallos = 0, comps = 0; const abiertos = [];
for (const [k, v] of Object.entries(TABLAS)) if (!v) { fallos++; console.log('FALLO no se pudo leer la tabla ' + k); }
// arma del libro (archivo:línea de la nota) → máquinas del motor + tabla esperada («LOSE1» = «loses a single Wound instead of rolling on a Misfire table»)
const MAP = [
  ['core.txt', 7740, 'Black Powder', ['dw_cannon', 'great_cannon', 'dw_cannon_ff']], ['core.txt', 7819, 'Black Powder', ['dw_organ', 'rc_organ', 'dw_organ_ff']],
  ['core.txt', 7860, 'Black Powder', ['dw_flame', 'dw_flame_ff']], ['core.txt', 7663, 'Stone Thrower', ['dw_grudge', 'rock_lobber']],
  ['rh.txt', 4594, 'LOSE1', ['bm_cygor']], ['rh.txt', 6364, 'Stone Thrower', ['tk_catapult']],
  ['fof.txt', 2814, 'LOSE1', ['steam_tank']], ['fof.txt', 2942, 'Black Powder', ['helblaster']], ['fof.txt', 2987, 'Black Powder', ['helstorm']], ['fof.txt', 4090, 'Stone Thrower', ['br_trebuchet']],
  ['new/aj_chaos2.txt', 1546, 'LOSE1', ['woc_warpfire']], ['new/aj_dwarfs2.txt', 1374, 'Stone Thrower', ['dw_hewer']],
  ['new/cathay_aj.txt', 2300, 'Black Powder', ['ct_cannon', 'ct_cannon_ogre']], ['new/cathay_aj.txt', 2363, 'Black Powder', ['ct_rockets', 'ct_rockets_ogre']], ['new/cathay_aj.txt', 2376, 'Black Powder', ['ct_rockets', 'ct_rockets_ogre']],
  ['new/leg_chaosdwarfs.txt', 593, 'Black Powder', ['cd_rocket']], ['new/leg_chaosdwarfs.txt', 628, 'Black Powder', ['cd_mortar']],
  ['new/leg_daemons.txt', 308, 'LOSE1', ['dm_skullcannon']], ['new/leg_daemons.txt', 1040, 'LOSE1', ['dm_soulgrinder']],
  ['new/leg_ogres.txt', 548, 'Ironblaster', ['ok_ironblaster']], ['new/leg_ogres.txt', 587, 'Scraplauncher', ['ok_scraplauncher']],
  ['new/leg_skaven.txt', 366, 'Black Powder', ['sk_windmortar']], ['new/leg_skaven.txt', 376, 'Black Powder', ['sk_ratlinggun']], ['new/leg_skaven.txt', 386, 'Black Powder', ['sk_warpfire']],
  ['new/leg_skaven.txt', 812, 'Warp Lightning', ['sk_warplightning']], ['new/leg_skaven.txt', 847, 'Stone Thrower', ['sk_plagueclaw']],
  ['rh.txt', 3266, 'Hellcannon', ['woc_hellcannon']],
];
// 1) la nota del libro dice lo que el MAP afirma
const texto = {}; for (const [f, l, tab] of MAP) { const L = (texto[f] ||= rd(f)); const w = L.slice(l - 3, l + 6).join(' ').replace(/\s+/g, ' ');
  const ok = tab === 'LOSE1' ? /loses a single Wound/i.test(w) : new RegExp(tab.replace(/ /g, ' ') + ' Misfire table', 'i').test(w);
  if (!ok) { fallos++; console.log(`FALLO MAP ${f}:${l} no menciona «${tab}»: ${w.slice(0, 160)}`); } }
// 2) el motor
const ART6 = 6; // ART = [2,4,6,8,10,'M'] → tirada 6 = Avería
const observa = (id, k, dados) => {
  const u0 = DATA.UNITS[id]; const f = fac(id); const foeT = f === 'orcs' ? 'empire_knights' : 'orc_boyz'; const foeF = f === 'orcs' ? 'empire' : 'orcs';
  const s = game([{ type: id, models: Math.max(1, u0.min || 1) }], [{ type: foeT, models: 10 }], { f: [f, foeF], phase: 'shoot' });
  const a = put(U(s, id, 0), 36, 40), t = put(U(s, foeT, 1), 36 + 22, 40); a.ogreUsed = true; /* el Cargador ogro (repetir el dado de Artillería) se prueba en el oráculo 34; aquí solo la tabla de Averías */ cur(s); const w0 = a.wounds, m0 = a.models, d0 = a.mDmg || 0, turn = s.turn; dice(dados); const ev = [];
  try { R.resolveShot(s, a, t, ev, {}); } catch (e) { return { err: e.message.slice(0, 80) }; }
  const m = msgs(ev), r = new Set(); const dead = a.models <= 0;
  if (dead) r.add('DESTROY'); if (!dead && (a.wounds < w0 || (a.mDmg || 0) > d0)) r.add('WOUND');
  if (!dead && (a.disabledUntil >= turn + 1 || a.weaponOff === turn + 1)) r.add('NEXT'); if (a.weaponOff === 'game') r.add('GAME');
  if (!/dispara a /.test(m) && !dead) r.add('THIS'); if (/rayo \(F6\)|F6\).*aleatoria|direcci[óo]n aleatoria/i.test(m)) r.add('BOLT6');
  return { r, m: m.slice(0, 120) };
};
const norm = (set, tabla) => { const o = new Set(set); if (o.has('DESTROY')) { o.delete('THIS'); o.delete('NEXT'); o.delete('WOUND'); } if (o.has('GAME')) o.delete('NEXT'); return [...o].sort().join('+'); };
for (const [f, l, tab, ids] of MAP) for (const id of ids) {
  if (!DATA.UNITS[id]) { fallos++; console.log('FALLO sin unidad ' + id); continue; }
  if (tab === 'Hellcannon') { abiertos.push(`${id}: Tabla de averías del Cañón Infernal (rh.txt:3275-3283, «Free at Last!/Chomp!/Blooood!») y su Doomfire con dado de Artillería: no se compara aquí (el motor lo resuelve con «Furia enjaulada», no con el dado de Artillería)`); continue; }
  const organ = !!(DATA.UNITS[id].ranged?.organ);
  for (let k = 1; k <= 6; k++) {
    /* Helblaster: 3 dados (2 Averías → tabla); Helstorm: D3=1 cohete, la tabla se tira tras el disparo */ const dados = id === 'helblaster' ? [ART6, ART6, 2, k] : id === 'helstorm' ? [1, ART6, k] : organ ? [ART6, ART6, k] : [ART6, k]; const o = observa(id, k, dados); comps++;
    if (o.err) { fallos++; console.log(`FALLO ${id} k=${k}: ERROR ${o.err}`); continue; }
    let esp = tab === 'LOSE1' ? new Set(['WOUND', 'THIS']) : TABLAS[tab]?.[k]; if (!esp) continue;
    if (MUT === 'B' && tab === 'Ironblaster' && k === 2) esp = new Set(['THIS']); // mutación: celda cambiada
    if (MUT === 'A' && k === 3 && tab === 'Black Powder') esp = new Set(['THIS']); // mutación: celda cambiada
    if (id === 'helstorm') { esp = new Set([...esp].filter((x) => x !== 'THIS')); o.r.delete('THIS'); } // el cohete ya se disparó: «falla este turno» no aplica
    const e = norm(esp), g = norm(o.r);
    const ok = tab === 'LOSE1' ? ['WOUND+THIS', 'DESTROY', 'THIS+WOUND'].map((x) => x.split('+').sort().join('+')).includes(g) || g === 'THIS+WOUND' : e === g || (e.replace('THIS+', '') === g) || (g.includes('THIS') && e === g.replace('THIS+', '').replace('+THIS', ''));
    if (!ok) { fallos++; console.log(`FALLO ${id} [${f}:${l} ${tab}] tirada ${k}: libro ${e || '—'} · motor ${g || '—'} · «${o.m}»`); }
  }
}
const lim = [...new Set(abiertos)];
for (const x of lim) console.log('LÍMITE ABIERTO: ' + x);
console.log('LÍMITE ABIERTO: Burlok (aj_dwarfs2.txt:1059) y la Cañonada de vapor del Demonio de Hierro (leg_chaosdwarfs.txt:477, dos Averías = pierde una Herida) no se disparan aquí: solo se lee su nota; Warp Lightning compara el efecto (rayo F6) pero no la dirección aleatoria');
console.log(`Oráculo 21 (averías de máquinas): ${Object.values(TABLAS).filter(Boolean).length} tablas leídas del texto · ${MAP.length} notas de arma · ${comps} disparos forzados (máquina × tirada 1-6) · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
