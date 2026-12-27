// Oráculo 13 (v1011) — TEXTO de efecto de cada objeto mágico/estandarte/arma/armadura/talismán/arcano/mejora del motor contra su bloque impreso.
// Localiza cada objeto SOLO por su nombre inglés (como el Oráculo 8), toma el bloque de SU columna (cabecera «….NN points» → siguiente cabecera) y exige:
//  (adelante) todo número del texto del motor (dados, «N+», «N"», ±N, enteros ≤ 99 que no sean el coste) está en alguno de los bloques del objeto o en la FAQ/errata;
//  (inverso)  todo «N+», «N"», ±N, dado del bloque impreso está en el texto del motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, SRC_FILES, src } = L; const R = new URL('../../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const nt = (t) => t.replace(/[−–]/g, '-').replace(/[”“]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\b1D(\d)/g, 'D$1');
const FAQ = nt(['new/web_v907.txt', 'new/web_v910.txt', 'new/web_v911.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_core.txt', 'new/faq_cathay.txt'].filter((f) => fs.existsSync(R + 'rules/' + f)).map((f) => fs.readFileSync(R + 'rules/' + f, 'utf8')).join('\n'));
const files = [...new Set([...SRC_FILES, 'core.txt', 'aj_beasts.txt', 'aj_chaos.txt', 'aj_dwarfs.txt', 'aj_empire.txt', 'aj_orcs.txt', 'aj_tk.txt', 'aj_westerland.txt', 'aj_wood.txt'])].filter((f) => fs.existsSync(R + 'rules/' + f));
const tok = (t) => [...new Set((nt(t).replace(/\b[\w.]+\.(?:txt|md):\d+(?:-\d+)?/g, ' ').replace(/\d+\s*(?:points?|pts|puntos)/gi, ' ').match(/\d*D\d+(?:\+\d+)?|\d+\+|\d+"|[+-]\d+|\b\d+\b/g) || []).map((x) => x.replace(/^1D/, 'D')))];
// la ventana de columna arrastra el texto del OBJETO VECINO: se corta en la segunda cabecera «Título ….. NN points» (se recortan 40 caracteres del título)
const cutNext = (t) => { const hs = [...t.matchAll(/\.{3,}\s*(?:\+?\d+\s*points?|Free)/gi)]; return hs.length > 1 ? t.slice(0, Math.max(0, hs[1].index - 40)) : t; };
// Excepciones del sentido INVERSO (cifras del bloque que NO son del objeto): cada una lleva el archivo y la frase que lo prueba (se comprueba por regex en cada ejecución).
const EXCI = {
  ct_icon: { all: 1, f: 'new/faq_cathay.txt', rx: /Icon of Heavenly Fury: Change the Points to '45'/, why: 'la errata de Cathay sustituye coste y frases 2ª y 3ª (Ld propio); el bloque del libro es el original' },
  bedazzling: { tk: ['6+'], f: 'new/core_rulebook.txt', rx: /Bedazzling Helm\.+\s*60 points\s+6\+ Ward save against any wounds/, why: '«6+ Ward save» es del objeto de la columna vecina (misma línea de cabecera)' },
  r_skalf: { tk: ['12"'], f: 'fof.txt', rx: /Skalf Blackhammer\.+65 points/, why: '12" es de la tabla de arma vecina; la runa no tiene alcance' },
  r_burning: { tk: ['D6'], f: 'fof.txt', rx: /D6 Rune Of Burning/, why: '«D6» es el rótulo de margen de la tabla de runas' },
  tk_ptra: { tk: ['D3'], f: 'rh.txt', rx: /Leadership test\. If this test is failed, the enemy unit suffers D3/, why: 'D3 es del objeto vecino (Estandarte), no del Escudo de Ptra' },
  del_ruin: { tk: ['24"'], f: 'new/leg_darkelves.txt', rx: /Lifetaker 24"/, why: '24" es del arco Lifetaker (tabla vecina)' },
  lml_scimitar: { tk: ['12"'], f: 'new/leg_lizardmen.txt', rx: /Ranged 12"/, why: '12" es del Báculo del Sol Perdido (tabla vecina)' },
  okl_scars: { tk: ['3"'], f: 'new/leg_ogres.txt', rx: /spells\) by 3"/, why: '3" cierra la frase del objeto anterior' },
  skl_skavenbrew: { tk: ['18"'], f: 'new/leg_skaven.txt', rx: /Casting Value: 8\+ Skavenbrew\*\.+20 points Range: 18"/, why: '«Range: 18"» es del hechizo del Demonio de la Tormenta (columna vecina)' },
  favour_gods: { tk: ['24"'], f: 'rh.txt', rx: /within 24" of them makes a Casting roll/, why: '24" es del Títere Infernal (errata RH: 15", ya en el motor)' },
  infernal_puppet: { tk: ['24"'], f: 'new/faq_rh.txt', rx: /within 15" of them makes a Casting roll/, why: 'la errata de RH sustituye 24" por 15" (el motor lleva 15")' },
  kv_stoicism: { tk: ['D3'], f: 'fof.txt', rx: /apply a \+D3 modifier to/, why: '+D3 es de la Virtud vecina (carga)' },
  aj_hellaxe: { tk: ['30"'], f: 'new/aj_westerland_ocr300.txt', rx: /Sword of Sorrow 30" 5 -1/, why: '30" es del arco Sword of Sorrow (tabla vecina)' },
  wailing_arrow: { tk: ['D6'], f: 'fof.txt', rx: /roll an extra D6 when making the Dispel roll/, why: 'D6 es de la runa vecina (Equilibrio)' },
  empaj_magnifier: { all: 1, f: 'new/aj_empire2.txt', rx: /Twin-Tailed Wand/, why: 'el bloque arrastra la Varita de Doble Cola (columna vecina)' },
  storm_daemon: { all: 1, f: 'new/leg_skaven.txt', rx: /Type: Magic Missile Casting Value: 8\+[\s\S]{0,500}D3\+1 Strength 5 hits/, why: 'cuerpo del hechizo ligado: lo audita el Oráculo 10 (hechizos2.mjs)' },
  hand_dust: { all: 1, f: 'new/leg_vampires.txt', rx: /Casting Value: 9\+[\s\S]{0,900}2D6 Strength 5 hits/, why: 'cuerpo del hechizo ligado: lo audita el Oráculo 10 (hechizos2.mjs)' },
};
let nExcI = 0;
// TRANSCRIPCIONES A OJO (PDF a imagen leído página a página, o texto indexado oficial) de los objetos cuyo bloque el OCR no deja localizar. Cada entrada: [fuente con página, texto inglés transcrito].
// Se tratan como bloque único del objeto: el motor y la transcripción deben coincidir en todos los números (adelante e inverso, también ±N y enteros).
const BMP = 'Battle_March_General_s_Companion.pdf', CXP = 'Arcane_Journal_-_Armies_of_Grand_Cathay.pdf';
const VIS13 = {
  bm_hauberk: [BMP + ' p.47 (pdf 49) «Padded Hauberk … 20 Points»', 'The Padded Hauberk is a suit of heavy armour. In addition, the wearer improves their armour value by 1 against attacks with an AP characteristic of - (to a maximum of 2+).'],
  bm_ironshield: [BMP + ' p.47 «Iron-rimmed Shield … 15 Points»', 'The Iron-rimmed Shield is a shield. The bearer (but not their mount) has a +1 modifier to their Attacks characteristic. However, this bonus attack must be made using an ordinary hand weapon.'],
  bm_bold: [BMP + ' p.47 «The Banner Of The Bold … 10 Points»', 'A unit carrying the Banner of the Bold gains the Veteran special rule.'],
  bm_glass: [BMP + ' p.48 (pdf 50) «The Ranger’s Glass … 20 Points»', 'If your General is equipped with this item, you add +1 to your roll when rolling off to choose who takes the first turn. If both players’ Generals are equipped with this item, a roll-off decides which is authentic. The owner of the authentic item may use it. The owner of the other finds it to be a worthless copy.'],
  bm_scroll_fire: [BMP + ' p.48 «Scroll Of Fiery Convocation* … 15 Points»', 'Single use. Instead of attempting to cast a spell they know, the bearer of the Scroll of Fiery Convocation may read from it to cast the Fireball spell from the Lore of Battle Magic.'],
  bm_scroll_obf: [BMP + ' p.48 «Scroll Of Obfuscation* … 5 Points»', 'Single use. Instead of attempting to cast a spell they know, the bearer of the Scroll of Obfuscation may read from it to cast the Confounding Convocation spell from the Lore of Illusion.'],
  bm_wyrd: [BMP + ' p.48 «Wyrdstone Shard … 10 Points»', 'Single use. Immediately before the bearer of the Wyrdstone Shard makes either a Casting roll or a Dispel roll, they may declare they will use it to apply a +1 modifier to that roll.'],
  ct_dfbombs: [CXP + ' p.48 (pdf 43, Armería) «Dragon Fire Bombs» + faq_cathay.txt:52 «Change the Strength characteristic to 3»', 'Dragon fire bombs 9" S3 Penetración -1 Armour Bane (1), Flaming Attacks, Move & Shoot, Quick Shot. If the roll To Hit is successful, a dragon fire bomb causes D3+1 hits to the target enemy unit, rather than the usual one. Lord Magistrate: dragon fire bombs +10 points.'],
  ct_dfbombs_l: [CXP + ' p.34 Sky Lantern «Iron hail guns and dragon fire bombs … +20 points» + p.48 Dragon Fire Bombs', 'Iron hail guns and dragon fire bombs replace the gunpowder bombs: Dragon fire bombs 9" S3 Penetración -1 Armour Bane (1), Flaming Attacks, D3+1 hits. +20 points.'],
  ct_skybombs: [CXP + ' p.35 «Sky Lantern Bombs» + faq_cathay.txt:38 (una vez por partida)', 'Once per game, this model may perform a Bombing Run against a single enemy unit that is not engaged in combat. The model must move within 6" of the unit. D6: 1 Premature Detonation, this model loses a single Wound. 2 Dud, the enemy unit loses a single Wound. 3-4 Direct Hit: large (5") blast template, scatter D6, Strength 5 hit with an AP of -2. 5-6 Bombs Away: two small (3") blast templates, scatter D6", Strength 5 hit Penetración -2.'],
  ct_beichai: [CXP + ' Dawn of the Storm Dragon p.47 (texto indexado cathay_dawn.txt:1250; sin PDF propio) «Jade Armour of Beichai … 40 points»', 'The Jade Armour of Beichai is a suit of full plate armour. In addition, the wearer has a 5+ Ward save against any wounds suffered and gains the Magic Resistance (-2) special rule.'],
  ct_mantle: [CXP + ' Dawn p.47 (cathay_dawn.txt:1257) «Mantle of Heaven … 20 points»', 'Models whose troop type is infantry or cavalry only. May be worn with other armour. The wearer of the Mantle of Heaven improves their armour value by 2 (to a maximum of 2+) against non-magical shooting attacks.'],
  ct_fires: [CXP + ' Dawn p.48 (cathay_dawn.txt:1346) «The Fires of Nan-Gau* … 20 points»', '0-1 per model. Single Use. The Fires of Nan-Gau is a breath weapon: R N/A S 4 Penetración -2, Breath Weapon, Flaming Attacks, Magical Attacks.'],
  ct_weijin: [CXP + ' p.43 (pdf 38) «Standard Of Wei-Jin» + faq_cathay.txt:16 (60 pts)', 'A unit carrying the Standard of Wei-jin causes Fear. In addition, all enemy units within 12" of the model carrying the Standard of Wei-jin suffer a -1 modifier to their Leadership characteristic when making a Fear, Panic or Terror test.'],
  ct_dragoneye: [CXP + ' p.43 «Dragon’s Eye Banner» + faq_cathay.txt:27 «On a 4+»', 'When an enemy Wizard chooses a unit carrying the Dragon’s Eye Banner as the target of a spell, roll a D6. On a 4+, the Wizard’s controlling player must choose another target. If there is no other viable target in range, the spell cannot be cast.'],
  ct_maw: [CXP + ' p.44 (pdf 39) «Maw Shard» + faq_cathay.txt (50 pts)', 'If an enemy Wizard rolls any natural double when making a Casting roll whilst within 18" of the bearer of the Maw Shard, the spell is miscast, regardless of the casting result.'],
  ct_mask: [CXP + ' p.44 «Alchemist’s Mask» + faq_cathay.txt:34 «Power Level of 1»', 'The wearer of the Alchemist’s Mask can cast the Plague of Rust spell from the Lore of Elementalism as a Bound spell, with a Power Level of 1.'],
  ct_ringjet: [CXP + ' Dawn p.48 + faq_cathay.txt:57-61 (errata Dawn: «Delete the asterisk … Power Level of 1»)', '0-1 per model. The wielder of the Ring of Jet can cast the Unquiet Spirits spell from the Lore of Necromancy as a Bound Spell, with a Power Level of 1.'],
  ct_cloak: [CXP + ' p.44 «Cloak Of Po Mei … 50 points»', 'In addition to their randomly generated spells, the wearer of the Cloak of Po Mei knows all three spells from the Lore of Yin or the Lore of Yang (chosen by their controlling player). However, they can only cast a number of spells equal to their Level of Wizardry per turn.'],
  ct_fengshi_l: [CXP + ' p.44 «Learned Feng Shi Bo* … 15 points»', 'The owner of a Learned Feng Shi Bo knows one more spell (chosen in the usual way) than is normal for their Level of Wizardry. Note that this does not increase the Wizard’s Level.'],
  ct_monkey: [CXP + ' p.42 (pdf 37) «The Monkey King’s Wisdom … 75 points»', 'The Monkey King’s Wisdom: Combat S 10 Penetración -4, Magical Attacks, Multiple Wounds (D3), Requires Two Hands, Strike Last.'],
  ct_longma: [CXP + ' p.42 «Spirit Longma Spear … 25 points»', 'Spirit Longma Spear: Combat S+1 Penetración -3, Armour Bane (1), Magical Attacks. Models whose troop type is cavalry, monster or chariot only. Strength and Armour Piercing modifiers apply only during a turn in which the wielder charged.'],
  ct_sunmoon: [CXP + ' p.42 «Sun & Moon Blades … 20 points»', 'Sun & Moon Blades: Combat S Penetración -1, Extra Attacks (1), Magical Attacks, Requires Two Hands. If the wielder is struck a Killing Blow, roll a D6. On a roll of 4+, the Killing Blow is parried and discarded with no further effect.'],
  ct_warbird: [CXP + ' p.43 «The Armour Of The Warbird … 45 points»', 'Models whose troop type is regular infantry or heavy infantry only. The Armour of the Warbird is a suit of heavy armour. In addition, the wearer gains the Counter Charge, Fly (9) and Swiftstride special rules. However, the bearer cannot join a unit.'],
  ct_kunlan: [CXP + ' p.43 «Crystal Of Kunlan … 35 points»', 'The Crystal of Kunlan gives its bearer a 5+ Ward save against any wounds suffered. In addition, if a natural 6 is rolled when making the Ward save, every enemy model in base contact with the bearer suffers a Strength 3 hit with an AP of -. These attacks have the Flaming Attacks special rule.'],
  ct_crownjade: [CXP + ' p.43 «Crown Of Jade … 20 points»', 'The Crown of Jade gives its wearer a 4+ Ward save against any wounds suffered that were caused by a Magic Missile, a Magical Vortex, or an Assailment spell.'],
  tk_language: [CXP.replace('Arcane_Journal_-_Armies_of_Grand_Cathay', 'Arcane_Journal_-_Khemri') + ' p.33 «The Language Of The Priests»', 'For +35 points, this character may have the Arise! special rule and be a Level 1 Wizard. If so, this character knows spells from the Lore of Necromancy and must also be chosen to be the army’s Hierophant, even if it does not have the highest Level of Wizardry in your army. A Wizard with this special rule may wear armour without penalty.'],
  aj_cackling: [ 'Arcane_Journal_-_Westerland p.(Magic Weapons) «Cackling Blade … 65 Points» (aj_westerland.txt:2411)', 'Cackling Blade: Combat S+1 Penetración -1, Extra Attacks (+D6), Magical Attacks. If a natural 6 is rolled for the Extra Attacks (+D6) special rule, the wielder of the Cackling Blade immediately loses a single Wound.'],
  aj_fervour: ['Arcane_Journal_-_Westerland «Potion Of Fervour … 30 Points» (aj_westerland.txt:2547)', 'Single Use. During the Command sub-phase of their turn, the bearer of the Potion of Fervour can consume it. Until the end of that turn, the model has a +D3 modifier to its Attacks characteristic (to a maximum of 10). A model can only consume a single potion per Command phase.'],
  aj_quietude: ['Arcane_Journal_-_Westerland «Staff of Quietude … 35 points» (aj_westerland.txt:2570)', 'During the Command sub-phase of their turn, the bearer of the Staff of Quietude can attempt to unleash its power by making a Leadership test. If this test is passed, all Remains in Play spells currently in play are dispelled, including spells cast by friendly models.'],
  aj_disruption: ['Arcane_Journal_-_Westerland «Scroll of Disruption … 30 points» (aj_westerland.txt:2582)', 'Once per turn, the bearer of the Scroll of Disruption may re-roll a Dispel roll. When used, all dice are re-rolled, including any bonus or discard dice granted by special rules or magic items.'],
  aj_spellcraft: ['Arcane_Journal_-_Westerland «Tome of Spellcraft … 30 points» (aj_westerland.txt:2592)', 'Once per turn, the bearer of the Tome of Spellcraft may re-roll a Casting roll. When used, all dice are re-rolled, including any bonus or discard dice granted by special rules or magic items.'],
  tk_scr_withering: ['tow.whfb.app/magic-items/incantations-scrolls (consultada 2026-12-22; sin PDF del libro)', 'Scroll of Withering (50 pts) Hex, Casting Value 8, Range 21". Until your next Start of Turn sub-phase, the target enemy unit suffers a -1 modifier to its Strength and Initiative characteristics. It also can’t make Ward or Regeneration saves, and it can target an enemy unit engaged in combat.'],
  tk_scr_summoning: ['tow.whfb.app/magic-items/incantations-scrolls (2026-12-22)', 'Scroll of Summoning (45 pts) Enchantment, Casting Value 8, Range 21". The target friendly unit regains D3 lost Wounds. Until your next Start of Turn sub-phase, it also improves its Regeneration value by 1.'],
  tk_scr_awakening: ['tow.whfb.app/magic-items/incantations-scrolls (2026-12-22)', 'Scroll of Awakening (40 pts) Magic Missile, Casting Value 9, Range 27". Place a small (3") blast template over the centre of the target enemy unit. Any enemy model whose base is under the template risks suffering a single Strength 4 hit with an AP of -2.'],
  tk_scr_outcast: ['tow.whfb.app/magic-items/incantations-scrolls (2026-12-22)', 'Scroll of the Outcast Dead (35 pts) Magical Vortex, Casting Value 8, Range 18". Remains in play. Place a small (3") blast template within 18" of the caster. The template is difficult terrain and scatters D6" at each Start of Turn sub-phase. A unit (friend or foe) that moves through or under it suffers a Strength 4 hit with Penetración -2, with Multiple Wounds (D3). A unit that takes an unsaved wound must take a Panic test as if it had taken heavy casualties.'],
  tk_scr_urgency: ['tow.whfb.app/magic-items/incantations-scrolls (2026-12-22)', 'Scroll of Urgency (30 pts) Conveyance, Casting Value 7, Range 21". If the target friendly unit has already moved during this Movement phase (not including failed charge moves), it can immediately move again.'],
  tk_scr_smiting: ['tow.whfb.app/magic-items/incantations-scrolls (2026-12-22)', 'Scroll of Righteous Smiting (10 pts) Enchantment, Casting Value 7, Range Self. Remains in play. Friendly War Machines within the caster’s Command range can re-roll a single Artillery dice or Scatter dice per turn.'],
};

let nVis13 = 0;
let n = 0, ok = 0, sinBloque = 0, sinNum = 0, nInv = 0, okInv = 0, exc = 0; const bad = [], badInv = [], sin = [], badVis = [];
// Excepciones documentadas: cuerpo arrastrado del objeto vecino de la misma columna o cifra que el motor transcribe de la errata/FAQ (verificadas por regex en la FAQ).
const EXC = {
  spelleater: { tk: ['+0'], f: 'new/core_rulebook.txt', rx: /Spelleater Axe\s+Combat\s+S\s+-1/ }, // «F+0» del motor = «S» (sin modificador) de la tabla del libro
  tkaj_conqueror: { tk: ['+100'], f: 'new/aj_tk2.txt', rx: /bonus of 100 Victory Points/ }, // el motor escribe «+100 PV»; el libro «a bonus of 100 Victory Points»
  tkaj_phazerakt: { tk: ['2D6+3'], f: 'new/aj_tk2.txt', rx: /2D6\+3 Summoned Skeleton Warriors/ }, // la ventana de columna corta «2D6+3»; la frase está en el libro
};
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (typeof it.cost !== 'number' || k === '__plain' || !it.text) continue;
  const rxs = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rxs && !VIS13[k]) { sin.push(k + ' (sin nombre inglés)'); sinBloque++; continue; }
  const rx = new RegExp((rxs || 'ZZZ_NUNCA').replace(/\u2019|'/g, "[’']"), 'i'); const blocks = [], nocost = [];
  for (const f of files) { const Ls = src(f); for (let i = 0; i < Ls.length; i++) { const m = rx.exec(Ls[i]); if (!m) continue; const c = L.costFrom(Ls, i, m.index, m[0].length) ?? L.lookahead(Ls, i); if (c == null) { if (process.env.NOCOST) nocost.push({ f, line: i + 1, c: null, hdr: /^\s*\S?.{0,6}$/.test(Ls[i].slice(0, m.index)) && /\.{2,}|\s{3,}/.test(Ls[i].slice(m.index + m[0].length, m.index + m[0].length + 40)), t: cutNext(nt(L.block(f, i + 1, 14, m.index))) }); continue; } blocks.push({ f, line: i + 1, c, t: cutNext(nt(L.block(f, i + 1, 14, m.index))) }); } }
  if (VIS13[k]) { blocks.length = 0; blocks.push({ f: VIS13[k][0], line: 0, c: it.cost, t: nt(VIS13[k][1]), vis: true }); }
  const good = blocks.filter((b) => b.c === it.cost); const use = good.length ? good : blocks.length ? blocks : (nocost.some((b) => b.hdr) ? nocost.filter((b) => b.hdr) : nocost);
  if (!use.length) { sin.push(`${k} (sin bloque con cifra legible)`); sinBloque++; continue; }
  if (process.env.NOCOST && !good.length && !blocks.length) console.log('NOCOST ' + k + ' → ' + use.map((b) => b.f + ':' + b.line + (b.hdr ? '(cabecera)' : '(mención)')).join(' '));
  const all = use.map((b) => b.t).join(' ') + ' ' + FAQ.slice(0, 0);
  const tk = tok(it.text).filter((x) => !(/^\d+$/.test(x) && +x === it.cost) && !(/^\d+$/.test(x) && +x >= 100)); n++;
  if (!tk.length) { sinNum++; } else {
    const faltan = tk.filter((x) => !use.some((b) => nt(b.t).includes(x)) && !FAQ.includes(x));
    if (MUT === 'T' && k === 'sword_battle') faltan.push('99"');
    if (faltan.length) { const ex = EXC[k]; if (ex && faltan.every((x) => ex.tk.includes(x)) && ex.rx.test(fs.readFileSync(R + 'rules/' + ex.f, 'utf8'))) exc++; else bad.push(`${k} «${it.name}»: el motor lleva ${tk.join(' ')} y el libro (${use[0].f}:${use[0].line}) no trae ${faltan.join(' ')}`); } else ok++; }
  const best = use.map((b) => ({ b, falta: tok(b.t.replace(/\d+\s*[-–]\s*\d+/g, ' ')).filter((x) => (/^\d+\+$/.test(x) || /"$/.test(x) || /^\d*D\d/.test(x)) && x !== 'D6' && !nt(it.text).includes(x)) })).sort((a, b) => a.falta.length - b.falta.length)[0];
  if (VIS13[k]) { nVis13++; const sv = (t) => tok(nt(t).replace(/\bFAQ[\w. ]*?\d+(?:\.\d+)+/g, ' ').replace(/\d+-\d+/g, ' ').replace(/\b[FS]\s?(\d)/g, ' $1').replace(/\bFP\b|\bAP\b/g, ' ')).map((x) => x.replace(/^\+(?=\d+$)/, '')); const tt = sv(use[0].t).filter((x) => !(/^\d+$/.test(x) && +x === it.cost)), et = sv(it.text); const f1 = et.filter((x) => !tt.includes(x) && !(/^\d+$/.test(x) && +x === it.cost)), f2 = tt.filter((x) => !et.includes(x) && !(x === 'D6'));
    if (MUT === 'V' && k === 'ct_monkey') f1.push('99');
    if (f1.length || f2.length) badVis.push(`${k} «${it.name}»: motor trae ${f1.join(' ') || '—'} que la lectura visual no; la lectura trae ${f2.join(' ') || '—'} que el motor no (${use[0].f})`); continue; }
  nInv++; if (MUT === 'U' && nInv === 5) best.falta.push('77"');
  const xi = EXCI[k]; if (best.falta.length && xi && (xi.all || best.falta.every((x) => xi.tk.includes(x))) && xi.rx.test(nt(fs.readFileSync(R + 'rules/' + xi.f, 'utf8')).replace(/\s+/g, ' '))) { nExcI++; best.falta.length = 0; if (process.env.WHY) console.log('EXC ' + k + ': ' + xi.why); okInv++; }
  else if (!best.falta.length) okInv++; else badInv.push(`${k} «${it.name}»: el bloque (${best.b.f}:${best.b.line}) trae ${best.falta.join(' ')} y el texto del motor no`);
}
for (const b of badInv) console.log('REVISAR ' + b);
for (const b of badVis) console.log('FALLO visual ' + b);
console.log(`Oráculo 13 (texto de objetos): ${n} objetos con bloque · ${ok} con todos los números del motor en el libro · ${sinNum} sin números en su texto · ${exc} excepciones · ${bad.length} discrepancias · inverso: ${okInv}/${nInv} (${nExcI} con excepción probada por frase) · ${badInv.length} por revisar · ${nVis13} objetos con lectura visual/texto oficial transcrita (VIS13): ${badVis.length} discrepancias`);
for (const b of bad) console.log('FALLO ' + b);
console.log('LÍMITES (fuentes de VIS13): 32 de los 38 objetos están transcritos del PDF a imagen (Cathay AJ p.42-44, Battle March p.47-48, Sky Lantern p.35) o del OCR+errata; 4 de Dawn of the Storm Dragon (Beichai, Manto del Cielo, Fuegos de Nan-Gau, Anillo de Azabache) y los 6 Pergaminos de Settra salen SOLO de texto indexado (cathay_dawn.txt / tow.whfb.app), sin el PDF del libro; el AP del Cackling Blade se lee del OCR («=I)» = -1).');
console.log('LÍMITES: el dado simple «D6» no se exige en sentido inverso (el motor lo dice «dado»); el cuerpo de los hechizos ligados lo audita el Oráculo 10; los números de perfil (F+1, Penetración) los audita el Oráculo 2 (items3/4/6).');
console.log(`LÍMITES: ${sinBloque} objetos sin bloque legible (OCR/sin nombre inglés): ${sin.join(' · ')}.`);
process.exitCode = bad.length || badInv.length || badVis.length ? 1 : 0;
