// Sonda de rendimiento (v1035): `node lento46.mjs <semilla>` juega una partida IA vs IA de 1000 pts (mismo reparto que partidas.mjs) y lista cada acción que tarda >2 s (decisión de la IA y apply).
// Hallazgo: semillas 46200, 46203 y 46205 superan 100 s por partida; el 70 % del tiempo está en chargeDetour → wheelPosesX/sepQ (rodeo exacto de la carga).
import fs from 'node:fs';
import { createGame, apply, altRun } from '../../../app/js/rules.js';
import { PRESETS } from '../../../app/js/data.js';
import { nextAction, mkRng, LEVELS } from '../../../app/js/ai.js';
const w = JSON.parse(fs.readFileSync(new URL('../../../app/weights.json', import.meta.url))).weights;
const seed=+process.argv[2], PTS=1000, FA=Object.keys(PRESETS), fa=FA[(seed*3)%FA.length], fb=FA[(seed*7+5)%FA.length];
console.log(seed,fa,fb);
const s=createGame({seed,armies:[PRESETS[fa][PTS],PRESETS[fb][PTS]],factions:[fa,fb],limit:PTS,tmode:'random',sec:'none',gend:'fixed',tsize:'min'});
if(s.alt)altRun(s); apply(s,{t:'ready',player:0});apply(s,{t:'ready',player:1});
const cf=[{weights:w,level:LEVELS.medium,rng:mkRng(seed)},{weights:w,level:LEVELS.medium,rng:mkRng(seed+9)}];const st={done:new Set()};let k=0,last=-1,t0=Date.now();
while(s.phase!=='over'&&k++<3000&&Date.now()-t0<70000){ if(s.active!==last){st.done.clear();last=s.active;}
 const t1=Date.now(); const a=nextAction(s,cf[s.active],st); const t2=Date.now(); const r=apply(s,a); if(!r.ok)apply(s,{t:'endPhase'}); const t3=Date.now();
 if(t3-t1>2000) console.log(`paso ${k} turno ${s.turn} fase ${s.phase} IA ${t2-t1}ms apply ${t3-t2}ms acción ${JSON.stringify(a).slice(0,160)}`); }
console.log('pasos',k,'ms',Date.now()-t0);
