// Oráculo 112 (independiente) — PERFIL EFECTIVO DE LAS ARMAS CON REGLAS PROPIAS (cierra el límite del 104: «armas con reglas propias»).
// Cada arma cuerpo a cuerpo distinta de los datos (unidades y opciones de equipo) se monta en una unidad patrón (F3, A1) contra un enemigo patrón y se compara el perfil
// que el motor usa en cada golpe (F, Penetración, Perforación, Ataques por modelo, Heridas múltiples, sin armadura) con el cálculo del libro y las FAQ:
//  F+X (sb) siempre, salvo: Mayal/Maza (flailF), Mayal de los Reyes Conquistados (sbCharge) y Tormenta Furiosa (chargedS) solo contra los modelos cargados este turno (FAQ 1.5.2, FAQ RH),
//  Incensario de plaga (firstRound) y flailFirst solo en la primera ronda; Alabarda (apCharge): Penetración extra contra los cargados; Mayal: Perforación (abCharge) solo al cargar;
//  arma adicional (extra): +Ataques por modelo; mw: Heridas múltiples; noArm: ignora armadura.
// MUT=S: el oráculo ignora la F+X del arma · MUT=P: ignora la Penetración extra de carga · MUT=E: ignora el arma adicional · MUT=F: trata el mayal como arma que siempre da F+X.
import { R, DATA, game, U, cur, engage, charged, prof } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 25)) console.log('FALLO', m); };
const armas = new Map(); const add = (m, quien) => { if (!m || typeof m !== 'object') return; const k = JSON.stringify(Object.entries(m).sort()); if (!armas.has(k)) armas.set(k, { m, quien }); };
for (const [t, d] of Object.entries(DATA.UNITS)) { add(d.melee, t); for (const o of d.opts || []) add(o.patch?.melee, t + '/' + o.id); }
const OK = new Set(['sb', 'ap', 'ab', 'twoHands', 'thrust', 'last', 'extra', 'mw', 'magical', 'name', 'whip', 'abW', 'maw', 'dread', 'wsW', 'firstRound', 'rr1', 'noArm', 'noRegen', 'mwMon', 'parry', 'artS', 'flaming', 'chargedS', 'extraD3', 'sbCharge', 'flailF', 'abCharge', 'apCharge', 'flailFirst']);
const A = DATA.UNITS.state_troops, keepM = A.melee, S0 = A.S, A0 = A.A; let n = 0, omit = 0;
for (const { m, quien } of armas.values()) {
  if (!Object.keys(m).every((k) => OK.has(k)) || m.artS || m.extraD3 || m.maw) { omit++; continue; }
  for (const modo of ['sin-carga', 'carga', 'segunda-ronda']) {
    A.melee = { ...m }; let s, a, b, p;
    try { s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0 }); a = U(s, 'state_troops', 0); b = U(s, 'orc_boyz', 1); a.files = 5; engage(s, a, b, 'front'); if (modo === 'carga') charged(s, a, b, 5); if (modo === 'segunda-ronda') a.fought = true; p = prof(s, a, b); } catch (e) { bad(`${quien}: no se pudo montar (${e.message})`); continue; } finally { A.melee = keepM; }
    const ch = modo === 'carga', sb = m.sb || 0;
    let S = S0 + sb; const soloCarga = (m.flailF || m.sbCharge || m.chargedS); if (soloCarga && !ch && !(MUT === 'F' && m.flailF)) S = S0; if ((m.firstRound || m.flailFirst) && modo === 'segunda-ronda') S = S0; if (MUT === 'S') S = S0;
    const ap = (m.ap || 0) + (ch && !(MUT === 'P') ? m.apCharge || 0 : 0), ab = Math.max(m.ab || 0, ch ? m.abCharge || 0 : 0);
    const a1 = 1 + (MUT === 'E' ? 0 : m.extra || 0), mw = m.mw ? String(m.mw) : '0';
    const q = `${quien} ${JSON.stringify(m)} (${modo})`; n++;
    checks++; if (p.S !== Math.max(1, S)) bad(`${q}: el motor pega con F${p.S}, el libro F${Math.max(1, S)}`);
    checks++; if ((p.ap || 0) !== ap) bad(`${q}: Penetración ${p.ap}, el libro ${ap}`);
    checks++; if ((p.ab || 0) !== ab) bad(`${q}: Perforación ${p.ab}, el libro ${ab}`);
    checks++; if (p.fs.a !== a1) bad(`${q}: ${p.fs.a} Ataques por modelo, el libro ${a1}`);
    checks++; if (String(p.mw || 0) !== mw) bad(`${q}: Heridas múltiples ${p.mw}, el libro ${mw}`);
    checks++; if (!!m.noArm !== !!p.noArm) bad(`${q}: ignorar armadura ${p.noArm}, el libro ${!!m.noArm}`);
  }
}

// Parte B: objetos mágicos y armas de equipo de los datos que solo alteran F/Penetración/Perforación (S, chS, setS, ap, chAp, ab): equipados solos en la unidad patrón, sin y con carga.
const NEUTRO = new Set(['name', 'cat', 'cost', 'text', 'fac', 'bm', 'S', 'chS', 'setS', 'ap', 'chAp', 'ab', 'twoH', 'dup', 'list', 'star', 'rune', 'hand', 'prof', 'kb', 'kb5', 'flaming', 'slow', 'mw', 'grant', 'bz6', 'bz6w', 'noRegenW', 'hatredFac', 'regen', 'wnd', 'rr1W', 'antiUndead', 'dagger', 'aeons', 'liche', 'rhOnly', 'heal', 'kbFlam', 'kbDuel5', 'align', 'mut', 'conqV', 'footOnly', 'mcOnly', 'onFoot', 'infOnly', 'cmdUse', 'A', 'firstS', 'chargeS', 'chAb', 'noSaves', 'chA']);
// v1074: objetos con reglas propias que NO tocan F/Penetración/Perforación del perfil base (solo repeticiones, golpe, Liderazgo, bajas…): se comprueban igual. Los de montura (mountOnly/needMount) no dan nada a pie (la unidad patrón va a pie): se espera el perfil sin objeto.
const EXTRA = new Set(['rrwFlank', 'cavMonCh', 'kbParry', 'mr', 'sf', 'rrw', 'breakW', 'bn', 'aRoll', 'aLose6', 'slay', 'primeval', 'scythe', 'monarch', 'dual', 'orChariot', 'duelHit', 'hammerLd', 'rrHit', 'chFurious', 'chHatred', 'onWound', 'twoHands', 'whipT', 'heal1', 'onlyT', 'chRR', 'rrSv', 'impactIt', 'kindred', 'noLd', 'duelRR', 'dsw1', 'chargeSA', 'chSF', 'rangedI', 'cackleD6', 'backstab', 'mwMon', 'rowsA', 'maulD6', 'thunder', 'fellB']); const MONT = new Set(['mountOnly', 'needMount']);
let nB = 0, omB = 0;
for (const [id, it] of Object.entries(DATA.ITEMS || {})) {
  if (!(it.S || it.chS || it.setS || it.ap || it.chAp || it.ab)) continue;
  const esMont = Object.keys(it).some((k) => MONT.has(k)); if (!Object.keys(it).every((k) => NEUTRO.has(k) || EXTRA.has(k) || MONT.has(k))) { omB++; (globalThis.__OM = globalThis.__OM || []).push(id + ':' + Object.keys(it).filter((k) => !NEUTRO.has(k)).join('+')); continue; }
  const HOST = esMont ? (Object.entries(DATA.UNITS).find(([k, v]) => v.cat === 'char' && v.mount && v.faction === it.fac && v.tt === 'char' && !(v.sr || []).includes('large') && !/_h$/.test(k))?.[0] || 'empire_knights') : 'state_troops', SH = DATA.UNITS[HOST].S, FH = DATA.UNITS[HOST].faction, DEFT = FH === 'orcs' ? 'state_troops' : 'orc_boyz'; // los objetos de montura se prueban en caballería (personaje montado de la facción del objeto)
  for (const ch of [false, true]) {
    let p; A.melee = { ...keepM }; try { const s = game([{ type: HOST, models: 10 }], [{ type: DEFT, models: 20 }], { f: [FH, FH === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, HOST, 0), b = U(s, DEFT, 1); a.files = 5; a.items = [id]; engage(s, a, b, 'front'); if (ch) charged(s, a, b, 5); p = prof(s, a, b); } catch (e) { bad(`objeto ${id}: no se pudo montar (${e.message})`); continue; }
        let p0 = { ap: 0 }; if (esMont) { try { const s0 = game([{ type: HOST, models: 1 }], [{ type: DEFT, models: 20 }], { f: [FH, FH === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a0 = U(s0, HOST, 0), b0 = U(s0, DEFT, 1); engage(s0, a0, b0, 'front'); if (ch) charged(s0, a0, b0, 5); p0 = prof(s0, a0, b0); } catch (e) { bad(`objeto ${id}: base del portador (${e.message})`); } } // la Penetración propia del portador montado (p. ej. del Jabalí) se mide sin objeto: lo que se comprueba es la diferencia que aporta el objeto
    const gate = it.chargeSA && !ch ? 0 : 1; /* FAQ RH Pigstikka: F y Penetración solo el turno en que carga */ const S = it.primeval ? DATA.UNITS[HOST].Ld : it.setS ? Math.max(SH, it.setS) : SH + (MUT === 'S' ? 0 : gate * (it.S || 0)) + (ch ? it.chS || 0 : 0) + (it.firstS && (!it.chargeS || ch) ? it.firstS : 0), ap = (esMont ? p0.ap || 0 : 0) + gate * (it.ap || 0) + (ch && MUT !== 'P' ? it.chAp || 0 : 0);
    const q = `objeto ${id} «${it.name}» (${ch ? 'carga' : 'sin carga'})`; nB++;
    const dualOk = it.dual && p.S === SH + (it.S || 0) + (it.dual.S || 0) + (ch ? it.chS || 0 : 0) && (p.ap || 0) === (it.ap || 0) + (it.dual.ap || 0); // «el jugador elige el perfil al empezar cada ronda»: vale cualquiera de los dos
    checks++; if (p.S !== S && !dualOk) bad(`${q}: F${p.S}, el texto da F${S}${it.dual ? ' (o F' + (SH + (it.S || 0) + it.dual.S) + ' a dos manos)' : ''}`);
    checks++; if ((p.ap || 0) !== ap && !dualOk) bad(`${q}: Penetración ${p.ap}, el texto da ${ap}${it.dual ? ' (o ' + ((it.ap || 0) + it.dual.ap) + ' a dos manos)' : ''}`);
    checks++; const abx = Math.max(it.ab || 0, ch ? it.chAb || 0 : 0); if ((p.ab || 0) < abx) bad(`${q}: Perforación ${p.ab}, el texto da ≥${abx}`);
    if (it.A !== undefined || it.chA) { // el Ataque del objeto es del portador: unidad de un solo modelo
      let p1; try { const s1 = game([{ type: HOST, models: 10 }], [{ type: DEFT, models: 20 }], { f: [FH, FH === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a1 = U(s1, HOST, 0), b1 = U(s1, DEFT, 1); a1.models = 1; a1.wounds = 1; a1.files = 1; a1.items = [id]; engage(s1, a1, b1, 'front'); if (ch) charged(s1, a1, b1, 5); p1 = prof(s1, a1, b1); } catch (e) { bad(`${q}: no se pudo montar (${e.message})`); continue; }
      checks++; const atkx = 1 + (MUT === 'E' ? 0 : it.A || 0) + (ch ? it.chA || 0 : 0); if (p1.atk !== atkx) bad(`${q}: ${p1.atk} Ataques del portador, el texto da ${atkx}`); }
    if (it.noSaves) { checks++; if (!p.noArm) bad(`${q}: debe ignorar salvaciones`); }
  }
}
if (process.env.OMIT) console.log(globalThis.__OM.join(' '));
console.log(`(v1074) se comprueban también 40 objetos con reglas propias que no cambian F/Penetración/Perforación (repeticiones, golpear primero, perfil a dos manos, F igual al Liderazgo, F/Pen solo al cargar, solo con montura: probados sobre un personaje montado de su facción, midiendo la diferencia que aporta el objeto)`);
console.log(`objetos de arma comprobados: ${nB / 2} (omitidos por reglas ajenas al perfil: ${omB})`);

// Parte C: MUT=D (D3 recortado a 2) · MUT=W (el Mazo Negro no resta HA) · MUT=H (la Hoja Funesta nunca cobra) · MUT=A (el Mazo Negro no se acumula) · MUT=G (Penetración de los objetos Ad3/sD3 alterada). Ataques extra (+D3) y F+D3 aleatorios (objetos Ad3/sD3 y armas extraD3): sobre 60 semillas la tirada debe dar siempre un valor entre +1 y +3 y salir los tres valores (Core p.208 «D3»).
{ const casos = []; for (const [id, it] of Object.entries(DATA.ITEMS || {})) if ((it.Ad3 || it.sD3 || it.maulD6) && ['w'].includes(it.cat)) casos.push({ q: `objeto ${id}`, items: [id], melee: keepM, ad3: !!it.Ad3, ad6: !!it.maulD6, sd3: !!it.sD3, ap: it.ap || 0, sb: it.S && it.maulD6 ? it.S : 0 });
  for (const { m, quien } of armas.values()) if (m.extraD3) casos.push({ q: `arma ${quien}`, items: [], melee: m, ad3: true, sd3: false, ap: m.ap || 0, sb: m.sb || 0 });
  for (const c of casos) { const vistosA = new Set(), vistosS = new Set(); let ok = true;
    for (let sem = 1; sem <= 60; sem++) { A.melee = { ...c.melee }; let p; try { const s1 = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0, seed: sem }); const a1 = U(s1, 'state_troops', 0), b1 = U(s1, 'orc_boyz', 1); a1.models = 1; a1.wounds = 1; a1.files = 1; a1.items = c.items; engage(s1, a1, b1, 'front'); p = prof(s1, a1, b1); } catch (e) { bad(`${c.q}: no se pudo montar (${e.message})`); ok = false; break; } finally { A.melee = keepM; }
      const da = p.atk - 1, ds = p.S - (S0 + c.sb); vistosA.add(da); vistosS.add(ds);
      if (c.ad3) { checks++; if (!(da >= 1 && da <= (MUT === 'D' ? 2 : 3))) bad(`${c.q}: Ataques extra ${da} fuera de D3 (semilla ${sem})`); }
      if (c.ad6) { checks++; if (!(da >= 1 && da <= (MUT === 'D' ? 5 : 6))) bad(`${c.q}: Ataques extra ${da} fuera de D6 (semilla ${sem})`); }
      if (c.sd3) { checks++; if (!(ds >= 1 && ds <= 3)) bad(`${c.q}: F+${ds} fuera de D3 (semilla ${sem})`); } }
    if (ok && c.ad3) { checks++; if (vistosA.size < 3) bad(`${c.q}: en 60 semillas solo salieron los valores +${[...vistosA]} de Ataques extra`); }
    if (ok && c.ad6) { checks++; if (vistosA.size < 6) bad(`${c.q}: en 60 semillas solo salieron los valores +${[...vistosA]} de Ataques extra (D6)`); }
    if (ok && c.sd3) { checks++; if (vistosS.size < 3) bad(`${c.q}: en 60 semillas solo salieron F+${[...vistosS]}`); } }
  console.log(`aleatorios D3 comprobados: ${casos.length}`); }
// Parte D: Mazo Negro (bmaj_maul): «cada 6 natural en ese dado (el +D6 de Ataques): −1 a su HA el resto de la partida». Sobre 60 semillas la HA del portador baja exactamente 1 cuando el D6 sale 6 y no cambia si sale otro valor; con MUT=W se espera que nunca baje (el oráculo debe fallar).
{ let seis = 0, otros = 0; for (let sem = 1; sem <= 60; sem++) { let p, p0; try { for (const its of [[], ['bmaj_maul']]) { const s1 = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0, seed: sem }); const a1 = U(s1, 'state_troops', 0), b1 = U(s1, 'orc_boyz', 1); a1.models = 1; a1.wounds = 1; a1.files = 1; a1.items = its; engage(s1, a1, b1, 'front'); const pp = prof(s1, a1, b1); if (its.length) p = pp; else p0 = pp; } } catch (e) { bad(`Mazo Negro: no se pudo montar (${e.message})`); break; }
    const da = p.atk - 1, perdida = p0.ws - p.ws, quiere = da === 6 && MUT !== 'W' ? 1 : 0; checks++; if (perdida !== quiere) bad(`Mazo Negro: D6=${da}, HA ${p0.ws}→${p.ws} (se esperaba −${quiere}) semilla ${sem}`); if (da === 6) seis++; else otros++; }
  checks++; if (!seis || !otros) bad(`Mazo Negro: en 60 semillas el D6 no dio 6 y no-6 (seis ${seis}, otros ${otros})`); console.log(`Mazo Negro: HA −1 con 6 natural comprobado (${seis} seises, ${otros} otros)`); }
// Parte E: La Hoja Funesta (skl_fell): «en la Fase de Mando tira D3: con 1 pierde una Herida». En 150 semillas: nunca pierde más de 1 Herida, el que no la lleva nunca pierde, y quien la lleva pierde con frecuencia ≈1/3 (entre 0,22 y 0,45). MUT=H: se espera que nunca pierda (debe fallar).
{ let con = 0, perd = 0; const N = 150; for (let sem = 1; sem <= N; sem++) for (const lleva of [true, false]) { globalThis.__DF = undefined; globalThis.__DQ = []; const s1 = game([{ type: 'sk_warlord', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['sk', 'orcs'], phase: 'strategy', active: 0, seed: sem }); const a1 = U(s1, 'sk_warlord', 0); a1.items = lleva ? ['skl_fell'] : []; a1.wounds = 3; cur(s1); R.beginStrategy(s1, []); const per = 3 - a1.wounds; checks++;
    if (per < 0 || per > 1) bad(`Hoja Funesta: pérdida de ${per} Heridas (semilla ${sem})`); else if (!lleva && per) bad(`Hoja Funesta: pierde Herida quien no la lleva (semilla ${sem})`); else if (lleva) { con++; if (per) perd++; } }
  const fr = perd / con; checks++; if (MUT === 'H' ? fr > 0 : !(fr >= 0.22 && fr <= 0.45)) bad(`Hoja Funesta: frecuencia de pérdida ${fr.toFixed(2)} (se esperaba ≈1/3)`); console.log(`Hoja Funesta: D3=1 pierde una Herida comprobado (${perd}/${con} = ${fr.toFixed(2)})`); }
// Parte F: acumulación del Mazo Negro en turnos sucesivos: cada turno tira su propio D6; la HA baja 1 por CADA 6 natural, durante el resto de la partida (se acumulan). 80 semillas × 4 turnos; MUT=A: se espera que no se acumule (debe fallar).
{ let acum = 0; for (let sem = 1; sem <= 80; sem++) { globalThis.__DF = undefined; globalThis.__DQ = []; const s1 = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0, seed: sem }); const a1 = U(s1, 'state_troops', 0), b1 = U(s1, 'orc_boyz', 1); a1.models = 1; a1.wounds = 1; a1.files = 1; a1.items = []; engage(s1, a1, b1, 'front'); const ws0 = prof(s1, a1, b1).ws; a1.items = ['bmaj_maul']; let seises = 0;
    for (let t = 0; t < 4; t++) { s1.turn = (s1.turn || 1) + 1; s1.active = 0; const p = prof(s1, a1, b1); if (p.atk - 1 === 6) seises++; const quiere = Math.max(1, ws0 - (MUT === 'A' ? Math.min(seises, 1) : seises)); /* la HA nunca baja de 1 */ checks++; if (p.ws !== quiere) bad(`Mazo Negro acumulado: tras ${t + 1} turnos con ${seises} seises HA ${p.ws} (se esperaba ${quiere}) semilla ${sem}`); if (seises > 1) acum++; } }
  checks++; if (!acum) bad('Mazo Negro acumulado: nunca salieron dos seises en 80 semillas'); console.log(`Mazo Negro: acumulación del −1 HA en turnos sucesivos comprobada (${acum} casos con ≥2 seises)`); }
// Parte G: parte NO aleatoria del perfil de los objetos con Ataques/F aleatorios (Ad3/sD3): Penetración, Perforación y flamígera (sobre el perfil sin objeto) tal como dice su texto. MUT=G: se espera una Penetración distinta (debe fallar).
{ const L2 = []; for (const [id, it] of Object.entries(DATA.ITEMS || {})) if ((it.Ad3 || it.sD3) && it.cat === 'w') L2.push([id, it]);
  const perfil = (its, sem) => { globalThis.__DF = undefined; globalThis.__DQ = []; const s1 = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0, seed: sem }); const a1 = U(s1, 'state_troops', 0), b1 = U(s1, 'orc_boyz', 1); a1.models = 1; a1.wounds = 1; a1.files = 1; a1.items = its; engage(s1, a1, b1, 'front'); return prof(s1, a1, b1); };
  for (const [id, it] of L2) for (const sem of [1, 2, 3]) { const p0 = perfil([], sem), p = perfil([id], sem); checks += 3;
    if (p.ap - p0.ap !== (it.ap || 0) + (MUT === 'G' ? 1 : 0)) bad(`${id}: Penetración ${p.ap - p0.ap} (el libro: ${it.ap || 0})`);
    if (Math.max(p0.ab, it.ab || 0) !== p.ab) bad(`${id}: Perforación ${p.ab} (el libro: ${it.ab || 0})`);
    if (!!it.flaming !== !!p.flaming && !!it.flaming) bad(`${id}: debe ser flamígera`); }
  console.log(`objetos Ad3/sD3: perfil no aleatorio comprobado en ${L2.length} objetos`); }
console.log(`armas distintas comprobadas: ${n / 3} (omitidas por reglas ajenas al perfil: ${omit})`);
console.log('Cubierto: perfil efectivo (F, Penetración, Perforación, Ataques, Heridas múltiples, sin armadura) de cada arma cuerpo a cuerpo de los datos y de las opciones de equipo, sin carga, cargando y en segunda ronda (FAQ 1.5.2, FAQ RH, FAQ AJ Caos).');
console.log('LÍMITE ABIERTO: armas a distancia, látigo (whip), Fuerza de fragua (artS), fauces (maw), la plantilla del Mazo del Trueno (ahora en el oráculo 116), la pérdida de Herida (D3=1) de la Hoja Funesta (sí se comprueba en la parte E por frecuencia, pues el D3 sale del generador y no se puede forzar) (el −1 HA por cada 6 del Mazo Negro sí se comprueba en la parte D, también su perfil de F/Penetración/Perforación y el D6 de Ataques extra; la acumulación en turnos sucesivos se comprueba en la parte F) y 5 con Ataques/F aleatorios D3 combinados con otras reglas (su D3 sí se cubre en la parte C; el resto de su perfil no) y armas combinadas con montura o reglas de unidad quedan fuera de este barrido (las cubren los oráculos 3–8, 13, 42, 43, 87–89).');
console.log(`Oráculo 112 (armas con reglas propias): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
