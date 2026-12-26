// Oráculo 10 (v1008) — CUERPO de cada hechizo: tipo, alcance, nº de impactos, Fuerza y Penetración leídos del texto del libro y contrastados con SPELLS del motor.
// Independiente de hechizos.mjs (que solo mira el valor de lanzamiento): aquí el emparejamiento es POR FIRMA, sin nombres. Un hechizo del motor es correcto si existe un bloque
// «Casting Value» del libro/FAQ cuya firma (CV, alcance, tipo, dados de impactos, F, Penetración) coincide con la suya; si no, se lista.
import fs from 'node:fs';
import { SPELLS } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^faq_|ocr300/.test(f)).map((f) => 'new/' + f)];
const blocks = [];
for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const m of ln.matchAll(/Casting Value:\s*(\d+)\+(?:\s*\/\s*(\d+)\+)?/g)) { const c = m.index; const seg = []; for (let k = i - 3; k <= i + 14 && k < L.length; k++) { let s = (L[k] || '').slice(Math.max(0, c - 2)); { const g = /\s{5,}/.exec(s.slice(14)); if (g) s = s.slice(0, 14 + g.index); const q = s.slice(14).search(/(Type:|Casting Value:|Range:|Effect:)/); if (q >= 0) s = s.slice(0, 14 + q); } s = s.slice(0, 130); if (k > i + 1 && /Casting Value:/.test(s)) break; if (k < i && /Casting Value:/.test(s)) { seg.length = 0; continue; } seg.push(s); }
    const t = seg.join(' ').replace(/\s+/g, ' ');
    const rg = /Range:\s*(Combat|Self|Unlimited|\d*D\d+["”]?|\d+["”]?)/i.exec(t), ty = [...t.slice(0, t.search(/Casting Value:/)).matchAll(/Type:\s*([A-Za-z ]+?)\s*(?:Casting|Range|Type|$)/gi)].pop() || /Type:\s*([A-Za-z ]+?)\s*(?:Casting|Range|$)/i.exec(t);
    const h0 = /(\d*D\d+(?:\+\d+)?|\d+|an?\s+single|a single|a)\s+Strength\s+(\d+)\s+hits?(?:[^.]*?AP\s+of\s+-?\s*(\d*))?/i.exec(t), h = h0 && [h0[0], /^an?/i.test(h0[1]) ? '1' : h0[1], h0[2], h0[3] || '0'];
    blocks.push({ f, l: i + 1, cv: [+m[1], m[2] ? +m[2] : null].filter(Boolean), range: rg ? (/^\d*D\d/i.test(rg[1]) ? (+(/^(\d*)D(\d+)/i.exec(rg[1])[1] || 1)) * (+/D(\d+)/i.exec(rg[1])[1]) : /^\d/.test(rg[1]) ? +rg[1].replace(/\D/g, '') : rg[1].toLowerCase()) : null, rangeDice: rg && /^\d*D\d/i.test(rg[1]) ? rg[1] : null, type: ty ? ty[1].trim().toLowerCase() : null, hits: h ? h[1].toUpperCase() : null, S: h ? +h[2] : null, ap: h ? +h[3] : null, t }); } }); }
console.error('bloques', blocks.length, 'con alcance', blocks.filter((b) => b.range != null).length, 'con impactos', blocks.filter((b) => b.hits).length);
const EFE10 = {}; let nEfe = 0; let n = 0, okc = 0, nRef = 0, nCvErr = 0, nFl = 0, nNa = 0, nTipo = 0; const bad = [];
const TIPO = { assail: 'assailment', missile: 'magic missile', hex: 'hex', vortex: 'vortex', enchant: 'enchantment', conveyance: 'conveyance' };
// Hechizos cuyo bloque no se puede leer por la maquetación del PDF (columnas rotas, OCR, hechizos ligados a objetos): se contrastan con una fuente CITADA (fichero, línea y texto exacto).
const T = (f) => { if (f.startsWith('LINEAS:')) { const [, ff, a, b, c0] = f.split(':'); return fs.readFileSync(R0 + ff, 'utf8').split('\n').slice(+a - 1, +b).map((x) => x.slice(+c0)).join(' ').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' '); } return fs.readFileSync(R0 + f, 'utf8').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' '); };
const REF10 = {
  burning_gaze: ['fof.txt', /Burning Gaze[\s\S]{0,300}Casting Value: 10\+ Range: 5D6" Effect: Draw a straight line, 5D6" in length[\s\S]{0,260}single Strength 4 hit with no armour save permitted/, 'fof.txt:4423-4434 (VL 10+ → 9+ por FAQ; alcance 5D6" = línea de 5D6")'],
  gaze_gork: ['LINEAS:rh.txt:2040:2056:68', /Gaze of Gork[\s\S]{0,200}Type: Magic Missile Casting Value: 9\+ Range: 5D6" Effect: Draw a straight line, 5D6" in length[\s\S]{0,200}Strength 5 hit, with an AP of -3/, 'rh.txt:2040-2056 (columna derecha)'],
  viletide: ['new/web_v907.txt', /Viletide: Change the spell's Casting Value to '9\+' and change its effect as follows:[\s\S]{0,200}5D6 Strength 1 hits, each with an AP of -2/, 'web_v907.txt:140-142 (errata: VL 9+, 5D6 impactos F1 Penetración−2)'],
  yang_constellation: ['new/cathay_notes.md', /Constellation of the Dragon: Magic Missile 7\+\/11\+ 18": 7\+ D6\+1 impactos F4 AP-; 11\+ 2D6\+2 F4 AP-1/, 'cathay_notes.md:20 (lectura visual del PDF Cathay AJ; el OCR de cathay_aj.txt:2887 es ilegible)'],
  yin_ancestral: ['new/cathay_notes.md', /Ancestral Warriors: Assailment 7\+\/11\+ Combat: 7\+ 2D3 impactos F2 AP-; 11\+ 2D6 F4 AP-1 Armour Bane\(2\)/, 'cathay_notes.md:22 (lectura visual del PDF Cathay AJ)'],
  tk_scr_summoning: ['new/web_v910.txt', /Scroll of Summoning, 45 pts: Enchantment, VC 8, alcance 21"/, 'web_v910.txt:63'],
  tk_scr_urgency: ['new/web_v910.txt', /Scroll of Urgency, 30 pts: Conveyance, VC 7, alcance 21"/, 'web_v910.txt:66'],
  tk_scr_awakening: ['new/web_v910.txt', /Scroll of Awakening, 40 pts: Magic Missile, VC 9, alcance 27"\. Plantilla pequeña \(3"\) sobre el centro de la unidad enemiga objetivo; cada modelo bajo ella arriesga un impacto F4 PA −2/, 'web_v910.txt:64'],
  lm_beam: ['new/leg_lizardmen.txt', /Beam of Chotec: This model can cast the following Bound spell, with a Power Level of 2: [\s\S]{0,400}Type: Magic Missile[\s\S]{0,200}Casting Value: 9\+[\s\S]{0,200}Range: 24"[\s\S]{0,300}suffers 3D3 Strength 5 hits, each with an AP of -2\.[\s\S]{0,200}Bound spell has the Flaming Attacks/, 'leg_lizardmen.txt:633-640'],
};
for (const [k, sp] of Object.entries(SPELLS)) { if (!sp.cv) continue; n++;
  if (REF10[k]) { const [f, re, cita] = REF10[k]; nRef++; let okk = re.test(T(f)); if (MUT === 'H' && k === 'viletide') okk = false; if (okk) okc++; else bad.push(`${k}: la fuente citada no confirma (${cita})`); continue; }
  const tipo = TIPO[sp.type]; const rg = (typeof sp.range === 'number' ? sp.range : null) || (typeof sp.friendRange === 'number' ? sp.friendRange : null) || (typeof sp.range === 'number' ? 0 : null); const esHits = sp.hits != null && sp.hits !== 0 && sp.hits !== '0' && sp.hits !== '';
  let c = blocks.filter((b) => (!tipo || !b.type || b.type.includes(tipo.split(' ').pop())) );
  const tipoOk = c.length; c = c.filter((b) => rg === 0 ? (b.range === 'combat' || b.range === 'self' || b.range === 'unlimited' || b.range == null || (typeof b.range === 'number' && (sp.text || '').includes(b.range + '"'))) : b.range === rg);
  if (esHits) { c = c.filter((b) => b.hits && b.hits === String(sp.hits).toUpperCase() && b.S === sp.s && (sp.noArmour ? true : b.ap === (sp.ap || 0))); if (MUT === 'H' && k === 'fireball') c = []; }
  if (sp.noArmour) c = c.filter((b) => /no armour (?:or Regeneration )?saves?/i.test(b.t));
  if (sp.flaming) { const f = c.filter((b) => /Flaming Attacks/i.test(b.t)); if (f.length) nFl++; else c = c.filter((b) => !b.hits); if (!f.length && esHits) c = []; }
  // coste de lanzamiento: debe coincidir con el bloque salvo erratas (las audita hechizos.mjs)
  const cvOk = c.some((b) => b.cv.includes(sp.cv)); if (!cvOk && c.length) nCvErr++;
  // números del texto del efecto del motor (dados, «N+», «N"»): deben estar TODOS en el bloque candidato (misma firma); si no, es un hueco del motor o una errata (EFE10)
  if (c.length && sp.text && !EFE10[k]) { const tok = [...new Set((sp.text.match(/\d*D\d+(?:\+\d+)?|\d+\+|\d+["”]/g) || []).map((x) => x.replace(/”/g, '"')))].filter((x) => x !== sp.cv + '+'); const norm = (t) => t.replace(/[”“]/g, '"').replace(/\u2019/g, "'").replace(/D(\d)"\+(\d)/g, 'D$1+$2"');
    const good = c.filter((b) => tok.every((x) => norm(b.t).includes(x))); if (MUT === 'N' && k === 'fireball') tok.push('99"'); if (!good.length || (MUT === 'N' && k === 'fireball')) { bad.push(`${k}: el texto del efecto del motor lleva ${tok.join(' ')} y ningún bloque con su firma los contiene todos`); continue; } nEfe++; }
  if (c.length) { okc++; nTipo++; if (sp.noArmour) nNa++; } else bad.push(`${k}: motor ${TIPO[sp.type] || sp.type} ${sp.cv}+ alc ${sp.range} ${esHits ? sp.hits + ' F' + sp.s + ' Penetración−' + sp.ap : ''}${sp.noArmour ? ' sin salvación' : ''}${sp.flaming ? ' flamígero' : ''} → ningún bloque del libro con esa firma`);
}
console.log(`Oráculo 10 (cuerpo de hechizos): ${n} hechizos · ${okc} con firma exacta del libro (tipo, alcance, impactos, F, Penetración, sin salvación, flamígero) · ${nRef} por fuente citada (REF10) · ${nCvErr} con valor de lanzamiento distinto del bloque (errata FAQ, ver hechizos.mjs) · ${nEfe} con los números del efecto presentes en el bloque · ${bad.length} SIN BLOQUE/EFECTO`);
for (const b of bad) console.log('FALLO ' + b);

// ── Sentido inverso: todo bloque «Casting Value» del libro/FAQ (sin duplicados) debe tener un hechizo del motor con su tipo, su alcance y, si hay impactos, sus dados/F/Penetración. ──
const SPV = Object.values(SPELLS).filter((sp) => !(MUT === 'I' && sp.type === 'missile' && sp.range === 24)); const vistos = new Set(); let nInv = 0, nInvOk = 0; const sinMotor = [];
for (const b of blocks) { if (!b.type) continue; const sig = [b.type, b.range, b.cv.join('/'), b.hits, b.S, b.ap, b.t.slice(0, 160).replace(/\s+/g, ' ')].join('|'); const sig2 = b.f.replace(/^new\//, '').replace(/core_rulebook|_ocr300/, '') + b.l; if (vistos.has(sig)) continue; vistos.add(sig); nInv++;
  const tp = Object.entries(TIPO).find(([, v]) => b.type.includes(v.split(' ').pop()))?.[0];
  const ok = SPV.some((sp) => sp.type === tp && (b.range === 'combat' || b.range === 'self' || b.range == null ? true : (sp.range === b.range || sp.friendRange === b.range || (sp.text || '').includes(b.range + '"'))) && (b.cv.some((v) => Math.abs(v - sp.cv) <= 2) || (sp.boost && b.cv.includes(sp.boost.cv))));
  if (ok) nInvOk++; else sinMotor.push(`${b.f}:${b.l} ${b.type} ${b.cv.join('/')}+ ${b.range}${b.hits ? ' ' + b.hits + ' F' + b.S + ' Penetración−' + b.ap : ''} «${b.t.slice(0, 110)}»`); }
console.log(`Sentido inverso: ${nInv} bloques distintos del libro/FAQ · ${nInvOk} con hechizo del motor de su tipo, alcance y dados · ${sinMotor.length} sin hechizo equivalente`);
for (const x of sinMotor.slice(0, 40)) console.log('FALLO SIN MOTOR ' + x);
console.log('LÍMITES: la firma comprueba tipo/alcance/dados/F/Penetración/sin salvación/flamígero; el texto libre del efecto (qué elige el jugador, duración, objetivos) lo cubren las pruebas de comportamiento (magia.mjs, hechizos de objeto en items*.mjs), no este oráculo.');

if (process.env.DBG) for (const b of blocks.filter((b) => new RegExp(process.env.DBG, 'i').test(b.t))) console.log(b.f, b.l, JSON.stringify({ cv: b.cv, r: b.range, h: b.hits, S: b.S, ap: b.ap }), b.t.slice(0, 420));
if (process.env.DBGL) { const [f, l] = process.env.DBGL.split(':'); for (const b of blocks.filter((b) => b.f === f && Math.abs(b.l - +l) < 6)) console.log(b.f, b.l, JSON.stringify({ cv: b.cv, r: b.range, h: b.hits, S: b.S, ap: b.ap }), b.t.slice(0, 900)); }
if (process.env.TRI) for (const k of process.env.TRI.split(',')) { const sp = SPELLS[k]; console.log('\n##', k, sp.type, sp.cv, sp.range, '\n  MOTOR:', sp.text); const tipo = TIPO[sp.type]; const rg = typeof sp.range === 'number' ? sp.range : null;
  for (const b of blocks.filter((b) => (!b.type || b.type.includes(tipo.split(' ').pop())) && (rg === 0 ? ['combat', 'self', 'unlimited', null].includes(b.range) : b.range === rg) && b.cv.some((v) => Math.abs(v - sp.cv) <= 2)).slice(0, 4)) console.log('  LIBRO', b.f + ':' + b.l, b.t.slice(0, 520)); }
process.exitCode = bad.length || sinMotor.length ? 1 : 0;
