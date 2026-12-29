// The death of the final boss, over the whole table. The last blow, seven heartbeats that crack him, the blast,
// the fires that go out from the far end, and the Blood that comes down to the hero. `score.js` sings it at the same times.
import { imageOf } from './assets.js'
import { el } from './dom.js'

const LENGTH = 15
const LAYERS = { hallViolet: 'violet', hallGreen: 'green', hallRed: 'red', alive: 'alive', dead: 'dead', crown: 'crown', gem: 'gem', flask: 'blood', hero: 'hero', raised: 'raised' }

let images = null
/** Loads the drawings. Asking before they are needed keeps the last blow from waiting. */
export function prepareDeath() {
  return images ??= Promise.all(Object.entries(LAYERS).map(async ([name, id]) => {
    const image = Object.assign(new Image(), { src: imageOf(`death_${id}`) ?? '' })
    await image.decode()
    return [name, image]
  })).then(Object.fromEntries).catch((error) => { images = null; throw error })
}

/** `draw(t)` paints any instant, in seconds. The frame is the one of the drawings: 2000x1125 with x from -200. */
function createDeath(ctx, img, heroes) {
  let s = 7
  const rnd = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647 }
  const TAU = Math.PI * 2, CHEST = [800, 742], BREAK = 4.7
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ramp = (t, a, b) => clamp((t - a) / (b - a))
  const soft = (t, a, b) => { const x = ramp(t, a, b); return x * x * (3 - 2 * x) }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  // ---- the body, cut in cells around its chest
  const half = (y) => (y < 240 ? 95 : y < 430 ? 120 : y < 700 ? 150 + (y - 430) * .95 : 405 + (y - 700) * .3)
  const seeds = []
  for (let i = 0; seeds.length < 84 && i < 4000; i++) {
    const y = rnd(130, 1120), x = 800 + rnd(-1, 1) * half(y), near = Math.hypot(x - 800, y - 742)
    if (seeds.every(([a, b]) => Math.hypot(a - x, b - y) > (Math.min(b, y) < 420 ? 92 : 42 + near * .1))) seeds.push([x, y])
  }
  const cut = (poly, [ax, ay], [bx, by]) => {
    const side = ([x, y]) => (x - (ax + bx) / 2) * (bx - ax) + (y - (ay + by) / 2) * (by - ay), out = []
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], u = side(p), v = side(q)
      if (u <= 0) out.push(p)
      if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)])
    })
    return out
  }
  const cells = seeds.map((a) => seeds.reduce((poly, b) => (a === b ? poly : cut(poly, a, b)), [[200, 0], [1400, 0], [1400, 1125], [200, 1125]]))
  const trace = (c, poly) => { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath() }
  const shards = cells.map((poly, i) => {
    const xs = poly.map(([x]) => x), ys = poly.map(([, y]) => y)
    const x0 = Math.floor(Math.min(...xs)) - 2, y0 = Math.floor(Math.min(...ys)) - 2
    const c = canvas(Math.ceil(Math.max(...xs)) - x0 + 4, Math.ceil(Math.max(...ys)) - y0 + 4), g = c.getContext('2d')
    g.translate(-x0, -y0); g.save(); trace(g, poly); g.clip(); g.drawImage(img.dead, -200, 0, 2000, 1125); g.restore()
    const [sx, sy] = seeds[i], a = Math.atan2(sy - CHEST[1], sx - 800) + rnd(-.25, .25), far = Math.hypot(sx - 800, sy - 742)
    return { c, x0, y0, sx, sy, a, far, push: rnd(200, 520) + 9000 / (far + 40), spin: rnd(-1.3, 1.3), z: rnd(-.25, .75), fall: rnd(12, 30), gone: BREAK + rnd(2.2, 4.6) }
  }).sort((a, b) => a.z - b.z)
  const seen = new Set(), edges = []
  for (const poly of cells) poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], key = m.map((v) => Math.round(v / 2)).join()
    if (seen.has(key) || m[1] > 1122) return
    seen.add(key)
    const far = Math.hypot(m[0] - 800, m[1] - 742)
    edges.push({ p, q, far, late: far > 130 && rnd() < .5, bend: [m[0] + rnd(-7, 7), m[1] + rnd(-7, 7)] })
  })
  const crackLayer = canvas(2000, 1125), cg = crackLayer.getContext('2d')
  cg.lineCap = cg.lineJoin = 'round'
  // ---- when the heart beats, and how far each beat breaks him
  const beats = [[1.7, 130], [2.55, 250], [3.2, 400], [3.7, 560], [4.05, 760], [4.35, 1000], [4.55, 1300]]
  const calm = [6.3, 7.75, 9.2, 10.65, 12.3, 13.6]
  const pulse = (t, list) => Math.max(0, ...list.map((b) => { const d = t - (Array.isArray(b) ? b[0] : b); return d < 0 ? 0 : Math.exp(-d * 4.5) + .55 * (d > .26 ? Math.exp(-(d - .26) * 5) : 0) }))
  // ---- fires: violet to the left, green to the right. They go out from the far end
  const fires = [-1, 1].flatMap((f) => [[430, 610, .75], [560, 690, 1.05], [710, 800, 1.5], [880, 950, 2.1]].map(([x, y, k], i) => ({ f, x: 800 + f * x, y, k, out: 6.1 + i * .62 + (f > 0 ? .31 : 0) })))
  const outer = new Path2D('M0 0C-26 -22 -20 -52 2 -70C22 -88 16 -112 -4 -128C34 -116 46 -84 26 -58C12 -40 18 -18 0 0Z')
  const inner = new Path2D('M2 -8C-14 -26 -8 -46 8 -60C22 -74 22 -92 14 -106C28 -88 28 -70 16 -54C6 -40 10 -22 2 -8Z')
  const dust = Array.from({ length: 170 }, () => ({ x: rnd(-150, 1750), y: rnd(-1100, 900), v: rnd(34, 85), r: rnd(1.5, 5), sway: rnd(8, 34), at: rnd(0, TAU), red: rnd() < .22 }))
  const sparks = Array.from({ length: 90 }, () => ({ a: rnd(0, TAU), v: rnd(300, 1300), r: rnd(2, 6), life: rnd(.6, 2) }))
  const light = (x, y, r, color, alpha) => {
    if (alpha <= .003) return
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color); g.addColorStop(1, `${color}00`)
    ctx.globalAlpha = Math.min(1, alpha); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1
  }
  const frame = () => ctx.setTransform(ctx.canvas.width / 2000, 0, 0, ctx.canvas.height / 1125, 0, 0)
  const place = (image, x, y, k = 1, turn = 0, alpha = 1, w = image.naturalWidth, h = image.naturalHeight) => {
    if (alpha <= .003) return
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(turn); ctx.scale(k, k); ctx.drawImage(image, -w / 2, -h / 2, w, h); ctx.restore()
  }
  const whole = (image, alpha, mode = 'source-over') => {
    if (alpha <= .003) return
    ctx.globalAlpha = Math.min(1, alpha); ctx.globalCompositeOperation = mode; ctx.drawImage(image, -200, 0, 2000, 1125); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
  }
  function fire({ x, y, k, f, out }, t) {
    // They cower while he breaks, jump with the blast, and die.
    const life = 1 - soft(t, out, out + .5), hush = 1 - .45 * soft(t, .4, 1.2) * (1 - soft(t, BREAK, BREAK + .3)), blast = t > BREAK ? Math.exp(-(t - BREAK) * 2.2) : 0
    ctx.fillStyle = f < 0 ? '#1b1428' : '#0f160f'
    ctx.beginPath(); ctx.moveTo(x - 15 * k, y - 60 * k); ctx.lineTo(x + 15 * k, y - 60 * k); ctx.lineTo(x + 9 * k, y + 80 * k); ctx.lineTo(x - 9 * k, y + 80 * k); ctx.fill()
    ctx.beginPath(); ctx.ellipse(x, y - 60 * k, 30 * k, 9 * k, 0, 0, TAU); ctx.fill()
    if (life > 0) {
      light(x, y - 110 * k, 210 * k, f < 0 ? '#9a5cff' : '#7fe04a', .5 * life * hush)
      ctx.save(); ctx.translate(x, y - 58 * k); ctx.transform(f * k, 0, f * (Math.sin(t * 5 + x) * .1 + blast * 1.1) * -k * f, k * life * hush * (1 + .09 * Math.sin(t * 9 + x) + blast * .3), 0, 0)
      ctx.fillStyle = f < 0 ? '#7a3fd0' : '#3f8f2c'; ctx.fill(outer); ctx.fillStyle = f < 0 ? '#c79bff' : '#a8ee62'; ctx.fill(inner); ctx.restore()
    }
    const smoke = ramp(t, out + .1, out + 2.2)
    if (smoke > 0 && smoke < 1) {
      ctx.strokeStyle = '#b9aec4'; ctx.globalAlpha = .35 * (1 - smoke) * Math.min(1, smoke * 6); ctx.lineWidth = 5 * k; ctx.lineCap = 'round'
      ctx.beginPath()
      for (let i = 0; i <= 12; i++) { const h = i / 12; ctx.lineTo(x + Math.sin(h * 6 + t * 1.6) * 16 * k * h, y - 64 * k - h * 230 * k * Math.min(1, smoke * 2)) }
      ctx.stroke(); ctx.globalAlpha = 1
    }
  }
  function cracks(t) {
    const reach = beats.reduce((far, [b, r], i) => far + (r - (i ? beats[i - 1][1] : 0)) * soft(t, b, b + .22), 0)
    if (!reach) return
    cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, 2000, 1125)
    const hot = .55 + .45 * Math.min(1, pulse(t, beats))
    for (const [color, wide, alpha] of [['#ff3020', 15, .28], ['#ff6a3c', 6, .95], ['#ffe9c4', 2.4, 1]]) {
      cg.strokeStyle = color; cg.globalAlpha = alpha * hot
      for (const { p, q, far, late, bend } of edges) {
        if (far > reach || (late && t < 4.3)) continue
        cg.lineWidth = wide * (1.25 - Math.min(.85, far / 800)) * Math.min(1, (reach - far) / 60)
        cg.beginPath(); cg.moveTo(p[0] + 200, p[1]); cg.lineTo(bend[0] + 200, bend[1]); cg.lineTo(q[0] + 200, q[1]); cg.stroke()
      }
    }
    cg.globalAlpha = 1; cg.globalCompositeOperation = 'destination-in'; cg.drawImage(img.dead, 0, 0, 2000, 1125)
    ctx.drawImage(crackLayer, -200, 0)
  }
  return function draw(t) {
    const gone = t - BREAK, after = Math.max(0, gone)
    const burning = (f) => fires.filter((one) => one.f === f).reduce((sum, one) => sum + (1 - soft(t, one.out, one.out + .5)) / 4, 0)
    const hush = 1 - .5 * soft(t, .4, 1.3)
    const beat = Math.min(1, t < BREAK ? pulse(t, beats) : pulse(t, calm))
    frame()
    ctx.fillStyle = '#08050a'; ctx.fillRect(0, 0, 2000, 1125)
    // The camera comes closer, shakes, and rests.
    const zoom = 1 + .03 * soft(t, 0, BREAK) - .03 * soft(t, BREAK, BREAK + 1.2) + .07 * soft(t, 8, 14.5)
    const shake = (t < BREAK ? 5 * beat * ramp(t, 1.6, 4.6) : 26 * Math.exp(-after * 3.2)) + (t < .5 ? 10 * Math.exp(-t * 9) : 0)
    const eye = t < 7 ? 60 : 640
    ctx.translate(1000, eye); ctx.scale(zoom, zoom); ctx.translate(-800 + Math.sin(t * 71) * shake, -eye + Math.cos(t * 57) * shake)
    whole(img.hallViolet, .85 * burning(-1) * hush, 'lighter'); whole(img.hallGreen, .85 * burning(1) * hush, 'lighter')
    whole(img.hallRed, t < BREAK ? .5 * beat * ramp(t, 1.5, 4) : .9 * Math.exp(-after * 1.3) + soft(t, 7.4, 9) * (.1 + .3 * beat + .25 * soft(t, 12, 13.2)), 'lighter')
    fires.forEach((one) => fire(one, t))
    // ---- him
    const float = 742 - 262 * soft(t, 5.2, 8.6) + 184 * soft(t, 9.6, 12.3)
    if (gone < 0) {
      light(800, 600, 760, '#ff4a30', .1 + .4 * beat * ramp(t, 1.5, 4))
      const dry = soft(t, 1, 2.2)
      whole(img.dead, 1); whole(img.alive, 1 - dry)
      place(img.crown, 800, 219 + 5 * beat, .93, .02 * Math.sin(t * 50) * ramp(t, 3, 4.6))
      cracks(t)
      light(...CHEST, 170 + 230 * beat, '#ff5236', .45 + .5 * beat)
      place(img.gem, ...CHEST, 1 + .1 * beat)
      light(...CHEST, 60 + 320 * ramp(t, 4.2, BREAK), '#fff0d0', ramp(t, 3.9, BREAK))
    } else {
      // The blast is quick, and then time almost stops.
      const run = 1 - Math.exp(-after * 2.6), drift = after * .16
      light(800, 700, 900, '#ff4a30', .8 * Math.exp(-after * 1.6))
      ctx.strokeStyle = '#ff9a70'
      for (const lag of [0, .12]) {
        const k = after - lag
        if (k > 0 && k < 1.1) { ctx.globalAlpha = .8 * (1 - k / 1.1); ctx.lineWidth = 26 * (1 - k / 1.1); ctx.beginPath(); ctx.ellipse(800, 742, 1500 * (1 - Math.exp(-k * 2.4)), 1200 * (1 - Math.exp(-k * 2.4)), 0, 0, TAU); ctx.stroke() }
      }
      ctx.globalAlpha = 1
      const flying = (list) => list.forEach((one) => {
        const left = 1 - soft(t, one.gone - 1.3, one.gone)
        if (left <= 0) return
        const go = one.push * (run + drift), x = one.sx + Math.cos(one.a) * go, y = one.sy + Math.sin(one.a) * go * .85 + one.fall * after * after
        ctx.save(); ctx.translate(x, y); ctx.rotate(one.spin * (run * .6 + after * .22)); const k = (1 + one.z * (run + drift * .5)) * (.55 + .45 * left); ctx.scale(k, k)
        ctx.globalAlpha = left; ctx.drawImage(one.c, one.x0 - one.sx, one.y0 - one.sy); ctx.restore()
      })
      flying(shards.filter((one) => one.z < .35))
      // ---- the Blood, that was inside the jewel
      const by = float + 7 * Math.sin(after * 1.5) * (1 - soft(t, 11.4, 12.3))
      for (const b of calm) {
        const k = t - b
        if (k > 0 && k < 1.5) { ctx.strokeStyle = '#ff5a40'; ctx.globalAlpha = .42 * (1 - k / 1.5); ctx.lineWidth = 9 * (1 - k / 1.5); ctx.beginPath(); ctx.arc(800, by, 90 + 520 * (1 - Math.exp(-k * 1.8)), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1 }
      }
      light(800, by, 330 + 150 * beat, '#ff4a34', (.4 + .4 * beat) * soft(t, BREAK, 6))
      place(img.flask, 800, by, .95 + .07 * beat)
      light(800, by + 18, 90 + 40 * beat, '#ffc48a', .35 + .5 * beat)
      flying(shards.filter((one) => one.z >= .35))
      // ---- the crown goes up, comes down, and stays on the floor
      const up = Math.min(1, after / 3.7), hop = t > 8.4 ? Math.max(0, Math.sin(ramp(t, 8.4, 8.95) * Math.PI)) * 34 : 0
      const cy = 211 - 300 * Math.sin(Math.min(1, up * 1.55) * Math.PI / 2) * (1 - up) + 800 * up ** 2.4 - hop, cx = 800 - 330 * up - 26 * soft(t, 8.4, 9)
      place(img.crown, cx, cy + 8 * (1 - up), .93 - .45 * up, -5.95 * soft(up, 0, 1) - .13 * soft(t, 8.4, 9), 1 - .35 * soft(t, 8.2, 9.4))
    }
    // ---- the heroes, small before him
    const lift = soft(t, 10.7, 11.6)
    light(800, 1105, 330, '#000000', .55)
    for (const side of heroes === 2 ? [-1, 1] : [0]) {
      // Two of them lean towards it, and lift it together.
      ctx.save(); ctx.translate(800 + side * 118, 1105); ctx.rotate(-side * .13 * lift)
      place(img.hero, 0, -200, 1, 0, 1 - lift); place(img.raised, 0, -200, 1, 0, lift)
      ctx.restore()
    }
    for (const one of dust) {
      const y = one.y + one.v * after, show = soft(t, BREAK + .6, BREAK + 2) * (y < 1120 ? 1 : 0)
      if (gone < 0 || !show || y < -20) continue
      ctx.globalAlpha = .6 * show * (.4 + .6 * clamp(1 - Math.abs(one.x - 800) / 1000)); ctx.fillStyle = one.red ? '#ff6a48' : '#cbbfa8'
      ctx.beginPath(); ctx.arc(one.x + Math.sin(t * .8 + one.at) * one.sway, y, one.r, 0, TAU); ctx.fill()
    }
    for (const one of sparks) {
      const k = after / one.life
      if (gone < 0 || k >= 1) continue
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffd9a0'; const far = one.v * (1 - Math.exp(-after * 2.5))
      ctx.beginPath(); ctx.arc(800 + Math.cos(one.a) * far, 742 + Math.sin(one.a) * far + 120 * after * after, one.r * (1 - k * .6), 0, TAU); ctx.fill()
    }
    ctx.globalAlpha = 1
    // ---- the last blow opens the scene
    if (t < .7) {
      const k = 1 - Math.exp(-t * 14)
      ctx.globalAlpha = 1 - soft(t, .18, .7); ctx.fillStyle = '#fff6e4'; ctx.beginPath(); ctx.moveTo(1290, 330); ctx.quadraticCurveTo(820, 660, 1290 - 980 * k, 330 + 760 * k); ctx.quadraticCurveTo(780, 720, 1290, 330); ctx.fill(); ctx.globalAlpha = 1
    }
    frame()
    const v = ctx.createRadialGradient(1000, 560, 480, 1000, 560, 1180)
    v.addColorStop(0, '#08050a00'); v.addColorStop(1, '#08050ae6'); ctx.fillStyle = v; ctx.fillRect(0, 0, 2000, 1125)
    const flash = gone >= 0 ? Math.exp(-after * 5.5) : ramp(t, 4.55, BREAK) * .8
    if (flash > .01) { ctx.globalAlpha = flash; ctx.fillStyle = '#fff0dc'; ctx.fillRect(0, 0, 2000, 1125); ctx.globalAlpha = 1 }
  }
}

/** Plays it over everything and calls `done` once, at the end or when somebody skips it. Returns how to stop it. */
export function playDeath({ heroes, done }) {
  const canvas = el('canvas', { width: Math.min(1920, Math.round(innerWidth * devicePixelRatio)) })
  canvas.height = canvas.width * 9 / 16
  const dialog = el('dialog', { id: 'death', ariaLabel: 'La muerte de Malaquías' }, canvas, el('button', { type: 'button', className: 'quiet' }, 'Saltar'))
  let ended = false
  function end() {
    if (ended) return
    ended = true
    dialog.close()
    dialog.remove()
    done()
  }
  dialog.addEventListener('click', end)
  dialog.addEventListener('close', end)
  document.body.append(dialog)
  dialog.showModal()
  prepareDeath().then((img) => {
    if (ended) return
    const draw = createDeath(canvas.getContext('2d'), img, heroes)
    const start = performance.now()
    const step = (now) => {
      if (ended) return
      const t = Math.max(0, now - start) / 1000
      if (t >= LENGTH) return end()
      draw(t)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }).catch(end)
  return end
}
