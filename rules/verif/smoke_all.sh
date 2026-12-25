#!/bin/bash
# Humo completo de v914: batería de comportamiento + pruebas de interfaz (Playwright). Uso: bash rules/verif/smoke_all.sh  (requiere dist/viejo-mundo-single.html ya construido)
cd "$(dirname "$0")/../.." || exit 1; fail=0
( cd rules/verif/auto/behavior && node run.mjs 2>&1 | tail -1 | tee /tmp/smoke_bat.txt | cut -c1-140; grep -q "fallan 0 " /tmp/smoke_bat.txt ) || fail=1
python3 -I tools/auditoria/registro.py | head -20; python3 -I tools/auditoria/registro.py >/dev/null || fail=1
echo "== oráculo 4 (equipo, armadura, tipo de tropa, magia, mando)"; node rules/verif/oraculo2/equipo.mjs > /tmp/smoke_eq.txt 2>&1 || { fail=1; grep -E "FALLO|Oráculo 4" /tmp/smoke_eq.txt | head -8; }; tail -4 /tmp/smoke_eq.txt | cut -c1-200
echo "== oráculo 5 (opciones de equipo)"; node rules/verif/oraculo2/opciones.mjs > /tmp/smoke_op.txt 2>&1 || { fail=1; grep -E "FALLO|Oráculo 5" /tmp/smoke_op.txt | head -8; }; tail -1 /tmp/smoke_op.txt | cut -c1-200
echo "== oráculo 6 (armas de unidad: proyectil y cuerpo a cuerpo)"; node rules/verif/oraculo2/armas_unidad.mjs > /tmp/smoke_a6.txt 2>&1 || { fail=1; grep -E "FALLO|Oráculo 6" /tmp/smoke_a6.txt | head -8; }; tail -1 /tmp/smoke_a6.txt | cut -c1-200
MUT=U node rules/verif/oraculo2/opciones.mjs >/tmp/smoke_u.txt 2>&1 && { echo "FALLO: la mutación U del oráculo 6c NO se detecta"; fail=1; }
MUT=V node rules/verif/oraculo2/opciones.mjs >/tmp/smoke_v.txt 2>&1 && { echo "FALLO: la mutación V del oráculo 6d NO se detecta"; fail=1; }
for m in W X Y Z; do MUT=$m node rules/verif/oraculo2/opciones.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 6e/6d/7 NO se detecta"; fail=1; }; done
echo "== oráculo 8 (costes de objetos)"; node rules/verif/oraculo2/items9.mjs > /tmp/smoke_i9.txt 2>&1 || { fail=1; grep FALLO /tmp/smoke_i9.txt | head -8; }; tail -1 /tmp/smoke_i9.txt | cut -c1-220
MUT=A node rules/verif/oraculo2/items9.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación A del oráculo 8 NO se detecta"; fail=1; }
MUT=B node rules/verif/oraculo2/items9.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación B del oráculo 8 NO se detecta"; fail=1; }
echo "== oráculo 9 (carros: tripulación y montura)"; node rules/verif/oraculo2/cria9.mjs > /tmp/smoke_c9.txt 2>&1 || { fail=1; grep FALLO /tmp/smoke_c9.txt | head -8; }; head -1 /tmp/smoke_c9.txt
for m in P Q R; do MUT=$m node rules/verif/oraculo2/cria9.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 9 NO se detecta"; fail=1; }; done
echo "== oráculo 10 (cuerpo de los hechizos)"; node rules/verif/oraculo2/hechizos2.mjs > /tmp/smoke_h2.txt 2>&1 || { fail=1; grep FALLO /tmp/smoke_h2.txt | head -8; }; grep "^Oráculo 10\|^Sentido" /tmp/smoke_h2.txt | cut -c1-200
for m in H N I; do MUT=$m node rules/verif/oraculo2/hechizos2.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 10 NO se detecta"; fail=1; }; done
echo "== oráculo 11 (saberes de magia)"; node rules/verif/oraculo2/saberes.mjs > /tmp/smoke_sab.txt 2>&1 || { fail=1; grep FALLO /tmp/smoke_sab.txt | head -8; }; grep "^Oráculo 11\|^Sentido\|^Pertenencia\|^Ampliaciones" /tmp/smoke_sab.txt | cut -c1-200
MUT=S node rules/verif/oraculo2/saberes.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación S del oráculo 11 NO se detecta"; fail=1; }
echo "== oráculo 12 (definición de reglas especiales)"; DUMPGLOS=/tmp/glos.json node rules/verif/oraculo2/perfiles.mjs >/dev/null 2>&1; node rules/verif/oraculo2/reglas12.mjs > /tmp/smoke_r12.txt 2>&1 || { fail=1; grep "FALLO\|REVISAR" /tmp/smoke_r12.txt | head -8; }; grep "^Oráculo 12\|^Sentido" /tmp/smoke_r12.txt | cut -c1-210
for m in M M2; do MUT=$m node rules/verif/oraculo2/reglas12.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 12 NO se detecta"; fail=1; }; done
echo "== oráculo 14 (reglas de ejército/unidad/objeto sin glosario)"; node rules/verif/oraculo2/reglas14.mjs > /tmp/smoke_r14.txt 2>&1 || { fail=1; grep "FALLO\|REVISAR" /tmp/smoke_r14.txt | head -8; }; grep "^Oráculo 14\|^Evidencia" /tmp/smoke_r14.txt | cut -c1-230
for m in M M2; do MUT=$m node rules/verif/oraculo2/reglas14.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 14 NO se detecta"; fail=1; }; done
echo "== oráculo 15 (variantes y sub-efectos de Órdenes, Carro, Chayal…)"; node rules/verif/oraculo2/reglas15.mjs > /tmp/smoke_r15.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_r15.txt | head -8; }; grep "^Oráculo 15" /tmp/smoke_r15.txt | cut -c1-200
for m in A B C D; do MUT=$m node rules/verif/oraculo2/reglas15.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 15 NO se detecta"; fail=1; }; done
echo "== oráculo 16 (referencias cruzadas y vocabulario)"; node rules/verif/oraculo2/reglas16.mjs > /tmp/smoke_r16.txt 2>&1 || { fail=1; echo "FALLO: el oráculo 16 supera su línea base de discrepancias"; }; grep "^Oráculo 16\|^LÍMITE" /tmp/smoke_r16.txt | cut -c1-230
for m in P Q R; do MUT=$m node rules/verif/oraculo2/reglas16.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 16 NO se detecta"; fail=1; }; done
echo "== oráculo 17 (listas de composición por unidad: categorías, límites, mínimos)"; node rules/verif/oraculo2/listasunidad.mjs > /tmp/smoke_l17.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_l17.txt | head -8; }; grep "^Oráculo 17\|^LÍMITE" /tmp/smoke_l17.txt | cut -c1-230
for m in M1 M2 M3 M4 M5 M6; do MUT=$m node rules/verif/oraculo2/listasunidad.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 17 NO se detecta"; fail=1; }; done
echo "== oráculo 18 (presupuestos de objetos de personajes y campeones)"; node rules/verif/oraculo2/presupuestos18.mjs > /tmp/smoke_p18.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_p18.txt | head -8; }; grep "^Oráculo 18\|^caja negra\|^LÍMITE" /tmp/smoke_p18.txt | cut -c1-230
for m in B C D; do MUT=$m node rules/verif/oraculo2/presupuestos18.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 18 NO se detecta"; fail=1; }; done
echo "== oráculo 19 (estandartes mágicos de unidad)"; node rules/verif/oraculo2/estandartes19.mjs > /tmp/smoke_e19.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e19.txt | head -8; }; grep "^Oráculo 19\|^LÍMITE" /tmp/smoke_e19.txt | cut -c1-230
for m in E F; do MUT=$m node rules/verif/oraculo2/estandartes19.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 19 NO se detecta"; fail=1; }; done
echo "== oráculo 20 (monturas de personajes)"; node rules/verif/oraculo2/monturas20.mjs > /tmp/smoke_e20.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e20.txt | head -8; }; grep "^Oráculo 20\|^LÍMITE" /tmp/smoke_e20.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/monturas20.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 20 NO se detecta"; fail=1; }; done
echo "== oráculo 21 (averías de máquinas de guerra)"; node rules/verif/oraculo2/averias21.mjs > /tmp/smoke_e21.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e21.txt | head -8; }; grep "^Oráculo 21\|^LÍMITE" /tmp/smoke_e21.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/averias21.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 21 NO se detecta"; fail=1; }; done
echo "== oráculo 22 (Cañón Infernal, Cañonada, Burlok)"; node rules/verif/oraculo2/infernal22.mjs > /tmp/smoke_e22.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e22.txt | head -8; }; grep "^Oráculo 22\|^LÍMITE" /tmp/smoke_e22.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/infernal22.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 22 NO se detecta"; fail=1; }; done
echo "== oráculo 23 (Hellbound / Ligado al infierno)"; node rules/verif/oraculo2/ligado23.mjs > /tmp/smoke_e23.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e23.txt | head -8; }; grep "^Oráculo 23\|^LÍMITE" /tmp/smoke_e23.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/ligado23.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 23 NO se detecta"; fail=1; }; done
echo "== oráculo 24 (Movimiento y Ataques aleatorios)"; node rules/verif/oraculo2/aleatorio24.mjs > /tmp/smoke_e24.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e24.txt | head -8; }; grep "^Oráculo 24\|^LÍMITE" /tmp/smoke_e24.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/aleatorio24.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 24 NO se detecta"; fail=1; }; done
echo "== oráculo 25 (perfil partido de máquinas de guerra)"; node rules/verif/oraculo2/maquinas25.mjs > /tmp/smoke_e25.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e25.txt | head -8; }; grep "^Oráculo 25\|^LÍMITE" /tmp/smoke_e25.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/maquinas25.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 25 NO se detecta"; fail=1; }; done
echo "== oráculo 26 (máquinas exentas del 25)"; node rules/verif/oraculo2/maquinas26.mjs > /tmp/smoke_e26.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e26.txt | head -8; }; grep "^Oráculo 26\|^LÍMITE" /tmp/smoke_e26.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/maquinas26.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 26 NO se detecta"; fail=1; }; done
echo "== oráculo 27 (armas de bombardeo: agujero central, Heridas múltiples, plantilla)"; node rules/verif/oraculo2/bombardeo27.mjs > /tmp/smoke_e27.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e27.txt | head -8; }; grep "^Oráculo 27\|^LÍMITE" /tmp/smoke_e27.txt | cut -c1-230
for m in A; do MUT=$m node rules/verif/oraculo2/bombardeo27.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 27 NO se detecta"; fail=1; }; done
echo "== oráculo 28 (armas de aliento)"; node rules/verif/oraculo2/aliento28.mjs > /tmp/smoke_e28.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e28.txt | head -8; }; grep "^Oráculo 28" /tmp/smoke_e28.txt | cut -c1-230
for m in A B; do MUT=$m node rules/verif/oraculo2/aliento28.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 28 NO se detecta"; fail=1; }; done
echo "== oráculo 29 (Ataques de Gigante, Agarrar y…, Gigante Triturador)"; node rules/verif/oraculo2/gigantes29.mjs > /tmp/smoke_e29.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e29.txt | head -8; }; grep "^Oráculo 29" /tmp/smoke_e29.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/gigantes29.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 29 NO se detecta"; fail=1; }; done
echo "== oráculo 30 (perfiles de Cathay)"; node rules/verif/oraculo2/cathay30.mjs > /tmp/smoke_e30.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e30.txt | head -8; }; grep "^Oráculo 30\|^LÍMITE" /tmp/smoke_e30.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/cathay30.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 30 NO se detecta"; fail=1; }; done
echo "== oráculo 31 (objetos de Cathay)"; node rules/verif/oraculo2/cathay31.mjs > /tmp/smoke_e31.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e31.txt | head -8; }; grep "^Oráculo 31" /tmp/smoke_e31.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/cathay31.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 31 NO se detecta"; fail=1; }; done
echo "== oráculo 32 (armería y armas de Cathay)"; node rules/verif/oraculo2/cathay32.mjs > /tmp/smoke_e32.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e32.txt | head -8; }; grep "^Oráculo 32\|^LÍMITE" /tmp/smoke_e32.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/cathay32.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 32 NO se detecta"; fail=1; }; done
echo "== oráculo 33 (erratas y FAQ de Cathay)"; node rules/verif/oraculo2/cathay33.mjs > /tmp/smoke_e33.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e33.txt | head -8; }; grep "^Oráculo 33\|^LÍMITE" /tmp/smoke_e33.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/cathay33.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 33 NO se detecta"; fail=1; }; done
echo "== oráculo 34 (efectos de las erratas de Cathay en partida)"; node rules/verif/oraculo2/cathay34.mjs > /tmp/smoke_e34.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e34.txt | head -8; }; grep "^Oráculo 34\|^LÍMITE" /tmp/smoke_e34.txt | cut -c1-230
for m in A B C D E F G H I J; do MUT=$m node rules/verif/oraculo2/cathay34.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 34 NO se detecta"; fail=1; }; done
echo "== oráculo 35 (efectos de los objetos mágicos de Cathay)"; node rules/verif/oraculo2/cathay35.mjs > /tmp/smoke_e35.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e35.txt | head -8; }; grep "^Oráculo 35\|^LÍMITE" /tmp/smoke_e35.txt | cut -c1-230
for m in A B C D E F G H; do MUT=$m node rules/verif/oraculo2/cathay35.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 35 NO se detecta"; fail=1; }; done
echo "== oráculo 36 (conducta de Xen Wun, Brújula y Feng Shi Bo)"; node rules/verif/oraculo2/cathay36.mjs > /tmp/smoke_e36.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e36.txt | head -8; }; grep "^Oráculo 36\|^LÍMITE" /tmp/smoke_e36.txt | cut -c1-230
for m in A B D E F; do MUT=$m node rules/verif/oraculo2/cathay36.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 36 NO se detecta"; fail=1; }; done
echo "== oráculo 37 (Bastión, Maw, Ave de Guerra y Pergaminos)"; node rules/verif/oraculo2/cathay37.mjs > /tmp/smoke_e37.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e37.txt | head -8; }; grep "^Oráculo 37\|^LÍMITE" /tmp/smoke_e37.txt | cut -c1-230
for m in A B C D E F; do MUT=$m node rules/verif/oraculo2/cathay37.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 37 NO se detecta"; fail=1; }; done
echo "== oráculo 38 (libro de cuentas de las discrepancias B del 16)"; node rules/verif/oraculo2/cruce38.mjs > /tmp/smoke_e38.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e38.txt | head -8; }; grep "^Oráculo 38\|^LÍMITE" /tmp/smoke_e38.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/cruce38.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 38 NO se detecta"; fail=1; }; done
echo "== oráculo 39 (especialidades del Cazador de Brujas)"; node rules/verif/oraculo2/cruce39.mjs > /tmp/smoke_e39.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e39.txt | head -8; }; grep "^Oráculo 39\|^LÍMITE" /tmp/smoke_e39.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/cruce39.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 39 NO se detecta"; fail=1; }; done
echo "== oráculo 40 (libro → motor de reglas especiales de unidad)"; node rules/verif/oraculo2/cruce40.mjs > /tmp/smoke_e40.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e40.txt | head -8; }; grep "^Oráculo 40\|^LÍMITE" /tmp/smoke_e40.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/cruce40.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 40 NO se detecta"; fail=1; }; done
echo "== oráculo 41 (reglas sin lectura por nombre)"; node rules/verif/oraculo2/efectos41.mjs > /tmp/smoke_e41.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e41.txt | head -8; }; grep "^Oráculo 41\|^LÍMITE" /tmp/smoke_e41.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/efectos41.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 41 NO se detecta"; fail=1; }; done
echo "== oráculo 42 (Armas hechizadas)"; node rules/verif/oraculo2/ensorc42.mjs > /tmp/smoke_e42.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e42.txt | head -8; }; grep "^Oráculo 42\|^LÍMITE" /tmp/smoke_e42.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/ensorc42.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 42 NO se detecta"; fail=1; }; done
echo "== oráculo 43 (Objetos texto↔datos)"; node rules/verif/oraculo2/itemtxt43.mjs > /tmp/smoke_e43.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e43.txt | head -8; }; grep "^Oráculo 43\|^LÍMITE" /tmp/smoke_e43.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/itemtxt43.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 43 NO se detecta"; fail=1; }; done
echo "== oráculo 44 (Hechizos)"; node rules/verif/oraculo2/spells44.mjs > /tmp/smoke_e44.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e44.txt | head -8; }; grep "^Oráculo 44\|^LÍMITE" /tmp/smoke_e44.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/spells44.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 44 NO se detecta"; fail=1; }; done
echo "== oráculo 45 (Lanzamiento cv/alcance)"; node rules/verif/oraculo2/cv45.mjs > /tmp/smoke_e45.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e45.txt | head -8; }; grep "^Oráculo 45\|^LÍMITE" /tmp/smoke_e45.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/cv45.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 45 NO se detecta"; fail=1; }; done
echo "== oráculo 47 (Campeones y disparo)"; node rules/verif/oraculo2/campeon47.mjs > /tmp/smoke_e47.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e47.txt | head -8; }; grep "^Oráculo 47\|^LÍMITE" /tmp/smoke_e47.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/campeon47.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 47 NO se detecta"; fail=1; }; done
echo "== oráculo 48 (Reagrupo sin tirada)"; node rules/verif/oraculo2/reagrupo48.mjs > /tmp/smoke_e48.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e48.txt | head -8; }; grep "^Oráculo 48\|^LÍMITE" /tmp/smoke_e48.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/reagrupo48.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 48 NO se detecta"; fail=1; }; done
echo "== oráculo 49 (Campeón objetivo y ¡Cuidado, señor!)"; node rules/verif/oraculo2/campeon49.mjs > /tmp/smoke_e49.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e49.txt | head -8; }; grep "^Oráculo 49\|^LÍMITE" /tmp/smoke_e49.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/campeon49.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 49 NO se detecta"; fail=1; }; done
echo "== oráculo 50 (Personajes unidos, ¡Cuidado, señor!)"; node rules/verif/oraculo2/campeon50.mjs > /tmp/smoke_e50.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e50.txt | head -8; }; grep "^Oráculo 50\|^LÍMITE" /tmp/smoke_e50.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/campeon50.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 50 NO se detecta"; fail=1; }; done
echo "== oráculo 51 (Reparto con menos de cinco modelos de tropa)"; node rules/verif/oraculo2/personajes51.mjs > /tmp/smoke_e51.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e51.txt | head -8; }; grep "^Oráculo 51\|^LÍMITE" /tmp/smoke_e51.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/personajes51.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 51 NO se detecta"; fail=1; }; done
echo "== oráculo 52 (Impacto sobrante elegido por el jugador)"; node rules/verif/oraculo2/sobrante52.mjs > /tmp/smoke_e52.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e52.txt | head -8; }; grep "^Oráculo 52\|^LÍMITE" /tmp/smoke_e52.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/sobrante52.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 52 NO se detecta"; fail=1; }; done
echo "== oráculo 53 (Dos personajes unidos, impactos sobrantes)"; node rules/verif/oraculo2/dospers53.mjs > /tmp/smoke_e53.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e53.txt | head -8; }; grep "^Oráculo 53\|^LÍMITE" /tmp/smoke_e53.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/dospers53.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 53 NO se detecta"; fail=1; }; done
echo "== oráculo 54 (Impactos de carga, menos de cinco modelos)"; node rules/verif/oraculo2/carga54.mjs > /tmp/smoke_e54.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e54.txt | head -8; }; grep "^Oráculo 54\|^LÍMITE" /tmp/smoke_e54.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/carga54.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 54 NO se detecta"; fail=1; }; done
echo "== oráculo 55 (Pisotones, menos de cinco modelos)"; node rules/verif/oraculo2/pisoton55.mjs > /tmp/smoke_e55.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e55.txt | head -8; }; grep "^Oráculo 55\|^LÍMITE" /tmp/smoke_e55.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/pisoton55.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 55 NO se detecta"; fail=1; }; done
echo "== oráculo 56 (¡Cuidado, señor! con menos de cinco modelos de tropa)"; node rules/verif/oraculo2/lo56.mjs > /tmp/smoke_e56.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e56.txt | head -8; }; grep "^Oráculo 56\|^LÍMITE" /tmp/smoke_e56.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/lo56.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 56 NO se detecta"; fail=1; }; done
echo "== oráculo 57 (¡Machácalos!, Hueste Real)"; node rules/verif/oraculo2/machacalos57.mjs > /tmp/smoke_e57.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e57.txt | head -8; }; grep "^Oráculo 57\|^LÍMITE" /tmp/smoke_e57.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/machacalos57.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 57 NO se detecta"; fail=1; }; done
echo "== oráculo 58 (Impactos del jinete por objeto)"; node rules/verif/oraculo2/jinete58.mjs > /tmp/smoke_e58.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e58.txt | head -8; }; grep "^Oráculo 58\|^LÍMITE" /tmp/smoke_e58.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/jinete58.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 58 NO se detecta"; fail=1; }; done
echo "== oráculo 60 (Banda variopinta, bajas por disparo)"; node rules/verif/oraculo2/variopinto60.mjs > /tmp/smoke_e60.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e60.txt | head -8; }; grep "^Oráculo 60\|^LÍMITE" /tmp/smoke_e60.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/variopinto60.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 60 NO se detecta"; fail=1; }; done
echo "== oráculo 61 (Banda variopinta, armadura contra disparo)"; node rules/verif/oraculo2/armadura61.mjs > /tmp/smoke_e61.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e61.txt | head -8; }; grep "^Oráculo 61\|^LÍMITE" /tmp/smoke_e61.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/armadura61.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 61 NO se detecta"; fail=1; }; done
echo "== oráculo 62 (Preyton, Corona de Astas)"; node rules/verif/oraculo2/preyton62.mjs > /tmp/smoke_e62.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e62.txt | head -8; }; grep "^Oráculo 62\|^LÍMITE" /tmp/smoke_e62.txt | cut -c1-230
for m in A B C D E F G H; do MUT=$m node rules/verif/oraculo2/preyton62.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 62 NO se detecta"; fail=1; }; done
echo "== oráculo 63 (Banda variopinta, armadura por fila de combate)"; node rules/verif/oraculo2/armadurafila63.mjs > /tmp/smoke_e63.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e63.txt | head -8; }; grep "^Oráculo 63\|^LÍMITE" /tmp/smoke_e63.txt | cut -c1-230
for m in A B C D E F; do MUT=$m node rules/verif/oraculo2/armadurafila63.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 63 NO se detecta"; fail=1; }; done
echo "== oráculo 64 (Banda variopinta, bajas por fila de combate)"; node rules/verif/oraculo2/bajasfila64.mjs > /tmp/smoke_e64.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e64.txt | head -8; }; grep "^Oráculo 64\|^LÍMITE" /tmp/smoke_e64.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/bajasfila64.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 64 NO se detecta"; fail=1; }; done
echo "== oráculo 65 (Banda variopinta, relleno de huecos)"; node rules/verif/oraculo2/huecos65.mjs > /tmp/smoke_e65.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e65.txt | head -8; }; grep "^Oráculo 65\|^LÍMITE" /tmp/smoke_e65.txt | cut -c1-230
for m in A B C D E F G; do MUT=$m node rules/verif/oraculo2/huecos65.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 65 NO se detecta"; fail=1; }; done
echo "== oráculo 66 (Banda variopinta, dos bajas de combate)"; node rules/verif/oraculo2/bajas2_66.mjs > /tmp/smoke_e66.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e66.txt | head -8; }; grep "^Oráculo 66\|^LÍMITE" /tmp/smoke_e66.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/bajas2_66.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 66 NO se detecta"; fail=1; }; done
echo "== oráculo 67 (Banda variopinta, tipos combinados y lista)"; node rules/verif/oraculo2/tipos67.mjs > /tmp/smoke_e67.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e67.txt | head -8; }; grep "^Oráculo 67\|^LÍMITE" /tmp/smoke_e67.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/tipos67.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 67 NO se detecta"; fail=1; }; done
echo "== oráculo 68 (secuencia de desafíos)"; node rules/verif/oraculo2/desafio68.mjs > /tmp/smoke_e68.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e68.txt | head -8; }; grep "^Oráculo 68\|^LÍMITE" /tmp/smoke_e68.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/desafio68.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 68 NO se detecta"; fail=1; }; done
echo "== oráculo 69 (ataques durante el desafío)"; node rules/verif/oraculo2/desafio69.mjs > /tmp/smoke_e69.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e69.txt | head -8; }; grep "^Oráculo 69\|^LÍMITE" /tmp/smoke_e69.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/desafio69.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 69 NO se detecta"; fail=1; }; done
echo "== oráculo 70 (desafíos entre turnos)"; node rules/verif/oraculo2/desafio70.mjs > /tmp/smoke_e70.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e70.txt | head -8; }; grep "^Oráculo 70\|^LÍMITE" /tmp/smoke_e70.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/desafio70.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 70 NO se detecta"; fail=1; }; done
echo "== oráculo 71 (duelistas especiales)"; node rules/verif/oraculo2/desafio71.mjs > /tmp/smoke_e71.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e71.txt | head -8; }; grep "^Oráculo 71\|^LÍMITE" /tmp/smoke_e71.txt | cut -c1-230
for m in A B C D E F G H I J K L M N P Q; do MUT=$m node rules/verif/oraculo2/desafio71.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 71 NO se detecta"; fail=1; }; done
echo "== oráculo 72 (6+ personajes unidos)"; node rules/verif/oraculo2/pers72.mjs > /tmp/smoke_e72.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e72.txt | head -8; }; grep "^Oráculo 72\|^LÍMITE" /tmp/smoke_e72.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/pers72.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 72 NO se detecta"; fail=1; }; done
echo "== oráculo 73 (banda variopinta y grupo de mando)"; node rules/verif/oraculo2/mando73.mjs > /tmp/smoke_e73.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e73.txt | head -8; }; grep "^Oráculo 73\|^LÍMITE" /tmp/smoke_e73.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/mando73.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 73 NO se detecta"; fail=1; }; done
echo "== oráculo 74 (reparto y colocación del equipo)"; node rules/verif/oraculo2/reparto74.mjs > /tmp/smoke_e74.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e74.txt | head -8; }; grep "^Oráculo 74\|^LÍMITE" /tmp/smoke_e74.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/reparto74.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 74 NO se detecta"; fail=1; }; done
echo "== oráculo 75 (Machácalos, decisión de la IA)"; node rules/verif/oraculo2/machacalos75.mjs > /tmp/smoke_e75.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e75.txt | head -8; }; grep "^Oráculo 75\|^LÍMITE" /tmp/smoke_e75.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/machacalos75.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 75 NO se detecta"; fail=1; }; done
echo "== oráculo 76 (monturas en desafío)"; node rules/verif/oraculo2/desafio76.mjs > /tmp/smoke_e76.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e76.txt | head -8; }; grep "^Oráculo 76\|^LÍMITE\|^Cubierto" /tmp/smoke_e76.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/desafio76.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 76 NO se detecta"; fail=1; }; done
echo "== oráculo 77 (impactos por objeto y estandarte)"; node rules/verif/oraculo2/impactos77.mjs > /tmp/smoke_e77.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e77.txt | head -8; }; grep "^Oráculo 77\|^LÍMITE\|^Cubierto" /tmp/smoke_e77.txt | cut -c1-230
for m in A B C D E F; do MUT=$m node rules/verif/oraculo2/impactos77.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 77 NO se detecta"; fail=1; }; done
echo "== oráculo 78 (reparto en todas las unidades variopintas)"; node rules/verif/oraculo2/reparto78.mjs > /tmp/smoke_e78.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e78.txt | head -8; }; grep "^Oráculo 78\|^LÍMITE\|^Cubierto" /tmp/smoke_e78.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/reparto78.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 78 NO se detecta"; fail=1; }; done
echo "== oráculo 79 (política aprendida de la IA)"; node rules/verif/oraculo2/ia79.mjs > /tmp/smoke_e79.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e79.txt | head -8; }; grep "^Oráculo 79\|^LÍMITE\|^Medido" /tmp/smoke_e79.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/ia79.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 79 NO se detecta"; fail=1; }; done
echo "== oráculo 80 (rodeo de carga: equivalencia exacta)"; node rules/verif/oraculo2/rodeo80.mjs > /tmp/smoke_e80.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e80.txt | head -8; }; grep "^Oráculo 80\|^LÍMITE\|^Medido" /tmp/smoke_e80.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/rodeo80.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 80 NO se detecta"; fail=1; }; done
echo "== oráculo 81 (Duelista experto de Harald)"; node rules/verif/oraculo2/duelista81.mjs > /tmp/smoke_e81.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e81.txt | head -8; }; grep "^Oráculo 81\|^LÍMITE\|^Cubierto" /tmp/smoke_e81.txt | cut -c1-230
for m in A B B2 E F; do MUT=$m node rules/verif/oraculo2/duelista81.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 81 NO se detecta"; fail=1; }; done
echo "== oráculo 82 (Desdén de los Dragones)"; node rules/verif/oraculo2/desdenes82.mjs > /tmp/smoke_e82.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e82.txt | head -8; }; grep "^Oráculo 82\|^LÍMITE\|^Cubierto" /tmp/smoke_e82.txt | cut -c1-230
for m in A B C D E F; do MUT=$m node rules/verif/oraculo2/desdenes82.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 82 NO se detecta"; fail=1; }; done
echo "== oráculo 83 (umbral de cinco modelos, ¡Cuidado, señor!)"; node rules/verif/oraculo2/umbral83.mjs > /tmp/smoke_e83.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e83.txt | head -8; }; grep "^Oráculo 83\|^LÍMITE\|^Cubierto" /tmp/smoke_e83.txt | cut -c1-230
for m in A B C D E; do MUT=$m node rules/verif/oraculo2/umbral83.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 83 NO se detecta"; fail=1; }; done
echo "== oráculo 84 (Gnoblar vigía)"; node rules/verif/oraculo2/vigia84.mjs > /tmp/smoke_e84.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e84.txt | head -8; }; grep "^Oráculo 84\|^LÍMITE\|^Cubierto" /tmp/smoke_e84.txt | cut -c1-230
for m in A B C; do MUT=$m node rules/verif/oraculo2/vigia84.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 84 NO se detecta"; fail=1; }; done
echo "== oráculo 85 (campeones en combate)"; node rules/verif/oraculo2/campeon85.mjs > /tmp/smoke_e85.txt 2>&1 || { fail=1; grep "FALLO" /tmp/smoke_e85.txt | head -8; }; grep "^Oráculo 85\|^LÍMITE\|^Cubierto" /tmp/smoke_e85.txt | cut -c1-230
for m in A B C D; do MUT=$m node rules/verif/oraculo2/campeon85.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 85 NO se detecta"; fail=1; }; done
echo "== oráculo 13 (texto de los objetos)"; node rules/verif/oraculo2/textos13.mjs > /tmp/smoke_t13.txt 2>&1 || { fail=1; grep "FALLO\|REVISAR" /tmp/smoke_t13.txt | head -8; }; grep "^Oráculo 13" /tmp/smoke_t13.txt | cut -c1-260
for m in T U; do MUT=$m node rules/verif/oraculo2/textos13.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 13 NO se detecta"; fail=1; }; done
for m in S M; do MUT=$m node rules/verif/oraculo2/armas_unidad.mjs >/dev/null 2>&1 && { echo "FALLO: la mutación $m del oráculo 6 NO se detecta"; fail=1; }; done
for t in ui/pw.mjs ui/fanatico_toque.mjs ui/skedit_iphone.mjs ui/ultra_movil.mjs ui/pop_fit.mjs ui/menu_azar.mjs ui/ed_informe.mjs; do echo "== $t"; node rules/verif/$t > /tmp/smoke_ui.txt 2>&1 || { fail=1; tail -5 /tmp/smoke_ui.txt; }; grep -c "  ok" /tmp/smoke_ui.txt | sed 's/^/  comprobaciones ok: /'; done
[ $fail = 0 ] && echo "SMOKE OK" || { echo "SMOKE FALLA"; exit 1; }
