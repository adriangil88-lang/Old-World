// v904 — Fase F, bloque 6: Mano de Khaine, CV 8+ (libro) frente a 7+ (FAQ FoF p.186): la FAQ prevalece.
import { H, R, DATA, row, S, M, ok, eq, FAQFOF, FOF } from './f_h.mjs';
export function run() {
  const sp = DATA.SPELLS.hand_khaine;
  row('mano_khaine', 'Mano de Khaine: el libro (FoF) dice CV 8+ pero la FAQ FoF p.186 la cambia a 7+: el motor usa 7 (FAQ > libro)', S(FAQFOF, /Hand of Khaine: Change the spell.s Casting Value to/) + ' ; libro: ' + S(FOF, /Casting Value: 8\+/), M(/hand_khaine: \{ name: 'Mano de Khaine'/, 'data.js'), () => { eq(sp.cv, 7, 'cv de los datos'); return true; }, { desc: 'DATA.SPELLS.hand_khaine.cv' });
  row('mano_khaine', 'Mano de Khaine: asalto, 1 impacto F4 sin salvación por armadura, rango de combate (resto de la ficha igual al libro)', S(FOF, /Strength 4 hit with no armour/), M(/hand_khaine: \{ name: 'Mano de Khaine'/, 'data.js'), () => { eq([sp.type, sp.s, sp.noArmour, sp.range], ['assail', 4, true, 0], 'ficha'); return true; }, { desc: 'DATA.SPELLS.hand_khaine' });
  row('mano_khaine', 'Mano de Khaine: el lanzamiento exige 7+ (la tirada se compara con sp.cv)', S(FAQFOF, /Hand of Khaine/), M(/if \(tot < sp\.cv\)/), () => { ok(sp.cv === 7 && !Object.values(DATA.SPELLS).some((x) => x !== sp && /Mano de Khaine/.test(x.name || '') ), 'una sola ficha con 7+'); return true; }, { desc: 'unicidad de la ficha' });
}
