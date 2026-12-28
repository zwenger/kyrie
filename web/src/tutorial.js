// The playable tutorial: a real game whose seed is fixed, so each throw is known and the words can explain it.
import { el } from './dom.js'

/** `commands` are already played when it opens. Each step tells what to do, and only its command can be played. */
export const LESSON = {
  seed: 9418,
  commands: ['start crusader normal'],
  steps: [
    { command: 'choose 0', text: 'Eres el Cruzado y esta es una partida de verdad. Cada Zona tiene 9 salas y empiezas arriba a la izquierda. En la hoguera eliges una recompensa: toma la experiencia (PX), que pronto te hará falta.' },
    { command: 'move down', text: 'Al resolver una sala se revelan las vecinas. Solo puedes ir a la derecha o abajo, nunca hacia atrás, así que no verás todas. Baja a ver al cazador.' },
    { command: 'leave', text: 'Aquí se compra y se vende. Todavía no tienes oro, y tu armadura vale más puesta que vendida. Sigue tu camino.' },
    { command: 'move down', text: 'A la derecha hay una trampa y abajo un monstruo. Los monstruos hacen daño, pero dejan recompensa. Baja a luchar.' },
    { command: 'attack', text: 'La mosca tiene 4 PV. Atacas con un dado blanco por nivel, y el dado negro de mazmorra decide cómo responde ella. Arrastra los dados y suéltalos, o usa el botón. En el teléfono también puedes sacudirlo.' },
    { command: 'feat 0 xp', text: 'Un 1 siempre falla: 0 de daño. Para eso están las proezas, que vuelven a tirar un dado. Cuestan 1 PX o 2 PV. Paga con la experiencia de la hoguera.' },
    { command: 'strike', text: 'Mucho mejor: 3 de daño. Ese dado ya no admite otra proeza. Da el golpe. Como a la mosca le quedará 1 PV, te lo devolverá.' },
    { command: 'skill stun', text: 'Perdiste 2 PV. Tu armadura suele restar 1 a cada golpe, pero esta mosca la ignora. Usa tu habilidad Aturdir, en tu carta: suma 2 de daño, así que ganarás aunque el dado falle. Usar una de tus dos habilidades gasta ambas hasta la próxima Zona.' },
    { command: 'attack', text: 'Los 2 de daño ya están asegurados. Tira otra vez.' },
    { command: 'reroll 0', text: '¡Un 6 es un crítico! Puedes tirar de nuevo ese dado y sumar lo que salga. El riesgo: con un 1, ese dado lo pierde todo. Hoy puedes permitírtelo.' },
    { command: 'strike', text: 'Otro 6, y ya suma 12. Podrías seguir tentando a la suerte, pero sobra para vencer. Golpea.' },
    { command: 'move right', text: 'La mosca te dejó 2 de oro. Al lado hay un tesoro, y da más oro si antes venciste a un monstruo en la Zona. Ve a la derecha.' },
    { command: 'roll', text: 'Te llevas 3 de oro solo por llegar. Lo demás pide una prueba de habilidad: necesitas un 5 o un 6 en un dado blanco. El dado de mazmorra dice qué fila de la carta te toca.' },
    { command: 'accept', text: 'Tienes éxito, y el 3 del dado de mazmorra señala tu premio: 5 PV.' },
    { command: 'move right', text: 'Solo queda la salida. Descender gasta 1 de comida; si no te queda, pierdes 3 PV. Llega siempre con algo en la bolsa.' },
  ],
}

const END = 'Estás en la segunda Zona de diez, y tu habilidad vuelve a estar lista. Al final de cada piso te espera un jefe. Si olvidas algo, el botón ? tiene todas las reglas y los símbolos.'

/** What the guide says now. `step` counts from 0, and past the last one the lesson is over. */
export function coach(step, buttons) {
  const { steps } = LESSON
  const over = step >= steps.length
  return el('section', { id: 'coach', ariaLabel: 'Tutorial' },
    over ? el('h2', {}, 'Ya sabes jugar') : el('p', { className: 'quiet-text' }, `Tutorial. Paso ${step + 1} de ${steps.length}`),
    el('p', { className: 'lesson-text' }, over ? END : steps[step].text),
    over && el('div', { className: 'actions' }, ...buttons))
}
