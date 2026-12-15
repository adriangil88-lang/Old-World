// Oráculo 2 — decisión del jugador (v949) sobre los dos solapes residuales, apoyada en Core p.178 «Shrinking Units» («move the units by the smallest amount possible»), p.131 Contacto accidental y p.126 Chariot Runner (se aparta la unidad que estorba por la mínima distancia):
//  la unidad que se reforma MANTIENE su contacto con el enemigo; la unidad amiga no trabada que quedaría debajo se aparta por la mínima distancia posible; sin hueco, queda un solape mínimo avisado.
import { R } from '../auto/behavior/engine.mjs';
import * as G from '../../../app/js/geom.js';
import { game, U, put, cur, msgs } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: esperado ${esp} motor ${got}`); };
// 1. Unidad que recupera modelos con una amiga justo detrás
for (const gap of [0.05, 0.5, 2]) for (const mas of [4, 10]) {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const [h, f, fl, fr] = s.units.filter((u) => u.owner === 0), e = U(s, 'orc_boyz', 1);
  put(e, 36, 5, Math.PI / 2); put(h, 36, 24, -Math.PI / 2); R.syncJoined(s); const d0 = G.dims(h); put(f, 36, 24 + d0.d / 2 + gap + G.dims(f).d / 2, -Math.PI / 2); put(fl, 36 - G.dims(h).w / 2 - G.dims(fl).w / 2 - 0.05, 24, -Math.PI / 2); put(fr, 36 + G.dims(h).w / 2 + G.dims(fr).w / 2 + 0.05, 24, -Math.PI / 2); cur(s); R.syncJoined(s);
  const front0 = { x: h.x - Math.cos(h.face) * d0.d / 2, y: h.y - Math.sin(h.face) * d0.d / 2 }; const f0 = { x: f.x, y: f.y };
  h.models += mas; h.startModels = Math.max(h.startModels, h.models); h.wounds = h.models; R.syncJoined(s);
  const d1 = G.dims(h), front1 = { x: h.x + Math.cos(h.face) * d1.d / 2, y: h.y + Math.sin(h.face) * d1.d / 2 }, front00 = { x: 36 + Math.cos(h.face) * d0.d / 2, y: 24 + Math.sin(h.face) * d0.d / 2 };
  eq(`recupera ${mas} modelos (amiga a ${gap}"): el borde delantero (contacto) no se mueve`, true, Math.hypot(front1.x - front00.x, front1.y - front00.y) < 0.05);
  eq(`recupera ${mas} modelos (amiga a ${gap}"): no hay solape`, false, G.footOverlap(h, f, 0.01));
  const mov = Math.hypot(f.x - f0.x, f.y - f0.y), crece = d1.d - d0.d - gap;
  eq(`recupera ${mas} modelos (amiga a ${gap}"): la amiga se aparta como mucho lo necesario`, true, mov <= Math.max(0, crece) + 0.3 + 1e-6);
}
// 2. Lanza embotada que se reforma sobre una unidad amiga
for (const gap of [0.05, 1]) {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const [h, f, f2] = s.units.filter((u) => u.owner === 0), e = U(s, 'orc_boyz', 1);
  h.lance = true; h.files = 3; put(e, 36, 5, Math.PI / 2); put(h, 36, 24, -Math.PI / 2); R.syncJoined(s); const d0 = G.dims(h);
  put(f, 36 - d0.w / 2 - gap - G.dims(f).w / 2, 24, -Math.PI / 2); put(f2, 36 + d0.w / 2 + gap + G.dims(f2).w / 2, 24, -Math.PI / 2); cur(s);
  const frente0 = { x: h.x - Math.sin(0) , y: 24 - d0.d / 2 };
  R.bluntLance(s, h, [], 'prueba', e);
  eq(`Lanza embotada (amigas a ${gap}"): no solapa con la amiga`, false, G.footOverlap(h, f, 0.01) || G.footOverlap(h, f2, 0.01)); }
console.log(`Solapes con unidades amigas: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 10) process.exit(1);
