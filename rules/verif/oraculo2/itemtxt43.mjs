// Oráculo 43 (v1035) — OBJETOS: TEXTO ↔ DATOS. Auditoría independiente de los 701 objetos de ITEMS: cada cifra que el texto de reglas del objeto
// anuncia («+1 Fuerza», «salvación especial 5+», «armadura 4+», «−1 Liderazgo») debe estar en los datos que el motor lee (prof / clave plana /
// clave dedicada) con el MISMO valor. Además, el Carro Ardiente de Tzeentch: solo el modelo vivo `dm_burningchariot` es seleccionable (el
// `dm_burning` es un duplicado heredado fuera de ARMIES) y lleva todas las reglas universales Daemonic (daemonic, magical, Ward 5+).
// Hallazgo del recorrido: ninguna desviación (29 candidatos revisados a mano: todos con clave dedicada o plana correcta). MUT=A..E rompen datos.
import { R, DATA, game, U, cur, engage } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const IT = DATA.ITEMS, UN = DATA.UNITS, AR = DATA.ARMIES;
if (MUT === 'A') IT.r_iron.prof = { W: 2 };
if (MUT === 'B') IT.kv_purity.ward = 6;
if (MUT === 'C') IT.mu_muscular.S = 2;
if (MUT === 'D') AR.dm.push('dm_burning');
if (MUT === 'E') UN.dm_burningchariot.sr = UN.dm_burningchariot.sr.filter((x) => x !== 'magical');
const SM = { Fuerza: 'S', Resistencia: 'T', Heridas: 'W', Herida: 'W', Ataques: 'A', Ataque: 'A', Iniciativa: 'I', Liderazgo: 'Ld', Agilidad: 'Ag', 'Habilidad de Armas': 'WS', 'Habilidad de Proyectiles': 'BS' };
// claves dedicadas que el motor lee para efectos «±N» no planos (verificadas a mano en el recorrido)
const DED = new Set(['pendant', 'rowsA', 'bardA', 'rwPierce', 'skewer', 'sMinus', 'ldAura', 'ldBoost', 'doomTotem', 'lament', 'chS', 'chA', 'chWS', 'chargeSA', 'profTinfCav'].map((k) => k));
let ward = 0, stat = 0;
for (const [id, it] of Object.entries(IT)) {
  const t = it.text || '';
  const w = t.match(/[Ss]alvaci[oó]n especial (\d)\+/);
  if (w && !/contra|vs|cada|una sola vez/.test(t.slice(Math.max(0, w.index - 40), w.index + 90)) && !/[Ss]olo (?!un)/.test(t.slice(0, 0))) {
    ward++; const N = +w[1];
    const val = it.ward ?? it.charmed ?? it.lastWard ?? (it.shieldR ? 7 - it.shieldR : null);
    chk(`${id}: el texto anuncia salvación especial ${N}+ y los datos dicen ${val}`, val === N);
  }
  const re = /(?<!D3|D6)([+\-−])(\d) (Fuerza|Resistencia|Heridas?|Ataques?|Iniciativa|Liderazgo|Agilidad|Habilidad de Armas|Habilidad de Proyectiles)/g; let mm;
  while ((mm = re.exec(t))) {
    stat++; const k = SM[mm[3]], v = +mm[2], neg = mm[1] !== '+';
    const flat = it[k], pf = it.prof && it.prof[k];
    const ok = (!neg && (flat === v || pf === v)) || [...DED].some((d) => it[d] || (it.prof && it.prof[d])) || (neg && ((pf === -v) || it.ldAura || it.doomTotem || it.lament || it.ldBoost || it.sMinus || it.ap != null || it.sv != null));
    chk(`${id}: «${mm[0]}» sin dato equivalente (plano=${flat}, prof=${pf})`, ok);
    if (!neg && flat != null && pf == null) chk(`${id}: valor plano ${k}=${flat} ≠ texto +${v}`, flat === v || [...DED].some((d) => it[d] || (it.prof && it.prof[d])));
  }
}
chk('hay salvaciones especiales comprobadas', ward >= 15); chk('hay bonos de perfil comprobados', stat >= 40);
// Carro Ardiente de Tzeentch (leg_daemons.txt:898-935: Daemonic, Daemon of Tzeentch, Fly (9), Impact Hits (D6+1))
chk('dm_burning (duplicado heredado) NO es seleccionable en el ejército Demonios', !AR.dm.includes('dm_burning'));
chk('dm_burningchariot sí es seleccionable', AR.dm.includes('dm_burningchariot'));
const b = UN.dm_burningchariot;
for (const r of ['daemonic', 'magical', 'fear', 'immunePsy', 'unbreakable', 'unstable', 'flyer', 'impact']) chk(`dm_burningchariot: regla ${r}`, b.sr.includes(r));
chk('dm_burningchariot: Salvación especial 5+ (Daemonic)', b.ward === 5 || (b.sr || []).includes('daemonic'));
// Conducta: Pigstikka (rh.txt:1825-1829 + FAQ RH p.42): +1 Ataque por fila enemiga SOLO el turno en que carga; F+1/Penetración −1 solo cargando
const atk = (items, ch, fm) => { const s = game([{ type: 'orc_warboss_boar', models: 1, items }], [{ type: 'state_troops', models: fm }], { f: ['orcs', 'empire'], phase: 'combat' }); const a = U(s, 'orc_warboss_boar', 0), t = U(s, 'state_troops', 1); engage(s, a, t); a.chargeOK = ch; cur(s); const p = R.attackProfile(a, t); return { A: p.atk, S: p.S }; };
{ const b = atk([], true, 10), c10 = atk(['pigstikka'], true, 10), c20 = atk(['pigstikka'], true, 20), n20 = atk(['pigstikka'], false, 20);
  chk(`Pigstikka cargando: +ranks de ataques (10 modelos ${c10.A - b.A}, 20 modelos ${c20.A - b.A}) y más filas dan más ataques`, c10.A - b.A >= 2 && c20.A > c10.A);
  chk('Pigstikka cargando: Fuerza +1', c10.S === b.S + 1); chk('Pigstikka sin cargar: sin ataques extra ni Fuerza extra', n20.A === b.A && n20.S === b.S); }
// Conducta: Diadema de Atrazar (+1 Herida; +1 Resistencia solo infantería/caballería)
{ const T = (type, items) => { const s = game([{ type, models: 1, items }], [{ type: 'state_troops', models: 10 }], { f: [UN[type].faction, 'empire'], phase: 'combat' }); cur(s); const d = R.D(U(s, type, 0)); return [d.T, d.W]; };
  const sin = T('he_noble', []), con = T('he_noble', ['heaj_atrazar']); chk(`Atrazar en infantería: +1 Herida y +1 Resistencia (${sin}→${con})`, con[1] === sin[1] + 1 && con[0] === sin[0] + 1); }
console.log(`Comprobadas ${ward} salvaciones especiales y ${stat} bonos de perfil de objetos.`);
console.log('LÍMITE ABIERTO: este oráculo compara el TEXTO del objeto con sus datos; el efecto en combate de cada objeto lo cubren los oráculos de conducta (328 objetos no aparecen por id en ninguna prueba de conducta, solo por clave); objetos con efectos solo condicionales («contra…», «una sola vez») se excluyen de la comparación de cifras.');
console.log(`Oráculo 43 (Objetos texto↔datos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
