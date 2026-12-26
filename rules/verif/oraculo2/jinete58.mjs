// Oráculo 58 (v1039) — IMPACTOS DE CARGA DEL JINETE POR OBJETO (Corona de Astas, Aspecto del Jabalí; aj_wood.txt:2583-2586 y 3021-3023; FAQ Core p.12: los Impactos del jinete son aparte de los de la montura).
// Libro: «Crown of Antlers gives its wearer the Armour Bane (1) and Impact Hits (D3) … Impact Hit has an Armour Piercing characteristic of −2»; «the Aspect of the Boar improves the Armour Piercing of its weapon(s)
// by 1 during a turn in which it charged and gains the Impact Hits (1) special rule.» Comprobamos (1) datos del objeto, (2) nº de impactos en carga real: portador a pie D3 / 1; sobre Gran Ciervo (Impactos (1) propios)
// = 1 + D3 (dos tiradas aparte); sin objeto = lo de la montura; (3) sin carga (distancia < 3") no hay Impactos. MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, engage, charged, cloneType } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
import { readFileSync } from 'node:fs';
const IT = JSON.parse(JSON.stringify({ c: DATA.ITEMS?.crown_antlers || null, b: DATA.ITEMS?.k_boar || null }));
{ const c = IT.c, b = IT.b; n += 2; if (!c || !b) bad('no se localizan los objetos en DATA.ITEMS');
  else { const okC = c.impactIt?.n === 'D3' && c.impactIt?.ap === 2 && c.ab === 1 && c.impactIt?.ab === 1, okB = b.impactIt?.n === '1' && (b.impactIt?.ap ?? 0) === 0 && b.chAp === 1;
    if (!okC || MUT === 'A') bad('Corona de Astas: datos distintos del libro (Impactos D3, Penetración −2, Perforante 1)'); if (!okB || MUT === 'B') bad('Aspecto del Jabalí: datos distintos del libro (Impactos 1, Penetración +1 a las armas al cargar)'); } }
const run = (tipo, items, dado, dist = 5, fac = 'wood') => {
  const s = game([{ type: tipo, models: 1, items }], [{ type: 'state_troops', models: 10 }], { f: [fac, 'empire'], phase: 'combat', active: 0 });
  const a = U(s, tipo, 0), h = U(s, 'state_troops', 1); put(a, 36, 40); put(h, 36, 33, Math.PI / 2);
  engage(s, a, h, 'front'); if (dist > 0) { charged(s, a, h, dist); a.impactPend = { t: h.id, dist }; }
  globalThis.__DQ = Array(8).fill(dado); globalThis.__DF = () => 1; cur(s);
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], () => undefined);
  return [...JSON.stringify(o.r).matchAll(/Impactos de carga de [^"]*?: (\d+) impactos/g)].map((m) => +m[1]);
};
for (const d of [1, 2, 3]) {
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  let e; n++; e = MUT === 'C' ? 1 : d; { const r = run('we_lord', ['crown_antlers'], d); if (sum(r) !== e || r.length !== 1) bad(`Corona a pie, dado ${d}: motor [${r}]; libro [${e}]`); }
  n++; e = [1, d]; { const r = run('we_lord_stag', ['crown_antlers'], d); if (MUT === 'D') e = [1 + d]; if (r.join() !== e.join()) bad(`Corona sobre Gran Ciervo, dado ${d}: motor [${r}]; libro [${e}] (montura y jinete aparte)`); }
  n++; e = [1]; { const r = run('we_lord_stag', [], d); if (r.join() !== e.join()) bad(`Gran Ciervo sin objeto, dado ${d}: motor [${r}]; libro [${e}]`); }
  n++; e = MUT === 'E' ? [] : [1]; { const r = run('we_lord', ['k_boar'], d); if (r.join() !== e.join()) bad(`Aspecto del Jabalí a pie, dado ${d}: motor [${r}]; libro [${e}]`); }
  // 'Eadbuttin' 'At (rh.txt:1922): Impactos (1) con Penetración −2 del portador; FAQ Core p.12: los del jinete se hacen aparte de los del carro
  n++; e = MUT === 'F' ? [] : [1]; { const r = run('orc_warboss', ['eadbuttin'], d, 5, 'orcs'); if (r.join() !== e.join()) bad(`'Eadbuttin' a pie, dado ${d}: motor [${r}]; libro [${e}]`); }
  n++; e = MUT === 'G' ? [d + 1] : [d + 1, 1]; { const r = run('black_warboss_chariot', ['eadbuttin'], d, 5, 'orcs'); if (r.join() !== e.join()) bad(`'Eadbuttin' en carro, dado ${d}: motor [${r}]; libro [${e}] (carro D6+1 y portador 1, aparte)`); }
  n++; e = [d + 1]; { const r = run('black_warboss_chariot', [], d, 5, 'orcs'); if (r.join() !== e.join()) bad(`carro sin objeto, dado ${d}: motor [${r}]; libro [${e}]`); }
  n++; { const r = run('orc_warboss', ['eadbuttin'], d, 0, 'orcs'); if (r.length) bad(`'Eadbuttin' sin carga, dado ${d}: motor [${r}]; libro []`); }
  n++; { const r = run('we_lord', ['crown_antlers'], d, 0); if (r.length) bad(`sin carga (sin Impactos), dado ${d}: motor [${r}]; libro []`); }
}
// Fuerza y Penetración de cada Impacto del jinete (defensor: Caballeros con T4 y salvación 3+; por impacto se tiran [herir, salvar]):
cloneType('empire_knights', 'kn_t4', { T: 4 });
const baj = (tipo, items, q, fac) => {
  const s = game([{ type: tipo, models: 1, items }], [{ type: 'kn_t4', models: 5 }], { f: [fac, 'empire'], phase: 'combat', active: 0 });
  const a = U(s, tipo, 0), h = U(s, 'kn_t4', 1); put(a, 36, 40); put(h, 36, 33, Math.PI / 2); engage(s, a, h, 'front'); charged(s, a, h, 5); a.impactPend = { t: h.id, dist: 5 };
  globalThis.__DQ = q; globalThis.__DF = () => 1; cur(s);
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], () => undefined);
  const m = /Impactos de carga[^"]*?: \d+ impactos → (\d+) bajas/.exec(JSON.stringify(o.r)); return m ? +m[1] : -1;
};
const need = (S, T) => (S >= 2 * T ? 2 : S > T ? 3 : S === T ? 4 : S * 2 <= T ? 6 : 5); // tabla «para herir» del libro, calculada aparte del motor
{ const Sw = DATA.UNITS.orc_warboss.S, Sl = DATA.UNITS.we_lord.S, nw = need(MUT === 'H' ? Sw - 1 : Sw, 4), nl = need(Sl, 4);
  const sv = DATA.UNITS.kn_t4.Sv; if (sv !== 3) bad('el defensor de prueba no tiene salvación 3+');
  const cas = [
    ["'Eadbuttin' hiere con la F del portador y Penetración −2 (dado 4 no salva)", () => baj('orc_warboss', ['eadbuttin'], [nw, 4], 'orcs'), MUT === 'I' ? 0 : 1], ["'Eadbuttin' no hiere con un dado menos", () => baj('orc_warboss', ['eadbuttin'], [nw - 1, 4], 'orcs'), 0],
    ["'Eadbuttin' la salvación 6 se supera", () => baj('orc_warboss', ['eadbuttin'], [nw, 6], 'orcs'), 0],
    ['Corona hiere con la F del portador', () => baj('we_lord', ['crown_antlers'], [1, nl, 4], 'wood'), 1], ['Corona no hiere con un dado menos', () => baj('we_lord', ['crown_antlers'], [1, nl - 1, 4], 'wood'), 0],
    ['Corona Penetración −2 (dado 4 no salva)', () => baj('we_lord', ['crown_antlers'], [1, nl, 4], 'wood'), 1], ['Aspecto del Jabalí: Impacto sin Penetración (dado 3 salva)', () => baj('we_lord', ['k_boar'], [nl, 3], 'wood'), MUT === 'J' ? 1 : 0],
    ['Aspecto del Jabalí: dado 2 no salva', () => baj('we_lord', ['k_boar'], [nl, 2], 'wood'), 1]];
  for (const [nom, f, e] of cas) { n++; const r = f(); if (r !== e) bad(`${nom}: motor ${r} bajas; libro ${e}`); } }
console.log(`Impactos del jinete por objeto: ${n} comprobaciones (Corona de Astas, Aspecto del Jabalí, ’Eadbuttin’ ’At, montura con y sin objeto, sin carga).`);
console.log('LÍMITE ABIERTO: la Fuerza del jinete se toma de su perfil en los datos (verificado por otros oráculos); el Perforante (1) de la Corona (Armour Bane) en los Impactos no se ejercita aquí; el ’Eadbuttin’ ’At sí se cuenta (número de impactos y separación del carro).');
console.log(`Oráculo 58 (Impactos del jinete): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
