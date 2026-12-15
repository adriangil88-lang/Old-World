// v950 — oráculo 2: decisión del jugador sobre los solapes residuales (contacto con el enemigo + empujar a la amiga por la mínima distancia)
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-solapes-amigos', 'Core p.178 Shrinking Units / p.131 / p.126 + decisión del jugador', 'Una unidad que recupera modelos o reforma su Lanza embotada mantiene el contacto con el enemigo y la unidad amiga no trabada se aparta por la mínima distancia: sin solape', () => { const r = run('solapes2.mjs'); ok(r.code === 0 && /20 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
