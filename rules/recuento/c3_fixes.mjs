// v893 — C3: correcciones aplicadas (regex sobre la nota de la fila → texto). Marca la fila como DEFECTO corregido.
import { rows } from './c3_lib.mjs';
export const FIXES = [
  [/Skink Priest on Ancient Stegadon: coste al mínimo/, 'el coste base era 320 (ya incluía nivel 2) y la opción «nivel 2 +30» sumaba otra vez: ahora 290 (nivel 1) y 320 con la mejora'],
  [/Skink Priest on Ancient Stegadon: regla especial «Arcane Vassal»/, 'faltaba Vasallo arcano en el Sacerdote Skink sobre Stegadón Ancestral'],
  [/(Temple Guard|Saurus Warriors|Skink Skirmishers|Chameleon Skinks|Kroxigor|Jungle Swarms|Razordon Pack|Cold One Riders|Ripperdactyl Riders): tamaño de unidad/, 'máximo inventado (el libro dice «N+», sin tope): 99'],
  [/Skink Skirmishers: opción «Cerbatanas en vez/, 'la opción de cerbatanas conservaba el escudo (AV 5+): ahora AV 6+'],
  [/Skink Skirmishers: Exploradores o Vanguardia/, 'Exploradores y Vanguardia compartían cupo por separado: grupo de límite común (0-1 unidad por 1.000 pts entre ambas)'],
  [/Saurus Warriors: estandarte mágico/, 'los Guerreros Saurios podían comprar estandarte mágico (el libro no lo ofrece): bnMax 0'],
  [/(Patrol Leader \(Skink Skirmishers\)|Patrol Leader \(Chameleon Skinks\)|Sky Leader \(Terradon Riders\)): el campeón/, 'el campeón recibía +1 Ataque y no tenía HP +1 (el libro: mismo A, BS +1): champBS + champNoA'],
  [/Estandarte de Piel de Skaven/, 'daba Odio contra todos los enemigos; ahora Frenesí y Odio (Skaven) solo contra Skaven (hatredFac también en estandartes)'],
  [/Portaestandarte de Batalla \(\+25\)/, 'Sangrevieja, Sacerdote Skink y el Cicatrices en Carnosaurio no tenían entrada de mando: admitían portaestandarte a 10 pts; ahora solo Slann, Cicatrices y Jefes Skink (+25)', 'HL'],
  [/El Slann puede ser a la vez General y Portaestandarte/, 'armyIssues rechazaba al Portaestandarte como General también para el Slann'],
  [/(Ripperdactyl Riders|Skink Chief on Ripperdactyl): Volar \(9\)/, 'el M terrestre del Ripperdáctilo era 10 (el M antiguo): ahora 2 (leg_lizardmen.txt:225, 475)'],
  [/Razordones: al menos 3 Cuidadores/, 'máximo de Cuidadores inventado (6 por Razordón): sin máximo'],
  [/(Ogre Bulls|Ironguts|Leadbelchers|Gnoblar Trappers|Maneaters|Yhetees|Mournfang Cavalry): tamaño de unidad/, 'máximo inventado (el libro dice «N+», sin tope): 99', 'OG'],
  [/Yhetees: Exploradores o Vanguardia/, 'Exploradores y Vanguardia tenían cupo 0-1/1.000 por separado: grupo de límite común', 'OG'],
  [/Thunderfist: HP 4/, 'el Thunderfist no tenía HP +1 (el libro: BS 4): champBS', 'OG'],
  [/Maneaters: «/, 'el equipo de los Maneaters era de unidad entera; el libro lo da por modelo (Tropa variopinta): opciones por modelo', 'OG'],
  [/(Gnoblar Fighters|Gnoblar Trappers|Yhetees|Gorger|Bruiser|Tyrant|Hunter|Butcher|Slaughtermaster|Firebelly)[^:]*: (campeón|portaestandarte|músico)/, 'tabla de mando con entradas inventadas o ausentes: ajustada al libro', 'OG'],
  [/(Tyrant|Bruiser|Hunter|Butcher|Slaughtermaster|Firebelly)[^:]*: (tipo de tropa|fuerza de unidad)/, 'personaje ogro: infantería monstruosa de fuerza 3 (antes heavyChar/sin us)', 'OG'],
];
export function applyFixes() {
  for (const r of rows) { if (r.cls !== 'OK') continue; for (const [rx, t, bk] of FIXES) if ((!bk || r.id.startsWith(bk)) && rx.test(r.nota)) { r.cls = 'DEFECTO'; r.nota = 'CORREGIDO v893 (' + t + '): ' + r.nota; break; } }
}
