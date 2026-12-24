// Oráculo 38 (v1032) — LIBRO DE CUENTAS de las discrepancias «B» del oráculo 16 (el texto del motor nombra una regla que la definición del libro no nombra) + conducta de Engendro de la disformidad.
// Cada discrepancia B debe quedar CLASIFICADA: (1) «ventana»: el término inglés aparece a ≤250 líneas de la definición en su fichero (las columnas del OCR se mezclan); o (2) excepción documentada con PRUEBA
// (un fichero del libro y una expresión que debe cumplirse). Una B sin clasificar hace fallar el oráculo. MUT=A..D rompen una regla; el oráculo debe discrepar.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { R, DATA, game, U, cur, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); }; const chk = (m, c) => { n++; if (!c) bad(m); };
const D0 = new URL('./', import.meta.url).pathname, RL = D0 + '../../';
const out = execFileSync('node', [D0 + 'reglas16.mjs'], { env: { ...process.env, VER: '1', MUT: '' }, encoding: 'utf8', maxBuffer: 1 << 26 });
const Bs = out.split('\n').filter((l) => l.startsWith('REVISAR B')).map((l) => l.match(/^REVISAR B (\S+) \([^)]*\): el texto del motor nombra «([^»]+)» y la definición \(([^:]+):(\d+)\) no nombra «([a-z0-9]+)»/)).filter(Boolean).map((m) => ({ id: m[1], es: m[2], f: m[3], ln: +m[4], t: m[5] }));
const nzs = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const lines = (f) => fs.readFileSync(fs.existsSync(RL + f) ? RL + f : RL + 'new/' + f, 'utf8').split('\n');
if (MUT === 'D') DATA.UNITS.dm_herald_nurgle.sr = DATA.UNITS.dm_herald_nurgle.sr.filter((x) => x !== 'warpSpawned');
const WIN = MUT === 'A' ? 5 : 250;
// Excepciones con prueba: [término, fichero, expresión que debe existir en él, motivo]
const EXC = {
  'gaze|stupidity': ['core.txt', /Stupidity/, 'la tabla de la Mirada de los Dioses remite a la regla Estupidez del reglamento'],
  'drunken|unstable': ['rh.txt', /Unsteady: The unit has become somewhat unsteady/, 'el resultado 1 del libro es «Unsteady» (movimiento aleatorio), no «Unstable»; el motor lo rotula Tambaleo'],
  'flaming|flammable': ['aj_orcs.txt', /Flammable special rules/, 'Inflamable es la regla que los Ataques flamígeros aprovechan'],
  'flaming|regeneration': ['core.txt', /Regeneration/, 'los Ataques flamígeros anulan la Regeneración de los Inflamables'],
  'chariotRun|skirmishers': ['core.txt', /Skirmishers/, 'los carros se mueven a través de Escaramuzadores'],
  'detachment|regimentalunit': ['core.txt', /Regimental Unit/, 'el destacamento se asigna a una Unidad regimental'],
  'eshinInf|murderous': ['new/leg_skaven.txt', /Master Assassin/, 'Asesino = el Maestro Asesino de Eshin al que se refiere la regla'],
  'warpSpawned|ensorcelledweapons': ['core.txt', /Magical Attacks/, 'el motor nombra «Armas hechizadas» (nombre en español de los Ataques mágicos)'],
  'warpSpawned|warpstoneweapons': ['core.txt', /Magical Attacks/, 'idem'],
  'unicornSkull|ensorcelledweapons': ['core.txt', /Magical Attacks/, 'idem'],
  'unicornSkull|warpstoneweapons': ['core.txt', /Magical Attacks/, 'idem'],
  'runPack|handler': ['aj_westerland.txt', /Beast Keeper/, 'Cuidador = Beast Keeper'],
  'exileVow|peasantry': ['new/aj_bretonnia.txt', /Peasantry special rule/, 'el libro lo nombra en el apartado de El Voto del Exiliado (columna distinta)'],
  'exileVow|stubborn': ['new/aj_bretonnia.txt', /Stubborn and Veteran special rules/, 'idem'],
  'exileVow|veteran': ['new/aj_bretonnia.txt', /Stubborn and Veteran special rules/, 'idem'],
};
if (MUT === 'B') delete EXC['warpSpawned|warpstoneweapons']; if (MUT === 'C') EXC['runPack|handler'][1] = /Beast Handler Zzz/;
const cnt = { ventana: 0, exc: 0 };
for (const b of Bs) {
  const L = lines(b.f), i0 = Math.max(0, b.ln - 1 - WIN), w = nzs(L.slice(i0, b.ln + WIN).join(' '));
  if (w.includes(b.t) || w.includes(b.t.replace(/s$/, ''))) { cnt.ventana++; continue; }
  const key = b.id + '|' + b.t, ex = EXC[key];
  if (!ex) { bad(`B sin clasificar: «${b.id}» el motor nombra «${b.es}» y la definición (${b.f}:${b.ln}) no nombra «${b.t}»`); continue; }
  const txt = lines(ex[0]).join('\n').replace(/\s+/g, ' ');
  if (ex[1].test(txt)) cnt.exc++; else bad(`excepción sin prueba en el libro: ${key} (${ex[0]}) ${ex[1]}`);
  n++;
}
chk(`libro de cuentas B: ${Bs.length} discrepancias, todas clasificadas (${cnt.ventana} por ventana, ${cnt.exc} por excepción con prueba)`, Bs.length > 0 && cnt.ventana + cnt.exc === Bs.length);
// ---------- Engendro de la disformidad (core.txt:5861): no Regeneración contra heridas mágicas; los personajes solo se unen a unidades con la regla ----------
{ const cre = fs.readFileSync(RL + 'core.txt', 'utf8').replace(/\s+/g, ' ');
  chk('libro: Engendro de la disformidad: sin Regeneración contra ataques mágicos y los personajes sin la regla no se unen a unidades con ella', /A model with this special rule cannot make a Regeneration/.test(cre) && /characters that are not Warp-spawned cannot join units that/.test(cre) && /vulnerable to magical attacks/.test(cre));
  const s = game([{ type: 'dm_herald_nurgle', models: 1 }, { type: 'dm_plaguebearers', models: 10 }], [{ type: 'orc_boyz', models: 5 }], { f: ['dm', 'orcs'], phase: 'move' }); const h = U(s, 'dm_herald_nurgle', 0), host = U(s, 'dm_plaguebearers', 0);
  const base = DATA.UNITS.dm_plaguebearers; const had = base.sr.includes('warpSpawned');
  put(host, 36, 40, -Math.PI / 2); put(h, 36, 43, -Math.PI / 2);
  const e1 = R.joinCheck(s, h, host) || '';
  if (!had) chk('Engendro de la disformidad: un personaje con la regla no se une a una unidad sin ella', /Engendro de la disformidad/.test(e1)); else chk('Engendro de la disformidad: con la regla en ambos, se puede unir', !/Engendro de la disformidad/.test(e1));
  chk('Engendro de la disformidad: el heraldo tiene la regla', R.has(h, 'warpSpawned')); }
console.log('LÍMITE ABIERTO: quedan las discrepancias A (el libro nombra una regla que el texto del motor no nombra: 41) y C (términos de vocabulario: 21) sin clasificar una a una; el oráculo 16 las cuenta y falla si aumentan.');
console.log(`Oráculo 38 (libro de cuentas de las discrepancias B): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
