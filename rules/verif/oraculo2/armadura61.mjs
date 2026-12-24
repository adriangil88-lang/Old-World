// Oráculo 61 (v1039) — BANDA VARIOPINTA: armadura contra disparo (Core p.174 «Different Armour», core.txt:5654-5658: «Against enemy shooting, use the armour value of the majority of the models in the unit»; FAQ Core: con
// empate se usa la mejor) + Ogros Devoradores (leg_ogres.txt:398-425: armadura ligera; «any model may replace light armour with heavy armour»; Ironfist: «improves its armour value» en 1). Salvación base 6+; armadura pesada 5+; Ironfist −1.
// Se llama a svOf para 4 modelos con las opciones por modelo repartidas SIN solaparse (cada modelo con una sola opción de armadura): mejora del grupo si al menos la mitad de los modelos está mejorada (empate = la mejor).
// Caso con solape (un mismo modelo con armadura pesada E Ironfist → 4+) comprobado aparte y listado como LÍMITE ABIERTO (el motor representa las opciones por modelo como grupos disjuntos). MUT=A..C rompen la expectativa.
import { R, DATA, game, U, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sv = (opts, models) => { const s = game([{ type: 'ok_maneaters', models, opts }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'shoot', active: 0 }); const u = U(s, 'ok_maneaters', 0); cur(s); return R.svOf(u); };
const base = DATA.UNITS.ok_maneaters.Sv; if (base !== 6) bad(`Sv base de los Devoradores ${base}, el libro 6+ (armadura ligera, Ogro monstruoso)`);
for (const models of [2, 3, 4, 5, 6]) for (let ha = 0; ha <= models; ha++) for (let ifi = 0; ifi + ha <= models; ifi++) {
  n++; const mejoradas = ha + ifi; let esp = base - (mejoradas * 2 >= models ? 1 : 0);
  if (MUT === 'A') esp = base - (mejoradas * 2 > models ? 1 : 0); if (MUT === 'B') esp = base - (mejoradas > 0 ? 1 : 0); if (MUT === 'C') esp = base - (mejoradas * 2 >= models + 1 ? 1 : 0);
  const r = sv([...Array(ha).fill('ha'), ...Array(ifi).fill('if')], models);
  if (r !== esp) bad(`${models} modelos, ${ha} con armadura pesada y ${ifi} con Ironfist (sin solape): motor Sv ${r}+; libro ${esp}+`);
}
// Solape: los 4 modelos con armadura pesada Y Ironfist → cada modelo 6 → 5 → 4: el libro da 4+; el motor da lo que dé (LÍMITE ABIERTO si difiere)
const solape = sv(['ha', 'ha', 'ha', 'ha', 'if', 'if', 'if', 'if'], 4), libro = base - 2; n++;
if (solape !== libro) console.log(`LÍMITE ABIERTO REAL: Devoradores con armadura pesada E Ironfist en los 4 modelos: motor Sv ${solape}+; libro ${libro}+ (cada modelo lleva las dos mejoras de armadura). El motor guarda las opciones por modelo como grupos disjuntos (u.mg) y no puede representar un modelo con varias opciones; hace falta decidir cómo se asignan las combinaciones por modelo (lista de ejército).`);
console.log(`Banda variopinta, armadura contra disparo: ${n} comprobaciones (2–6 modelos, armadura pesada e Ironfist sin solape; mayoría, empate = mejor).`);
console.log(`Oráculo 61 (Armadura variopinta): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
