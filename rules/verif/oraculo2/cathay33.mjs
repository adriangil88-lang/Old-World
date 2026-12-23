// Oráculo 33 (v1029) — ERRATAS Y PREGUNTAS FRECUENTES DE CATHAY (faq_cathay.txt v1.5.1): cada enmienda de texto se lee del FAQ (ancla literal) y se comprueba en el motor:
// Caballo de guerra sin Primera carga · Linterna Celeste sin Inquebrantable y con Inflamable · Icono de la Furia Celestial (Mando, sin trabar, Ld sin modificar, sin Volar) · Ojo del Dragón (4+) ·
// Máscara del Alquimista (Plaga de Óxido PL 1) · Anillo de Azabache (Espíritus Inquietos, Nigromancia, PL 1, sin asterisco) · Bombas de Linterna (una vez por partida, unidad no trabada) · Sello/Maw/Wei-Jin (puntos, en el Oráculo 31) ·
// preguntas: Baliza celestial no acumulativa, Impacto atronador no acumulativo, Maestría de los Vientos una vez por EJÉRCITO. Mutaciones A-E.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const FAQ = fs.readFileSync(new URL('../../new/faq_cathay.txt', import.meta.url), 'utf8').replace(/\s+/g, ' ');
const RS = fs.readFileSync(new URL('../../../app/js/rules.js', import.meta.url), 'utf8');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const anc = (re, what) => { n++; if (!re.test(FAQ)) { bad(`FAQ: ancla ausente «${what}»`); return false; } return true; };
const chk = (what, ok) => { n++; if (!ok) bad(what); };
const sr = (id) => DATA.UNITS[id].sr;
// Caballo de guerra: «Delete ‘First Charge’»
if (anc(/Cathayan Warhorse: Delete ‘First Charge’ from the list of/, 'Warhorse sin First Charge')) for (const id of ['ct_gatemaster_horse', 'ct_gatekeeper_horse', 'ct_lancers', 'ct_lancers_cdg']) chk(`${id}: conserva Primera carga (el FAQ la borra)`, MUT === 'A' ? false : !sr(id).includes('firstCharge'));
// Linterna: «Delete ‘Unbreakable’, then add ‘Flammable’»
if (anc(/Special Rules: Delete ‘Unbreakable’, then add ‘Flammable’ to/, 'Linterna sin Unbreakable + Flammable')) for (const id of ['ct_lanterns', 'ct_lanterns_amb', 'ct_lanterns_hail', 'ct_lanterns_amb_hail']) { chk(`${id}: conserva Inquebrantable`, !sr(id).includes('unbreakable')); chk(`${id}: falta Inflamable`, MUT === 'B' ? false : sr(id).includes('flammable')); }
// Icono de la Furia Celestial: Fase de Mando, no trabado, Ld sin modificar, enemigos sin Volar (X)
if (anc(/Icon of Heavenly Fury: Change the Points to ‘45’/, 'Icono (puntos)') && anc(/unleash its power by making a Leadership test/, 'Icono (Ld)') && anc(/unmodified Leadership\)/, 'Icono (Ld sin modificar)') && anc(/enemy units cannot use the Fly \(X\)/, 'Icono (sin Volar)') && anc(/if they are not engaged in combat, the bearer/, 'Icono (no trabado)') && anc(/During the Command sub-phase of their turn/, 'Icono (Mando)')) { const t = DATA.ITEMS.ct_icon.text; chk('Icono: texto sin «Fase de Mando»', /Fase de Mando/.test(t)); chk('Icono: texto sin «no está trabado»', /no está trabado/.test(t)); chk('Icono: Ld «sin modificar»', /sin modificar/.test(t)); chk('Icono: no impide Volar (X)', /no pueden usar Volar/.test(t)); chk('Icono: un solo uso', !!DATA.ITEMS.ct_icon.single && DATA.ITEMS.ct_icon.cmdUse === 'icon'); }
// Ojo del Dragón: «On a 4+»
if (anc(/Dragon’s Eye Banner: Change the second sentence as follows:/, 'Ojo del Dragón') && anc(/‘On a 4\+, the Wizard’s controlling player must choose/, 'Ojo del Dragón 4+')) chk(`Ojo del Dragón: umbral ${DATA.ITEMS.ct_dragoneye.deye}, FAQ 4`, DATA.ITEMS.ct_dragoneye.deye === (MUT === 'C' ? 3 : 4));
// Máscara: Plaga de Óxido, Elementalismo, Nivel de Poder 1
if (anc(/Alchemist’s Mask: Change the rule as follows:/, 'Máscara') && anc(/can cast the Plague of Rust spell from the Lore of Elementalism/, 'Máscara (Plaga)') && anc(/as a Bound spell, with a/, 'Máscara PL1')) { const m = DATA.ITEMS.ct_mask; chk('Máscara: hechizo atado', m.boundSpell === 'plague_rust'); chk(`Máscara: PL ${m.boundPL}, FAQ 1`, m.boundPL === 1); }
// Anillo de Azabache: Espíritus Inquietos (Nigromancia), PL 1, sin asterisco (0-1 por modelo ya no se marca con *)
if (anc(/Ring of Jet: Delete the asterisk \(\*\), then change the rule as follows: ‘The wielder of the Ring of Jet can cast the Unquiet Spirits spell from the Lore of Necromancy \(see page 333 of the Warhammer: the Old World rulebook\) as a Bound Spell, with a Power Level of 1\.’/, 'Anillo')) { const r = DATA.ITEMS.ct_ringjet; chk('Anillo: hechizo atado', r.boundSpell === 'unquiet'); chk(`Anillo: PL ${r.boundPL}, FAQ 1`, r.boundPL === (MUT === 'D' ? 2 : 1)); chk('Anillo: sin asterisco (star)', !r.star); }
// Bombas de Linterna: «Once per game … against a single enemy unit that is not engaged in combat»
if (anc(/Sky Lantern Bombs: Change the first sentence of the rule/, 'Bombas') && anc(/‘Once per game, if this model is equipped with Sky Lantern/, 'Bombas (texto)')) { const t = DATA.ITEMS.ct_skybombs.text; chk('Bombas de Linterna: «Una vez por partida»', /Una vez por partida/.test(t)); chk('Bombas de Linterna: unidad «no trabada»', /no trabada/.test(t)); }
// Preguntas
if (anc(/Heavenly Beacon allows you to modify the roll by \+1/, 'Baliza pregunta') && anc(/A: No, it’s not cumulative\. You may apply a \+1 or -1 modifier if you have one or more Sky Lanterns/, 'Baliza no acumulativa')) chk('Baliza celestial: el ajuste de emboscada debe ser ±1 como máximo (no suma por Linterna)', /live\(\(m\) => D\(m\)\.sr\.includes\('beacon'\)\)/.test(RS) && /bcnPlus !== s\.turn/.test(RS));
if (anc(/Thunderous Impact/, 'Impacto pregunta') && anc(/does it suffer a -2 modifier to its/, 'Impacto no acumulativo')) chk('Impacto atronador: debe reemplazar el efecto previo (filter k!==thund antes de push), no acumularlo', MUT === 'E' ? false : /g\.fx = \(g\.fx \|\| \[\]\)\.filter\(\(f\) => f\.k !== 'thund'\); g\.fx\.push\(\{ k: 'thund'/.test(RS));
if (anc(/Mastery of the Elemental Winds can only be used once per turn, but is this once per Wizard or once per army\? A: Once per army/, 'Maestría una vez por ejército')) chk('Maestría de los Vientos: una vez por turno y EJÉRCITO (s.mwK por jugador)', /s\.mwK !== turnKey\(s\) \+ ':' \+ u\.owner/.test(RS) && /s\.mwK = /.test(RS));
console.log('LÍMITE ABIERTO: se comprueba la presencia y el texto de cada enmienda, no su efecto en una partida (Disengage «Retirarse en buen orden», Lanza solo contra lo cargado, Comandante sin campeón, Capacitación del Ogro Cargador, Lore of Yin «descartar como de costumbre»); las dos preguntas de «no acumulativo» se verifican por el patrón del código, no por simulación');
console.log(`Oráculo 33 (erratas y FAQ de Cathay): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
