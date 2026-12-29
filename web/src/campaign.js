// The campaign in words and on the screen. The engine decides everything else: what can be learnt, what each chapter brings and what follows.
// The story is ours. It has the turns of the printed one, because the rules of each chapter depend on them.
import { imageOf } from './assets.js'
import { el } from './dom.js'

/** `rules` say what is different in the game of the chapter. */
export const CHAPTERS = {
  1: {
    title: 'Capítulo 1. El encargo del rey',
    story: [
      'La cera de mil velas cubre el suelo del salón del trono. El rey te hace arrodillar sobre ella, todavía tibia.',
      '«Al norte duerme Malaquías, y en su cuello arde la única sangre que no se enfría. Tráemela.» Te bendice con una mano que tiembla. La otra tapa algo que lleva bajo la túnica: una piedra negra que se bebe la luz.',
      'Nadie te pregunta si quieres ir. A tu espalda, las puertas de la ciudad se cierran sin ruido.',
    ],
  },
  2.1: {
    title: 'Capítulo 2. Bajo el camino', side: 'dungeon',
    story: [
      'El camino más corto cruza el bosque, y lo tomas de noche. Dos figuras sin rostro te esperan donde los árboles se cierran. Tu caballo huye antes de que toques el arma.',
      'Despiertas en agua negra. Te han abierto las venas con cuidado, casi con cariño, y alguien ha rezado sobre ti en una lengua que no conoces. Muy arriba, una rendija. Muy abajo, algo que respira.',
      'Tienes que encontrar la salida.',
    ],
    rules: 'La Mazmorra, hasta el jefe del piso 2. Empiezas con maldición y veneno.',
  },
  2.2: {
    title: 'Capítulo 2. La torre en la niebla', side: 'tower',
    story: [
      'El llano se vuelve pantano sin que te des cuenta, y la niebla se lleva el horizonte. Cuando por fin ves una luz, no es una aldea: es una torre abandonada, abrazada por enredaderas que laten despacio.',
      'Empujas las puertas buscando refugio. El aire de dentro es dulce y te quema la garganta. Detrás de ti, el viento cierra las hojas de golpe, y no hay mano capaz de volver a abrirlas.',
      'Solo queda subir.',
    ],
    rules: 'La Torre, hasta el Dragón Maldito, el jefe del piso 2. Empiezas con veneno.',
  },
  3.1: {
    title: 'Capítulo 3. La casa del anciano', side: 'tower',
    story: [
      'Un techo de paja. Un anciano cambia tus vendas y no te mira a los ojos. Su nieto te sacó de las cloacas a rastras, y por el camino se rompieron todos tus frascos.',
      '«Esto estaba a tu lado», dice, y te ata al cuello una tira de carne seca que no huele a nada. «Es de un peregrino que aprendió a no sentir. Con la sangre de Malaquías no te bastará tu fuerza: busca antes el Ojo.»',
      'Desde la puerta señala una torre que ayer no estaba.',
    ],
    rules: 'La Torre desde el principio, hasta el jefe del piso 3. Sin el Dragón Maldito. Recibes la Carne del Peregrino.',
  },
  3.2: {
    title: 'Capítulo 3. La hoguera', side: 'tower',
    story: [
      'Despiertas entre gente que canta. Han atado tus manos con trenzas de cera. «Has herido a quien nos guarda», te dice un viejo, casi con pena. «Alguien tiene que pedirle perdón.»',
      'Encienden la leña. El fuego se lleva tu ropa, tu voz y tu miedo, por ese orden, y entonces tu boca empieza a rezar sola, con palabras que nadie te ha enseñado. Las llamas se apartan para escuchar.',
      'Cuando se apagan, estás otra vez en la piedra fría de la torre. Una voz de niño pregunta: «¿Es quien esperábamos?».',
    ],
    rules: 'La Torre desde el piso 2, hasta el jefe del piso 3. Sin el Dragón Maldito.',
  },
  3.3: {
    title: 'Capítulo 3. La mujer del parche', side: 'tower',
    story: [
      'Has vencido, pero no recuerdas haber salido. Hay plumas colgadas del techo, y una mujer con un parche te limpia la sangre con los tres dedos que le quedan. «Mi guardián no perdía desde que yo tenía dos ojos.»',
      'Algo cruje en un estante. Ella escucha, asiente y te pone al cuello un collar de huesos. «Es de Ernazar. No te lo doy yo: te ha elegido.»',
      'Canta hasta que la cama deja de estar debajo de ti. Lo último que ves es su parche. Ahora cubre el otro ojo.',
    ],
    rules: 'La Torre desde el piso 2, hasta el jefe del piso 3. Sin el Dragón Maldito. Recibes el Hueso de Ernazar.',
  },
  4.1: {
    title: 'Capítulo 4. El Ojo abierto', side: 'dungeon',
    story: [
      'Entre los restos de tu enemigo hay una esfera húmeda que te mira. Es el Ojo de Constantino. Sabes que no debes sostenerle la mirada, y se la sostienes.',
      'El Ojo entra en ti como se entra en una casa vacía. Encuentra cada cosa que has escondido y las enciende todas a la vez. Tus pies dejan el suelo. Muchas voces dicen con la tuya: «Nos gusta lo que hay aquí. Arranca el corazón del que nos traicionó y será para ti».',
      'Bajas a buscar a Malaquías. Ya no sabes si por encargo del rey.',
    ],
    rules: 'La Mazmorra entera, hasta Malaquías. Recibes el Ojo de Constantino. Empiezas con 10 PV, o con 12 si llevas la Carne del Peregrino. Con el Hueso de Ernazar, +1 PX.',
  },
  4.2: {
    title: 'Capítulo 4. El Ojo cerrado', side: 'dungeon',
    story: [
      'Entre los restos de tu enemigo hay una esfera húmeda que te mira. Es el Ojo de Constantino. La envuelves en un paño sin mirarla, y aun así notas cómo sonríe.',
      'El muerto abre la boca. «Te hemos visto dudar», dice, con más de una voz. «Trae el corazón del que nos traicionó, y olvidaremos que has dudado.»',
      'La puerta de la torre está abierta y tu caballo ha vuelto. El Ojo tira del paño hacia el norte, hacia la mazmorra donde duerme Malaquías.',
    ],
    rules: 'La Mazmorra entera, hasta Malaquías. Recibes el Ojo de Constantino. Con el Hueso de Ernazar, +1 PX.',
  },
  5: {
    title: 'Capítulo 5. La Sangre de Malaquías',
    story: [
      'Malaquías está en el suelo, partido en más trozos de los que puedes contar. Y los trozos se buscan unos a otros.',
      'Le arrancas la joya del cuello y todo se detiene. No es un rubí. Es un frasco redondo, y lo que lleva dentro late al ritmo de tu corazón. O tu corazón al suyo.',
      'La voz no viene de fuera: «Póntela».',
    ],
  },
  6.1: {
    title: 'Final. El nuevo Malaquías',
    story: [
      'El frasco se cierra sobre tu cuello y tus heridas se callan, una por una. «Has rezado en nuestros altares sin saber a quién», dicen las voces. «Nunca prometimos piedad. Nuestro hermano quiso quedarse con lo que era de todos, y tú nos lo has devuelto.»',
      'Te pica la mano. Al rascarte, la piel cae como cera fundida, y debajo hay hueso, limpio y blanco. No duele.',
      'Te sientas en su trono, porque ahora es el tuyo. Arriba, muy lejos, un rey ya está bendiciendo a alguien.',
    ],
  },
  6.2: {
    title: 'Final. El dios del trono',
    story: [
      'La ciudad te recibe con campanas. El rey toma el frasco con una mano y el Ojo con la otra, y se ríe como un niño. Nadie más se ríe.',
      'Esa noche, sus guardias te esperan en un callejón. No te matan. Te bajan por una escalera que no termina y cierran una puerta sin cerradura.',
      'Por la rendija llegan noticias: el rey ya no duerme, ya no come, y hay que rezarle a él. En tu celda, la cera del techo empieza a gotear. Cada gota cae un poco más tibia que la anterior.',
    ],
  },
}

const TREES = ['Exploración', 'Supervivencia', 'Combate']
// In the order of the engine: each tree has its root, the two levels of one branch and the two of the other.
export const TALENTS = [
  ['agile_1', 'Agile1', 'Ágil 1', 'Una vez por Zona, revela 1 sala.'],
  ['agile_2', 'Agile2', 'Ágil 2', 'Una vez por Zona, revela 2 salas.'],
  ['intuition', 'Intuition', 'Intuición', 'Una vez por Zona, intercambia 2 salas vecinas.'],
  ['perfect_sight', 'PerfectSight', 'Vista Perfecta', 'Encuentras un tesoro con un 4, un 5 o un 6.'],
  ['charisma', 'Charisma', 'Carisma', 'Las pociones y la armadura cuestan 2 de oro menos.'],
  ['endurance', 'Endurance', 'Resistencia', 'Sin comida al avanzar, solo pierdes 1 PV.'],
  ['hunting', 'Hunting', 'Caza', 'Al buscar comida en la hoguera, consigues 2.'],
  ['good_health', 'GoodHealth', 'Buena Salud', 'Al descansar en la hoguera, recuperas 4 PV.'],
  ['insight', 'Insight', 'Perspicacia', 'En las salas con ±1, mueves el dado hasta 2.'],
  ['morale', 'Morale', 'Moral', 'Una proeza en cada prueba de habilidad.'],
  ['resolve_1', 'Resolve1', 'Decisión 1', 'Una vez por combate, una proeza por 1 PV.'],
  ['resolve_2', 'Resolve2', 'Decisión 2', 'Dos veces por combate, una proeza por 1 PV.'],
  ['sword_mastery', 'SwordMastery', 'Maestría con la Espada', 'En combate, tus fallos cuentan como un 3.'],
  ['sturdy_1', 'Sturdy1', 'Robusto 1', 'Un 6 del enemigo solo ignora 2 de armadura.'],
  ['sturdy_2', 'Sturdy2', 'Robusto 2', 'Un 6 del enemigo no ignora tu armadura.'],
].map(([id, engine, name, text], i) => ({ id, engine, name, text, tree: Math.floor(i / 5), level: [1, 2, 3, 2, 3][i % 5], branch: Math.ceil((i % 5) / 2), cost: [1, 2, 4, 2, 4][i % 5] }))
export const RELICS = [
  ['ernazar_bone', 'ErnazarBone', 'Hueso de Ernazar', '+1 PX por cada enemigo que derrotas.'],
  ['pilgrim_flesh', 'PilgrimFlesh', 'Carne del Peregrino', 'Ignoras el primer punto de daño de cada trampa.'],
  ['constantine_eye', 'ConstantineEye', 'Ojo de Constantino', 'En cada prueba de habilidad, puedes repetir una vez el dado de mazmorra.'],
].map(([id, engine, name, text]) => ({ id, engine, name, text }))

/** The talents and relics that a hero has. */
export const giftsOf = ({ talents = [], relics = [] }) => [...TALENTS.filter(({ engine }) => talents.includes(engine)), ...RELICS.filter(({ engine }) => relics.includes(engine))]
export const chapterNumber = (chapter) => (chapter.startsWith('6') ? 'final' : `capítulo ${chapter}`)

const many = (n, one, more) => `${n} ${n === 1 ? one : more}`
const pointsText = (n) => many(n, 'punto de progreso', 'puntos de progreso')

/** What a chapter gave, once it is over. */
export function earned({ campaign, phase }) {
  if (!campaign || !['Won', 'Lost'].includes(phase)) return null
  const { floors, levels } = campaign
  const why = [floors > 0 && many(floors, 'piso completado', 'pisos completados'), levels > 0 && many(levels, 'nivel ganado', 'niveles ganados')].filter(Boolean)
  return el('p', { className: 'earned' }, why.length ? `Ganas ${pointsText(floors + levels)}: ${why.join(' y ')}.` : 'Esta vez no ganas puntos de progreso.')
}

const drawing = (id) => el('img', { src: imageOf(id) ?? '', alt: '' })

function tree({ hero, campaign, actions }, play) {
  const known = TALENTS.filter(({ engine }) => hero.talents.includes(engine))
  const trees = new Set(known.map((talent) => talent.tree))
  // A talent cannot be given back, so the first click only asks.
  let quit = null
  const ask = (node, command, price) => {
    if (node.classList.contains('asking')) return play(command)
    quit?.()
    const cost = node.querySelector('.cost')
    node.classList.add('asking')
    cost.textContent = '¿Aprender?'
    quit = () => {
      node.classList.remove('asking')
      cost.textContent = price
    }
  }
  const talent = (one) => {
    const command = `learn ${one.id}`
    const has = known.includes(one)
    const ready = actions.includes(command)
    // Never again: another branch or two other trees were chosen.
    const closed = !has && ((trees.size === 2 && !trees.has(one.tree)) || (one.branch > 0 && known.some((other) => other.tree === one.tree && other.branch > 0 && other.branch !== one.branch)))
    const price = pointsText(one.cost).replace(' de progreso', '')
    const node = el('button', { type: 'button', className: `talent branch-${one.branch} level-${one.level}${has ? ' known' : ready ? ' ready' : closed ? ' closed' : ''}`, disabled: !ready, onclick: () => ask(node, command, price) },
      drawing(one.id), el('strong', {}, one.name), el('small', {}, one.text),
      el('span', { className: 'cost' }, has ? 'Aprendido' : closed ? 'Cerrado' : price))
    node.dataset.command = command
    return node
  }
  return el('section', { className: 'tree', ariaLabel: 'Talentos' },
    el('p', { className: 'points' }, drawing('progress'), el('b', {}, String(campaign.points)), ` ${campaign.points === 1 ? 'punto' : 'puntos'} de progreso. Los talentos son para siempre: 2 árboles como máximo, y una sola rama en cada uno.`),
    ...TREES.map((name, i) => el('div', { className: `branch-set tree-${i}` }, el('h3', {}, name), ...TALENTS.filter((one) => one.tree === i).map(talent))))
}

// The chapter whose story was already read on this screen, and what the last page showed.
let read = ''
let last = { chapter: '', points: 0 }

/**
 * The page of a chapter: first its scene with the story, and then its rules and the talents, if it is played.
 * `after` are the buttons of the table once the story is over.
 */
export function talePage(state, play, after = []) {
  const { campaign: { chapter, points }, hero, actions } = state
  const { title, story, rules, side = 'dungeon' } = CHAPTERS[chapter]
  const { dataset, style } = document.body
  dataset.side = side
  const here = `${hero.class} ${chapter}`
  // Another chapter came in between, so the story is told again, also in a new campaign.
  if (last.chapter !== here) read = ''
  // Somebody bought a talent on another screen, so this one turns the page too.
  if (last.chapter === here && points < last.points) read = here
  last = { chapter: here, points }
  const local = (text, onclick, className = '') => el('button', { type: 'button', className, onclick }, text)
  const button = (command, text, className = '') => {
    const node = local(text, () => play(command), className)
    node.dataset.command = command
    return node
  }
  const choices = {
    begin: ['begin', chapter === '1' ? 'Partir hacia el norte' : 'Empezar el capítulo'],
    wear: ['wear', 'Ponerte la Sangre de Malaquías'],
    return: ['return', 'Llevársela al rey', 'quiet'],
  }
  const commands = () => actions.filter((command) => choices[command]).map((command) => button(...choices[command]))
  const heading = () => el('h2', { id: 'prompt' }, title)

  function scene() {
    const image = imageOf(`scene_${chapter.replace('.', '_')}`) ?? ''
    // The big screen has it behind everything, and a phone over the words.
    dataset.scene = chapter
    style.setProperty('--scene', `url("${image}")`)
    return el('article', { className: 'tale scene' },
      el('img', { src: image, alt: '' }),
      el('div', { className: 'words' }, heading(), ...story.map((text) => el('p', {}, text)),
        el('div', { className: 'actions' }, ...(rules ? [local('Continuar', () => turn(here))] : commands()), ...after)))
  }
  function preparation() {
    delete dataset.scene
    const relics = RELICS.filter(({ engine }) => hero.relics.includes(engine))
    return el('div', { className: 'tale' },
      el('article', { className: 'page' },
        heading(),
        el('p', { className: 'rules' }, el('strong', {}, 'En este capítulo: '), rules),
        relics.length > 0 && el('ul', { className: 'relics', ariaLabel: 'Reliquias' }, ...relics.map(({ id, name, text }) => el('li', {}, drawing(id), el('span', {}, el('strong', {}, name), el('small', {}, text))))),
        el('div', { className: 'actions' }, ...commands(), local('Volver a la historia', () => turn(''), 'quiet'), ...after)),
      tree(state, play))
  }
  const page = () => (rules && read === here ? preparation() : scene())
  let shown = page()
  function turn(to) {
    read = to
    const next = page()
    shown.replaceWith(next)
    shown = next
    scrollTo(0, 0)
    next.querySelector('button')?.focus({ preventScroll: true })
  }
  return [shown]
}
