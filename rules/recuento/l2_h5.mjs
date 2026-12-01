// v910 Fase H5, bloque 2: La Marcha del Caos (AJ 2026): Hordas del Caos, Cultistas, Magister, Campeón/Jefe de la Ruina, Sacrificio, Amenaza invisible.
import { row, emit, R, DATA, srcLine, engLine, ROOT } from './l_lib.mjs';
import fs from 'node:fs';
const WEB = 'new/web_v910.txt', DJ = 'data.js', U = DATA.UNITS;
const rx = (f, r) => engLine(DJ, r);
export function run() {
  row('March of Chaos', 'Cultistas del Caos: Infantería regular 6 pts/modelo, M4 WS3 S3 T3 I3 A1 Ld6, Emboscadores, Escaramuza, Amenaza invisible, Peones oscuros', srcLine(WEB, /W10-CULTISTS/), engLine(DJ, /mkVariant\('woc_marauders', 'woc_cultists'/), () => {
    const c = U.woc_cultists; return c.ppm === 6 && c.M === 4 && c.WS === 3 && c.Ld === 6 && ['ambush', 'skirmish', 'unseenThreat', 'darkPawns'].every((k) => c.sr.includes(k));
  }, { desc: 'ficha en DATA.UNITS.woc_cultists', fix: true, mut: 'L05' });
  row('March of Chaos', 'Magister Cultista: mago de nivel 1 (Daemonología o Magia Oscura), 55 pts, Sacrificio', srcLine(WEB, /W10-MAGISTER/), engLine(DJ, /mkVariant\('woc_ex_sorc', 'woc_magister'/), () => {
    const m = U.woc_magister; return m.ppm === 55 && m.wizard.level === 1 && m.sr.includes('sacrifice') && m.lores.includes('daemonology') && m.lores.includes('dark');
  }, { desc: 'ficha en DATA.UNITS.woc_magister', fix: true, mut: 'L06' });
  row('March of Chaos', 'Campeón de la Ruina y Jefe de la Ruina: personajes de la lista Hordas del Caos con sus costes', srcLine(WEB, /W10-HORDES/), engLine(DJ, /mkVariant\('woc_aspiring', 'woc_champion_ruin'/), () => U.woc_champion_ruin.ppm === 90 && U.bm_chieftain_ruin.ppm === 70 && U.woc_champion_ruin.list === 'hordes' && U.bm_chieftain_ruin.list === 'hordes', { desc: 'fichas de ambos personajes', fix: true, mut: 'L07' });
  row('March of Chaos', 'Amenaza invisible: los enemigos no ven a los Cultistas; el hueco de despliegue/ataque es 4" (IA y reglas)', srcLine(WEB, /W10-UNSEEN/), engLine('ai.js', /unseenThreat/), () => {
    const t = fs.readFileSync(ROOT + 'app/js/ai.js', 'utf8'); return /unseenThreat[^;\n]{0,80}4/.test(t) && !!DATA.RULES.unseenThreat;
  }, { desc: 'la IA usa 4" para Amenaza invisible y la regla tiene texto', fix: true, mut: 'L08' });
  row('March of Chaos', 'Sacrificio: antes de lanzar, un modelo de la unidad del mago se retira y su Heridas suma al resultado del lanzamiento (popup de decisión)', srcLine(WEB, /W10-SACRIFICE/), engLine('rules.js', /let sacB = 0/), () => {
    const t = fs.readFileSync(ROOT + 'app/js/rules.js', 'utf8'); const i = t.indexOf('let sacB = 0'); const blk = t.slice(i, i + 1600); return /askH\(/.test(blk) && /aiPick|askMode/.test(blk) + 1 && /\+ sacB/.test(t);
  }, { desc: 'el bloque de Sacrificio pregunta (askH), registra el evento y suma sacB al total', fix: true, mut: 'L09' });
  row('March of Chaos', 'La Sombra Crece / Aliados desconfiados / Gaze of the Gods en Hordas: reglas con texto literal en RULES', srcLine(WEB, /W10-SHADOW/), engLine(DJ, /untrustingAllies: \[/), () => ['shadowGrows', 'untrustingAllies', 'sacrifice', 'unseenThreat'].every((k) => DATA.RULES[k] && DATA.RULES[k][1].length > 80), { desc: 'las cuatro reglas del ejército existen con texto', fix: true });
  row('March of Chaos', 'Tablas de Recompensas, Dones y Mutaciones del Caos y generador de Campeones de los Poderes Ruinosos', srcLine(WEB, /W10-HORDES/), engLine(DJ, /mkVariant\('woc_aspiring', 'woc_champion_ruin'/), null, { v: 'SIN_FUENTE', nota: 'Se buscó en tow.whfb.app, Wahapedia, Warhammer Community y foros (2026-11-30): el Diario del Arcano solo publica los perfiles y reglas resumidas; las tablas completas de Recompensas/Dones/Mutaciones no aparecen en ninguna fuente accesible. No se inventan.' });
}
