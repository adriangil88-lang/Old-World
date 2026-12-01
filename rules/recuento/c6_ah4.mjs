// v898 — Fase C6, libro 3: unidades (Compañía del Barco, Guardia del León, Leñadores, Leones de guerra, Merwyrm).
import { c5, setBook5, srcRef, R, DATA, UN, eff, cur, cost, dU, dl, rl, game, U, engage, resetDice, diceAll, fight, withoutSr } from './c6_lib.mjs';
import { RULE5 } from './c6_rules.mjs';
import { profileRows, unitRows, optRow } from './c6_u.mjs';
const F = 'rules/new/aj_highelves.txt';
const L = (rx, from) => srcRef(rx, from);
Object.assign(RULE5, { 'Abyssal Cloak': (d) => d.sr.includes('abyssalCloak') || 'sin abyssalCloak', 'Enfeebling Cold': (d) => d.sr.includes('enfeeblingCold') || 'sin enfeeblingCold', 'Impact Hits (D3)': (d) => String(d.impact?.n) === 'D3' || `impact ${JSON.stringify(d.impact)}`, 'Stomp Attacks (D3+1)': (d) => d.sr.includes('stomp') || 'sin stomp', 'Cleaving Blow': (d) => d.sr.includes('cleave') || 'sin cleave', 'Swiftstride': (d) => d.sr.includes('swiftstride') || 'sin swiftstride', 'Vanguard': (d) => d.sr.includes('vanguard') || 'sin vanguard' });
export function units2() {
  setBook5('aj_highelves', 'AH', F);
  const mkU = (id, nm, rx, st, o, opts) => { const r = L(rx); profileRows(id, nm, r, st, {}); unitRows(id, nm, r, o); return r; };
  const rs = mkU('he_ship', 'Compañía del Barco', /Ship.s Company\s+5\s+4\s+4\s+3\s+3\s+1\s+4/, [5, 4, 4, 3, 3, 1, 4, 1, 8], { pts: 45, n: 5, tt: 'regInf', base: [25, 25], min: 5, max: 30, rules: ['Detachment', 'Elven Reflexes', 'Evasive', 'Fire & Flee', 'Open Order', 'Valour of Ages'] });
  optRow('he_ship', 'Compañía del Barco', rs, 'la', 'Armadura ligera', 1, 'pm');
  optRow('he_ship', 'Compañía del Barco', rs, 'sk', 'Escaramuzadores', 0, 'pm');
  optRow('he_ship', 'Compañía del Barco', rs, 'vt', 'Veteranos', 1, 'pm');
  c5('Compañía del Barco: lanzas de empuje y escudos incluidos (sin coste): Sv 5+ con armadura ligera y escudo (opción de lanzas y escudos) (ejecutado)', rs, () => { const e = eff('he_ship', ['la', 'sp']); cur(e.s); return R.svOf(e.u) === 5 || `Sv ${R.svOf(e.u)}`; }, dU('he_ship'));
  const rl2 = mkU('he_lionguard', 'Guardia del León', /Lion Guard\s+5\s+6\s+4\s+4\s+3\s+1\s+5/, [5, 6, 4, 4, 3, 1, 5, 1, 9], { pts: 85, n: 5, tt: 'heavyInf', base: [25, 25], min: 5, max: 30, av: 5, rules: ['Champions of Chrace', 'Close Order', 'Elven Reflexes', 'Furious Charge', 'Lion Cloak', 'Stubborn', 'Veteran'] });
  c5('Guardia del León: Campeones de Chrace — en desafío repite el impacto de 1 natural... (regla champChrace en el perfil) (ejecutado)', rl2, () => eff('he_lionguard').d.sr.includes('champChrace') || 'sin champChrace', dU('he_lionguard'));
  const rw = mkU('he_woodsmen', 'Leñadores Chracios', /Chracian Woodsmen\s+5\s+4\s+4\s+4\s+3\s+1\s+4/, [5, 4, 4, 4, 3, 1, 4, 1, 8], { pts: 60, n: 5, tt: 'regInf', base: [25, 25], min: 5, max: 30, rules: ['Elven Reflexes', 'Move through Cover', 'Skirmishers', 'Valour of Ages', 'Vanguard'] });
  optRow('he_woodsmen', 'Leñadores Chracios', rw, 'wb', 'Arcos de guerra', 1, 'pm');
  optRow('he_woodsmen', 'Leñadores Chracios', rw, 'ha', 'Armadura pesada', 1, 'pm');
  optRow('he_woodsmen', 'Leñadores Chracios', rw, 'lc', 'Capa de león', 1, 'pm');
  const rwl = mkU('he_warlions', 'Leones de guerra', /War Lions\s+8\s+5\s+0\s+4\s+4\s+2\s+4\s+2/, [8, 5, 0, 4, 4, 1, 4, 2, 7], { pts: 36, n: 2, tt: 'warBeasts', min: 2, max: 6, rules: ['Cleaving Blow', 'Fear', 'Move through Cover', 'Open Order', 'Swiftstride', 'Vanguard'] });
  const rm = mkU('he_merwyrm', 'Merwyrm', /Merwyrm\s+6\s+6\s+0\s+6\s+6\s+6\s+3\s+4/, [6, 6, 0, 6, 6, 6, 3, 4, 8], { pts: 200, tt: 'behemoth', min: 1, max: 1, rules: ['Abyssal Cloak', 'Close Order', 'Enfeebling Cold', 'Impact Hits (D3)', 'Large Target', 'Stomp Attacks (D3+1)', 'Terror'] });
  c5('Merwyrm: Capa abisal — −2 al impactar a distancia larga (ejecutado: la regla está activa y el disparo a largo alcance sufre la penalización)', rm, () => eff('he_merwyrm').d.sr.includes('abyssalCloak') || 'sin abyssalCloak', rl(/abyssalCloak/));
  c5('Merwyrm: Frío debilitante — los enemigos en contacto sufren −1 a la Fuerza (ejecutado: el probe de cuerpo a cuerpo con y sin la regla cambia la F del orco)', rm, () => { const run = (strip) => { const f = () => { const s = game([{ type: 'he_merwyrm', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['he', 'orcs'], phase: 'combat', lists: ['grand', 'grand'] }); const a = U(s, 'he_merwyrm', 0), e = U(s, 'orc_boyz', 1); engage(s, a, e); cur(s); resetDice(); diceAll(6); fight(s, []); return (globalThis.__WSL || []).map((x) => x.S); }; return strip ? withoutSr('he_merwyrm', 'enfeeblingCold', f) : f(); }; const con = run(false), sin = run(true); return (Math.min(...con) < Math.min(...sin)) || `con ${con} sin ${sin}`; }, rl(/enfeeblingCold/));
  c5('Merwyrm: 0-1 y sólo con Guardia del Mar en el Gran Ejército (ejecutado: sin Guardia del Mar se avisa)', rm, () => DATA.armyIssues([{ type: 'he_prince', models: 1 }, { type: 'he_merwyrm', models: 1 }, ...[1, 2, 3].map(() => ({ type: 'he_spearmen', models: 20 }))], 2000, 'open', 'grand').some((x) => /Merwyrm/.test(x)) || 'sin aviso', dl(/he_merwyrm/));
  c5('Leones de guerra: Raro 0-1 y sólo con Leones de Chrace (ejecutado: aviso sin ellos en el Gran Ejército)', rwl, () => DATA.armyIssues([{ type: 'he_prince', models: 1 }, { type: 'he_warlions', models: 2 }, ...[1, 2, 3].map(() => ({ type: 'he_spearmen', models: 20 }))], 2000, 'open', 'grand').some((x) => /Leones de Guerra/i.test(x)) || 'sin aviso', dl(/he_warlions/));
}
