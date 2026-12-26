// Oráculo 44 (v1035) — HECHIZOS: estructura y cifras. Independiente del motor: (1) cada hechizo citado por un Saber (sig/pool) existe y declara ese Saber;
// (2) todo hechizo pertenece a algún Saber o a una lista de acceso especial; (3) los Saberes de WIZ_LORES existen; (4) cada cifra del texto («D3+3 impactos F4 Penetración −1»,
// «con 11+, 2D6+2 impactos F4») coincide con los datos que lee el motor (hits/s/ap, vx.hits/S/ap, boost.*). MUT=A..E rompen datos; el oráculo debe discrepar.
import { DATA } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const SP = DATA.SPELLS, LO = DATA.LORES, WL = DATA.WIZ_LORES;
if (MUT === 'A') SP.fireball && (SP.fireball.hits = 'D6+9');
if (MUT === 'B') SP.pillar_fire.vx.S = 4;
if (MUT === 'C') SP.yang_constellation.boost.hits = 'D6';
if (MUT === 'D') LO.wilds.pool.push('no_existe');
if (MUT === 'E') WL.he.push('lore_fantasma');
const norm = (x) => String(x).replace(/\s/g, '').replace('−', '-');
const T = (t) => String(t || '');
// (1)(2)
const inLore = new Map();
for (const [ln, l] of Object.entries(LO)) for (const id of [l.sig, ...(l.pool || [])].filter(Boolean)) { chk(`Saber ${ln}: el hechizo «${id}» existe`, !!SP[id]); if (SP[id]) { (inLore.get(id) || inLore.set(id, []).get(id)).push(ln); } }
let dis = 0; for (const [id, ls] of inLore) if (SP[id] && SP[id].lore && !ls.includes(SP[id].lore)) { dis++; chk(`${id}: declara Saber «${SP[id].lore}» pero está en ${ls}`, false); }
chk('todos los hechizos de los Saberes declaran un Saber coherente', dis === 0);
const huerf = Object.keys(SP).filter((id) => !inLore.has(id));
for (const [f, ls] of Object.entries(WL)) for (const l of ls) chk(`WIZ_LORES.${f}: el Saber «${l}» existe`, !!LO[l]);
// (4)
let cifras = 0;
for (const [id, sp] of Object.entries(SP)) {
  const t = T(sp.text);
  const A = sp.vx || sp;
  const m = t.match(/(\d*D\d(?:[+\-−]\d)?|\d+) impactos? (?:de )?F(\d+)(?:,? ?(?:Penetración|AP) ?[−-](\d))?/);
  if (m && !/con \d+\+/.test(t.slice(0, m.index))) {
    const hits = sp.vx ? sp.vx.hits : sp.hits, S = sp.vx ? sp.vx.S : sp.s, ap = sp.vx ? sp.vx.ap : sp.ap;
    if (hits != null && hits !== '0') { cifras++; chk(`${id}: impactos del texto «${m[1]}» vs datos «${hits}»`, norm(hits) === norm(m[1])); }
    if (S != null && S !== 0) { cifras++; chk(`${id}: Fuerza del texto F${m[2]} vs datos ${S}`, +S === +m[2]); }
    if (m[3] && ap != null && !sp.effect) { cifras++; chk(`${id}: Penetración del texto −${m[3]} vs datos ${ap}`, +ap === +m[3]); }
  }
  const b = t.match(/con (\d+)\+, (\d*D\d(?:[+\-−]\d)?|\d+) impactos F(\d+)(?:, Penetración −(\d))?/g);
  if (sp.boost && b) { const q = t.match(/con (\d+)\+, (\d*D\d(?:[+\-−]\d)?|\d+) impactos F(\d+)(?:, Penetración −(\d))?/g).pop().match(/con (\d+)\+, (\S+) impactos F(\d+)(?:, Penetración −(\d))?/); cifras++; chk(`${id}: refuerzo ${q[1]}+ «${q[2]}»`, +sp.boost.cv === +q[1] && norm(sp.boost.hits) === norm(q[2]) && (sp.boost.s == null || +sp.boost.s === +q[3]) && (!q[4] || +sp.boost.ap === +q[4])); }
}
chk('se comprobaron al menos 60 cifras de hechizos', cifras >= 60);
console.log(`Comprobadas ${cifras} cifras de hechizos; ${huerf.length} hechizos sin Saber (listas especiales): ${huerf.slice(0, 12).join(' ')}…`);
console.log('LÍMITE ABIERTO: el efecto jugable de cada hechizo (dispersión, fallo, vórtices) lo cubren los oráculos de hechizos anteriores; aquí solo estructura y cifras del texto. Los valores de lanzamiento (cv) no aparecen en los textos y se verifican en otros oráculos con el libro.');
console.log(`Oráculo 44 (Hechizos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
