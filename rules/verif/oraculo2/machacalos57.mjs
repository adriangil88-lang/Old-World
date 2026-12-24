// Oráculo 57 (v1037) — «¡MACHÁCALOS!» (Grind Them Down!, Hueste Real Nehekhariana; rules/new/aj_tk2.txt:672-679): «Whilst within the General's Command range, friendly models whose troop type is
// 'Chariot' may re-roll the dice when rolling to determine the number of Impact Hits they cause.» Condiciones del texto: (1) lista Hueste Real; (2) tipo de tropa Carro (ligero o pesado, NO Personaje);
// (3) dentro del alcance de mando del General (12"); (4) opcional («may»): el jugador decide con la tirada a la vista; (5) se repiten TODOS los dados de impactos.
// Dados D3 del arnés: valores 1–3. MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, engage, charged, cloneType } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
cloneType('tk_chariot', 'tk_chariot_pj', { tt: 'char' }); cloneType('tk_chariot', 'tk_chariot_pes', { tt: 'heavyChar' });
const run = ({ lista = 'royalhost', tipo = 'tk_chariot', dist = 6, dice, resp, models = 1 }) => {
  const s = game([{ type: 'tk_king', models: 1 }, { type: tipo, models }], [{ type: 'state_troops', models: 10 }], { f: ['tk', 'empire'], phase: 'combat', active: 0, lists: [lista, 'empire'] });
  const a = U(s, tipo, 0), k = U(s, 'tk_king', 0), h = U(s, 'state_troops', 1); a.files = models; put(a, 36, 40); put(h, 36, 33, Math.PI / 2);
  engage(s, a, h, 'front'); charged(s, a, h, 5); a.impactPend = { t: h.id, dist: 5 }; put(k, a.x + dist, a.y);
  globalThis.__DQ = [...dice]; globalThis.__DF = () => 1; cur(s); const asked = [];
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], (q) => { asked.push(q.title); return /Mach/i.test(q.title) ? resp : undefined; });
  const txt = JSON.stringify(o.r); return { ask: asked.some((t) => /Mach/i.test(t)), imp: +(/Impactos de carga de [^"]*?: (\d+) impactos/.exec(txt)?.[1] ?? /repite los impactos \(\d+ → (\d+)\)/.exec(txt)?.[1] ?? -1) };
};
const chk = (nom, r, ask, imp) => { n++; if (MUT === 'A') ask = !ask; if (MUT === 'B') imp = imp === 1 ? 2 : 1; if (r.ask !== ask || (imp != null && r.imp !== imp)) bad(`${nom}: motor ofrece=${r.ask} impactos=${r.imp}; libro ofrece=${ask} impactos=${imp}`); };
for (const [p, q] of [[1, 3], [2, 1], [3, 2]]) {
  // Carro, Hueste Real, General a 6": se ofrece; 'y' = segunda tirada; 'n' = primera
  chk(`carro y ${p}→${q}`, run({ dice: [p, q], resp: 'y' }), true, q); chk(`carro n ${p}→${q}`, run({ dice: [p, q], resp: 'n' }), true, p);
  chk(`carro pesado ${p}→${q}`, run({ tipo: 'tk_chariot_pes', dice: [p, q], resp: 'y' }), true, q);
  // fuera del alcance de mando (>12"), otra lista, o tipo de tropa Personaje: no se ofrece, queda la primera tirada
  chk(`fuera de alcance ${p}`, run({ dist: 14, dice: [p, q], resp: 'y' }), MUT === 'C', p);
  chk(`otra lista ${p}`, run({ lista: 'grand', dice: [p, q], resp: 'y' }), MUT === 'D', p);
  chk(`Personaje ${p}`, run({ tipo: 'tk_chariot_pj', dice: [p, q], resp: 'y' }), MUT === 'E', p);
}
// varios dados (2 carros en fila): se repiten TODOS los dados
{ const r = run({ models: 2, dice: [1, 1, 3, 3], resp: 'y' }); n++; const exp = MUT === 'B' ? 3 : 6; if (!r.ask || r.imp !== exp) bad(`2 dados repetidos: motor ofrece=${r.ask} impactos=${r.imp}; libro ofrece=true impactos=${exp}`); }
console.log(`«¡Machácalos!»: ${n} comprobaciones (carro ligero/pesado, alcance de mando, lista, tipo Personaje, varios dados).`);
console.log('LÍMITE ABIERTO: la decisión opcional se prueba con respuesta forzada del jugador; la decisión de la IA («repite si queda bajo la media») viene de autoaprendizaje y no se audita aquí. Los Impactos propios del jinete por objeto no se ejercitan.');
console.log(`Oráculo 57 (¡Machácalos!): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
