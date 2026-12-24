import { R, DATA, game, U, cur, engage, charged, put } from '../auto/behavior/lib3.mjs';
const rr = (foe) => { const s = game([{ type: 'ct_gatemaster', models: 1, items: ['ct_spiritlantern'] }], [{ type: foe, models: 10 }], { f: ['ct', foe.slice(0, 2)], phase: 'combat' }); const a = U(s, 'ct_gatemaster', 0), t = U(s, foe, 1); engage(s, a, t); charged(s, a, t, 5); cur(s); const p = R.attackProfile(a, t); return [p.rr1, R.has(a, 'terror')]; };
console.log(rr('tk_warriors_ph'), rr('state_troops'));
// Wei-Jin: Ld efectivo a 12" del estandarte
const ld = (d) => { const s = game([{ type: 'ct_jade', models: 10, std: true, banner: 'ct_weijin' }], [{ type: 'state_troops', models: 10 }], { f: ['ct', 'empire'], phase: 'combat' }); const a = U(s, 'ct_jade', 0), e = U(s, 'state_troops', 1); put(a, 36, 40); put(e, 36, 40 - d, Math.PI / 2); cur(s); return [R.ldOf(s, e), Object.keys(R).filter((k) => /psy/i.test(k))]; };
console.log(ld(8), ld(14));
