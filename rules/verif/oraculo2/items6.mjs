// Oráculo 2 (v954) — las 44 armas cuya tabla «R S AP Special Rules» el OCR no deja leer a items3: expectativas TRANSCRITAS A MANO del
// texto inglés (cada entrada lleva el regex de su frase en el libro, que debe localizarse en el bloque fuente) frente al perfil del motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
import { R, DATA } from '../auto/behavior/engine.mjs';
import { wearItem } from '../auto/behavior/tests/_items.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { locate, block, SRC_FILES, prefFiles, itemLine } = L;
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const ck = (cond, m) => { n++; if (!cond) bad(m); };
// src: frase(s) del libro inglés que deben aparecer en el bloque; m: melee {dS, ap, dA, dW, flags}; r: disparo {range,s,ap,ab,dmg,...}
const T = {
  r_smiting: { src: /Multiple Wounds \(D6\)/i, m: { mw: 'D6' } },
  r_skalf: { src: /to Wound.*2\+|always.*2\+|2\+/i, m: { wnd: 2 } },
  r_alaric: { src: /armour save/i, m: { noArm: true } },
  r_dslaying: { src: /Behemoth/i, m: { wndVs: ['we_lord_dragon', 2] } },
  r_grudge: { src: /re-roll a single roll To Hit of a natural 1/i, m: { grudge: 1 } },
  r_might: { src: /\+1 modifier to their Strength/i, m: { dS: 1 } },
  r_fury: { src: /\+1 modifier to their Attacks/i, m: { dA: 1 } },
  r_striking: { src: /\+1 modifier to their Weapon Skill/i, m: { dW: 1 } },
  r_cleaving: { src: /Armour Piercing characteristic is improved by 1/i, m: { ap: 1 } },
  r_fire: { src: /Flaming Attacks/i, m: { flaming: true } },
  r_speed: { src: /\+1 modifier to their\s+Initiative/i, m: { dI: 1 } },
  woc_daemonsword: { src: /Combat\s+S\+D3\s+-2/i, m: { dS: [1, 3], ap: 2, dA: [1, 3], dsw1: true } },
  dml_aether: { src: /rmour saves are permitted/i, m: { noArm: true, noWard: false, noRegen: false } },
  del_ruin: { src: /No armou?r, Ward or Regeneration/i, m: { noArm: true, noWard: true, noRegen: true } },
  lml_tzunki: { src: /Combat\s+S\+1/i, m: { dS: 1, noArm: true, noWard: true, noRegen: false } },
  skl_fell: { src: /S\+3/i, m: { dS: 3, mw: 'D3', noArm: true, noWard: true, noRegen: true } },
  aj_cackling: { src: /Extra Attacks \(\+D6\)/i, m: { dS: 1, ap: 1, dA: [1, 6] } },
  ct_monkey: { cat: [/The Monkey King.s Wisdom \.\./, /Combat 10 -4.*Magical Attacks, Multiple Wounds \(D3\).*Requires Two Hands, Strike Last/, 10], m: { S: 10, ap: 4, mw: 'D3' } },
  ct_jadeblade: { cat: [/Jade Blade Of The Great Fleet/, /S\+#?2 -2.*Armour Bane \(1\), Magical Attacks,\s*Regeneration \(5\+\)/, 12], m: { dS: 2, ap: 2, ab: 1 } },
  ct_sunmoon: { cat: [/Sun & Moon Blades\./, /Extra Attacks \(1\), Magical Attacks,\s*Requires Two Hands/, 14], m: { dS: 0, ap: 1, dA: 1 } },
  ct_longma: { cat: [/Spirit Longma Spear \.\./, /Combat S\$\+1 3.*Armour Bane \(1\), Magical Attacks.*cavalry.*charged/, 22], m: { chargeDS: 1, chargeAp: 3, chargeAb: 1 } },
  ct_gpbombs: { cat: [/^Gunpowder bombs 9" 3 -/, /Armour Bane \(1\), Move & Shoot, Quick Shot.*D3 hits/, 6], r: { range: 9, s: 3, ap: 0, ab: 1 } },
  ct_dfbombs: { cat: [/Dragon firebombs 9/, /Dragon firebombs 9° 4 -l/, 1], faq: [/Dragon Fire Bombs: Change the Strength characteristic to ‘3’/, 'faq_cathay.txt'], r: { range: 9, s: 3, ap: 1, ab: 1, flaming: true } },
  bow_loren: { src: /Bow of Loren/i, r: { range: 32, magical: true } },
  asyendi: { src: /Asyendi/i, r: { range: 32, magical: true, quick: true } },
  dragon_bow: { src: /Dragon Bow\s+36"\s+6\s+-2\s+Magical Attacks, Multiple Wounds \(2\)/i, r: { range: 36, s: 6, ap: 2, dmg: 2, magical: true } },
  heaj_seafarer: { src: /Seafarer/i, r: { range: 30, s: 5, ap: 3, dmg: 'D3', magical: true, through: true, cumbersome: true } },
  empaj_arquebus: { src: /Arquebus/i, r: { range: 36, s: 5, ap: 2, ab: 1, dmg: 'D3', magical: true } },
  aj_sorrow: { src: /Sword of Sorrow\s+30"\s+5\s+-1\s+Armour Bane \(2\)/i, r: { range: 30, s: 5, ap: 1, ab: 2, dmg: 2, magical: true, noWard: true, noRegen: true } },
  vaul_wrath: { src: /Flaming/i, r: { range: 32, flaming: true, magical: true, dmg: 2, ap: 2 } },
  skl_globe: { src: /Death Globe/i, r: { range: 9, magical: true, globe: true } },
};
// Estáticas (banderas): comprobamos que la bandera existe y el texto inglés lo respalda
const FLAGS = { r_swiftness: ['sf', /Strike First/i], r_parrying: ['parry', /-1 modifier to its rolls To Hit/i], r_banish: ['banish', /Ward/i], r_breaking: ['breakW', /destroy/i], r_flight: ['flightR', /12"/], rw_slaying: ['rwSlay', /Behemoth/i], rw_piercing: ['rwPierce', /Through/i], rw_bursting: ['rwBurst', /2D3/i], rw_concussive: ['rwConc', /Stupidity/i], rw_accuracy: ['rwAcc', /negative/i], rw_rapid: ['rwRapid', /Quick Shot/i], rw_molten: ['rwMolten', /Flaming/i], rw_enchanted: ['rwEnch', /Magical/i] };
const cathayT = fs.readFileSync(new URL('../../new/cathay_aj.txt', import.meta.url), 'utf8').split('\n'); const cat = (start, rx, n = 14) => { const i = cathayT.findIndex((l) => start.test(l)); return i >= 0 && rx.test(cathayT.slice(i, i + n).join(' ')); };
const blk = (k) => { const it = DATA.ITEMS[k]; const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln); const rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) return null; const h = locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); return h ? block(h.f, h.line, 22, h.idx).split('\n').slice(0, 14).join('\n') : null; };
const inRange = (v, e) => (Array.isArray(e) ? v >= e[0] && v <= e[1] : v === e);
for (const [k, t] of Object.entries(T)) {
  const it = DATA.ITEMS[k]; if (!it) { bad(`${k}: no existe`); continue; }
  const b = blk(k); if (t.src) ck(!!b && t.src.test(b), `${k}: la frase del libro inglés no se localiza en la fuente (${t.src})`); if (t.cat) ck(cat(...t.cat), `${k}: la frase de cathay_aj.txt no coincide (${t.cat[1]})`); if (t.faq) ck(t.faq[0].test(fs.readFileSync(new URL('../../new/' + t.faq[1], import.meta.url), 'utf8')), `${k}: la FAQ no respalda S3`);
  const w = wearItem(k, {}), p = wearItem(null, { like: w }); const base = DATA.UNITS[w.type];
  if (t.m) {
    const m = t.m;
    if ('dS' in m) { const d = w.P.S - base.S; ck(inRange(d, Array.isArray(m.dS) ? m.dS : m.dS + (MUT === 'S' ? 1 : 0)), `${k}: F ${d}, libro ${m.dS}`); }
    if ('S' in m) ck(w.P.S === m.S + (MUT === 'S' ? 1 : 0), `${k}: F ${w.P.S}, libro ${m.S}`);
    if ('ap' in m) ck(w.P.ap === m.ap + (MUT === 'AP' ? 1 : 0), `${k}: Penetración ${w.P.ap}, libro ${m.ap}`);
    if ('ab' in m) ck((w.P.ab || 0) === m.ab + (MUT === 'AB' ? 1 : 0), `${k}: Perforante ${w.P.ab}, libro ${m.ab}`);
    if ('dA' in m) { const d = w.P.atk - p.P.atk; ck(inRange(d, Array.isArray(m.dA) ? m.dA : m.dA + (MUT === 'A' ? 1 : 0)), `${k}: Ataques +${d}, libro +${m.dA}`); }
    if ('dW' in m) { const d = w.P.ws - p.P.ws; ck(Math.abs(d) === m.dW + (MUT === 'W' ? 1 : 0), `${k}: HA ${d}, libro ±${m.dW}`); }
    if ('dI' in m) ck(R.effI(w.u, [w.e]) - R.effI(p.u, [p.e]) === m.dI + (MUT === 'I' ? 1 : 0), `${k}: Iniciativa ${R.effI(w.u, [w.e]) - R.effI(p.u, [p.e])}, libro +${m.dI}`);
    for (const f of ['noArm', 'noWard', 'noRegen', 'flaming', 'dsw1']) if (f in m) ck(!!w.P[f] === (MUT === 'FL' ? !m[f] : m[f]), `${k}: ${f} ${!!w.P[f]}, libro ${m[f]}`);
    if ('mw' in m) ck(String(w.P.mw) === m.mw + (MUT === 'MW' ? 'x' : ''), `${k}: Heridas múltiples ${w.P.mw}, libro ${m.mw}`);
    if ('grudge' in m) ck(w.P.grudge === m.grudge, `${k}: rencor ${w.P.grudge}`);
    if ('wnd' in m) ck(w.P.wnd === m.wnd + (MUT === 'WND' ? 1 : 0), `${k}: herir ${w.P.wnd}, libro ${m.wnd}`);
    if (m.wndVs) { const x = wearItem(k, { foe: m.wndVs[0] }); ck(x.P.wnd === m.wndVs[1] && w.P.wnd > m.wndVs[1], `${k}: contra ${m.wndVs[0]} herir ${x.P.wnd}, libro ${m.wndVs[1]}; contra tropa normal ${w.P.wnd}`); }
    if ('chargeDS' in m) { const x = wearItem(k, { charge: true }); ck(x.P.S - base.S === m.chargeDS && x.P.ap === m.chargeAp && (x.P.ab || 0) === m.chargeAb, `${k}: a la carga F+${x.P.S - base.S} Penetración${x.P.ap} AB${x.P.ab}`); ck(w.P.ap === 0 && w.P.S === base.S, `${k}: sin carga no debe dar F/Penetración (F${w.P.S}, Penetración${w.P.ap})`); }
  }
  if (t.r) {
    const g = k === 'ct_gpbombs' || k === 'ct_dfbombs' || it.rangedI ? it.rangedI : null; const rg = R.rangedOf(w.u) || {}, r = t.r;
    const gg = rg.range ? rg : g || {};
    if ('range' in r) ck(gg.range === r.range + (MUT === 'RG' ? 1 : 0), `${k}: alcance ${gg.range}, libro ${r.range}`);
    if ('s' in r) ck(gg.s === r.s || gg.S === r.s, `${k}: F ${gg.s ?? gg.S}, libro ${r.s}`);
    if ('ap' in r) ck((gg.ap || 0) === r.ap, `${k}: Penetración ${gg.ap}, libro ${r.ap}`);
    if ('ab' in r) ck((gg.ab || 0) === r.ab, `${k}: Perforante ${gg.ab}, libro ${r.ab}`);
    if ('dmg' in r) ck(String(gg.dmg) === String(r.dmg), `${k}: heridas múltiples ${gg.dmg}, libro ${r.dmg}`);
    for (const f of ['magical', 'flaming', 'through', 'cumbersome', 'noWard', 'noRegen', 'globe']) if (f in r) ck(!!gg[f] === r[f], `${k}: ${f} ${!!gg[f]}, libro ${r[f]}`);
    if (r.quick) ck((gg.sr || []).includes('quickShot'), `${k}: Disparo rápido ausente`);
  }
}
for (const [k, [flag, rx]] of Object.entries(FLAGS)) { const it = DATA.ITEMS[k]; const b = blk(k) || ''; ck(it && !!it[flag], `${k}: falta la bandera ${flag}`); ck(rx.test(b), `${k}: el texto inglés no respalda ${flag} (${rx})`); }
console.log(`Armas ilegibles (a mano): ${Object.keys(T).length + Object.keys(FLAGS).length} armas, ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
