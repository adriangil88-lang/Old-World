// v900 — Fase C7, libro 2 (aj_tk2.txt): reglas de ejército de la Hueste Real y lista del Culto Mortuorio.
import { c5, setBook5, srcRef, srcRefIn, S, bl, R, DATA, UN, game, U, put, cur, engage, charged, fight, msgs, resetDice, diceAll, dice, rl, dl, dU, wsl, withoutSr, mk, eff, cost, eqr, asks, join } from './c7_lib.mjs';
import { melee } from './c7_h.mjs';
import fs from 'node:fs';
import { shotOf } from './c7_lib.mjs';
const F = 'rules/new/aj_tk2.txt';
const RH = 'royalhost', MC = 'mortuary';
const A = (arr, lim = 2000, list = RH) => DATA.armyIssues(arr, lim, 'open', list).filter((x) => !/Mínimo 3 unidades|Necesitas un General|Unidades básicas: al menos/.test(x));
const hit = (arr, lim, list, rx) => A(arr, lim, list).some((x) => rx.test(x));
const coh = (n = 20) => mk('tk_cohort', n, { mix: n / 2 });
const K = () => mk('tk_king', 1, { gen: true });
const HP = () => mk('tk_hpriest', 1, { gen: true });
const mcBase = (extra = []) => [HP(), mk('tk_scorpion', 1), mk('tk_scorpion', 1), mk('tk_warriors', 20), mk('tk_warriors', 20), mk('tk_archers', 20), ...extra];
export function rhRules() {
  setBook5('aj_tk2', 'AT', F);
  // ---- Machácalos (Grind Them Down!)
  { const r = srcRef(/Whilst within the General.s Command range, friendly models/), loc = rl(/Machácalos: \$\{u\.name\} repite los impactos/);
    const run = (list, genNear, dvs) => { const s = game([{ type: 'tk_chariot', models: 3 }, { type: 'tk_king', models: 1, gen: true }], [{ type: 'orc_boyz', models: 10 }], { f: ['tk', 'orcs'], lists: [list, 'grand'], phase: 'combat' }); const c = U(s, 'tk_chariot', 0), k = U(s, 'tk_king', 0), e = U(s, 'orc_boyz', 1); if (!genNear) put(k, 60, 60); engage(s, c, e); charged(s, c, e, 5); put(k, c.x - 8, c.y + (genNear ? 4 : 60)); c.impactPend = { t: e.id, dist: 5 }; cur(s); resetDice(); dice(dvs); diceAll(1); const w = wsl(() => fight(s, [])); const ev = []; return { log: w.log, m: msgs(w.r) }; };
    const imp = (x) => x.log.filter((l) => l.def.type === 'orc_boyz').find((l) => l.S === 4 && l.hits > 0 && l.ap === 0)?.hits;
    c5('Machácalos (Hueste Real): dentro del alcance de mando del General, los modelos de carro repiten los dados de Impactos (con 1 y luego 3 se aplica la repetición: mensaje «Machácalos»)', r, () => { const a = run(RH, true, [1, 1, 1, 3, 3, 3]); return /Machácalos/.test(a.m) || a.m.slice(0, 200); }, loc, 'la regla nunca se aplicaba: el motor buscaba «chariot» en el tipo de tropa (valores reales lightChar/heavyChar); ahora comprueba «char»');
    c5('Machácalos: fuera del alcance de mando del General (el General a 44") no hay repetición', r, () => { const a = run(RH, false, [1, 1, 1, 3, 3, 3]); return !/Machácalos/.test(a.m) || 'repitió'; }, loc);
    c5('Machácalos: solo en una Hueste Real (en el Gran Ejército no existe)', r, () => { const a = run('grand', true, [1, 1, 1, 3, 3, 3]); return !/Machácalos/.test(a.m) || 'repitió en Gran Ejército'; }, loc);
    c5('Machácalos: la repetición es OPCIONAL («may re-roll»): se pide la decisión al jugador y se puede rechazar (con respuesta «no» se conservan los impactos originales)', r, () => { const s = game([{ type: 'tk_chariot', models: 3 }, { type: 'tk_king', models: 1, gen: true }], [{ type: 'orc_boyz', models: 10 }], { f: ['tk', 'orcs'], lists: [RH, 'grand'], phase: 'combat' }); const c = U(s, 'tk_chariot', 0), k = U(s, 'tk_king', 0), e = U(s, 'orc_boyz', 1); engage(s, c, e); charged(s, c, e, 5); put(k, c.x - 8, c.y + 4); c.impactPend = { t: e.id, dist: 5 }; cur(s); const o = asks(s, (x) => { resetDice(); dice([1, 1, 1, 3, 3, 3]); diceAll(1); return fight(x, []); }); const t = o.needs.find((n) => /Machácalos/.test(n.title)); return !!t && t.opts.length === 2 || `sin decisión: ${o.needs.map((n) => n.title).join('|')}`; }, loc, 'la repetición se aplicaba siempre aunque empeorase el resultado: ahora es una decisión del jugador (popup) y la IA repite si queda por debajo de la media', 'añadido popup «Machácalos» (rules.js)'); }
  // ---- Disciplina firme / Jinetes magistrales / Emboscada
  { const r = srcRef(/A unit with this special rule can Volley Fire during a turn/), loc = dl(/steadfastDisc/);
    c5('Disciplina inquebrantable (Steadfast Discipline): la regla existe en las Cohortes de Infantería y de Caballería y en las tropas disponibles de la Hueste Real', r, () => ['tk_cohort', 'tk_cohort_ph', 'tk_cohort_cav', 'tk_cohort_cav_cc', 'tk_cohort_a', 'tk_cohort_ca'].every((t) => UN[t].sr.includes('steadfastDisc')) || 'falta en alguna cohorte', loc);
    const nsh = (add) => { const d = DATA.UNITS.tk_archers, old = d.sr; if (add) d.sr = [...old, 'steadfastDisc']; try { const s = game([{ type: 'tk_archers', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['tk', 'orcs'], lists: [RH, 'grand'], phase: 'shoot' }); const a = U(s, 'tk_archers', 0), t = U(s, 'orc_boyz', 1); put(a, 36, 30); put(t, 36, 14, Math.PI / 2); a.moved = true; a.files = 5; return shotOf(s, a, t).n; } finally { d.sr = old; } };
    c5('Disciplina inquebrantable: la unidad puede hacer Fuego Escalonado (rango trasero también) aunque se haya movido (sin la regla, tras moverse solo dispara el rango delantero)', r, () => { const a = nsh(true), b = nsh(false); return (a > b) || `con ${a} sin ${b}`; }, loc);
    c5('Disciplina inquebrantable: Fuego Escalonado también al Plantarse y Disparar (el motor evalúa has(u,steadfastDisc) con standShoot activo, sin exigir no haberse movido)', r, () => /!standShoot && !\(u\.moved \|\| u\.rallied\)\) \|\| has\(u, 'steadfastDisc'\)/.test(fs.readFileSync(new URL('../../app/js/rules.js', import.meta.url), 'utf8')), loc, null, 'lectura del código: la condición admite steadfastDisc con standShoot');
  }
  { const r = srcRef(/0-1 unit of Skeleton Horse Archers per 1,000 points may/), loc = dl(/tk_horse_archers_mo/);
    const ha = (n) => Array.from({ length: n }, () => mk('tk_horse_archers_mo', 5));
    c5('Jinetes magistrales (Masterful Outriders): 0-1 unidad de Arqueros Esqueleto a caballo por cada 1000 puntos tiene Corredores de carros gratis (la variante existe, es gratuita respecto de la base)', r, () => DATA.UNITS.tk_horse_archers_mo.ppm === DATA.UNITS.tk_horse_archers.ppm && DATA.UNITS.tk_horse_archers_mo.sr.includes('chariotRun'), loc);
    c5('Jinetes magistrales: dos unidades de la variante con 2000 puntos son válidas; tres superan el límite 0-1 por cada 1000', r, () => !hit([K(), ...ha(2), coh(), coh()], 2000, RH, /Corredores|Jinetes veteranos|0-1/) && hit([K(), ...ha(3), coh(), coh()], 2000, RH, /Corredores|Jinetes veteranos|0-1/) || A([K(), ...ha(3), coh(), coh()], 2000, RH).join('|').slice(0, 200), loc);
    c5('Jinetes magistrales: la variante gratuita solo existe en la Hueste Real (en el Gran Ejército no se permite)', r, () => hit([K(), ...ha(1), coh(), coh()], 2000, 'grand', /Corredores gratis\): no disponible/) || A([K(), ...ha(1), coh(), coh()], 2000, 'grand').join('|').slice(0, 200), loc); }
  { const r = srcRef(/0-1 unit of Skeleton Skirmishers per 1,000 points may/), loc = dl(/tk_skirmishers_amb/);
    const sk = (n) => Array.from({ length: n }, () => mk('tk_skirmishers_amb', 10));
    c5('Emboscada (Lay in Wait): 0-1 unidad de Escaramuzadores Esqueleto por cada 1000 puntos tiene Emboscadores gratis', r, () => DATA.UNITS.tk_skirmishers_amb.ppm === DATA.UNITS.tk_skirmishers.ppm && DATA.UNITS.tk_skirmishers_amb.sr.includes('ambush'), loc);
    c5('Emboscada: tres unidades con 2000 puntos superan el límite 0-1 por cada 1000', r, () => hit([K(), ...sk(3), coh(), coh()], 2000, RH, /Emboscar|Emboscada|0-1/) || A([K(), ...sk(3), coh(), coh()], 2000, RH).join('|').slice(0, 200), loc);
    c5('Emboscada: solo en la Hueste Real', r, () => hit([K(), ...sk(1), coh(), coh()], 2000, 'grand', /Emboscar: gratis\): no disponible/) || A([K(), ...sk(1), coh(), coh()], 2000, 'grand').join('|').slice(0, 200), loc); }
}
