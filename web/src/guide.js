// The cheat sheet: how a game goes, how a fight goes and what each symbol means. The table and the phones share it.
import { el } from './dom.js'
import { icon, seal } from './icons.js'
import { POTION, potionUse } from './words.js'

const steps = (...items) => el('ol', { className: 'steps' }, ...items.map(([title, text]) => el('li', {}, el('strong', {}, title), ` ${text}`)))
const facts = (...items) => el('ul', { className: 'facts' }, ...items.map(([title, text]) => el('li', {}, el('strong', {}, title), ` ${text}`)))
const legend = (title, ...items) => el('section', {}, el('h3', {}, title), el('dl', { className: 'legend' }, ...items.map(([signs, name, text]) => el('div', {},
  el('dt', {}, el('span', { className: 'signs' }, ...signs), name), text && el('dd', {}, text)))))
const one = (name, ...words) => [[icon(name)], ...words]

const loop = () => [
  el('p', { className: 'goal' }, 'Baja 10 Zonas en 4 pisos, vence a Malaquías y llévate su sangre. Si te quedas sin PV, pierdes.'),
  steps(
    ['Resuelve la sala.', 'Haz lo que pide su carta: luchar, tirar los dados, comerciar o elegir.'],
    ['Avanza.', 'Ve a la derecha o abajo. Nunca hacia atrás, así que no verás todas las salas.'],
    ['Llega al final de la Zona.', 'La última Zona de cada piso guarda un jefe. Al vencerlo, abres el cofre de recompensas.'],
    ['Desciende.', 'Gastas 1 de comida, o pierdes 3 PV si no tienes. En cada Zona nueva recuperas tu habilidad.']),
  el('h3', {}, 'Prueba de habilidad'),
  el('p', {}, 'Tiras un dado blanco por nivel y el dado negro de mazmorra. Con un 5 o un 6 en cualquier dado blanco tienes éxito. El dado de mazmorra dice qué fila de la carta se aplica.'),
  el('h3', {}, 'Conviene recordar'),
  facts(
    ['Tirar los dados:', 'arrástralos y suéltalos, sacude el teléfono o usa el botón. Un toque mientras ruedan salta la espera.'],
    ['Nivel:', 'subes al 2 con 6 PX y al 3 con 18 PX. Cada nivel es un dado más, y si pierdes PX puedes bajar.'],
    ['Si te falta algo que debes pagar,', 'pierdes 1 PV por cada unidad.'],
    ['Habilidades:', 'tienes dos, una de combate y una de exploración, pero usar una gasta las dos.'],
    ['Límites:', '20 PV, 4 de armadura, 4 de comida, 10 de oro y 2 pociones distintas.'],
    ['Caer', 'te lleva al piso de abajo sin comer ni pasar por el jefe.'],
    ['La Torre', 'es el otro lado del tablero, algo más fácil: nadie cae, solo sufre el daño, y las Zonas se reparten de otra forma entre los pisos.'],
    ['La campaña', 'cuenta una historia por capítulos, para un solo héroe. Al morir o terminar uno ganas puntos de progreso, que compran talentos para siempre: 1 por piso completado y 1 por nivel ganado.']),
]

const fight = () => [
  steps(
    ['Prepárate.', 'Antes de tirar puedes usar tu habilidad de combate.'],
    ['Ataca.', 'Tiras un dado blanco por nivel y el de mazmorra. Los blancos se suman, pero un 1 falla y no cuenta.'],
    ['Mejora la tirada.', 'Puedes repetir críticos, hacer proezas y lanzar una poción.'],
    ['Golpea.', 'El enemigo pierde tantos PV como tu daño. Si llega a 0, ganas la recompensa.'],
    ['Aguanta.', 'Si sobrevive, te golpea: pierdes su daño menos tu armadura. Después vuelves a atacar.']),
  el('h3', {}, 'Para mejorar la tirada'),
  facts(
    ['Crítico:', 'un 6 se puede volver a tirar y sumar, tantas veces como salga. Si sale un 1, ese dado lo pierde todo.'],
    ['Proeza:', 'vuelve a tirar un dado y reemplaza su valor. Cuesta 1 PX, 2 PV o un uso del arma. Una vez por dado en cada ataque.'],
    ['Pociones:', 'una de fuego, hielo o veneno por ataque.']),
  el('h3', {}, 'El dado de mazmorra'),
  facts(['Con un 1,', 'el enemigo falla su golpe.'], ['Con un 6,', 'su golpe atraviesa tu armadura.']),
  el('h3', {}, 'Los efectos del enemigo'),
  el('p', {}, 'Maldición, veneno y los demás solo se aplican si su golpe te quita PV.'),
  el('h3', {}, 'Con dos héroes'),
  el('p', {}, 'Si están en la misma sala luchan juntos: el enemigo tiene el doble de PV y atacan por turnos.'),
  el('h3', {}, 'Malaquías, el jefe final'),
  el('p', {}, 'Tiene dos partes. Al vencer la primera empieza la segunda, sin descanso.'),
  el('h3', {}, 'Estilos de combate (opcional)'),
  facts(
    ['Agresivo:', 'los críticos son 5 y 6, pero fallas con 1 y 2.'],
    ['Defensivo:', '+1 de armadura y nunca fallas, pero no hay críticos.']),
]

const symbols = () => [
  legend('Recursos', one('hp', 'PV', 'Puntos de vida.'), one('xp', 'PX', 'Puntos de experiencia: suben tu nivel.'), one('armor', 'Armadura', 'Resta daño a cada golpe.'), one('food', 'Comida', 'Se gasta al descender.'), one('gold', 'Oro', 'Para mercaderes y altares.')),
  legend('Pociones', ...Object.keys(POTION).filter((kind) => kind !== 'Any').map((kind) => one(kind, POTION[kind], `${potionUse(kind)}.`)), one('Any', POTION.Any, 'La que prefieras.')),
  legend('Estados',
    one('curse', 'Maldición', 'Dado morado: con 4, 5 o 6, resta 1 a tus dados blancos.'),
    one('poisoned', 'Veneno', 'Dado verde: con 4, 5 o 6, pierdes 1 PV en esa tirada.'),
    one('blind', 'Ceguera', 'No ves las salas antes de entrar.'),
    one('bless', 'Bendición', 'Cura todos los estados.')),
  legend('Lo que pide una carta',
    one('check', 'Prueba de habilidad', 'Necesitas un 5 o un 6.'),
    one('dungeon', 'Dado de mazmorra', 'Solo se tira el dado negro.'),
    [['±1'], 'Mover el dado', 'Con éxito, cambias el dado de mazmorra en 1.'],
    [[icon('gold'), icon('trade'), icon('bag')], 'Comercio', 'Compra y vende.'],
    one('gives', 'A cambio', 'Das lo de la izquierda y recibes lo de la derecha.')),
  legend('Lo que ocurre',
    one('refresh', 'Habilidad', 'Recuperas tu habilidad.'),
    one('fall', 'Caída', 'Caes al piso de abajo.'),
    one('no-fall', 'Sin caída', 'En la Torre no caes, solo sufres el daño.'),
    one('ghost', 'Fantasma', 'Luchas contra un fantasma.'),
    one('reward', 'Recompensas', 'Abres el cofre del jefe.'),
    one('item', 'Objeto', 'Te lo quedas: un arma o el cuervo, uno a la vez.'),
    one('feat', 'Proezas gratuitas', 'Los usos que tiene un arma.'),
    [[icon('room'), icon('trade')], 'Túnel', 'Intercambias dos salas.'],
    one('nothing', 'Nada', 'No ocurre nada.')),
  legend('Enemigos',
    one('floor', 'Piso', 'El enemigo cambia con cada piso.'),
    one('pierce', 'Ignora la armadura', 'Tu armadura no te protege.'),
    one('weaken', 'Debilita', 'Pierdes 1 PX.')),
  legend('Sellos de las cartas',
    [[seal('monster')], 'Combate'], [[seal('monster', true)], 'Jefe'], [[seal('trap')], 'Trampa'], [[seal('treasure')], 'Tesoro'], [[seal('loot')], 'Objeto'],
    [[seal('tomb')], 'Sala con prueba'], [[seal('altar')], 'Altar'], [[seal('merchant')], 'Comercio'], [[seal('rest')], 'Elige una opción']),
]

const TABS = [['loop', 'La partida', loop], ['fight', 'El combate', fight], ['symbols', 'Los símbolos', symbols]]

/** Makes the button and the `?` key open the guide. `phase` tells what the player is doing now, and `learn` starts the tutorial where there is one. */
export function setUpGuide(opener, phase, learn) {
  const tabs = TABS.map(([id, name]) => el('button', { type: 'button', id: `guide-${id}-tab`, role: 'tab', onclick: () => show(id) }, name))
  const panels = TABS.map(([id, , content]) => el('div', { id: `guide-${id}`, className: 'guide-panel', role: 'tabpanel', tabIndex: 0 }, ...content()))
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-controls', panels[i].id)
    panels[i].setAttribute('aria-labelledby', tab.id)
  })
  const guide = el('dialog', { id: 'guide', ariaLabel: 'Ayuda' },
    el('div', { className: 'tabs', role: 'tablist', ariaLabel: 'Ayuda' }, ...tabs),
    ...panels,
    el('form', { method: 'dialog' }, learn && el('button', { onclick: learn }, 'Jugar el tutorial'), el('button', { className: 'quiet' }, 'Cerrar')))
  document.body.append(guide)

  function show(id) {
    TABS.forEach(([other], i) => {
      tabs[i].ariaSelected = String(other === id)
      tabs[i].tabIndex = other === id ? 0 : -1
      panels[i].hidden = other !== id
      panels[i].scrollTop = 0
    })
    tabs[TABS.findIndex(([other]) => other === id)].focus()
  }
  function open() {
    guide.showModal()
    show(phase() === 'Fight' ? 'fight' : 'loop')
  }
  guide.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const at = tabs.indexOf(event.target)
    if (step && at >= 0) show(TABS[(at + step + TABS.length) % TABS.length][0])
  })
  opener.addEventListener('click', open)
  addEventListener('keydown', (event) => {
    if (event.key === '?' && !document.querySelector('dialog[open]')) open()
  })
}
