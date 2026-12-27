/* The liquid that runs over the page when KC goes dark or light.
   The liquid itself is Symbiote (https://github.com/vishalx0707/symbiote), Copyright (c) 2026 Vishal Kaithoju, MIT License: licences/mit.txt.
   Changed for KC: the page under the liquid is KC's real other theme (a view transition cut along the liquid's edge), not turned-around colours. */
(function(){
"use strict";
const { min, max, hypot, sin, cos, PI } = Math
const tau = 2 * PI
const clamp = (u) => max(0, min(1, u))
function smooth(u) {
  const s = clamp(u)
  return s * s * (3 - 2 * s)
}

// Draw contours with a changing cross section instead of constant-width strokes.
// Highlights follow the normals of the strand and break up around each bend.
function ribbon(c, points, color, offset, thickness, closed = false) {
  const count = points.length
  const path = new Path2D()
  for (const side of [1, -1]) {
    for (let j = 0; j <= count; j++) {
      const n = closed ? j % count : min(j, count - 1)
      const p = points[side === 1 ? n : count - 1 - n]
      const half = typeof thickness === 'number' ? thickness : thickness(p)
      const d = p.r * (offset + side * half)
      path.lineTo(p.x + p.nx * d, p.y + p.ny * d)
    }
  }
  c.fillStyle = color
  c.fill(path)
}

function coat(c, points, closed = false) {
  // Round tight turns before offsetting the spine into two edges.
  if (!closed) {
    for (let pass = 0; pass < 2; pass++) {
      let prev = points[0]
      for (let i = 1; i < points.length - 1; i++) {
        const p = points[i],
          next = points[i + 1]
        const x = (prev.x + 2 * p.x + next.x) / 4,
          y = (prev.y + 2 * p.y + next.y) / 4
        prev = p
        points[i] = { ...p, x, y }
      }
    }
  }
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1] || (closed ? points.at(-1) : p)
    const next = points[i + 1] || (closed ? points[0] : p)
    const dx = next.x - prev.x,
      dy = next.y - prev.y
    const length = hypot(dx, dy) || 1
    p.nx = -dy / length
    p.ny = dx / length
    const facing = 0.55 * p.nx + 0.83 * p.ny
    p.light = smooth(0.57 + 0.48 * facing + 0.34 * sin(p.phase))
    p.glint = smooth(2.8 * (p.light - 0.67) + 0.27 * cos(1.7 * p.phase))
  }
  // Paint a narrow contact shadow along the body, avoiding a full-screen blur.
  c.save()
  c.translate(0, 2)
  ribbon(c, points, '#00091a14', 0, 1.2, closed)
  ribbon(c, points, '#00091a1a', 0, 1.07, closed)
  c.restore()
  ribbon(c, points, '#040508', 0, 1, closed)
  ribbon(c, points, '#11151d', -0.29, (p) => 0.31 * p.light, closed)
  ribbon(c, points, '#28313e', -0.44, (p) => 0.16 * p.light, closed)
  ribbon(c, points, '#627589', -0.49, (p) => 0.07 * p.glint, closed)
  ribbon(c, points, '#c1d4e5', -0.51, (p) => 0.026 * p.glint * p.glint, closed)
  ribbon(c, points, '#1b232e', 0.69, (p) => 0.14 * (1 - 0.8 * p.light), closed)
  ribbon(c, points, '#8e9bae', 0.7, (p) => 0.032 * smooth(0.75 - p.light + 0.32 * cos(p.phase)), closed)
}

function makeField(canvas, x, y, spreading, mobile) {
  const root = document.documentElement
  const w = root.clientWidth,
    h = root.clientHeight
  if (!w || !h) return null
  const far = hypot(max(x, w - x), max(y, h - y))
  const scale = min(mobile ? min(w, h) / 530 : 1.55, far / 1110)
  // A bounded, CPU-backed drawing surface keeps ribbon tessellation off the GPU.
  const dpr = min(1.25, devicePixelRatio, Math.sqrt((mobile ? 540000 : 1250000) / (w * h)))
  canvas.width = Math.ceil(w * dpr)
  canvas.height = Math.ceil(h * dpr)
  const c = canvas.getContext('2d', { willReadFrequently: true })
  if (!c) return null
  c.scale(canvas.width / w, canvas.height / h)
  const count = mobile ? 36 : 54
  const arms = Array.from({ length: count }, (_, i) => {
    const angle = (tau * (i + 0.31 * sin(i * 31))) / count
    const seed = 3.71 * i
    return {
      angle,
      seed,
      dx: cos(angle),
      dy: sin(angle),
      length: 153 + 80 * sin(8.6 * i) + 46 * cos(i * 17),
      size: 20 + 8 * cos(i * 5.6) + 5 * sin(i * 7.8),
      speed: 17 + 4 * sin(i * 7),
      side: i % 2 ? 1 : -1,
    }
  })
  const segments = mobile ? 160 : 352
  const trunkSteps = mobile ? 26 : 48,
    forkSteps = mobile ? 12 : 22
  const rootSteps = mobile ? 6 : 12
  const angles = Array.from({ length: segments }, (_, i) => {
    const a = (i * tau) / segments
    return { a, dx: cos(a), dy: sin(a) }
  })
  /* t: how far the liquid has come, 0 to 1 */
  function edge(t) {
    const strength = scale * smooth(t * 3.8) * smooth((1 - t) * 4.4)
    const radius = (far + 8) * (0.62 * t + 0.38 * smooth(t))
    const wave = t * 7.5
    return (a) =>
      radius +
      (44 * sin(5 * a + wave * 0.4) +
        33 * cos(9 * a - wave * 0.36) +
        20 * sin(16 * a + wave * 0.7) +
        8 * cos(29 * a - wave) +
        4 * sin(43 * a + wave)) *
        strength
  }
  /* the same edge as a shape for clip-path, moved by ox, oy; whole: everything outside it */
  function shape(t, ox, oy) {
    const b = edge(t), more = (spreading ? 5 : 9) * scale * smooth(t * 5) /* a little under the liquid, so no line of the other theme shows between them */
    const r = (a) => b(a) + more
    return 'path("M' + angles.map(({ a, dx, dy }) => (x + ox + dx * r(a)).toFixed(1) + ' ' + (y + oy + dy * r(a)).toFixed(1)).join('L') + 'Z")'
  }
  function paint(t) {
    c.clearRect(0, 0, w, h)
    const pulse = sin(PI * t)
    const strength = scale * smooth(t * 3.8) * smooth((1 - t) * 4.4)
    const wave = t * 7.5
    const boundary = edge(t)
    const rim = []
    for (const { a, dx, dy } of angles) {
      const r = boundary(a)
      const px = x + dx * r,
        py = y + dy * r
      const phase = 23 * a + wave
      rim.push({ x: px, y: py, r: strength * (11 + 4 * sin(phase) + 3 * cos(7 * a - wave)), phase })
    }
    if (strength < 0.01) return
    coat(c, rim, true)

    for (const { angle, seed, dx, dy, length, size, speed, side } of arms) {
      const base = boundary(angle)
      const bx = x + dx * base,
        by = y + dy * base
      if (bx < -90 * scale || bx > w + 90 * scale || by < -90 * scale || by > h + 90 * scale) continue
      // The tip finds purchase, stretches out and waits while the root catches up.
      // On release, adhesion holds each tip a little longer before it lets go.
      const cycle = t * speed + seed
      const grip = smooth(0.5 + 0.5 * sin(cycle))
      const pull = spreading ? 1 : 0.88 + 0.34 * smooth(0.45 + 0.65 * sin(cycle - 1))
      const reach = strength * (length * (0.74 + 0.32 * grip) + 14 * sin(cycle * 0.63)) * pull
      const thickness = (size * strength * (0.91 - 0.24 * grip)) / Math.sqrt(pull)
      const bend = 0.55 + 0.45 * pulse
      // Sample along a trail fixed in page coordinates. As the root advances,
      // the same bends travel down the body rather than sliding over the page.
      function trail(distance) {
        const k = distance / scale
        return (
          (25 * sin(k * 0.025 + seed) + 10 * cos(k * 0.049 + seed * 3) + 22 * sin(k * 0.014 - seed)) *
          strength *
          bend
        )
      }
      const start = trail(base)
      function center(u) {
        const distance = base + reach * u
        const offset =
          trail(distance) -
          start * (1 - smooth(u * 1.4)) +
          strength * u * (11 * sin(cycle - 5 * u) + 18 * side * cos(cycle * 0.52 - 6 * u))
        return { x: x + dx * distance - dy * offset, y: y + dy * distance + dx * offset }
      }
      const points = []
      // A submerged root narrows into the dark surface behind the advancing rim.
      for (let i = rootSteps; i > 0; i--) {
        const v = i / rootSteps
        const distance = base - 58 * strength * v
        const offset = (trail(distance) - start) * 0.56
        points.push({
          x: x + distance * dx - offset * dy,
          y: y + distance * dy + offset * dx,
          r: thickness * (1 - smooth(v)),
          phase: (distance / scale) * 0.064 - wave + seed,
        })
      }
      for (let i = 0; i <= trunkSteps; i++) {
        const u = i / trunkSteps
        const phase = ((base + reach * u) / scale) * 0.064 - wave + seed
        const taper = 0.72 * (1 - u) ** 2 + 0.28 * (1 - u) + 0.08
        const bulge = (0.15 * sin(phase) + 0.09 * cos(phase * 1.86)) * smooth(u * 6)
        const tip = 0.11 * grip * smooth((u - 0.84) * 9)
        const r = thickness * (taper * (1 + bulge) + tip) * Math.sqrt(clamp((1 - u) * 18))
        points.push({ ...center(u), r, phase })
      }
      // Smaller filaments split away from the trunk on their own rhythm.
      const forks = length > (mobile ? 205 : 140) ? 2 : 1
      for (let j = 0; j < forks; j++) {
        const fork = []
        const origin = j ? 0.53 : 0.25
        const sign = j ? -side : side
        const split = seed + j * 2 + wave * 1.43
        const span = 0.53 + 0.2 * sin(split)
        for (let i = 0; i <= forkSteps; i++) {
          const u = i / forkSteps
          const p = center(origin + u * span)
          const spread = sign * strength * u * (49 + 22 * sin(split + 4 * u) + 13 * sin(seed - u * 9))
          fork.push({
            x: p.x - dy * spread,
            y: p.y + dx * spread,
            r: thickness * (j ? 0.16 : 0.25) * (1 - u) ** 1.25,
            phase: split + u * 9,
          })
        }
        coat(c, fork)
      }
      coat(c, points)
    }
  }
  return { paint, shape }
}

const css = document.createElement('style')
css.textContent =
  '#kcInk{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;background:none;view-transition-name:kc-ink}' +
  /* only the page, the liquid and the switch take part: KC's other named pieces would lie on top of everything */
  'html[data-kcsweep] body *:not(#kcInk):not([data-kcfrom]){view-transition-name:none!important}html[data-kcsweep] body [data-kcfrom]{view-transition-name:kc-switch!important}' +
  '::view-transition-group(kc-ink){z-index:2;animation:none}::view-transition-old(kc-ink){display:none}::view-transition-new(kc-ink){animation:none}' +
  'html[data-kcsweep]::view-transition-group(root){animation:none}html[data-kcsweep]::view-transition-image-pair(root){isolation:auto}' +
  'html[data-kcsweep]::view-transition-old(root),html[data-kcsweep]::view-transition-new(root){animation:none;mix-blend-mode:normal;opacity:1}' +
  'html[data-kcsweep=light]::view-transition-old(root){z-index:1}html[data-kcsweep=dark]::view-transition-new(root){z-index:1}'
document.head.appendChild(css)

/* button: where the liquid starts. swap(dark) changes the theme. begin(run) hands out what a second press needs. end() when it is over. */
window.kcSymbiote = function (button, dark, swap, begin, end) {
  const root = document.documentElement, mobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches
  const ms = mobile ? (dark ? 1150 : 1000) : dark ? 1450 : 1250
  const box = button.getBoundingClientRect(), ink = document.createElement('canvas'), stop = new AbortController(), hear = new AbortController()
  ink.id = 'kcInk'
  ink.setAttribute('aria-hidden', 'true')
  const field = makeField(ink, box.left + box.width / 2, box.top + box.height / 2, dark, mobile)
  if (!field) {
    swap(dark)
    end()
    return
  }
  let frame = 0, clip = null, over = false, press = null
  const run = { dark, back(v) { if (v === run.dark) return; run.dark = v; if (clip) clip.reverse() } }
  begin(run)
  root.dataset.kcsweep = dark ? 'dark' : 'light'
  button.dataset.kcfrom = ''
  const vt = document.startViewTransition(() => {
    document.body.appendChild(ink)
    swap(over ? run.dark : dark)
  })
  const finish = () => {
    if (over) return
    over = true
    cancelAnimationFrame(frame)
    stop.abort()
    if (run.dark !== dark) swap(run.dark)
    vt.skipTransition()
  }
  const clean = () => {
    finish()
    ink.remove()
    ink.width = ink.height = 0
    delete button.dataset.kcfrom
    delete root.dataset.kcsweep
    hear.abort()
    end()
    if (press) give(12)
  }
  /* the press goes where it was meant, as soon as the page is the page again: on a slow device that can take some frames */
  const give = (left) => requestAnimationFrame(() => {
    const at = document.elementFromPoint(press[0], press[1])
    if (!at || at === root) return left ? give(left - 1) : undefined
    if (at.focus) at.focus()
    at.click()
  })
  /* while the page is a picture, presses land on nothing: on the switch it turns the liquid round, anywhere else the change finishes at once.
     Heard from the first instant to the last, so none is lost while the browser takes its picture or puts it away */
  addEventListener('click', (e) => {
    if (e.target !== root) return
    const px = e.clientX, py = e.clientY
    if (!over && px > box.left - 6 && px < box.right + 6 && py > box.top - 10 && py < box.bottom + 10) return button.click()
    press = [px, py]
    finish()
  }, { signal: hear.signal })
  vt.ready
    .then(() => {
      if (over) return
      /* a phone's address bar can sit above the page: the picture of the page starts there, the liquid does not */
      const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(root, '::view-transition-group(kc-ink)').transform), n = m ? m[1].split(',') : [], ox = +n[4] || 0, oy = +n[5] || 0
      const steps = mobile ? 26 : 34, frames = []
      for (let i = 0; i <= steps; i++) frames.push({ clipPath: field.shape(dark ? i / steps : 1 - i / steps, ox, oy) })
      clip = root.animate(frames, { duration: ms, fill: 'both', pseudoElement: dark ? '::view-transition-new(root)' : '::view-transition-old(root)' })
      if (run.dark !== dark) clip.reverse()
      clip.onfinish = finish
      const draw = () => {
        if (over) return
        const u = clamp((clip.currentTime || 0) / ms)
        field.paint(dark ? u : 1 - u)
        frame = requestAnimationFrame(draw)
      }
      draw()
      for (const e of ['resize', 'pagehide', 'popstate']) addEventListener(e, finish, { signal: stop.signal })
      document.addEventListener('visibilitychange', finish, { signal: stop.signal })
      setTimeout(finish, ms * 2 + 1500)
    })
    .catch(() => {})
  vt.finished.then(clean, clean)
}
})()
