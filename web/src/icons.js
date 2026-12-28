// The small symbols printed on the cards, drawn in code on a 24x24 grid.
const skull = (fill, holes) => `<path fill="${fill}" d="M12 4c-4.6 0-7.5 3-7.5 6.800 0 2.400 1.200 4.100 3 5.200V19h9v-3c1.800-1.100 3-2.800 3-5.200C19.500 7 16.600 4 12 4z"/><g fill="${holes}"><circle cx="9" cy="11" r="1.900"/><circle cx="15" cy="11" r="1.900"/><path d="M12 13.500l1 2h-2z"/></g>`
const tile = (fill, inner) => `<rect x="2" y="2" width="20" height="20" rx="3" fill="${fill}"/>${inner}`
const drop = (fill) => `<path fill="${fill}" d="M12 2.500c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/>`
const heart = '<path fill="#c22a2f" d="M12 21C4.500 15.500 2 11.500 2 7.900A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 1.900C22 11.500 19.500 15.500 12 21z"/><path fill="#931c26" d="M12 6a5.200 5.200 0 0 1 10 1.900C22 11.500 19.500 15.500 12 21z"/>'
const shieldShape = 'M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5z'
const eye = '<path fill="none" stroke="#3b4152" stroke-width="2.200" d="M1.500 12C5 6.500 8.500 5 12 5s7 1.500 10.500 7C19 17.500 15.500 19 12 19S5 17.500 1.500 12z"/><circle cx="12" cy="12" r="3.800" fill="#3b4152"/>'
const star = (fill, r = 5.5) => `<g fill="${fill}"><rect x="${12 - r}" y="${12 - r}" width="${2 * r}" height="${2 * r}"/><rect x="${12 - r}" y="${12 - r}" width="${2 * r}" height="${2 * r}" transform="rotate(45 12 12)"/></g>`
const slash = '<path stroke="#f3e8cc" stroke-width="5" d="M4 21L20 3"/><path stroke="#2a2023" stroke-width="2.400" d="M4 21L20 3"/>'
const cup = (fill) => `<path fill="${fill}" d="M5 3h14c0 6-2 9.500-5.500 10.300V18H17v3H7v-3h3.500v-4.700C7 12.500 5 9 5 3z"/>`
const flask = (fill) => `<path fill="${fill}" d="M9 2h6v3h-1v4.500a6.500 6.500 0 1 1-4 0V5H9z"/>`
const flame = (fill) => `<path fill="${fill}" d="M12.500 1.500c.5 4 5.500 6.500 5.500 12.500a6 6.500 0 0 1-12 .5c0-3 1.500-4.500 2.500-6.500.8 1 1.300 1.800 1.500 3 1.800-2.500 2.700-5.500 2.500-9.500z"/>`

const ICONS = {
  hp: heart,
  xp: '<g fill="#3f6f8c"><path d="M2 2l5 1 12 12-3 3L4 6z"/><path d="M22 2l-5 1L5 15l3 3L20 6z"/></g><path stroke="#28303c" stroke-width="2.200" d="M14.500 20.500l6-6M3.500 14.500l6 6M18.500 18.500l3 3M5.500 18.500l-3 3"/>',
  armor: `<path fill="#4b5161" d="${shieldShape}"/><path fill="#343947" d="M12 2l9 3v7c0 5-4 8.500-9 10z"/>`,
  food: '<path fill="#8a4326" d="M9 5c4-4 10-3 12 1s0 8-4 10-8 1-9-2-2-6 1-9z"/><path fill="#6a2f1d" d="M22 7c.5 4-2 7.500-5 9s-7 1-8.500-1.500C14 15 19 13 22 7z"/><path stroke="#6a2f1d" stroke-width="3.200" stroke-linecap="round" d="M9 15l-5.500 5.500"/>',
  gold: '<circle cx="12" cy="12" r="10" fill="#c98a24"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#f5d487" stroke-width="1.800"/><circle cx="12" cy="12" r="2.500" fill="#f5d487"/>',
  Fire: flame('#d8452a'),
  Frost: '<path stroke="#2f7fae" stroke-width="2.600" stroke-linecap="round" fill="none" d="M12 2v20M3.400 7l17.200 10M20.600 7L3.400 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/>',
  Poison: drop('#2f8a4c'),
  Healing: `${heart}<path fill="#fbf3dd" d="M10.500 7h3v3h3v3h-3v3h-3v-3h-3v-3h3z"/>`,
  Holy: cup('#bf8a1f'),
  Perception: eye,
  Any: flask('#3b4152'),
  curse: tile('#5c3d8c', skull('#fff', '#5c3d8c')),
  poisoned: tile('#2f8a4c', '<path fill="#fff" d="M12 5c2.200 3.600 4.200 5.800 4.200 8.700a4.200 4.200 0 0 1-8.400 0C7.800 10.800 9.800 8.600 12 5z"/>'),
  blind: `${eye}${slash}`,
  bless: '<path stroke="#d47c1c" stroke-width="2.600" stroke-linecap="round" d="M12 1.800v4M12 18.200v4M1.800 12h4M18.200 12h4M4.800 4.800l2.800 2.800M16.400 16.400l2.800 2.800M19.200 4.800l-2.800 2.800M7.600 16.400l-2.800 2.800"/><circle cx="12" cy="12" r="4" fill="#d47c1c"/>',
  refresh: `<path fill="#221a1c" d="${shieldShape}"/><g transform="translate(3.600 2.800) scale(.7)">${skull('#f3e8cc', '#221a1c')}</g>`,
  fall: '<path fill="#2a2023" d="M10 2h4v9h4l-6 6.500L6 11h4z"/><path fill="none" stroke="#2a2023" stroke-width="2.600" d="M2.500 14c0 9.500 19 9.500 19 0"/>',
  ghost: `<circle cx="12" cy="12" r="10.500" fill="#a51f26"/><g transform="translate(3 2.800) scale(.75)">${skull('#f0c9b4', '#a51f26')}</g>`,
  reward: `<circle cx="12" cy="12" r="10.500" fill="#c98a24"/><g transform="translate(4.800 4.800) scale(.6)">${cup('#fbe7ae')}</g>`,
  room: '<path fill="#3a2f2c" d="M4 22V11a8 8 0 0 1 16 0v11z"/><path stroke="#f3e8cc" stroke-width="1.600" d="M9 5v17M15 5v17M4 12h16M4 17h16"/>',
  item: '<path fill="#2a2023" d="M3 9l7-5h9l2 3-3 2h-5v2h7v3h-6l-2 2v5H6v-6H3z"/>',
  feat: '<path fill="#2a2023" d="M14 1L4 14h6l-2 9L20 9h-7z"/>',
  weaken: '<path fill="none" stroke="#2c8092" stroke-width="2.400" stroke-linecap="round" d="M12 12c0-2 3-2 3 .5s-3.500 4-6 2-2-7 2-8 8.500 1.500 8.500 6-4 8.500-8.500 8.500S2.500 17 2.500 12"/>',
  pierce: `<path fill="#4b5161" d="${shieldShape}"/>${slash}`,
  floor: '<path fill="#2a2023" d="M3 3h5v5h5v5h5v5h4v4H3z"/>',
  check: `<rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="#2a2023" stroke-width="2.200"/>${star('#2a2023', 4.8)}<circle cx="12" cy="12" r="3.800" fill="#f3e8cc"/>`,
  dungeon: tile('#1b1517', `${star('#f3e8cc')}<circle cx="12" cy="12" r="3" fill="#1b1517"/>`),
  trade: '<path fill="#2a2023" d="M15 3l7 5-7 5V9.500H3v-3h12zM9 11.500V15h12v3H9v3.500L2 16.500z"/>',
  'no-fall': '<path fill="#2a2023" d="M10 2h4v9h4l-6 6.500L6 11h4z"/><path fill="none" stroke="#2a2023" stroke-width="2.600" d="M2.500 14c0 9.500 19 9.500 19 0"/><path stroke="#a8242b" stroke-width="2.600" d="M3 21L21 3"/>',
  progress: '<path fill="#3b3140" d="M12 1l8 11-8 11-8-11z"/><path fill="#f3e8cc" d="M12 5l5 7-5 7-5-7z"/><circle cx="12" cy="12" r="2.600" fill="#3b3140"/>',
  gives: '<path fill="#2a2023" d="M13 5l9 7-9 7v-5H2v-4h11z"/>',
  bag: '<path fill="#7b4425" d="M8 2h8l-1.500 4C19 9 21 12.500 21 16c0 4-3 6-9 6s-9-2-9-6c0-3.500 2-7 6.500-10z"/><path stroke="#3f2114" stroke-width="2" d="M7.500 7h9"/>',
  nothing: '<path stroke="#2a2023" stroke-width="4" stroke-linecap="round" d="M5 5l14 14M19 5L5 19"/>',
}

// The wax seal of each kind of card: [wax, wax in the light, symbol].
const SEALS = {
  loot: ['#a87a1c', '#c9992f', (c) => `<path fill="${c}" d="M9 4h6l-1 3c3 2 4.500 5 4.500 8 0 3.500-2.500 5-6.500 5s-6.500-1.500-6.500-5c0-3 1.500-6 4.500-8z"/>`],
  treasure: ['#a87a1c', '#d3a63a', cup],
  trap: ['#7d161d', '#a8242b', (c) => `<path fill="${c}" d="M3 20L6.500 7 10 20zM8.500 20L12 3l3.500 17zM14 20l3.500-13L21 20z"/>`],
  monster: ['#7d161d', '#a8242b', (c, wax) => skull(c, wax)],
  tomb: ['#1d4461', '#2c6186', (c, wax) => `<path fill="${c}" d="M6 21V10a6 6 0 0 1 12 0v11z"/><path stroke="${wax}" stroke-width="1.600" d="M9 10h6M9 13.500h6M9 17h6"/>`],
  merchant: ['#1d4461', '#2c6186', flask],
  rest: ['#8c2b16', '#b8431f', (c) => `<g transform="translate(2.400 -1) scale(.8)">${flame(c)}</g><path stroke="${c}" stroke-width="2.400" stroke-linecap="round" d="M5 16.500l14 5M19 16.500l-14 5"/>`],
  altar: ['#24543a', '#347453', (c) => `<path fill="${c}" d="M8.500 11h7v10h-7z"/><g transform="translate(7 .5) scale(.42)">${flame(c)}</g>`],
}
const EDGE = 'M20 1l7 3.500L34.500 6 36 13.500 39 20l-3 6.500-1.500 7.500-7.500 1.500L20 39l-7-3.500L5.500 34 4 26.500 1 20l3-6.500L5.500 6 13 4.500z'

const svg = (box, body) => {
  const holder = document.createElement('template')
  holder.innerHTML = `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${body}</svg>`
  return holder.content.firstChild
}
export const icon = (name) => svg(24, ICONS[name])
/** What scripts/art.mjs needs to print the same symbols on the boards. */
export const symbols = () => ({ ...Object.fromEntries(Object.entries(ICONS).map(([name, body]) => [`i-${name}`, [24, body]])), 's-boss': [40, sealBody('monster', true)] })
export const seal = (kind, gilded = false) => svg(40, sealBody(kind, gilded))
function sealBody(kind, gilded) {
  const [wax, light, symbol] = SEALS[kind]
  const ink = gilded ? '#e0a93a' : light === '#d3a63a' || kind === 'loot' ? '#f7dc8c' : '#00000066'
  return `<path fill="${wax}" d="${EDGE}"/><circle cx="20" cy="20" r="13.500" fill="${light}"/><g transform="translate(9.200 9.200) scale(.9)">${symbol(ink, light)}</g>`
}
