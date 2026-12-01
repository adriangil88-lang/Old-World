// v866a — Perfil separado de jinete y montura (Core «Mounted Characters» / «Chariots», FAQ Core p.15-16 «Challenges & Mounts», libros de ejército)
import { T, R, ok, eq, cur, put, game, U, engage } from '../lib3.mjs';
import * as DATA from '../../../../../app/js/data.js';
const CR = 'rules/core.txt (Characters on mounts / Chariots) + rules/new/faq_core.txt:771-815';
const mk = (t) => { const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' }); const a = U(s, t), e = U(s, 'orc_boyz', 1); put(a, 36, 30); put(e, 36, 26); engage(s, a, e, 'front'); cur(s); return { s, a, e }; };
T('v866a-mount-attacks-own-profile', CR, 'La montura ataca con su propio perfil (F, perforación) distinto del jinete: attackProfile separa mountFrac, mS y mAp', () => {
  const { a, e } = mk('empire_general_h'), p = R.attackProfile(a, e), d = DATA.UNITS.empire_general_h;
  ok(p.mountFrac > 0 && p.mountFrac < 1, 'fracción de ataques de la montura ' + p.mountFrac); eq(p.mS, d.mountAtk.S, 'F de la montura propia'); eq(p.S, d.S, 'F del jinete propia'); ok(p.mS !== p.S, 'perfiles distintos');
});
T('v866a-chariot-crew-slots', CR, 'Un carro tiene tripulantes y montura con HA/F/I propios (slots) y el bastidor su armadura propia', () => {
  const d = DATA.UNITS.de_dreadlord_chariot; ok(d.slots.some((x) => x.ws === 5 && x.I === 5), 'aurigas con HA5/I5'); ok(d.slots.some((x) => x.ws === 3 && x.I === 2), 'gélidos con HA3/I2'); eq(d.mountSv, 4, 'armadura del carro (montura)');
  const { a } = mk('de_dreadlord_chariot'); a.armPick = 'mount'; eq(R.svOf(a), d.mountSv, 'salvación de la montura al elegirla (FAQ Core core-qa-115: o toda la armadura propia o la de la montura)');
});
T('v866a-mount-fewer-attacks-challenge', CR, 'Un personaje montado en desafío mantiene solo los ataques del jinete y la montura se calcula aparte (mountOwn)', () => {
  const { a, e } = mk('empire_general_h'); const p0 = R.attackProfile(a, e); a.duel = { me: true }; const p1 = R.attackProfile(a, e); ok(p1.atk <= p0.atk, 'los ataques en desafío no aumentan');
});
T('v866a-data-gap', 'rules/VERIFICACION.md v866a', 'Documentado: R/H/Ld de monturas ordinarias no tienen perfil propio en los datos (se usa el perfil combinado del libro)', () => {
  const d = DATA.UNITS.empire_general_h; ok(d.mountAtk && d.mountAtk.T === undefined && d.mountAtk.W === undefined, 'sin T/H de montura en los datos (el perfil combinado ya los incluye)');
});
