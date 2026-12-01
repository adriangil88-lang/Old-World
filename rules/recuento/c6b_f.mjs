// v899 — Fase C6b, tarea (f): anotación para la fase F/G (fuera de esta fase).
import { na5, setBook5, srcRefIn } from './c6b_lib.mjs';
export function queue() {
  setBook5('fof', 'CB', 'rules/new/faq_fof.txt');
  na5('Mano de Khaine (Altos Elfos): el valor de lanzamiento 8+ pertenece al libro Forces of Fantasy (FoF), no a los Arcane Journals', srcRefIn('rules/new/faq_fof.txt', /Hand of Khaine: Change the spell/), 'Fuera de la fase C6b: el motor ya usa CV 7+ (data.js hand_khaine) porque la FAQ de FoF lo corrige de 8+ a 7+ (FAQ > libro); anotado en rules/COLA_AUDITORIA.md para la fase F/G: contrastar el 8+ del libro FoF y la errata.');
}
