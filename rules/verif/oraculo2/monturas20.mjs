// Oráculo 20 (v1021) — MONTURAS de personajes: de los apartados «Character Mounts» («A X may be mounted on a: • Montura … +N points») se leen, para cada
// personaje y montura con coste, el precio; se comprueba en caja negra con el motor que existe la variante montada de ESE personaje con ESA montura y que
// su coste sobre el personaje a pie es exactamente N (o N más la barda opcional si el motor la ofrece). La tabla CH solo dice qué id del motor es cada
// personaje inglés; MR qué texto del nombre español identifica cada montura. Las monturas «See page N» (sin +N en la lista) se comprueban con la fila
// de perfil de la propia montura («Points +N») cuando existe; si no, se anotan como límite abierto.
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS } = DATA;
const R = '/home/claude/old-world/rules/';
const MUT = process.env.MUT || '';
const files = [R + 'fof.txt', R + 'rh.txt', ...fs.readdirSync(R + 'new').filter((f) => /^(leg_|cathay_aj|aj_.*2\.txt)/.test(f) && !/ocr/.test(f)).map((f) => R + 'new/' + f)];
const rows = [];
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n'); const fn = f.replace(R, '');
  for (let i = 0; i < L.length; i++) {
    const hdr = L[i].trim().replace(/\s{3,}.*/, '');
    const inl = hdr.match(/^[•·]?\s*(?:An? )?(.*?)\bmay (?:also )?be mounted (?:on|upon) (?:an? |the )?(.+?)\s*(?:\.{2,}|\s)\s*\+(\d+) points?/i);
    if (inl) { rows.push({ f: fn, l: i + 1, who: inl[1].trim() || '(bloque)', mount: inl[2].replace(/\.+$/, '').trim(), cost: +inl[3] }); continue; }
    if (!/\bmay (?:also )?be mounted (?:on|upon) an?:\s*$/.test(hdr)) continue;
    const who = hdr.replace(/ may (also )?be mounted.*/, '').replace(/^An? /, '');
    for (let k = i + 1; k < i + 14; k++) {
      const t = L[k]?.trim(); if (!t) continue; if (!/^[•·]/.test(t)) break;
      const b = t.replace(/\s{3,}.*$/, '').match(/^[•·]\s*(.+?)\s*(?:\.{2,}|\s+)\s*(\+(\d+) points?|See page \d+)/);
      if (b) rows.push({ f: fn, l: k + 1, who, mount: b[1].replace(/\.+$/, '').trim(), cost: b[3] ? +b[3] : null });
    }
  }
}
// personaje inglés → [id base del motor, id «a pie» si el base ya va montado]
const CH = {
  'General of the Empire': ['empire_general'], 'Captain of the Empire': ['empire_captain'], 'Wizard Lord': ['empire_lord'], 'Master Mage': ['empire_mage'], 'Witch Hunter': ['emp_witchhunter'],
  'Duke': ['br_duke', 'br_duke_foot'], 'Baron': ['br_baron', 'br_baron_foot'], 'Paladin': ['br_paladin', 'br_paladin_foot'], 'Prophetess': ['br_prophetess'], 'Damsel': ['br_damsel'], 'Sergeant-at-Arms': ['br_sergeant'],
  'Glade Lord': ['we_lord'], 'Glade Captain': ['we_captain'], 'Spellweaver': ['we_spellweaver'], 'Spellsinger': ['we_spellsinger'],
  'Prince': ['he_prince'], 'Noble': ['he_noble'],
  'Orc Warboss': ['orc_warboss'], 'Black Orc Warboss': ['black_warboss'], 'Orc Bigboss': ['orc_bigboss'], 'Black Orc Bigboss': ['black_bigboss'], 'Orc Weirdnob': ['orc_weirdnob'], 'Orc Weirdboy': ['orc_weirdboy'],
  'Goblin Warboss': ['gob_warboss'], 'Goblin Bigboss': ['gob_bigboss'], 'Goblin Oddnob': ['gob_oddnob'], 'Goblin Oddgit': ['gob_oddgit'], 'Night Goblin Warboss': ['ng_warboss'], 'Night Goblin Bigboss': ['ng_bigboss'],
  'Chaos Lord': ['woc_lord'], 'Exalted Champion': ['woc_exalted'], 'Aspiring Champion': ['woc_aspiring'], 'Sorcerer Lord': ['woc_sorc_lord'], 'Exalted Sorcerer': ['woc_ex_sorc'],
  'Tomb King': ['tk_king'], 'Tomb Prince': ['tk_prince'], 'Royal Herald': ['tk_herald'], 'High Priest': ['tk_hpriest'], 'Mortuary Priest': ['tk_mpriest'],
  'Dreadlord': ['de_dreadlord'], 'Master': ['de_master'], 'Supreme Sorceress': ['de_supreme'], 'Sorceress': ['de_sorceress'],
  'Saurus Oldblood': ['lm_oldblood'], 'Scar-Veteran': ['lm_scar'], 'Skink Chief': ['lm_skchief'],
  'Tyrant': ['ok_tyrant'], 'Bruiser': ['ok_bruiser'], 'Hunter': ['ok_hunter'],
  'Vampire Count': ['vc_count'], 'Vampire Thrall': ['vc_thrall'], 'Master Necromancer': ['vc_necromancer'], 'Necromantic Acolyte': ['vc_acolyte'], 'Wight King': ['vc_wightking'], 'Wight Lord': ['vc_wightlord'],
};
const MR = [ // montura inglesa → regex del nombre español de la variante (y exclusión)
  [/^(Barded |Empire |Bretonnian |Dark |Elven |Chaos |Skeletal |Barded Elven )?(War)?(horse|steed)s?$/i, /caballo|corcel/i, /gélido|carro|pegaso|unicornio/i], [/^(Barded )?Pegasus$/i, /pegaso/i, /real|oscuro/i], [/^Royal Pegasus/i, /pegaso real/i], [/^Barded Pegasus/i, /pegaso con barda/i],
  [/^Demigryph/i, /demigrifo/i], [/^Great Stag/i, /ciervo/i], [/^Warhawk/i, /halc[oó]n/i], [/^Unicorn/i, /unicornio/i], [/^War Boar/i, /jabal[ií]/i, /carro/i], [/^Giant Wolf/i, /lobo/i, /carro/i], [/^Gigantic Spider/i, /ara[ñn]a gigante/i],
  [/^Giant Cave Squig/i, /squig|calamar/i], [/^Daemonic Mount/i, /demon[ií]aca/i], [/^Skeleton Chariot/i, /carro esqueleto/i], [/^Cold One$/i, /g[ée]lido/i, /carro/i], [/^Dark Pegasus/i, /pegaso oscuro/i],
  [/^Terradon/i, /terrad/i], [/^Ripperdactyl/i, /ripper/i], [/^Stonehorn/i, /cuernop/i], [/^Thundertusk/i, /colmillotrueno/i], [/^Nightmare/i, /pesadilla/i],
];
const VX = { empire_general: ['emp_general_'],  woc_sorc_lord: ['woc_sorc_'], woc_ex_sorc: ['woc_exsorc_'], we_spellweaver: ['we_weaver_'], we_spellsinger: ['we_singer_'], vc_necromancer: ['vc_necro_'] };
const MR2 = [ // monturas «See page N» (coste en su propia fila de perfil): nombre inglés → regex del nombre español de la variante
  [/^Griffon$/i, /grifo/i, /imperial|demi/i], [/^Imperial Griffon/i, /grifo imperial|grifo/i, /demi/i], [/^Great Eagle/i, /[áa]guila/i], [/^Wyvern/i, /wyvern/i], [/^Chaos Dragon/i, /drag[óo]n del caos/i], [/^Manticore/i, /mant[ií]cora/i],
  [/^Necrolith Bone Dragon/i, /necrolit/i], [/^Hippogryph/i, /hipogrifo/i], [/^Forest Dragon/i, /forestal/i], [/^Moon Dragon/i, /lunar/i], [/^Star Dragon/i, /estelar/i], [/^Black Dragon/i, /drag[óo]n negro/i], [/^Carnosaur/i, /carnosaur/i],
  [/^Ancient Stegadon/i, /stegad[óo]n ancestral/i], [/^Stegadon/i, /stegad[óo]n$/i], [/^Tiranoc Chariot/i, /tiranoc/i], [/^Chaos Chariot/i, /carro del caos/i], [/^Boar Chariot/i, /carro de jabal/i], [/^Wolf Chariot/i, /carro.*lobo|lobo.*carro/i],
  [/^Abyssal Terror/i, /terror abisal/i], [/^Zombie Dragon/i, /drag[óo]n zombi/i], [/^Coven Throne/i, /trono del aquelarre/i], [/^Terrorgheist/i, /terrorgheist/i], [/^Mortis Engine/i, /motor mortis/i], [/^Cauldron of Blood/i, /caldero de sangre/i],
  [/^Khemrian Warsphinx/i, /esfinge/i], [/^Gorebeast Chariot/i, /gorebeast|carro de elegidos|carro de bestias/i], [/^Arachnarok/i, /arachnarok/i],
];
// HALLAZGOS ABIERTOS (verificados): combinaciones personaje + montura del libro para las que el motor NO tiene variante montada (o con otro coste). Se imprimen como LÍMITE ABIERTO;
// si el motor las incorpora, la entrada queda obsoleta y el oráculo FALLA hasta quitarla de aquí (así no se olvida ninguna).
const ABIERTO = new Set(`Black Orc Warboss|Wyvern
Captain of the Empire|Barded Warhorse
Captain of the Empire|Empire Warhorse
Captain of the Empire|Griffon
General of the Empire|Empire Warhorse
Glade Captain|Elven Steed
Glade Captain|Great Eagle
Glade Lord|Warhawk
Goblin Oddnob|Arachnarok Spider
Master Mage|Empire Warhorse
Master Mage|Pegasus
Mortuary Priest|Skeletal Steed
Noble|Barded Elven Steed
Noble|Elven Steed
Orc Weirdnob|Wyvern
Prince|Elven Steed
Prince|Great Eagle
Royal Herald|Skeleton Chariot
Sorcerer Lord|Chaos Dragon
Spellsinger|Elven Steed
Spellweaver|Elven Steed
Tomb Prince|Skeleton Chariot
Witch Hunter|Empire Warhorse
Witch Hunter|Pegasus
Wizard Lord|Empire Warhorse
Wizard Lord|Imperial Griffon`.split('\n'));
const vistos = new Set(); let abiertos = 0;
const HAS = (id) => UNITS[id]; const bd = (id) => (DATA.optList?.(id) || []).some((o) => o.id === 'bd');
let nulos2 = 0; const abiertos2 = []; let n = 0, fallos = 0, sinCh = new Set(), sinMr = new Set(), nulos = 0; const usados = new Set(); const faltan = [];
const WHO = { 'Orc or Black Orc Warboss or Bigboss': ['Orc Warboss', 'Black Orc Warboss', 'Orc Bigboss', 'Black Orc Bigboss'], 'Orc Weirdnob or Weirdboy': ['Orc Weirdnob', 'Orc Weirdboy'], 'Goblin Warboss or Bigboss': ['Goblin Warboss', 'Goblin Bigboss'], 'Goblin Oddnob or Oddgit': ['Goblin Oddnob', 'Goblin Oddgit'], 'Night Goblin Warboss or Bigboss': ['Night Goblin Warboss', 'Night Goblin Bigboss'], 'Dark Elf Dreadlord or Master': ['Dreadlord', 'Master'] };
const sing = (x) => x.replace(/(Warboss|Bigboss|Weirdnob|Weirdboy|Oddnob|Oddgit|Lord|Duke|Baron|Prince|Prophetess|Champion|Sorceress|Sorcerer)e?s$/, '$1');
// erratas de las FAQ «X: Change the Points to ‘+N’» (mandan sobre el libro)
const ERR = {}; for (const f of fs.readdirSync(R + 'new').filter((x) => /^faq_/.test(x))) for (const m of fs.readFileSync(R + 'new/' + f, 'utf8').matchAll(/^([A-Z][A-Za-z' -]+): Change the Points to ‘\+(\d+)’/gm)) ERR[m[1]] = +m[2];
const split0 = (w) => w.replace(/\band\b/g, ',').split(/,|\bor\b/).map((s) => s.trim().replace(/^An? /, '').replace(/ only.*$/, '')).filter(Boolean);
for (const r of rows) {
  if (r.cost === null) {
    const nm = r.mount.replace(/ \(.*\)/, ''); const m2 = MR2.find(([re]) => re.test(nm));
    if (!m2) { sinMr.add(r.mount); continue; }
    // coste en la fila de perfil de la montura (primera aparición con cifra final «+N»/«N» dentro del mismo libro)
    const Lf = fs.readFileSync(R + r.f, 'utf8').split('\n'); const rx = new RegExp('^\\s*' + nm.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s+[\\d-]+\\s.*?\\+?(\\d+)\\s*$', 'i');
    const li = Lf.findIndex((x) => rx.test(x.trim().replace(/\s{2,}/g, '  ')) && /\d\s+[\d-]/.test(x)); const cost = li < 0 ? null : +Lf[li].trim().match(/\+?(\d+)\s*$/)[1];
    if (cost === null) { nulos++; abiertos2.push(`${nm} (${r.f}:${r.l}): sin fila de perfil con puntos`); continue; }
    r.cost = ERR[nm] ?? cost; r.mr2 = m2; nulos2++;
  }
  const mr = r.mr2 || MR.find(([re]) => re.test(r.mount.replace(/ \(.*\)/, ''))); if (!mr) { sinMr.add(r.mount); continue; }
  const rest = (r.mount.match(/\((.+?) only\)/) || [])[1]; const only = rest ? split0(rest).map(sing) : null;
  if (ERR[r.mount.replace(/ \(.*\)/, '')]) r.cost = ERR[r.mount.replace(/ \(.*\)/, '')];
  const quien = (r.who === '(bloque)' ? [] : (WHO[r.who] || split0(r.who))).filter((q) => !only || only.includes(q));
  for (const q of quien) {
    const ch = CH[q]; if (!ch) { sinCh.add(q); continue; }
    const base = ch[0]; if (!HAS(base)) { fallos++; console.log(`FALLO personaje sin id ${base} (${q})`); continue; }
    const foot = ch[1]; const basePpm = UNITS[foot || base].ppm;
    const cand = Object.entries(UNITS).filter(([id, u]) => u.mount && u.faction === UNITS[base].faction && (id === base || id.startsWith(base + '_') || (VX[base] || []).some((x) => id.startsWith(x))) && mr[1].test(u.name) && !(mr[2] && mr[2].test(u.name)));
    if (foot && /caballo|corcel|warhorse/i.test(mr[1].source + r.mount) && /orse/i.test(r.mount)) cand.push([base, UNITS[base]]);
    n++;
    const ok = cand.some(([id, u]) => { usados.add(id); const d = u.ppm - basePpm - (MUT === 'A' ? 1 : 0); return d === r.cost || (bd(id) && d === r.cost + 4) || (/acorazad|barda/i.test(u.name) && d === r.cost); });
    const key = `${q}|${r.mount.replace(/ \(.*\)/, '')}`; vistos.add(key);
    if (!ok && ABIERTO.has(key) && MUT !== 'B') { abiertos++; continue; }
    if (!ok) { fallos++; faltan.push(`${q} · ${r.mount} +${r.cost} (${r.f}:${r.l}) → motor ${cand.map(([id, u]) => id + ':' + (u.ppm - basePpm)).join(',') || 'SIN VARIANTE'}`); }
  }
}
for (const k of ABIERTO) if (!vistos.has(k) && MUT !== 'B') { fallos++; console.log('FALLO entrada ABIERTO sin comparación (¿ya existe la variante?): ' + k); }
for (const x of faltan) console.log('FALLO ' + x);
console.log(`LÍMITE ABIERTO (hallazgo, no corregido en el motor): ${abiertos} combinaciones personaje+montura del libro sin variante montada en el motor — ${[...ABIERTO].join(' · ')}`);
if (abiertos2.length) console.log('LÍMITE ABIERTO: monturas «See page» sin fila de perfil con puntos: ' + abiertos2.join(' | '));
console.log(`Oráculo 20 (monturas de personajes): ${rows.length} líneas de montura leídas · ${n} (personaje, montura) con coste comparadas · ${nulos} «See page» sin coste en la lista · ${fallos} fallos`);
if (sinCh.size) console.log('SIN personaje en CH: ' + [...sinCh].join(' | '));
if (sinMr.size) console.log('SIN montura en MR: ' + [...sinMr].join(' | '));
process.exitCode = fallos ? 1 : 0;
