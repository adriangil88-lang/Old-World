// v843w (punto 16) — con el Saber elegido, los hechizos generados son SOLO de ese Saber (Core p.106-107: cada cara 1-6 es el hechizo de esa posición de la tabla del Saber; la firma se conoce siempre)
import { T, R, DATA, game, U, ok, eq } from '../lib2.mjs';
const { UNITS, LORES } = DATA;
const SPECIAL = (d) => d.boundSpells || d.boundExtra || d.legacyLore || d.sr.includes('coven') || d.sr.includes('covenCursed') || d.sr.includes('scintSorcery') || /^ct_miaoying|^ct_sentinel|br_elisse|ct_shugengan/.test(d.id);
T('v843w-hechizos-solo-del-saber-elegido', 'Core p.106-107 (generar hechizos) y p.110', 'Para TODO mago con varios Saberes y CADA Saber elegible: u.lore es el elegido y todos sus hechizos pertenecen a ese Saber (firma + tabla); cada tirada guardada reproduce su posición en la tabla de ese Saber', () => {
  const mal = []; let n = 0, units = 0;
  for (const [id, d] of Object.entries(UNITS)) {
    if (!d.wizard || SPECIAL(d) || d.cat !== 'char') continue;
    const fac = d.faction === 'merc' ? 'empire' : d.faction, opts = R.loresForWiz({ lists: ['grand', 'grand'] }, 0, d, []); if (opts.length < 1) continue; units++;
    for (const L of opts) {
      if (!LORES[L] || !LORES[L].sig || (LORES[L].pool || []).length < 6) continue;
      let s; try { s = game([{ type: id, models: 1, lore: L }], [{ type: 'state_troops', models: 10 }], { f: [fac, 'empire'], phase: 'deploy' }); } catch (e) { mal.push(id + '/' + L + ' ERROR ' + e.message); continue; }
      const u = U(s, id, 0); if (!u) continue; n++;
      const own = new Set([LORES[L].sig, ...LORES[L].pool]);
      if (u.lore !== L) mal.push(`${id}: eligió ${L}, u.lore=${u.lore}`);
      const foreign = (u.spells || []).filter((k) => !own.has(k)); if (foreign.length) mal.push(`${id}/${L}: hechizos de otro Saber: ${foreign.join(',')}`);
      if (u.spellAlt?.rolls) { const bad = u.spellAlt.rolls.filter((k) => !LORES[L].pool.includes(k)); if (bad.length) mal.push(`${id}/${L}: tirada guardada fuera del Saber: ${bad.join(',')}`); }
    }
  }
  ok(units > 25 && n > 40, `cobertura: ${units} magos, ${n} combinaciones mago×Saber`); ok(!mal.length, mal.slice(0, 6).join(' | '));
});
T('v843w-hechizos-loreset-misma-cara', 'Core p.106-107', 'Cambiar de Saber (loreSet) vuelve a leer las MISMAS caras en la tabla del nuevo Saber: nunca se mezclan hechizos de los dos', () => {
  const k = Object.keys(UNITS).find((x) => UNITS[x].wizard && UNITS[x].faction === 'empire' && UNITS[x].wizard.level >= 2 && UNITS[x].cat === 'char') ; const s = game([{ type: k, models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'deploy' }); s.ready = [false, false];
  const u = U(s, k, 0); if (!u.loreAlt) { const own0 = new Set([LORES[u.lore]?.sig, ...(LORES[u.lore]?.pool || [])]); return ok(u.spells.every((q) => own0.has(q)), 'sin elección de Saber: sus hechizos son todos de su Saber ' + u.lore); }
  const to = u.loreAlt.opts.find((l) => l !== u.lore), faces = [...u.loreAlt.faces]; const r = R.apply(s, { t: 'loreSet', id: u.id, lore: to }); ok(r.ok, 'loreSet válido: ' + r.error);
  const u2 = U(s, k, 0); const own = new Set([LORES[to].sig, ...LORES[to].pool]); ok(u2.spells.every((q) => own.has(q)), 'todos del nuevo Saber: ' + u2.spells.join(','));
  ok(faces.filter((f) => u2.spells.includes(LORES[to].pool[f - 1])).length >= faces.length - 1, 'cada cara (salvo la descartable, Core p.110) tirada da el hechizo de esa posición del nuevo Saber');
});
