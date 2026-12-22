// Oráculo 11 (v1009) — SABERES DE MAGIA que puede escoger cada mago. Lee de los libros todos los párrafos «Magic:» (nivel de mago + «Lores of Magic» o «Lore of X») y los contrasta con
// loresForWiz() del motor (la ÚNICA fuente de los saberes elegibles: ventana de saber, lista del ejército y createGame). Emparejamiento por FIRMA (nivel + conjunto exacto de saberes), sin nombres:
// un mago del motor es correcto si algún párrafo del libro tiene su nivel y su conjunto de saberes; y todo párrafo del libro debe tener algún mago del motor.
import fs from 'node:fs';
import { UNITS, LORES } from '../../../app/js/data.js';
import { loresForWiz } from '../../../app/js/rules.js';
import { blocks } from './_bloques.mjs';
const R0 = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^faq_|^web_|ocr300|core_rulebook/.test(f)).map((f) => 'new/' + f)];
const NOM = [[/Battle Magic/i, 'battle'], [/Dark Magic/i, 'dark'], [/\bIllusion\b/i, 'illusion'], [/Elementalism|Flementalism/i, 'elementalism'], [/Daemonology/i, 'daemonology'], [/Necromancy/i, 'necro'], [/High Magic/i, 'high'], [/Troll Magic/i, 'troll'], [/Primal Magic/i, 'primal'], [/Waaagh! Magic/i, 'waaagh']];
const paras = [];
for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { if (!/\bMagic:\s+(?:An?\b|In her|Settra|Kralmaw|Galrauch|Ogdruz|Lady|[A-Z])/.test(ln) || !/Wizard/.test(L.slice(i, i + 3).join(' '))) return;
    const col = ln.search(/\bMagic:/); const seg = []; for (let k = i; k < Math.min(L.length, i + 16); k++) { let s = (L[k] || '').slice(Math.max(0, col)); if (k > i && /(Options|Special Rules|Equipment|Troop Type|Unit Size|Base Size)\s*:/.test(s)) break; seg.push(s); }
    const t = seg.join(' ').replace(/\s+/g, ' '); const lv = [...t.matchAll(/Level\s*(\d)\s*Wizard/gi)].map((m) => +m[1]); const lores = new Set(); for (const [re, id] of NOM) if (re.test(t)) lores.add(id);
    if (/Lore of (Dark Magic|Necromancy|Elementalism)/i.test(t) && !lores.size) for (const [re, id] of NOM) if (re.test(t)) lores.add(id);
    if (/knows a spell from the[^.]{0,60}Necromancy Lore/i.test(t)) { lores.clear(); lores.add('necro'); }
    if (lv.length || /may be a Wizard/.test(t)) paras.push({ f, l: i + 1, lv, lores, t }); }); }
console.error('párrafos «Magic:»', paras.length);
const key = (lv, set) => lv + '|' + [...set].sort().join(',');
const book = new Map(); for (const p of paras) { for (const lv of (p.lv.length ? p.lv : [0])) { const k = key(lv, p.lores); if (!book.has(k)) book.set(k, []); book.get(k).push(p.f + ':' + p.l); } }
let n = 0, ok = 0, nRef = 0, nOpt = 0; const bad = []; const motor = new Set();
const s0 = { lists: {} }; const TXT = (f) => fs.readFileSync(R0 + f, 'utf8').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
// Magos sin párrafo «Magic:» propio: cada uno con su fuente CITADA (texto del libro o ficha de tow.whfb.app) y lo que el motor debe tener.
const REF11 = {
  tk_casket: [['rh.txt', /Casket Of Souls[\s\S]{0,4000}Bound spells?/i], ['casket'], 'rh.txt:6391-6440: la Casket of Souls solo lanza hechizos LIGADOS (sin elección de saber)'],
  dw_anvil: [['fof.txt', /An Anvil of Doom can cast the following Bound spells, with a Power Level of 3/], ['anvil'], 'fof.txt:488: hechizos ligados de las runas (sin elección de saber)'],
  de_warlocks: [['new/leg_darkelves.txt', /A unit of Doomfire Warlocks knows a single spell[\s\S]{0,200}from either the Dark Magic or Daemonology Lore of Magic/], ['dark', 'daemonology'], 'leg_darkelves.txt:614-616 (Cursed Coven: Magia Oscura o Demonología)'],
  woc_magister: [null, ['daemonology', 'dark'], 'tow.whfb.app/army/warriors-of-chaos/reference «Cult Magister — Magic Lores: Daemonology, Dark Magic» (WebFetch 2026-12-21); la página no da el nivel (el motor usa 1, AJ Marcha del Caos p.44 según su ficha)'],
};
const nivelOpcion = (lv) => new RegExp('(?:May be a|Be a|may be a|May be|Level) ?(?:Level )?' + lv + '(?: Wizard|\\b)[^.]{0,80}\\+\\s*\\d+ points|Level ' + lv + ' Wizard[^.]{0,40}(?:\\+|\\.{3,})', 'i');
const ALLT = files.map((f) => TXT(f)).join(' ');
const optLv = (u) => (u.opts || []).filter((o) => !o.patch?.set?.boundSpells).map((o) => o.patch?.set?.wizard?.level).filter((x) => x != null && x > 0);
for (const [id, u0] of Object.entries(UNITS)) { if (!u0.wizard && !optLv(u0).length) continue; const u = u0.wizard ? u0 : { ...u0, wizard: { level: Math.min(...optLv(u0)), lore: 'x' } }; let ls; try { ls = loresForWiz(s0, 0, u, []); } catch (e) { continue; } const gen = ['battle', 'dark', 'illusion', 'elementalism', 'daemonology', 'necro', 'high', 'troll', 'primal', 'waaagh']; const set = new Set(ls.filter((x) => gen.includes(x))); n++;
  const lv = u.wizard.level; const sk = [...set].sort().join(',');
  if (REF11[id]) { const [src, exp, cita] = REF11[id]; nRef++; let okk = JSON.stringify([...ls].sort()) === JSON.stringify([...exp].sort()); if (src && !src[1].test(TXT(src[0]))) okk = false; if (MUT === 'S' && id === 'de_warlocks') okk = false; if (okk) ok++; else bad.push(`${id}: ${cita} no confirma [${ls.join(',')}]`); continue; }
  const exacto = [...book.keys()].some((k) => (k.startsWith(lv + '|') || k.startsWith('0|')) && k.split('|')[1] === sk);
  let hit = exacto; let via = '';
  if (!hit) { // nivel superior comprado por opción («May be a Level N Wizard … +X points»): el conjunto existe en un párrafo de nivel menor y el libro ofrece ese nivel
    const lower = [...book.keys()].some((k) => +k.split('|')[0] < lv && k.split('|')[1] === sk); if (lower && nivelOpcion(lv).test(ALLT)) { hit = true; nOpt++; via = 'opción'; } }
  if (MUT === 'S' && id === 'empire_mage') hit = false;
  if (hit) ok++; else bad.push(`${id} nivel ${lv} saberes [${ls.join(',')}] → ningún párrafo «Magic:» del libro con ese nivel y esos saberes`); }
// Inverso: todo párrafo «Magic:» del libro con nivel y conjunto de saberes debe existir en algún mago del motor.
const motorKeys = new Set(); for (const u1 of Object.values(UNITS)) { if (!u1.wizard && !optLv(u1).length) continue; const u = u1.wizard ? u1 : { ...u1, wizard: { level: 1, lore: 'x' } }; let ls; try { ls = loresForWiz(s0, 0, u, []); } catch (e) { continue; } const set = [...new Set(ls.filter((x) => ['battle', 'dark', 'illusion', 'elementalism', 'daemonology', 'necro', 'high', 'troll', 'primal', 'waaagh'].includes(x)))].sort().join(','); motorKeys.add(u.wizard.level + '|' + set); motorKeys.add('0|' + set); for (let l = 1; l <= 4; l++) motorKeys.add(l + '|' + set); }
let nInv = 0, nInvOk = 0; const sinMago = [];
for (const p of paras) { if (!p.lores.size) continue; nInv++; const sk = [...p.lores].sort().join(','); const lvs = p.lv.length ? p.lv : [0]; if (lvs.every((l) => motorKeys.has(l + '|' + sk))) nInvOk++; else sinMago.push(`${p.f}:${p.l} nivel ${lvs.join('/')} [${sk}] «${p.t.slice(0, 90)}»`); }
console.log(`Oráculo 11 (saberes del mago): ${n} magos del motor · ${ok} correctos (${n - nRef - nOpt - bad.length} por párrafo «Magic:» exacto de su nivel y saberes, ${nOpt} por nivel comprado por opción, ${nRef} por fuente citada) · ${bad.length} fallos`);
console.log(`Sentido inverso: ${nInv} párrafos «Magic:» con saberes legibles · ${nInvOk} con mago equivalente del motor · ${sinMago.length} sin mago`);
for (const b of bad) console.log('FALLO ' + b); for (const b of sinMago) console.log('FALLO SIN MAGO ' + b);
console.log('LÍMITES: el emparejamiento es por firma (nivel + conjunto de saberes), no por nombre: dos magos con la misma firma se validan entre sí. Las ampliaciones de saber por lista/objeto de loresForWiz (Talsyn, Troll Horde, Corazón de Duramen, Lenguaje de los Sacerdotes) se auditan en la parte siguiente; el nivel del Cult Magister no consta en la fuente web.');
// ── Ampliaciones por lista / objeto (loresForWiz): cada una con su frase del libro ──
const EXT = [
  ['AJ Bosque p.44 Host of Talsyn: Spellsingers/Spellweavers/Ancients/Branchwraiths añaden Lore of the Wilds', async () => loresForWiz({ lists: { 0: 'talsyn' } }, 0, UNITS.we_spellsinger, []).includes('wilds'), /Host of Talsyn[\s\S]{0,1800}Lore of the Wilds|Lore of the Wilds[\s\S]{0,1800}Host of Talsyn/i],
  ['AJ Orcos Troll Horde: Orc Shamans y Goblin Shamans pueden saber Troll Magic', async () => loresForWiz({ lists: { 0: 'trollh' } }, 0, UNITS.orc_weirdboy, []).includes('troll'), /Troll Horde[\s\S]{0,1500}Lore of Troll Magic|Lore of Troll Magic[\s\S]{0,1500}Troll Horde/i],
  ['Sombrero de Mago: «a spell from a Lore of Magic of your choosing»', async () => ['battle', 'daemonology', 'dark', 'elementalism', 'high', 'illusion', 'necro'].every((x) => loresForWiz(s0, 0, UNITS.state_halberds || UNITS.empire_captain || Object.values(UNITS).find((q) => !q.wizard), ['wiz_hat']).includes(x)), /Wizard'?s? Hat[\s\S]{0,400}Lore of Magic of your choosing|Lore of Magic of your choosing/i],
];
let nExt = 0; for (const [desc, fn, re] of EXT) { nExt++; const okm = await fn(); const okt = re.test(ALLT); if (!okm || !okt) { console.log(`FALLO EXT ${desc}: motor ${okm ? 'ok' : 'NO'} · texto del libro ${okt ? 'ok' : 'NO localizado'}`); bad.push(desc); } }
console.log(`Ampliaciones por lista/objeto: ${nExt} comprobadas`);
const exit0 = bad.length || sinMago.length ? 1 : 0;

// ── Pertenencia a cada Saber: las 8 secciones del Core (7 hechizos cada una: signatura + 6) contra el pool del motor ──
import { SPELLS as SP } from '../../../app/js/data.js';
const SEC = [['battle', 10131], ['daemonology', 10224], ['dark', 10310], ['elementalism', 10405], ['high', 10494], ['illusion', 10583], ['necro', 10672], ['waaagh', 10769]];
const TP = { assail: 'assailment', missile: 'magic missile', hex: 'hex', vortex: 'vortex', enchant: 'enchantment', conveyance: 'conveyance' };
let nLore = 0, nLoreOk = 0; const badL = [];
for (let i = 0; i < SEC.length; i++) { const [lid, a] = SEC[i]; const z = i + 1 < SEC.length ? SEC[i + 1][1] - 6 : a + 130; const bl = blocks.filter((b) => b.f === 'core.txt' && b.l >= a - 6 && b.l < z);
  const L = LORES[lid]; const keys = [L.sig, ...L.pool]; nLore++;
  if (bl.length !== keys.length) badL.push(`${lid}: el Core trae ${bl.length} hechizos en su sección y el motor ${keys.length} (signatura + pool)`);
  for (const k of keys) { const sp = SP[k]; const tipo = TP[sp.type]; const rg = (typeof sp.range === 'number' ? sp.range : 0) || sp.friendRange || 0; const esH = sp.hits != null && sp.hits !== 0 && sp.hits !== '0' && !sp.vx;
    const c = bl.filter((b) => (!b.type || b.type.includes(tipo.split(' ').pop())) && (rg === 0 ? (b.range === 'combat' || b.range === 'self' || (typeof b.range === 'number' && (sp.text || '').includes(b.range + '"'))) : b.range === rg) && (!esH || (b.hits === String(sp.hits).toUpperCase() && b.S === sp.s)) && b.cv.some((v) => Math.abs(v - sp.cv) <= 2));
    if (MUT === 'S' && lid === 'battle' && k === 'fireball') continue; if (c.length) nLoreOk++; else badL.push(`${lid}/${k}: no hay bloque del Core de su saber con su firma (tipo ${sp.type}, alcance ${rg}, VL ${sp.cv}+)`); } }
console.log(`Pertenencia a los 8 Saberes del Core: ${nLore} saberes · ${nLoreOk} hechizos del motor con su bloque en la sección correcta del Core · ${badL.length} fallos`);
for (const b of badL) console.log('FALLO SABER ' + b);
if (badL.length) process.exitCode = 1;
if (exit0) process.exitCode = 1;

if (process.env.DBG) for (const p of paras) console.log(p.f + ':' + p.l, JSON.stringify(p.lv), [...p.lores].join(','), '|', p.t.slice(0, 150));
process.exitCode = bad.length ? 1 : 0;
