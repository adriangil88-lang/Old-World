// Oráculo 61 (v1040) — BANDA VARIOPINTA: armadura contra disparo con equipo COMBINADO por modelo (Core p.174 «Different Armour», core.txt:5654-5658: «Against enemy shooting, use the armour value of the majority of the models in the unit»; FAQ Core: con empate se usa la mejor)
// + Ogros Devoradores (leg_ogres.txt:398-425): armadura ligera 6+; «any model may replace light armour with heavy armour» (grupo propio, independiente del arma): armadura pesada 5+; Ironfist «improves its armour value» en 1.
// v1040: un modelo puede llevar a la vez Ironfist Y armadura pesada (4+). Reparto de las opciones entre modelos (mgOv): 'max' (por defecto) las categorías se reparten desde el primer modelo → mismo modelo; 'min' alterna extremos → modelos distintos.
// Expectativa independiente: valor de cada modelo = 6 − (nº de mejoras), valor de la unidad = el de la mayoría, empate = el mejor. MUT=A..E rompen la expectativa.
import { R, DATA, game, U, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sv = (opts, models, mgOv) => { const s = game([{ type: 'ok_maneaters', models, opts, mgOv }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'shoot', active: 0 }); const u = U(s, 'ok_maneaters', 0); cur(s); return R.svOf(u); };
const base = DATA.UNITS.ok_maneaters.Sv; n++; if (base !== 6) bad(`Sv base de los Devoradores ${base}, el libro 6+ (armadura ligera)`);
for (const modo of ['max', 'min']) for (const models of [2, 3, 4, 5, 6]) for (let ha = 0; ha <= models; ha++) for (let ifi = 0; ifi <= models; ifi++) {
  n++; const paso = Array(models).fill(0);
  for (let j = 0; j < ifi; j++) paso[j]++;                                   // categoría arma: desde el primer modelo
  for (let j = 0; j < ha; j++) paso[modo === 'min' ? models - 1 - j : j]++;  // categoría armadura: mismo modelo (max) o desde el último (min)
  const cn = {}; for (const x of paso) cn[x] = (cn[x] || 0) + 1; const mx = Math.max(...Object.values(cn));
  let mejora = Math.max(...Object.keys(cn).filter((k) => cn[k] === mx).map(Number));
  if (MUT === 'A') mejora = Math.max(...paso); if (MUT === 'B') mejora = Math.min(1, mejora); if (MUT === 'C') mejora = paso.reduce((a, b) => a + b, 0) / models | 0; if (MUT === 'D' && modo === 'min') mejora = 0; if (MUT === 'E') mejora = Math.min(...paso);
  const esp = base - mejora, r = sv([...Array(ha).fill('ha'), ...Array(ifi).fill('if')], models, modo);
  if (r !== esp) bad(`${models} modelos, ${ha} con armadura pesada, ${ifi} con Ironfist, reparto ${modo}: motor Sv ${r}+; libro ${esp}+ (mejoras por modelo ${paso})`);
}
console.log('Cubierto (ya no es límite): cualquier reparto arbitrario modelo a modelo se audita con la colocación manual (oráculo 74, mgParse) y el reparto por defecto de todas las unidades (oráculo 78); aquí se mide la armadura según la mayoría con los repartos que produce cada uno.');
console.log(`Banda variopinta, armadura combinada contra disparo: ${n} comprobaciones.`);
console.log(`Oráculo 61 (Armadura variopinta): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
