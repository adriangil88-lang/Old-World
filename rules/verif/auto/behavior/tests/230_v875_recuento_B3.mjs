// v875 — Fase B3: reverificación ciega de las filas heredadas de Core + FAQ (rules/RECUENTO_CIEGO.md «Fase B3»)
import { T, R, DATA, ok, eq, cur, put, game, U, all } from '../lib3.mjs';
const SRC = 'rules/core.txt pp.104-105, 171, 204, 286; rules/new/faq_core.txt p.286 «Dead or Fled» (v875, rules/RECUENTO_CIEGO.md «Fase B3»)';

T('v875-horda-variantes-suben-filas', SRC, 'Horda (Core p.171): una variante que gana Horda (Manadas de caza de los Jinetes de Lobo, Perros Primigenios) sube en 1 el máximo de filas de su tipo de tropa', () => {
  const U0 = DATA.UNITS, base = { lightCav: 1, warBeasts: 1 };
  eq(U0.wolf_riders_hp.maxRank, base.lightCav + 1, 'Jinetes de Lobo (Manadas de caza): caballería ligera +1 y Horda +1');
  eq(U0.wolf_riders_amb_hp.maxRank, base.lightCav + 1, 'Jinetes de Lobo Emboscadores (Manadas de caza)');
  eq(U0.bm_primalhounds.maxRank, base.warBeasts + 1, 'Perros Primigenios: bestias de guerra +1 y Horda +1 (aj_beasts.txt, Primal Warhounds)');
  // invariante: toda unidad con Horda tiene al menos el máximo de su tipo de tropa +1
  for (const [k, d] of Object.entries(U0)) if (d.sr.includes('horde') && d.cat !== 'char' && DATA.TROOP[d.tt]) ok(d.maxRank >= Math.min(DATA.TROOP[d.tt].maxRank + 1, 3), k + ': Horda sin el +1 de filas (' + d.maxRank + ')');
});
T('v875-horda-perros-bonus-real', SRC, 'Perros Primigenios (20 modelos, 5 de frente): 3 filas tras la primera pero máximo +2 (bestias de guerra +1, Horda +1)', () => {
  const s = game([{ type: 'bm_primalhounds', models: 20 }], [{ type: 'orc_boyz', models: 10 }], { f: ['bm', 'orcs'] }); const u = U(s, 'bm_primalhounds'); u.files = 5; cur(s);
  eq(R.rankBonus(u), 2, 'bonificación de filas');
});
T('v875-infanteria-pesada-4-por-fila', SRC, 'Infantería pesada de las Falanges mercenarias: 4 modelos por fila bastan para la bonificación de filas (Core p.104)', () => {
  eq(DATA.UNITS.rc_sellswords_ph.minRank, 4, 'Mercenarios (Falange)');
  eq(DATA.UNITS.rc_vsellswords_ph.minRank, 4, 'Mercenarios veteranos (Falange)');
  const s = game([{ type: 'rc_sellswords_ph', models: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'] }); const u = U(s, 'rc_sellswords_ph'); u.files = 4; cur(s);
  eq(R.rankBonus(u), 1, '8 modelos en 2 filas de 4: +1');
});
T('v875-fu-personajes-montados-monstruo-carro', SRC, 'Fuerza de Unidad de personajes montados (Core p.105 y p.204): monstruo/behemot = Heridas iniciales; carro ligero 3 y pesado 5', () => {
  for (const [k, d] of Object.entries(DATA.UNITS)) {
    if (d.cat !== 'char' || !d.mount || k === 'tk_settra') continue; // Settra: carro pesado que se une a Carros de la Guardia como «carro ligero» (aj_tk.txt:923), FU 3 fijada a mano
    if (d.tt === 'monCreature' || d.tt === 'behemoth') eq(d.us, d.W, k + ': FU = Heridas');
    if (d.tt === 'lightChar') eq(d.us, 3, k + ': carro ligero'); if (d.tt === 'heavyChar') eq(d.us, 5, k + ': carro pesado');
  }
  eq(DATA.UNITS.de_dreadlord_dragon.us, 9, 'Señor Oscuro en Dragón Negro (W 9)');
  const s = game([{ type: 'de_dreadlord_dragon', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['de', 'empire'] }); cur(s);
  eq(R.usOf(U(s, 'de_dreadlord_dragon', 0)), 9, 'usOf');
});
T('v875-dead-or-fled-personaje-montado-un-cuarto', SRC, 'Dead or Fled (FAQ p.286): un personaje con FU = Heridas iniciales reducido al 25 % de sus Heridas (o menos) vale el 50 % de sus puntos', () => {
  const s = game([{ type: 'emp_general_griffon', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['empire', 'empire'], phase: 'combat' }); const u = U(s, 'emp_general_griffon', 0); cur(s);
  const pts = R.unitScore(s, u).pts;
  u.wounds = 2; eq(R.unitScore(s, u).vp, 0, '2 de 6 Heridas (33 %): 0');
  u.wounds = 1; eq(R.unitScore(s, u).vp, Math.ceil(pts / 2), '1 de 6 Heridas (16 %): la mitad');
  const v0 = (u.wounds = 6, R.scoreVP(s, 1)); u.wounds = 1; eq(R.scoreVP(s, 1) - v0, Math.ceil(pts / 2), 'scoreVP suma lo mismo que unitScore');
  const t = U(s, 'state_troops', 1); ok(R.unitScore(s, t).vp === 0, 'unidad de infantería intacta: 0');
});
