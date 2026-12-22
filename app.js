const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a, b, t) => a + (b - a) * t
const map = (v, a, b, c = 0, d = 1) => lerp(c, d, clamp((v - a) / (b - a)))
const smooth = (t) => t * t * (3 - 2 * t)
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const eo = (t) => 1 - Math.pow(1 - t, 3)
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches
function rng(s) {
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]

/* 회사 이름 글자: 도면처럼 한 굵기 선. Q 의 꼬리는 로그인 그림의 지시선(점 + 선)이다 */
const WM = ['M0 100V0L72 100V0', 'M162 2H104V98H162M104 50H154', 'M192 0L264 100M264 0L192 100', '', 'M424 0V60a36 38 0 0 0 72 0V0', '', 'M656 100V0L728 100V0']
function wordmark(el) {
  const tail = el.hasAttribute('data-tail')
  el.setAttribute('viewBox', tail ? '-8 -8 744 142' : '-6 -6 740 122')
  el.setAttribute('role', 'img')
  el.setAttribute('aria-label', 'NEXQUON')
  el.innerHTML =
    WM.map((d, i) => (d ? `<path pathLength="1" style="--i:${i}" d="${d}"/>` : `<circle class="r" pathLength="1" style="--i:${i}" cx="${i === 3 ? 344 : 576}" cy="50" r="48"/>`)).join('') +
    (tail
      ? '<path class="tail" pathLength="1" style="--i:7" d="M352 60L416 126H728"/><circle class="dot" cx="352" cy="60" r="9"/>'
      : '<path pathLength="1" style="--i:7" d="M356 62L402 108"/>')
}
$$('svg.wm').forEach(wordmark)

/* 화면에 들어온 구간만 켠다 */
const stepIO = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const keep = e.target.hasAttribute('data-once') && e.target.classList.contains('on')
      const was = e.target.classList.contains('on')
      e.target.classList.toggle('on', e.isIntersecting || keep)
      if (e.isIntersecting && !was) e.target.dispatchEvent(new Event('enter'))
    }),
  { threshold: 0.28 },
)
$$('[data-step]').forEach((e) => stepIO.observe(e))

/* 캔버스 크기 맞추기 + 돌리기(보이지 않으면 쉰다) */
function stage(cv, draw, opt = {}) {
  const c = opt.gl ? null : cv.getContext('2d', { alpha: !!opt.alpha })
  const st = { w: 0, h: 0, dpr: 1, t: 0, dt: 0, c }
  const fit = () => {
    st.dpr = Math.min(devicePixelRatio || 1, opt.maxDpr || 2)
    const r = cv.getBoundingClientRect()
    st.w = r.width
    st.h = r.height
    cv.width = Math.round(st.w * st.dpr)
    cv.height = Math.round(st.h * st.dpr)
    if (opt.onfit) opt.onfit(st)
  }
  fit()
  addEventListener('resize', fit)
  let last = performance.now()
  const t0 = last
  let vis = true
  new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(cv)
  const loop = (n) => {
    requestAnimationFrame(loop)
    if (!vis || document.hidden) {
      last = n
      return
    }
    st.dt = clamp((n - last) / 1000, 0, 0.05)
    st.t = Math.max(0, (n - t0) / 1000)
    last = n
    if (c) c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0)
    draw(st)
  }
  requestAnimationFrame(loop)
  return st
}

const mouse = { x: 0.5, y: 0.5, px: -1e4, py: -1e4 }
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; mouse.px = e.clientX; mouse.py = e.clientY }, { passive: true })
document.documentElement.addEventListener('pointerleave', () => { mouse.px = mouse.py = -1e4 })

/* 스크롤 위치(화면 수 단위). 조금 늦게 따라와 움직임이 부드럽다 */
const scr = {
  raw: 0,
  v: 0,
  upd(dt, k = 7) {
    this.raw = scrollY / innerHeight
    this.v = REDUCE ? this.raw : lerp(this.v, this.raw, 1 - Math.exp(-k * dt))
    return this.v
  },
}

const wait = (ms) => new Promise((r) => setTimeout(r, REDUCE ? 0 : ms))
async function typeInto(el, text, ms = 46) {
  el.textContent = ''
  for (const ch of text) {
    el.textContent += ch
    await wait(ms + Math.random() * 40)
  }
}

/* 파일로 열었을 때(시안) 'jangchung/' 같은 주소를 index.html 로 */
if (location.protocol === 'file:') $$('a[href]').forEach((a) => { const h = a.getAttribute('href'); if (!/^(https?:|#|mailto:)/.test(h)) a.setAttribute('href', h.replace(/\/(#|$)/, '/index.html$1')) })

/* 밝은 구간: 스크롤을 내린 만큼만 움직인다 */
const LITE = document.body.classList.contains('lite'), LT = $$('.lt'), set = (e, k, v) => e.style.setProperty(k, v), won = (a) => a.toFixed(1) + '억'
window.covered = () => { let a = 1e9, b = -1e9; for (const e of LT) { const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue; a = Math.min(a, r.top); b = Math.max(b, r.bottom) } return a <= 0 && b >= innerHeight }
const FX = {
  cal(p, el) {
    const n = innerWidth <= 900 ? 15 : 30, t = map(p, .03, .6) * n, y = Math.min(n - 1, Math.floor(t)), cal = $('.cal', el), cur = $('.cur', el), W = '(100% - var(--nw) - var(--ck))'
    if (!el.cs) el.cs = $$('[data-i]', cal), el.ok = $$('.ok', cal), el.fin = $('.fin', el)
    el.cs.forEach((c) => c.classList.toggle('on', +c.dataset.i + .5 <= t || t >= n))
    cur.style.left = `calc(var(--nw) + ${W} * ${Math.min(t, n) / n})`; cur.firstChild.textContent = 2027 + y; cur.style.opacity = 1 - map(p, .61, .65)
    /* 어긋난 곳이 드러나고 → 제 주기로 옮겨지고 → 줄마다 확인 표시 */
    cal.classList.toggle('f1', t > 14.4); cal.classList.toggle('f2', t > 6.4); const m = eio(map(p, .69, .77)); set(cal, '--m', m); cal.classList.toggle('fx', m > .5)
    el.ok.forEach((e, i) => e.classList.toggle('on', p > .78 + i * .011)); el.fin.style.opacity = map(p, .62, .66)
  },
  calc(p, el) {
    const D = (el.d ||= { l: $$('.led>div', el), v1: $('.v1', el), v2: $('.v2', el), g1: $('.g1', el), g2: $('.g2', el), f: $$('.fm>*', el), fm: $('.fm', el) }), N = D.l.length, t = map(p, .05, .5) * N; let sum = 0
    D.l.forEach((e, i) => { const k = clamp(t - i); sum += e.dataset.v * k; e.classList.toggle('on', k > .5); e.classList.toggle('at', k > 0 && k < 1); if (i === 10) e.classList.toggle('miss', k > .6) })
    sum = Math.round(sum / 100) * 100; const eok = Math.floor(sum / 10000), man = sum % 10000; D.v1.textContent = (eok ? eok + '억 ' : '') + (man ? man.toLocaleString() + '만 ' : '') + '원'; D.v1.style.opacity = t > 0 ? 1 : 0
    const sh = (e, o) => { e.style.opacity = o; e.style.transform = `translateY(${(1 - eo(o)) * 14}px)` }; sh(D.g1, map(p, .52, .56)); D.fm.style.opacity = map(p, .56, .59); D.f.forEach((e, i) => sh(e, map(p, .58 + i * .022, .62 + i * .022)))
    const u = eo(map(p, .77, .87)); D.v2.textContent = (300 * u).toFixed(u < 1 ? 1 : 0) + '원'; D.v2.style.opacity = map(p, .76, .78); sh(D.g2, map(p, .88, .92))
  },
  name(p, el) { const d = $$('.nm', el), q = [2, 0, 1].map((i) => map(p, .06 + i * .27, .3 + i * .27)); /* 과거(QU) → 현재(ON) → 미래(NEX) 차례로 켜진다 */ d.forEach((e, i) => { set($('b', e), '--q', q[i]); const x = $('.ds', e); x.style.opacity = map(q[i], .35, .9); x.style.transform = `translateY(${(1 - map(q[i], .35, .9)) * 22}px)` }); $$('.thr', el).forEach((e) => set(e, '--p', map(p, .06, .84))) },
  link(p, el) { set(el, '--p', map(p, .06, .7)); $$('.era3>div', el).forEach((e, i) => { const o = map(p, .04 + i * .25, .16 + i * .25); e.style.opacity = o; e.style.transform = `translateY(${(1 - eo(o)) * 26}px)` }) },
  trust(p, el) {
    const D = (el.d ||= { r: $$('.tr', el), dr: $('.dr', el), ul: $('.dr ul', el), li: $$('.dr li', el), am: $('.am', el), ln: $$('.am>div', el), sg: $$('.sg', el), big: $('.big', el), dc: $$('.dc', el) })
    const all = map(p, .02, 1), q = [all, all, all]; /* 세 칸이 같이 시작해 같이 끝난다(12/22 사용자) */ D.r.forEach((e, i) => { set(e, '--f', q[i]); e.classList.add('on') })
    /* 1: 법령 이름이 차례로 지나가다 바뀐 법에서 멈추고, 바뀐 내용이 이어져 나온다 */
    const at = +D.dr.dataset.at, go = eio(map(q[0], 0, .6)), hit = go > .996, h = D.li[0].getBoundingClientRect().height; D.ul.style.transform = `translateY(${-lerp(3, at, go) * h}px)`
    if (D.hit !== hit) { D.hit = hit; D.li[at].classList.toggle('hit', hit); D.dr.classList.toggle('hit', hit) }
    set(el, '--ln', map(q[0], .62, .72)); set(el, '--am', eo(map(q[0], .66, .78))); D.ln.forEach((e, i) => set(e, '--o', eo(map(q[0], .72 + i * .06, .82 + i * .06)))); set(el, '--ok', eo(map(q[0], .9, 1)))
    /* 2: 막대가 하나씩 차며 합계가 오른다 */
    const n = map(q[1], .08, .9) * D.sg.length; let sum = 0; D.sg.forEach((e, i) => { const o = clamp(n - i); sum += e.dataset.v * o; e.style.transform = `scaleX(${o})` }); sum = Math.round(sum / 100) * 100; const a = Math.floor(sum / 10000), b = sum % 10000; const tx = (a ? a + '억 ' : '') + (b ? b.toLocaleString() + '만 ' : '') + '원'; if (D.tx !== tx) D.big.textContent = D.tx = tx; D.big.style.opacity = map(q[1], .04, .1)
    /* 3: 서류 네 장이 차례로 그려진다 */
    D.dc.forEach((e, i) => { const o = map(q[2], .04 + i * .17, .4 + i * .17); [...e.children].forEach((c, j) => { const w = map(o, j ? .3 + j * .07 : 0, j ? .58 + j * .07 : .55); if (c.tagName === 'circle') { c.style.transform = `scale(${eo(w)})`; c.style.opacity = w } else c.style.strokeDashoffset = 1 - w }) })
  },
  /* 물음이 적히고 → 위로 올라가고 → 서류 벽을 훑어 한 장이 왼쪽으로 나오고 → 그 아래에 답이 붙는다 */
  find(p, el) {
    const D = (el.d ||= { q: $('.cq', el), w: $('.cw', el), l: $('.cl', el), r: $$('.ca dl>div', el), s: $('.cs', el), i: $('.ci', el), t: $('.ci span', el), e: $('.ci em', el), b: $('.ci b', el), doc: $('.fdoc', el), tx: $('.cq', el).textContent, ld: $('.cl', el).textContent })
    const ty = map(p, .03, .22), sent = p > .255, up = eo(map(p, .255, .33)), t = sent ? '' : D.tx.slice(0, Math.round(ty * D.tx.length)); if (D.t0 !== t) D.t.textContent = D.t0 = t
    D.e.style.display = t ? 'none' : ''; D.i.classList.toggle('wr', !!t); D.b.style.transform = `scale(${1 - Math.sin(map(p, .235, .265) * Math.PI) * .12})`
    D.q.style.opacity = sent ? 1 : 0; D.q.style.transform = `translateY(${(1 - up) * (D.i.offsetTop - D.q.offsetTop)}px)`
    D.w.style.opacity = Math.min(map(p, .33, .36), 1 - map(p, .6, .63)); const c = map(p, .54, .6); D.doc.style.opacity = c; set(D.doc, '--hl', eo(map(p, .61, .69)))
    const n = Math.round(map(p, .66, .8) * D.ld.length); if (D.n !== n) { D.n = n; D.l.innerHTML = D.ld.slice(0, n) + '<span>' + D.ld.slice(n) + '</span>' }
    D.r.forEach((e, k) => { const o = map(p, .8 + k * .045, .86 + k * .045); e.style.opacity = o; e.style.transform = `translateY(${(1 - eo(o)) * 10}px)` }); D.s.style.opacity = map(p, .94, .99)
  },
  svc(p, el) { const k = eio(map(p, .16, .66)); set(el, '--k', k); $$('.cdx', el).forEach((e, i) => { set(e, '--g', map(p, .42 + i * .12, .84 + i * .1)) }) },
  demo(p, el) {
    const D = (el.d ||= { pan: $('.pan', el), sc: $('.sc', el), li: $$('.stp li', el), fl: $('.fl', el), r: $$('.tbx .t', el), th: $('.tbx', el), scan: $('.scan', el), brs: $('.brs', el), b: $$('.brs i.bs', el), ck: $('.ck', el), l0: $('.l0', el), l2: $('.l2', el), sb: $('.sb', el), tx: $('.sb span', el), ap: $('.ap', el), ok: $('.ap span+span', el), yy: $$('.yy em', el), sh: $$('.sh', el), pdf: $('.pdf', el) })
    const small = innerWidth <= 900, W = small ? 460 : 960, H = small ? 700 : 660; set(D.sc, '--s', Math.min(D.pan.clientWidth / W, D.pan.clientHeight / H))
    const T = [[0, .34], [.34, .68], [.68, .97]]; let act = p < .34 ? 0 : p < .68 ? 1 : 2; D.li.forEach((l, i) => { l.classList.toggle('on', i === act); set(l, '--f', map(p, ...T[i])) })
    /* 읽기: 파일이 떨어지고, 훑으며 표가 채워지고, 막대가 자란다 */
    const a = eo(map(p, 0, .05)), m = eio(map(p, .055, .11)), out = smooth(map(p, .69, .77)), cx = W / 2 - 200, cy = H / 2 - 70, z = lerp(1.75, 1, m)
    D.fl.style.transform = `translate(${lerp(cx - (small ? 16 : 40), 0, m)}px,${lerp(cy, 0, m) + (1 - a) * -260}px) scale(${small ? lerp(1.35, 1, m) : z}) rotate(${(1 - a) * -7}deg)`; D.fl.style.opacity = a * (1 - out)
    const s = map(p, .11, .25), th = D.th.offsetTop, tl = D.th.offsetHeight; D.scan.style.transform = `translateY(${th + s * tl}px)`; D.scan.style.opacity = s > 0 && s < 1 ? 1 : 0
    D.th.style.clipPath = `inset(0 0 ${(1 - s) * 100}% 0 round 14px)`; D.th.style.opacity = 1 - out; D.th.style.transform = `translate(${out * (W / 2 - D.th.offsetLeft - D.th.offsetWidth / 2)}px,${out * 60}px) scale(${1 - out * .5})`
    const g = map(p, .24, .335); D.brs.style.opacity = Math.min(map(p, .22, .25), 1 - out); D.brs.style.transform = `translate(${out * (W / 2 - D.brs.offsetLeft - 170)}px,${out * 60}px) scale(${1 - out * .5})`
    const u = small ? 40 : 80, V = [1.4, .4, .6, .3, 2.8, .5, .9, 2.2], X = (i) => 20 + i * 39; D.b.forEach((e, i) => { e.style.left = X(i) + 'px'; e.style.height = V[i] * u + 'px'; e.style.transform = `scaleY(${eo(map(g, i * .07, .5 + i * .07))})` })
    /* 말로 고치기: 말이 적히고, 그 공사가 2027년에서 2029년으로 옮겨 간다 */
    const ty = map(p, .37, .47), full = '지붕 방수 공사, 2029년으로 미뤄 줘', mv = eio(map(p, .5, .58)); D.sb.style.opacity = Math.min(map(p, .35, .37), 1 - out); D.sb.style.transform = `scale(${lerp(.7, 1, eo(map(p, .35, .375)))})`; const tn = full.slice(0, Math.round(ty * full.length)); if (D.tn !== tn) D.tx.textContent = D.tn = tn
    const g0 = eo(map(g, 0, .5)); D.ck.style.left = lerp(X(0), X(2), mv) + 'px'; D.ck.style.height = 1.8 * u + 'px'; D.ck.style.bottom = 38 + lerp(1.4 * u * g0, .6 * u, mv) + 2 + Math.sin(mv * Math.PI) * 30 + 'px'; D.ck.style.transform = `scaleY(${eo(map(g, .2, .7))})`; D.ck.style.background = p > .47 ? '' : '#C6D1E6'
    D.r[0].classList.toggle('hit', p > .47); D.yy.forEach((e) => (e.style.transform = `translateY(${-26 * mv}px)`))
    const lo = Math.min(map(p, .46, .49), 1 - out), a0 = 3.2 - 1.8 * mv, a2 = .6 + 1.8 * mv; D.l0.style.opacity = D.l2.style.opacity = lo; D.l0.textContent = won(a0); D.l2.textContent = won(a2); D.l0.style.left = X(0) + 14 + 'px'; D.l2.style.left = X(2) + 14 + 'px'; D.l0.style.bottom = 38 + a0 * u + 9 + 'px'; D.l2.style.bottom = 38 + lerp(.6, 2.4, mv) * u + 9 + Math.sin(mv * Math.PI) * 30 + 'px'
    const pr = Math.sin(map(p, .64, .67) * Math.PI); D.ap.style.opacity = Math.min(map(p, .59, .615), 1 - out); D.ap.style.transform = `translateY(${(1 - eo(map(p, .59, .62))) * 24}px)`; D.ok.style.transform = `scale(${1 - pr * .12})`; D.ok.textContent = p > .655 ? '적용했습니다' : '적용'
    /* 서류: 표가 접히며 세 장이 펼쳐진다 */
    const fan = eo(map(p, .74, .88)), up = eo(map(p, .71, .8)); D.sh.forEach((e, i) => { const k = i - 1, w = small ? 96 : 270; e.style.opacity = map(p, .71, .75); e.style.transform = `translate(${k * w * fan}px,${(1 - up) * 210 + Math.abs(k) * 14 * fan}px) rotate(${k * (small ? 7 : 4) * fan}deg) scale(${lerp(.6, 1, up)})`; $$('i', e).forEach((l, j) => (l.style.transform = `scaleX(${eo(map(p, .8 + j * .012 + i * .02, .86 + j * .012 + i * .02))})`)) }); D.pdf.style.opacity = map(p, .9, .95)
  },
}
/* 저절로 움직이는 화면(12/22 사용자): 그 화면에 닿으면 스크롤과 상관없이 진행하고, 화면 밖으로 다 나가면 처음으로 돌아간다
   data-auto="초:진행,…"            닿은 뒤 몇 초에 어디까지 나아가는지. data-at = 위 끝이 화면의 어디까지 올라오면 시작하는지
   data-steps="경계,경계"           스크롤은 몇째 단계인지만 고르고, 단계 안은 저절로 진행(장충 AI 시연) */
const STEP = [[0, .335, 2.6], [.345, .675, 3.4], [.685, 1, 2.2]]
const along = (K, t) => { for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1] }
const run = (o, r, dt, vh) => {
  const d = o.el.dataset, off = r.bottom <= 0 || r.top >= vh, was = o.on
  if (off) { o.on = false; o.t = o.p = 0 } else if (r.top < vh * (d.at || .4) && r.bottom > vh * .5) o.on = true
  if (d.auto) { o.K ||= d.auto.split(',').map((q) => q.split(':').map(Number)); if (REDUCE) return 1; if (o.on) o.t = (o.t || 0) + dt; return along(o.K, o.t || 0) }
  const q = clamp(-r.top / (r.height - vh)), n = d.steps.split(',').filter((x) => q >= +x).length, [lo, hi, sec] = STEP[n]; if (REDUCE) return hi; if (!o.on) return 0; if (!was) o.p = lo
  o.p = o.p < lo ? Math.min(lo, o.p + dt * .9) : o.p > hi ? Math.max(hi, o.p - dt * 1.4) : Math.min(hi, o.p + dt * (hi - lo) / sec); return o.p }
const PIN = $$('[data-pin]').map((el) => ({ el, v: 0, l: -1, f: FX[el.dataset.pin] })), NX = $$('.nx .cd'), ER = $('.era'), ES = $$('[data-era]'), EL = $('[data-pin=link]'), NV = $$('.top nav a[data-k]'), NS = NV.map((a) => $('#' + a.dataset.k)); let lt = performance.now()
const tick = (n) => { requestAnimationFrame(tick); const dt = clamp((n - lt) / 1000, 0, .05), vh = innerHeight; lt = n
  for (const o of PIN) { const r = o.el.getBoundingClientRect(), d = o.el.dataset
    if (d.auto || d.steps) o.v = run(o, r, dt, vh)
    else { const raw = clamp(-r.top / (r.height - vh)); if (r.bottom < -vh || r.top > vh * 2) { o.v = raw; continue } o.v = REDUCE ? raw : lerp(o.v, raw, 1 - Math.exp(-9 * dt)); if (Math.abs(o.v - raw) < .0004) o.v = raw }
    const key = o.v + innerWidth * 10 + vh; if (key !== o.l) { o.l = key; o.f(o.v, o.el) } }
  NX.forEach((e, i) => set(e, '--e', REDUCE ? 1 : eo(map(e.parentNode.getBoundingClientRect().top, vh * (.92 - i * .06), vh * (.5 - i * .06)))))
  document.body.classList.toggle('day', LITE || $('.first').getBoundingClientRect().bottom < 36)
  if (ER) { const tp = (e) => e.getBoundingClientRect().top, first = [0, 1, 2].map((i) => tp(ES.find((e) => +e.dataset.era === i))), all = tp(EL) < vh * .4; let c = 0; first.forEach((t, i) => { if (t < vh * .5) c = i })
    ER.classList.toggle('show', first[0] < vh * .5 && EL.getBoundingClientRect().bottom > vh * .5); $$('b', ER).forEach((b, i) => { b.classList.toggle('on', all || i === c); b.classList.toggle('past', i < c) }); $$('i', ER).forEach((l, i) => set(l, '--e', map(first[i + 1], vh * 1.3, vh * .5))) }
  let k = 0; NS.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .45) k = i }); NV.forEach((a, i) => a.classList.toggle('now', i === k)) }
requestAnimationFrame(tick)

/* 회사명처럼 첫 화면으로 가는 단추는 지나온 장면을 되감지 않고 첫 화면을 바로 보인다 */
const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
$$('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => { if (!plain(e)) return; e.preventDefault(); const cl = document.documentElement.classList; cl.add('cut'); setTimeout(() => cl.toggle('cut', false), 400); document.body.classList.toggle('day', LITE); scrollTo({ top: 0, behavior: 'instant' }); scr.raw = scr.v = 0; window.VT = 1; try { history.replaceState(null, '', location.pathname + location.search) } catch {} }))
if (document.body.classList.contains('jc')) $$('.top .brand,.top nav a:first-child').forEach((a) => a.addEventListener('click', (e) => { if (plain(e)) try { sessionStorage.home = '1' } catch {} }))
/* 마지막 화면은 바닥 정보까지 합쳐 꼭 한 화면으로 끝난다 */
{ const ft = $('footer'), fit = () => document.documentElement.style.setProperty('--fh', ft.offsetHeight + 'px'); new ResizeObserver(fit).observe(ft); fit() }

/* 3D 가 안 되는 PC: 입체 그림 대신 미리 찍어 둔 그림(still/)을 깔고, 밝은 바탕에서 글이 그대로 읽히게 한다 */
const GLX = $('#gl').getContext('webgl', { antialias: true, alpha: false, failIfMajorPerformanceCaveat: true })
if (!GLX) { document.documentElement.classList.add('nogl'); const jc = document.body.classList.contains('jc'); $$('.sec').forEach((e, i) => e.style.setProperty('--st', `url(${jc ? '../' : ''}still/${jc ? 'jc' : 'co'}-${e.dataset.sc}${LITE && !i ? '-day' : ''}.webp)`)) } else {
const D = Math.PI / 180, LN = [], FC = [], RD = [], R = rng(11)
/* ---------- 모으기: 선(굵기가 일정한 띠)과 면 ---------- */
const seg = (to, a, b, al, d0, len, g, ba = [0, 0], bb = [0, 0]) => { for (const [s, e] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) to.push(...a, ...b, ...ba, ...bb, s, e, al, d0, len, g) }
const line = (a, b, al = .9, d0 = 0, g = 0, len = .14) => seg(LN, a, b, al, d0, len, g)
const quad = (p, uv, sh, ty, g, nc = 0, sd = 0) => { for (const i of [0, 1, 2, 0, 2, 3]) FC.push(...p[i], ...uv[i], sh, ty, g, nc, sd) }
const Z4 = [[0, 0], [0, 0], [0, 0], [0, 0]], late = (x) => .12 + ((x + 190) / 380) * .5
/* 돌려 놓은 상자. win: 긴 면에 창 */
function obox(cx, cz, L, W, y0, y1, rot, g, { win = false, al = .92, cap = true, faces = true, d = late(cx) } = {}) {
  const c = Math.cos(rot * D), s = Math.sin(rot * D), P = [[-L / 2, W / 2], [L / 2, W / 2], [L / 2, -W / 2], [-L / 2, -W / 2]].map(([x, z]) => [cx + x * c + z * s, cz - x * s + z * c])
  P.forEach((p, i) => { const q = P[(i + 1) % 4], Ln = i % 2 ? W : L
    line([p[0], y0, p[1]], [q[0], y0, q[1]], al, d, g); line([p[0], y1, p[1]], [q[0], y1, q[1]], al, d + .05, g); line([p[0], y0, p[1]], [p[0], y1, p[1]], al, d, g, .06)
    if (!faces) return; const long = win && i % 2 === 0, nc = long ? Math.floor((Ln - 2) / 3.6) : 0, o = (Ln - nc * 3.6) / 2
    quad([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], [[-o, 0], [Ln - o, 0], [Ln - o, y1 - y0], [-o, y1 - y0]], win && i % 2 ? .94 : 1, win ? (long ? 1 : 2) : 0, g, nc, R() * 60) })
  if (cap && faces) quad(P.map((p) => [p[0], y1, p[1]]), Z4, win ? 1.12 : 1.04, 0, g)
  return P
}
/* 묶음 번호: 0 땅, 1~9 동, 10 관리동, 11~15 층 묶음, 16 옥상, 17 승강로, 18 승강기, 19 지하, 20~22 차, 23 나무 */
const NG = 24, TW = [[-132, -74, 56, 60, 0], [-62, -88, 48, 72, 0], [14, -84, 52, 66, 0], [92, -80, 50, 54, 0], [154, -30, 52, 63, 90], [-156, 8, 50, 48, 90], [-82, -24, 46, 57, 0], [-84, 46, 50, 45, 0], [134, 56, 46, 42, 0]]
const F = { x: 42, z: 26, L: 54, W: 15, b: 9.6 }
TW.forEach(([x, z, L, h, r], i) => { const g = i + 1; obox(x, z, L, 14, 0, h, r, g, { win: true }); obox(x, z, L - 2.6, 11.6, h, h + .1, r, g, { al: .4, faces: false }); const c = Math.cos(r * D), s = Math.sin(r * D); for (const k of [-.27, .27]) obox(x + L * k * c, z - L * k * s, 5, 5, h, h + 4.2, r, g, { al: .75 }) })
obox(-20, 66, 30, 15, 0, 8.4, 0, 10, { win: true }); obox(-20, 66, 34, 18, 8.4, 9.2, 0, 10)
/* 열리는 동: 세 층씩 다섯 묶음, 위마다 평면이 그려져 있다 */
const rel = (x, y, z) => [F.x + x, y, F.z + z]
for (let i = 0; i < 5; i++) { const g = 11 + i, y = i * F.b, t = y + F.b, a = .5
  obox(F.x, F.z, F.L, F.W, y, t, 0, g, { win: true, d: .3 })
  const w = (x0, z0, x1, z1, al = a) => line(rel(x0, t, z0), rel(x1, t, z1), al, .6, g)
  for (const x of [-13.5, 0, 13.5]) w(x, -7.5, x, 7.5, .8)
  w(-26, 6.4, 26, 6.4); w(-26, -6.4, 26, -6.4)
  for (let u = 0; u < 4; u++) { const x = -27 + u * 13.5; w(x, 1, x + 5.4, 1); w(x + 5.4, 1, x + 5.4, 6.4); w(x + 8, -1.6, x + 13.5, -1.6); w(x + 8, -6.4, x + 8, -1.6); w(x, -2.4, x + 4, -2.4); w(x + 4, -2.4, x + 4, -6.4); for (let k = 0; k < 4; k++) { const A = (n) => [x + 5.4 + 2.6 * Math.sin(n * 22.5 * D), 1 + 0 - 2.6 * Math.cos(n * 22.5 * D) + 2.6]; const p = A(k), q = A(k + 1); w(p[0], p[1], q[0], q[1], .38) } } }
const H = 5 * F.b
obox(F.x, F.z, F.L, F.W, H, H + 1.3, 0, 16, { d: .4 }); obox(F.x, F.z, F.L - 2.6, F.W - 2.6, H + 1.3, H + 1.4, 0, 16, { al: .45, faces: false })
for (const k of [-15, 15]) obox(F.x + k, F.z, 6, 6, H + 1.3, H + 6, 0, 16, { al: .85 }); obox(F.x, F.z, 9, 5, H + 1.3, H + 4, 0, 16, { al: .6 }); for (let i = 0; i < 6; i++) line(rel(-25 + i * 2, H + 1.3, -5), rel(-25 + i * 2, H + 1.3, 5), .3, .6, 16)
obox(F.x, F.z - 1, 7, 6, .5, H, 0, 17, { faces: false, al: .9, d: .5 }); for (let i = 1; i < 15; i++) { const y = i * 3.2; for (const [a, b] of [[[-3.5, 2], [3.5, 2]], [[-3.5, -4], [3.5, -4]]]) line(rel(a[0], y, a[1]), rel(b[0], y, b[1]), .35, .6, 17) }
for (const x of [-2.6, 2.6]) line(rel(x, .5, -1), rel(x, H, -1), .4, .6, 17)
obox(F.x, F.z - 1, 4.6, 4.4, .6, 4.2, 0, 18, { d: .5 }); line(rel(0, .6, 1.25), rel(0, 4.2, 1.25), .8, .5, 18)
/* 지하: 물탱크, 펌프, 배관 */
obox(F.x, F.z, F.L, F.W, -13, -1, 0, 19, { faces: false, al: .85, d: .5 }); quad([[-27, 7.5], [27, 7.5], [27, -7.5], [-27, -7.5]].map(([x, z]) => rel(x, -13, z)), Z4, 1.1, 0, 19)
obox(F.x - 17, F.z, 13, 9, -13, -5, 0, 19, { d: .5 }); for (let i = 1; i < 4; i++) line(rel(-23.5 + i * 3.25, -13, 4.5), rel(-23.5 + i * 3.25, -5, 4.5), .35, .6, 19)
for (const x of [-3, 4, 11]) { obox(F.x + x, F.z + 2, 3.4, 3.4, -13, -8.4, 0, 19, { d: .5 }); for (let k = 0; k < 14; k++) { const A = (n) => rel(x + 1.5 * Math.cos(n * Math.PI / 7), -10.6 + 1.5 * Math.sin(n * Math.PI / 7), 3.8); line(A(k), A(k + 1), .8, .6, 19) } line(rel(x, -8.4, 2), rel(x, -4, 2), .8, .6, 19) }
line(rel(-10.5, -7, 2), rel(-6, -7, 2), .8, .6, 19); line(rel(-6, -7, 2), rel(-6, -4, 2), .8, .6, 19); line(rel(-6, -4, 2), rel(22, -4, 2), .8, .6, 19); line(rel(22, -4, 2), rel(22, -1, 2), .8, .6, 19); obox(F.x + 20, F.z - 2, 6, 5, -13, -6, 0, 19, { d: .5 })
/* 땅, 주차장, 길, 차, 놀이터, 나무 */
const X0 = -196, X1 = 196, ZA = -116, ZB = 116, DP = -20
quad([[X0, 0, ZA], [X1, 0, ZA], [X1, 0, ZB], [X0, 0, ZB]], Z4, 1, 0, 0)
for (const [a, b] of [[[X0, ZA], [X1, ZA]], [[X1, ZA], [X1, ZB]], [[X1, ZB], [X0, ZB]], [[X0, ZB], [X0, ZA]]]) { quad([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], DP, b[1]], [a[0], DP, a[1]]], Z4, .97, 0, 0); for (const y of [0, DP / 2, DP]) line([a[0], y, a[1]], [b[0], y, b[1]], y ? .6 : .92, 0, 0, .5); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let i = 0; i < n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); line([x, 0, z], [x, DP, z], i ? .3 : .92, .3) } }
const path = (pts, al) => pts.slice(1).forEach((p, i) => line([pts[i][0], 0, pts[i][1]], [p[0], 0, p[1]], al, .1, 0, .3))
path([[X0, 88], [X1, 88]], .5); path([[X0, 102], [X1, 102]], .5); path([[X0, -52], [118, -52], [118, 88]], .4); path([[X0, -42], [108, -42], [108, 88]], .4); path([[-126, 88], [-126, -42]], .4); path([[-116, 88], [-116, -42]], .4)
for (let i = 0; i < 22; i++) line([X0 + 8 + i * 18, 0, 95], [X0 + 16 + i * 18, 0, 95], .4, .2)
const car = (x, z, r, g) => { obox(x, z, 4.6, 2, 0, .95, r, g, { al: .75, d: .6 }); obox(x, z, 2.4, 1.7, .95, 1.7, r, g, { al: .75, d: .6 }) }
for (const [x0, x1, z] of [[-60, 100, -38], [-60, 100, -14], [-108, -30, 8]]) for (let x = x0; x <= x1; x += 2.9) { line([x, 0, z], [x, 0, z + 5], .32, late(x)); if (R() < .4 && x < x1) car(x + 1.45, z + 2.5, 90, 0) }
;[[0, 98.5, 20], [0, 91.5, 21], [0, 98.5, 22]].forEach(([x, z, g]) => car(x, z, 0, g))
path([[78, -2], [100, -2], [100, 12], [78, 12], [78, -2]], .5); line([82, 0, 5], [86, 7, 5], .8, .5); line([90, 0, 5], [86, 7, 5], .8, .5); line([86, 7, 5], [96, 7, 5], .8, .5); line([92, 0, 5], [96, 7, 5], .8, .5); line([100, 0, 5], [96, 7, 5], .8, .5); for (const x of [89, 92.6]) { line([x, 7, 5], [x, 2, 5], .6, .5); line([x + 1.6, 7, 5], [x + 1.6, 2, 5], .6, .5); line([x, 2, 5], [x + 1.6, 2, 5], .8, .5) }
const solid = [...TW.map(([x, z, L, , r]) => (r ? [x, z, 7, L / 2] : [x, z, L / 2, 7])), [F.x, F.z, 27, 8], [-20, 66, 17, 9], [89, 5, 13, 9], [0, 95, 200, 9], [20, -47, 220, 8], [113, 20, 8, 80], [-121, 20, 8, 80], [20, -35, 84, 6], [20, -11, 84, 6], [-69, 10, 42, 6]]
for (let i = 0, n = 0; i < 2600 && n < 190; i++) { const x = lerp(X0 + 8, X1 - 8, R()), z = lerp(ZA + 8, ZB - 5, R()); if (solid.some(([a, b, c, d]) => Math.abs(x - a) < c + 4 && Math.abs(z - b) < d + 4)) continue; n++
  const r = lerp(1.8, 3.1, R()), d0 = late(x) + .2, c = [x, 3 + r, z]; line([x, 0, z], [x, 3, z], .6, d0, 23, .05)
  if (R() < .3) { for (let k = 0; k < 3; k++) { const y = 1.6 + k * 2.4, w = 2.7 - k * .7; seg(LN, [x, y, z], [x, y, z], .62, d0, .05, 23, [-w, 0], [w, 0]); seg(LN, [x, y, z], [x, y, z], .62, d0, .05, 23, [-w, 0], [0, 3.4]); seg(LN, [x, y, z], [x, y, z], .62, d0, .05, 23, [w, 0], [0, 3.4]) } }
  else for (let k = 0; k < 12; k++) { const a = k * 30 * D, b = a + 30 * D; seg(LN, c, c, .6, d0 + k * .01, .05, 23, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]) } }
/* 앞으로의 길: 해마다 한 줄 */
const ZY = (j) => 70 - j * 36
for (const x of [-64, -11, 11, 64]) for (let j = -2; j < 40; j++) seg(RD, [x, 0, ZY(j)], [x, 0, ZY(j + 1)], Math.abs(x) < 20 ? .5 : .3, 0, .01, 0)
for (let j = 0; j < 40; j++) seg(RD, [-64, 0, ZY(j)], [64, 0, ZY(j)], j % 5 === 3 ? .7 : .22, 0, .01, 0)

/* ---------- 서류 432장 ---------- */
const NP = 432, SEL = 36 * 7 + 17, PL3 = [128, 236, 352], PLN = [], PFC = []
const yearOf = []; { const want = Array.from({ length: 40 }, (_, j) => (j % 10 === 8 ? 30 : j % 5 === 3 ? 20 : j % 3 === 1 ? 8 : 3)); let s = want.reduce((a, b) => a + b); for (let j = 0; s < NP; j = (j + 7) % 40) { want[j]++; s++ } while (s > NP) { const j = want.indexOf(Math.max(...want)); want[j]--; s-- } want.forEach((n, j) => { for (let k = 0; k < n; k++) yearOf.push([j, k]) }) }
for (let i = 0; i < NP; i++) { const r = [R(), R(), R(), R()], y = yearOf[i], at = [i, ...r, ...y]
  const S = (x0, y0, x1, y1, k) => { for (const [s, e] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) PLN.push(x0, y0, x1, y1, s, e, k, ...at) }
  S(-3.5, -5, 3.5, -5, 1); S(3.5, -5, 3.5, 5, 1); S(3.5, 5, -3.5, 5, 1); S(-3.5, 5, -3.5, -5, 1); S(-2.5, 3.6, .4 + r[1] * 1.6, 3.6, .9); for (let k = 0; k < 5; k++) S(-2.5, 2 - k * 1.25, k === 4 ? -.4 + r[2] * 2 : 2.5 - ((k * 7 + i) % 3) * .5, 2 - k * 1.25, k === 2 ? .52 : .5)
  for (const [x, y2] of [[-3.5, -5], [3.5, -5], [3.5, 5], [-3.5, -5], [3.5, 5], [-3.5, 5]]) PFC.push(x, y2, ...at) }
let FRONT3 = null

/* ---------- 회사 첫 화면 그림(장충 AI 의 단지와 다르게). hname: 회사 이름이 단지, hthree: 과거·현재·미래 세 터 ---------- */
const FRONT = $('.sec').dataset.sc, TALL = innerWidth < innerHeight, FM = []
const FL0 = LN.length, FC0 = FC.length
const ground = (x0, x1, z0, z1, dp = -16, al = .9) => { const zz = Z4; quad([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], zz, 1, 0, 0)
  for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { quad([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], dp, b[1]], [a[0], dp, a[1]]], zz, .97, 0, 0); for (const y of [0, dp]) line([a[0], y, a[1]], [b[0], y, b[1]], y ? al * .6 : al, 0, 0, .5); line([a[0], 0, a[1]], [a[0], dp, a[1]], al, .2) } }
const tree = (x, z, r, d0, al = .6) => { const c = [x, 3 + r, z]; line([x, 0, z], [x, 3, z], al, d0, 23, .05); for (let k = 0; k < 12; k++) { const a = k * 30 * D, b = a + 30 * D; seg(LN, c, c, al, d0 + k * .01, .05, 23, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]) } }
/* hname: 세운 글자. 앞면·옆면은 한 덩어리로 매끈하게, 층 줄은 그림 그리는 쪽에서 긋는다 */
const WD = FRONT === 'hname' ? WORD[TALL ? 1 : 0] : null, WL = [], WFC = [], WZ = 21
if (WD) WD.g.forEach(([cs, ts]) => {
  const L = (a, b, al) => { for (const [s, e] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) WL.push(...a, ...b, s, e, al) }
  for (const z of [WZ, -WZ]) for (let i = 0; i < ts.length; i += 2) WFC.push(ts[i] / 10, ts[i + 1] / 10, z, 0, 0, Math.sign(z))
  cs.forEach((c) => { const n = c.length / 2, P = (i) => [c[((i + n) % n) * 2] / 10, c[((i + n) % n) * 2 + 1] / 10], nm = (i) => { const a = P(i), b = P(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l] }, dotn = (u, v) => u[0] * v[0] + u[1] * v[1]
    const vn = (i, k) => { const u = nm(k), w = nm(i === k ? k - 1 : k + 1); if (dotn(u, w) < .9) return u; const m = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(...m); return [m[0] / l, m[1] / l] }
    for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), na = vn(i, i), nb = vn(i + 1, i)
      L([...a, WZ], [...b, WZ], 1); L([...a, -WZ], [...b, -WZ], .16); if (dotn(nm(i - 1), nm(i)) < .9) L([...a, WZ], [...a, -WZ], .34)
      for (const [q, z, m] of [[a, WZ, na], [b, WZ, nb], [b, -WZ, nb], [a, WZ, na], [b, -WZ, nb], [a, -WZ, na]]) WFC.push(...q, z, ...m, 0) } }) })
if (FRONT === 'hthree') {
  /* 과거: 낮은 옛 단지 · 현재: 층이 열린 한 동 · 미래: 점선으로 그린 높은 동. 셋을 한 줄이 잇는다 */
  const at3 = TALL ? [[-168, 74], [0, 0], [168, -74]] : [[-262, 0], [0, 0], [262, 0]], s = TALL ? 72 : 104, t = TALL ? 66 : 84
  at3.forEach(([x, z], k) => { if (k < 2) ground(x - s, x + s, z - t, z + t) })
  const dash = (a, b, al, g, d = .4) => { const L = Math.hypot(...a.map((v, i) => b[i] - v)), n = Math.max(1, Math.round(L / 5.4)); for (let i = 0; i < n; i++) { const p = (u) => a.map((v, k) => lerp(v, b[k], u)); line(p(i / n), p((i + .56) / n), al, d + .5 * i / n, g, .05) } }
  const dbox = (cx, cz, L, W, h, g, fl) => { const P = [[cx - L / 2, cz + W / 2], [cx + L / 2, cz + W / 2], [cx + L / 2, cz - W / 2], [cx - L / 2, cz - W / 2]]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; dash([p[0], 0, p[1]], [p[0], h, p[1]], .95, g); for (let y = 0; y <= h + .1; y += fl) dash([p[0], y, p[1]], [q[0], y, q[1]], y === 0 || y > h - fl / 2 ? .95 : .42, g, .5 + y / 260) }) }
  { const [x, z] = at3[0], L = TALL ? 104 : 128; for (const [dz, dx] of [[-46, 8], [-4, -6], [40, 6]]) { const g = 1; obox(x + dx, z + dz, L, 13, 0, 16, 0, g, { win: true, al: .8 }); for (const k of [-.36, -.12, .12, .36]) obox(x + dx + L * k, z + dz, 6, 6, 16, 19.4, 0, g, { al: .7 }) } obox(x + L / 2 + 6 - (TALL ? 12 : 0), z - 24, 6, 6, 0, 52, 0, 2, { al: .85 }); for (let i = 0; i < 14; i++) tree(x + lerp(-s + 8, s - 8, R()), z + [-25, 18, 62][i % 3] + R() * 4, lerp(2.2, 3.4, R()), .5) }
  { const [x, z] = at3[1], b = 14.4, L = TALL ? 74 : 92; for (let i = 0; i < 5; i++) { obox(x, z, L, 24, i * b, i * b + b, 0, 3 + i, { win: true }); const y = i * b + b; for (const u of [-.3, -.1, .1, .3]) line([x + L * u, y, z - 12], [x + L * u, y, z + 12], .6, .5, 3 + i); line([x - L / 2, y, z], [x + L / 2, y, z], .6, .5, 3 + i) }
    obox(x, z, L, 24, 72, 73.6, 0, 8, {}); for (const k of [-.28, .28]) obox(x + L * k, z, 9, 9, 73.6, 80, 0, 8, { al: .9 }); for (let i = 0; i < 16; i++) tree(x + lerp(-s + 8, s - 8, R()), z + (i % 2 ? 1 : -1) * lerp(28, t - 8, R()), lerp(2, 3.2, R()), .5); for (let i = 0; i < 7; i++) car(x - 30 + i * 9, z + t - 14, 90, 0) }
  { const [x, z] = at3[2]; dbox(x - (TALL ? 18 : 34), z + 10, TALL ? 44 : 50, 26, 112, 9, 11.2); dbox(x + (TALL ? 30 : 40), z - 18, TALL ? 36 : 46, 24, 78, 9, 11.2); const P = [[x - s, z - t], [x + s, z - t], [x + s, z + t], [x - s, z + t]]; P.forEach((p, i) => dash([p[0], 0, p[1]], [P[(i + 1) % 4][0], 0, P[(i + 1) % 4][1]], .8, 0, .3)); for (let k = 1; k < 6; k++) dash([x - s + s * k / 3, 0, z - t], [x - s + s * k / 3, 0, z + t], .3, 0, .4); for (let k = 1; k < 5; k++) dash([x - s, 0, z - t + 2 * t * k / 5], [x + s, 0, z - t + 2 * t * k / 5], .3, 0, .4) }
  /* 잇는 줄과 세 점 */
  const zl = t + 16, N3 = at3.map(([x, z]) => [x, .4, z + zl]), dot = (c) => { for (const r of TALL ? [6, 4, 2] : [3.4, 2.2, 1]) for (let k = 0; k < 16; k++) { const a = k * 22.5 * D, b = a + 22.5 * D; seg(FM, c, c, 1, .2, .1, 0, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]) } }
  N3.forEach(dot); for (let k = 0; k < 2; k++) seg(FM, N3[k], N3[k + 1], 1, .5 + k * .7, .7, 0); FRONT3 = N3
}
const FL = LN.splice(FL0), FFC = FC.splice(FC0), nFL = FL.length / 16, nFF = FFC.length / 10, nFM = FM.length / 16

/* ---------- WebGL ---------- */
const cv = $('#gl'), gl = GLX
if (gl) { if (LITE) gl.clearColor(.953, .965, .984, 1); else gl.clearColor(.0784, .1098, .1804, 1); gl.clear(gl.COLOR_BUFFER_BIT) }  // 첫 그림 전에도 까맣지 않게
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((a, i) => gl.bindAttribLocation(p, i, a[0])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n) } return { p, u, at, n: at.reduce((a, b) => a + b[1], 0) } }
gl.getExtension('OES_standard_derivatives')
const HEAD3 = 'precision highp float;uniform mat4 u_m;uniform vec3 u_eye;uniform vec2 u_px;uniform float u_w;'
const BAND = 'vec4 band(vec3 A,vec3 Q,vec2 s){A+=normalize(u_eye-A)*.4;Q+=normalize(u_eye-Q)*.4;vec4 a=u_m*vec4(A,1.),b=u_m*vec4(Q,1.);float nw=1.;if(a.w<nw&&b.w>nw)a=mix(a,b,(nw-a.w)/(b.w-a.w));else if(b.w<nw&&a.w>nw)b=mix(b,a,(nw-b.w)/(a.w-b.w));vec2 sa=a.xy/a.w*u_px,sb=b.xy/b.w*u_px,d=sb-sa;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 c=s.y<.5?a:b;c.xy+=vec2(-d.y,d.x)*s.x*u_w/u_px*c.w;return c;}'
const LFS = 'precision highp float;varying vec4 v_c;varying float v_d;uniform vec2 u_fog;void main(){float f=smoothstep(u_fog.x,u_fog.y,v_d);gl_FragColor=vec4(v_c.rgb,v_c.a*(1.-f));}'
const PL = prog(HEAD3 + `uniform vec4 u_g[${NG}];uniform vec3 u_r,u_up,u_ln;uniform float u_draw,u_al;` + BAND + `
attribute vec3 a_p,a_q;attribute vec2 a_bp,a_bq,a_s;attribute vec4 a_m;varying vec4 v_c;varying float v_d;
void main(){vec4 g=u_g[int(a_m.w+.5)];vec3 A=a_p,Q=a_q;if(A.y>0.)A.y*=g.w;if(Q.y>0.)Q.y*=g.w;A+=g.xyz+(u_r*a_bp.x+u_up*a_bp.y)*g.w;Q+=g.xyz+(u_r*a_bq.x+u_up*a_bq.y)*g.w;
float k=clamp((u_draw-a_m.y)/a_m.z,0.,1.);Q=mix(A,Q,k);gl_Position=band(A,Q,a_s);v_c=vec4(u_ln,k>0.?a_m.x*u_al:0.);v_d=distance(a_s.y<.5?A:Q,u_eye);}`, LFS, [['a_p', 3], ['a_q', 3], ['a_bp', 2], ['a_bq', 2], ['a_s', 2], ['a_m', 4]])
const PF = prog(HEAD3 + `uniform vec4 u_g[${NG}];attribute vec3 a_p;attribute vec2 a_uv;attribute vec4 a_m;attribute float a_sd;varying vec2 v_uv;varying vec4 v_m;varying float v_d,v_s;
void main(){vec4 g=u_g[int(a_m.z+.5)];vec3 A=a_p;if(A.y>0.)A.y*=g.w;A+=g.xyz;v_uv=vec2(a_uv.x,a_uv.y*g.w);v_m=a_m;v_s=a_sd;v_d=distance(A,u_eye);gl_Position=u_m*vec4(A,1.);}`,
`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec2 v_uv;varying vec4 v_m;varying float v_d,v_s;uniform vec3 u_ink,u_wn;uniform vec2 u_fog;uniform float u_al;
float h(vec2 p){p=fract(p*vec2(.1031,.1130)+v_s*.0137);p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
void main(){vec3 c=u_ink*mix(1.,v_m.x,u_al);float f=smoothstep(u_fog.x,u_fog.y,v_d);
if(v_m.y>2.5)c=mix(u_ink,mix(u_wn,vec3(.86,.9,.96),.5),v_m.x*u_al);else if(v_m.y>.5){vec2 px=fwidth(v_uv);float p=max(px.x,px.y);
 if(v_m.y<1.5){vec2 cs=vec2(3.6,3.2),g=v_uv/cs,id=floor(g),q=(fract(g)-.5)*cs;float d=max(abs(q.x)-1.2,abs(q.y-.1)-.86);if(id.x>=0.&&id.x<v_m.w){float far=smoothstep(.28,1.1,p),o=1.-smoothstep(p*.4,p*1.25,abs(d)),m=1.-smoothstep(p*.3,p,abs(q.x)),fill=1.-smoothstep(-p*.5,p*.5,d);c=mix(c,u_wn,mix(max(o*.5,m*step(d,0.)*.22),.15,far)*u_al);c=mix(c,u_wn,fill*step(h(id+3.),.16)*.2*u_al*(1.-far));}}
 else{float fy=abs(fract(v_uv.y/3.2)-.5)*3.2,o=1.-smoothstep(p*.4,p*1.25,1.6-fy);c=mix(c,u_wn,mix(o*.34,.1,smoothstep(.4,1.4,p))*u_al);}}
gl_FragColor=vec4(mix(c,u_ink,f),1.);}`, [['a_p', 3], ['a_uv', 2], ['a_m', 4], ['a_sd', 1]])
const POSE = `uniform float u_t,u_mix,u_sel,u_pull,u_spread;uniform int u_a,u_b;uniform vec3 u_off,u_sp;uniform float u_ss,u_flow,u_dm;attribute float a_id;attribute vec4 a_r;attribute vec2 a_y;
struct Po{vec3 c,X,Y;float s,a,m;};
Po pose(int k){Po o;vec4 r=a_r;o.m=0.;
 if(k==0){o.c=u_off+vec3((r.x-.5)*16.,3.+r.y*3.,(r.z-.5)*8.);o.X=vec3(1.,0.,0.);o.Y=vec3(0.,0.,-1.);o.s=.05;o.a=0.;}
 else if(k==1){float a=r.y*6.2832+u_t*(.09+.12*r.z),d=46.+172.*sqrt(r.w);o.c=vec3(cos(a)*d,14.+158.*r.x+7.*sin(u_t*.6+r.y*20.),sin(a)*d*.8);float w=a+u_t*.5*(r.z-.3),p=sin(u_t*.8+r.w*30.)*1.1;o.X=vec3(cos(w),0.,-sin(w));o.Y=vec3(sin(w)*sin(p),cos(p),cos(w)*sin(p));o.s=1.25;o.a=.95;}
 else if(k==2){float q=mod(a_id,36.),w=floor(a_id/36.),x=(q-17.5)*9.6*u_spread;o.c=vec3(x,52.+w*13.2,x*x/430.-30.);o.X=normalize(vec3(1.,0.,x/215.));o.Y=vec3(0.,1.,0.);o.s=1.;o.a=.85;}
 else if(k==3){float q=a_id<190.?0.:(a_id<290.?1.:2.),l=a_id-(q<.5?0.:(q<1.5?190.:290.)),w=(r.x-.5)*.14;o.c=vec3((q-1.)*50.+(r.y-.5)*1.4,.4+l*.62,(r.z-.5)*1.4);o.X=vec3(cos(w),0.,sin(w));o.Y=vec3(sin(w),0.,-cos(w));o.s=2.7;o.a=.42;float h=(a_id==${PL3[0]}.||a_id==${PL3[1]}.||a_id==${PL3[2]}.)?u_pull:0.;o.c.z+=h*13.;o.a+=h*.6;}
 else if(k==5){float c=floor(a_id/8.),w=mod(a_id,4.),z=floor(mod(a_id,8.)/4.),u=fract(c/54.+u_flow),q=1.-smoothstep(.1,.42,u),g=smoothstep(.34,.43,u)*(1.-smoothstep(.57,.68,u)),fd=smoothstep(0.,.07,u)*(1.-smoothstep(.93,1.,u));
  o.c=vec3(${F.x}.+(u-.5)*640.,43.8+w*18.,${F.z}.+(z-.5)*7.)+q*vec3((r.y-.5)*80.,(r.z-.5)*130.,(r.w-.5)*130.);o.c.y=max(o.c.y,7.);float n=q*(r.x*6.2832+u_t*.5),p=q*sin(u_t*.7+r.w*30.)*1.2;o.X=vec3(cos(n),0.,-sin(n));o.Y=vec3(sin(n)*sin(p),cos(p),cos(n)*sin(p));o.s=mix(1.02,.7,g);o.a=.95*fd;o.m=smoothstep(.55,.66,u)*step(mod(c,6.),.5);}
 else{float s=mod(a_y.y,2.)<.5?-1.:1.,q=floor(a_y.y/2.),l=mod(q,4.);o.c=vec3(s*(18.+l*9.4),5.4+floor(q/4.)*11.,70.-a_y.x*36.);o.X=vec3(1.,0.,0.);o.Y=vec3(0.,1.,0.);o.s=1.;o.a=.95;}
 return o;}
Po now(){Po a=pose(u_a),b=pose(u_b);float k=clamp(u_mix*1.7-a_r.x*.7,0.,1.);k=k*k*(3.-2.*k);Po o;float m=sin(k*3.14159);o.c=mix(a.c,b.c,k)+m*(a_r.yzw-vec3(.5,.2,.5))*vec3(70.,46.,70.);o.X=normalize(mix(a.X,b.X,k)+vec3(0.,0.,m*.5));vec3 y=mix(a.Y,b.Y,k)+vec3(0.,m*.4,m*.3);o.Y=normalize(y-o.X*dot(o.X,y));o.s=mix(a.s,b.s,k);o.a=mix(a.a,b.a,k);o.m=mix(a.m,b.m,k);
 if(a_id==${SEL}.){o.c=mix(o.c,u_sp,u_sel);o.s=mix(o.s,u_ss,u_sel);o.a=mix(o.a,1.2,u_sel);}else o.a*=1.-u_sel*u_dm;return o;}`
const PA = [['a_id', 1], ['a_r', 4], ['a_y', 2]]
const QL = prog(HEAD3 + BAND + POSE + `uniform float u_scan,u_al;uniform vec3 u_lamp,u_pn;attribute vec4 a_l;attribute vec2 a_s;attribute float a_k;varying vec4 v_c;varying float v_d;
void main(){Po o=now();vec3 A=o.c+(o.X*a_l.x+o.Y*a_l.y)*o.s,Q=o.c+(o.X*a_l.z+o.Y*a_l.w)*o.s;gl_Position=band(A,Q,a_s);float al=o.a*a_k,w=exp(-pow((o.c.x-u_scan)/20.,2.));al*=u_scan>-900.?.42+1.1*w:1.;vec3 c=u_pn;
 float hl=0.;if(a_id==${SEL}.&&abs(a_k-.52)<.01)hl=u_sel;if((a_id==${PL3[0]}.||a_id==${PL3[1]}.||a_id==${PL3[2]}.)&&u_b==3&&a_k>.95)hl=u_pull;c=mix(c,u_lamp,max(hl,o.m));al=mix(al,1.,hl);v_c=vec4(c,clamp(al,0.,1.)*u_al);v_d=distance(a_s.y<.5?A:Q,u_eye);}`, LFS, [['a_l', 4], ['a_s', 2], ['a_k', 1], ...PA])
const QF = prog(HEAD3 + POSE + `attribute vec2 a_l;varying float v_d,v_a;void main(){Po o=now();vec3 A=o.c+(o.X*a_l.x+o.Y*a_l.y)*o.s;v_a=a_id==${SEL}.?1.+u_sel*.6:1.;v_d=distance(A,u_eye);gl_Position=u_m*vec4(A,1.);}`,
'precision highp float;varying float v_d,v_a;uniform vec3 u_ink;uniform vec2 u_fog;void main(){float f=smoothstep(u_fog.x,u_fog.y,v_d);gl_FragColor=vec4(mix(u_ink*(1.+.16*v_a),u_ink,f),1.);}', [['a_l', 2], ...PA])
const WLV = 'uniform float u_lv,u_sw,u_mir,u_k;uniform vec2 u_sz;float lv(float x){return clamp(u_lv*1.4-(x/u_sz.x+.5)*.4,0.,1.)*(u_sz.y+1.);}float beam(vec3 p){return exp(-pow((p.x-p.z*.6-u_sw)/64.,2.));}'
const WPL = WD && prog(HEAD3 + BAND + `uniform float u_mir;attribute vec3 a_p,a_q;attribute vec2 a_s;attribute float a_a;varying vec3 v_p;varying float v_a;
void main(){vec3 A=a_p,Q=a_q;v_p=a_s.y<.5?A:Q;v_a=a_a;A.y*=u_mir;Q.y*=u_mir;gl_Position=band(A,Q,a_s);}`, 'precision highp float;varying vec3 v_p;varying float v_a;uniform vec3 u_ln,u_lamp;' + WLV + `
void main(){float L=lv(v_p.x);if(v_p.y>L)discard;float e=L<u_sz.y?exp(-(L-v_p.y)/5.):0.;gl_FragColor=vec4(mix(u_ln,u_lamp,e),v_a*(.62+.38*beam(v_p)+e)*u_k*(u_mir<0.?.3*exp(-v_p.y/30.):1.));}`, [['a_p', 3], ['a_q', 3], ['a_s', 2], ['a_a', 1]])
const WPF = WD && prog(HEAD3 + 'uniform float u_mir;attribute vec3 a_p,a_n;varying vec3 v_p,v_n;void main(){v_p=a_p;v_n=a_n;vec3 A=a_p;A.y*=u_mir;gl_Position=u_m*vec4(A,1.);}', `#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 v_p,v_n;uniform vec3 u_ink,u_wn,u_ln,u_lamp;` + WLV + `
void main(){float L=lv(v_p.x);if(v_p.y>L)discard;vec3 n=normalize(v_n);float fr=step(.5,n.z),up=smoothstep(.5,.95,n.y),y=v_p.y/u_sz.y,b=beam(v_p);
float bk=smoothstep(21.,-19.,v_p.z)*(1.-fr),sh=fr>.5?.04+.2*y*y:.06+.62*max(0.,dot(n,normalize(vec3(-.6,.8,0.))));sh*=1.-.86*bk;
float g=v_p.y/6.25,w=fwidth(g),d=.5-abs(fract(g)-.5),o=(1.-smoothstep(.35,1.15,d/max(w,1e-4)))*(1.-up)*(1.-smoothstep(.2,.5,w));
vec3 c=mix(u_ink,u_wn,sh+b*(fr>.5?.2:.12));c=mix(c,u_ln,o*(fr>.5?.2+.12*y+.6*b:.12*(1.-bk)));
float e=L<u_sz.y?exp(-(L-v_p.y)/7.):0.;c=mix(c,u_lamp,e*.75);gl_FragColor=vec4(mix(u_ink,c,u_k*(u_mir<0.?.3*exp(-v_p.y/30.):1.)),1.);}`, [['a_p', 3], ['a_n', 3]])
const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b }
const bWL = WD && buf(WL), bWF = WD && buf(WFC), nWL = WL.length / 9, nWF = WFC.length / 6
const bFL = nFL ? buf(FL) : 0, bFF = nFF ? buf(FFC) : 0, bFM = nFM ? buf(FM) : 0
const bL = buf(LN), bF = buf(FC), bR = buf(RD), bQ = buf(PLN), bP = buf(PFC), nL = LN.length / 16, nF = FC.length / 10, nR = RD.length / 16, nQ = PLN.length / 14, nP = PFC.length / 9
const bind = (b, P) => { gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (let i = 0; i < 8; i++) i < P.at.length ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i); P.at.forEach((a, i) => { gl.vertexAttribPointer(i, a[1], gl.FLOAT, false, P.n * 4, o * 4); o += a[1] }) }
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o }
gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)


/* ---------- 장면: 섹션마다 data-sc 로 고른다. 쪽마다 쓰는 장면만 고르면 된다 ---------- */
const PRE = {
  hero: [0, 1, 1, 0, 0], hname: [0, 0, 0, 0, 0], hthree: [0, 0, 0, 0, 0], bldg: [1, 1, 1, 0, 0], docs: [0, 1, .85, 0, 1], find: [0, 1, .3, 0, 2], check: [0, 0, .5, 0, 3],
  piles: [0, 0, .3, 0, 3], year: [0, 0, 0, 1, 4], link: [1, 1, .85, 0, 5], jc: [.16, 1, 1, 0, 0], jch: [.16, 1, 1, 0, 0], end: [0, 1, 1, 0, 0],
} /* [열림, 솟음, 단지, 길, 서류 모양] */
/* 폰: 첫 화면 그림을 머리줄과 글 사이 빈자리에 맞춘다. 그림 가로·세로 크기 → [거리, 세로 밀기] */
const HX = { top: 380, h: 780 }, TX0 = $('.sec .tx'); const isM = typeof MORE !== 'undefined' && !!MORE[FRONT]; if (FRONT3 || isM || FRONT === 'hname') { const ro = new ResizeObserver(() => { HX.top = TX0.offsetTop; HX.h = TX0.offsetParent.offsetHeight }); ro.observe(TX0); ro.observe(TX0.offsetParent) }
const fit = (w, h, a) => { const room = Math.max(110, HX.top - 60); return [Math.max(w / (.4987 * a * .9), h * HX.h / (.4987 * room * .9)), 1 - 2 * (60 + room / 2) / HX.h] }
const MR = isM ? MORE[FRONT]({ gl, prog, buf, bind, HEAD3, BAND, TALL, fit }) : null; if (MR) PRE[FRONT] = [0, 0, 0, 0, 0]
/* [가운데 x,y,z, 거리, 내려보는 각, 도는 각, 화면 가로 밀기, 세로 밀기] h: 그 장면 안에서 내린 만큼 */
const CAM = {
  hero: (m, k) => (m ? [0, 16, 0, 1180, 34, -36, 0, .34] : [0, 14, 0, 700 * k, 30, -34, .33, .02]),
  hname: (m, k, h, a) => (m ? (([d, y]) => [0, 104, 0, d, 7, -14 + h * 10, 0, y])(TALL ? fit(436, 262, a) : fit(860, 300, a)) : [0, 42, 0, 816 * k, 7, -17 + h * 12, .055, -.37]),
  hthree: (m, k, h, a) => (m ? (([d, y]) => [0, 22, 20, d, 26, -10, 0, y])(TALL ? fit(470, 290, a) : fit(760, 320, a)) : [0, 40, 0, 930 * k, 19, -15, 0, -.32]),
  bldg: (m, k, h) => (m ? [F.x, 66, F.z, 620, 20, -34 + h * 26, 0, .36] : [F.x + 8, 57, F.z, 392 * k, 19, -36 + h * 26, .36, 0]),
  docs: (m, k, h) => (m ? [0, 70, 0, 1250, 16, 6 + h * 30, 0, .34] : [0, 72, 0, 640 * k, 15, 4 + h * 30, -.24, 0]),
  find: (m, k, h, a) => (m ? [0, 124, 0, 500, 1, 0, 0, .36] : [0, 121, 0, 370 * Math.max(1, 1.7 / a), 1, -3 + h * 6, 0, .3]),
  check: (m, k, h) => (m ? [0, 50, 0, 760, 22, -30 + h * 24, 0, .36] : [0, 52, 0, 370 * k, 21, -34 + h * 24, .34, 0]),
  piles: (m, k, h) => (m ? [0, 56, 0, 860, 18, -12 + h * 24, 0, .3] : [0, 56, 0, 430 * k, 17, -14 + h * 28, .1, .2]),
  year: (m, k, h) => { const z = 40 - h * 1010; return m ? [0, 24, z, 170, 12, 0, 0, -.16] : [0, 26, z, 150, 11, 0, 0, -.3] },
  jc: (m, k, h) => (m ? [F.x, 26, F.z, 560, 20, 28 - h * 16, 0, .36] : [F.x - 6, 26, F.z, 300 * k, 18, 34 - h * 18, -.32, 0]),
  jch: (m, k, h) => (m ? [F.x, 30, F.z, 640, 22, 30, 0, .4] : [F.x - 4, 40, F.z, 400 * k, 19, 30 - h * 12, .36, .02]),
  link: (m, k, h) => (m ? [F.x, 62, F.z, 960, 9, -10 + h * 20, 0, .24] : [F.x, 62, F.z, 520 * k, 9, -12 + h * 24, 0, -.02]),
  end: (m, k) => (m ? [0, 10, 0, 1180, 30, 44, 0, -.42] : [0, 10, 0, 640 * k, 24, 40, 0, -.3]),
}
if (MR) CAM[FRONT] = MR.cam
const secs = $$('.sec'), SC = secs.map((s) => s.dataset.sc), LAST = secs.length - 1, role = (n) => SC.indexOf(n)
const RO = { bldg: role('bldg'), find: role('find'), check: role('check'), year: role('year'), jc: role('jc'), link: role('link') }, word = (n, at, d) => { const s = secs[role(n)]; return ((s && s.dataset[at]) || d).split('|') }
const WC = word('check', 'tag', '법령과 지침|우리 단지 관리규약|우리 단지 서류')
const col = (q) => SC.map((n) => PRE[n][q]), OPEN = col(0), RISE = col(1), CITY = col(2), ROAD = col(3), SHAPE = col(4)
const cam = (i, h) => { const a = innerWidth / innerHeight; return CAM[SC[i]](a < 1, Math.max(1, 1.9 / a), h, a) }
const inner = secs.map((s) => s.firstElementChild), scrim = secs.map((s) => { const d = document.createElement('div'); d.className = 'scrim ' + s.className.replace('sec', ''); document.body.append(d); return d })
/* data-h: 그 장면에 닿을 때 이미 나아가 있는 정도. 사이에 밝은 구간(.lt)이 끼면 그 뒤에 가려진 동안 장면을 바꾼다 */
const H0 = secs.map((x) => +x.dataset.h || 0), LTB = secs.map((x, i) => { for (let n = x.nextElementSibling; n && n !== secs[i + 1]; n = n.nextElementSibling) if (n.classList.contains('lt')) return i < LAST; return false })
let EDGE = [0, 9]
const where = () => {
  const vh = innerHeight, end = (i) => secs[i].offsetTop + secs[i].offsetHeight - vh
  LTB.forEach((q, i) => { if (!q) return; const m = (end(i) + secs[i + 1].offsetTop) / 2; if (scr.v * vh < m !== scrollY < m) scr.v = scr.raw })
  const y = scr.v * vh
  for (let i = LAST; i >= 0; i--) { const a = secs[i].offsetTop, b = end(i), long = b > a + 2; if (y < a && i) continue
    if (y <= b || i === LAST) { EDGE = [0, 9]; return [i, 0, long && !H0[i] ? clamp((y - a) / (b - a)) : H0[i]] }
    const n = secs[i + 1].offsetTop; EDGE = [(y - b) / vh, (n - y) / vh]; let f = clamp((y - b) / (n - b)); if (LTB[i]) { const A = b + vh, B = n - vh; f = B - A < 2 ? +(y >= (A + B) / 2) : clamp((y - A) / (B - A)) }
    return [i, f, long && !H0[i] ? 1 : H0[i]] }
  return [0, 0, 0] }

/* 이름표: [장면, 자리, 글, 작은 글, dx, dy, 종류] */
const G = Array.from({ length: NG }, () => [0, 0, 0, 1]), at = (g, x, y, z) => () => { const o = G[g]; return [x + o[0], (y > 0 ? y * o[3] : y) + o[1], z + o[2]] }
const TAGS = [
  ...[[at(16, F.x + 15, H + 6, F.z), '지붕 방수', '15년마다 전면 수리', 60, -34], [at(17, F.x + 3.5, 40, F.z - 1), '승강기', '와이어로프 5년, 기계장치 15년', 64, -40], [at(13, F.x + 27, 26, F.z + 7), '외부 페인트칠', '8년마다 전면 도장', 66, 60], [at(19, F.x + 24, -8, F.z + 4), '급수펌프와 급수관', '펌프 10년, 급수관 15년', 66, 54], [at(10, -20, 9, 72), '관리사무소', '이 모든 때를 챙기는 곳', -40, 70]].map((t) => [RO.bldg, ...t]),
  [RO.check, () => [-50, 190 * .62 + 2, 0], WC[0], '', 40, -46, 'st'], [RO.check, () => [0, 100 * .62 + 2, 0], WC[1], '', 40, -46, 'st'], [RO.check, () => [50, 142 * .62 + 2, 0], WC[2], '', 40, -46, 'st'],
  ...[3, 8, 13, 18, 23, 28, 33, 38].map((j) => [RO.year, () => [0, 0, ZY(j)], String(2027 + j), '', 0, 0, 'yr']),
].filter((t) => t[0] >= 0)
let SP = [62, 128, 150], SS = 6.4
let wasHid = false; const over = $('#over'), tagBox = $('#tags')
over.innerHTML = TAGS.map(() => '<g><polyline/><circle r="3.4"/></g>').join('') + '<polyline class="link" pathLength="1"/><polyline class="link" pathLength="1"/>'
const tagEl = TAGS.map((t) => { const d = document.createElement('div'); d.className = 'tag' + (t[6] === 'yr' ? ' yr' : ''); const b = document.createElement('b'); b.textContent = t[2]; d.append(b); if (t[3]) { const s = document.createElement('span'); s.textContent = t[3]; d.append(s) } tagBox.append(d); return d }), tagG = $$('g', over), links = $$('.link', over)

/* 물음 칸은 내린 만큼 적힌다 */
const QS = secs.map((s, k) => ({ s: k, e: s.querySelector('.ask span') })).filter((q) => q.e).map((q) => ({ ...q, x: q.e.textContent, n: -1 }))
const type = (q, p) => { const n = Math.round(clamp(p) * q.x.length); if (n !== q.n) { q.n = n; q.e.textContent = q.x.slice(0, n) } }
const NAV = $$('.top [data-ch]'), yrEl = $('#yr'); let navAt = -1
/* 첫 화면은 남색 바탕, 그 아래는 밝은 바탕. 첫 화면의 아래 끝이 둘의 경계다 */
const NIGHT = { ink: [.0784, .1098, .1804], ln: [.86, .91, 1], wn: [.62, .74, 1], pn: [1, 1, 1], lamp: [.2353, .7608, .6824] }, DAY = { ink: [.953, .965, .984], ln: [.17, .24, .40], wn: [.33, .45, .70], pn: [.15, .21, .35], lamp: [.04, .56, .49] }
const DAYW = { ...DAY, ln: [.09, .15, .30], wn: [.20, .33, .62] } /* 밝은 첫 화면의 글자 */
let TXF; const FD = PIN.find((o) => o.el.dataset.pin === 'find')
let TH = NIGHT; let mx = 0, my = 0, sel = 0, pull = 0
const FLB = (FRONT3 || (MR && MR.labels)) && ['과거', '현재', '미래'].map((t) => { const b = document.createElement('b'); b.className = 'f3 ' + ((MR && MR.cls) || ''); b.textContent = t; b.style.opacity = 0; secs[0].firstElementChild.append(b); return b })
const st = stage(cv, (s) => {
  const yb = secs[0].getBoundingClientRect().bottom, split = yb > 0 && yb < s.h; scrim.forEach((e, k) => { const c = !split || (!k && (WD || LTB[0])) ? '' : k ? `inset(${yb}px 0 0 0)` : `inset(0 0 calc(100% - ${yb}px) 0)`; if (e.c !== c) e.style.clipPath = e.c = c })
  scr.upd(s.dt, 6); const hid = !!(window.covered && covered()); if (hid !== wasHid) document.body.classList.toggle('cov', wasHid = hid); if (hid) return; const T = REDUCE ? 99 : s.t + (window.VT ? 9 : 0) /* 회사 소개에서 창이 커지며 넘어온 경우 건물이 선 채로 시작 */, small = s.w < 900, [i, f, h] = where(), j = Math.min(i + 1, LAST), e = smooth(map(f, .06, .94)), mix = (A) => lerp(A[i], A[j], e)
  const ca = cam(i, h), cb = f > 0 ? cam(j, H0[j]) : ca, c = ca.map((v, k) => lerp(v, cb[k], e)), only = (k) => (f > 0 ? (i === k ? 1 - e : j === k ? e : 0) : i === k ? 1 : 0)
  const intro = smooth(map(T, .4, 3.6)); if (i === 0) { c[3] *= lerp(1.5, 1, intro); c[4] = lerp(62, c[4], Math.max(intro, e)); c[5] += lerp(-40, 0, intro) }
  if ((WD || MR) && i === 0) { const q = 1 - Math.pow(1 - map(T, .1, 4.2), 4); c[3] = ca[3] * lerp(1.16, 1, q) * (1 - e) + cb[3] * e; c[4] = lerp(ca[4], cb[4], e); c[5] = lerp(ca[5] + lerp(-20, 0, q), cb[5], e) }
  mx = lerp(mx, mouse.x - .5, 1 - Math.exp(-3 * s.dt)); my = lerp(my, mouse.y - .5, 1 - Math.exp(-3 * s.dt)); const calm = 1 - only(RO.year) * .7 - only(RO.find) * .5
  c[5] += (mx * 10 + (REDUCE ? 0 : Math.sin(T * .16) * 2.4)) * calm; c[4] = clamp(c[4] - my * 5 * calm, 1, 88)
  /* 밝은 구간과 맞닿은 장면은 그림도 글과 함께 올라오고 올라간다(ride: 화면 몇 칸) */
  const sk = f > 0 && LTB[i] ? j : i, sr = secs[sk].getBoundingClientRect(), ride = LTB[sk] && sr.bottom < s.h ? (s.h - sr.bottom) / s.h : sk && LTB[sk - 1] && sr.top > 0 ? -sr.top / s.h : 0; c[7] += 2 * ride; if (WD && TALL && i === 0 && f > 0) c[7] -= 1.1 * Math.max(0, yb) / s.h
  scrim.forEach((e, k) => { const y = WD && !k ? yb - s.h : k === sk ? -ride * s.h : 0, t = y ? `translateY(${y}px)` : ''; if (e.t !== t) e.style.transform = e.t = t })
  const as = s.w / s.h, view = (c) => { const P = c[4] * D, Y = c[5] * D, cp = Math.cos(P), sp = Math.sin(P), cy = Math.cos(Y), sy = Math.sin(Y), back = [cp * sy, sp, cp * cy], up = [-sp * sy, cp, -sp * cy], right = [cy, 0, -sy], eye = [0, 1, 2].map((k) => c[k] + back[k] * c[3]), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const V = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1]), fv = 1 / Math.tan(14 * D), n = Math.max(4, c[3] * .05), fr = c[3] + 2600
  const M = mul(new Float32Array([fv / as, 0, 0, 0, 0, fv, 0, 0, -c[6], -c[7], (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0]), V)
  return { M, eye, up, right, back } }, VC = view(c), { M, eye, up, right } = VC
  const proj = (q) => { const o = [0, 1, 3].map((r) => M[r] * q[0] + M[4 + r] * q[1] + M[8 + r] * q[2] + M[12 + r]); return [(o[0] / o[2] * .5 + .5) * s.w, (.5 - o[1] / o[2] * .5) * s.h, o[2]] }
  const cw = WD && yb > 0 ? cam(0, 0) : null; if (cw) { const q = 1 - Math.pow(1 - map(T, .1, 4.2), 4); cw[3] *= lerp(1.16, 1, q); cw[4] = clamp(cw[4] - my * 5, 1, 88); cw[5] += lerp(-20, 0, q) + mx * 10 + (REDUCE ? 0 : Math.sin(T * .16) * 2.4); cw[7] += 2 * (1 - yb / s.h) }
  /* 동이 솟고, 한 동이 열리고, 차가 다닌다 */
  const op = smooth(mix(OPEN)) + .03 * Math.sin(T * .9) * SC.reduce((a, n, k) => a + (n === 'jc' || n === 'jch' ? only(k) : 0), 0), ri = mix(RISE), rise = (x) => Math.max(.001, smooth(clamp(ri * 1.5 - ((x + 200) / 400) * .5)) * eo(map(T, 1 + ((x + 200) / 400) * 1.1, 2.4 + ((x + 200) / 400) * 1.1)))
  const sink = 1 - only(RO.link); TW.forEach((t, k) => (G[k + 1] = [0, 0, 0, Math.max(.001, rise(t[0]) * sink)])); G[10] = [0, 0, 0, Math.max(.001, rise(-20) * sink)]; const rf = rise(F.x)
  for (let k = 0; k < 5; k++) G[11 + k] = [0, op * (30 + k * 8.4), 0, rf]; G[16] = [0, op * 74, 0, rf]; const cx = eio(clamp(op * 1.25 - .25)) * 46; G[17] = [cx, op * 34, 0, rf]; G[18] = [cx, op * 34 + (H - 5) * (.5 - .5 * Math.cos(T * .55)) * rf, 0, rf]; G[19] = [0, op * 24, 0, rf]
  const run = (v, o) => ((((T * v + o) % 372) + 372) % 372) - 186; G[20] = [run(16, 20), 0, 0, rf]; G[21] = [run(-13, 190), 0, 0, rf]; G[22] = [run(16, 240), 0, 0, rf]; G[23] = [0, 0, 0, Math.max(.001, rise(0) * sink)]
  /* 회사 첫 화면 그림: 내리면 가라앉으며 사라지고 단지가 솟는다 */
  const fa = (nFL || WD || MR) && i === 0 ? 1 - smooth(map(f, .05, .36)) : 0, lift = (q) => Math.max(.001, eo(map(T, .5 + q * .13, 1.9 + q * .13)) * fa), g2 = Array.from({ length: NG }, () => [0, 0, 0, 1])
  if (fa && !WD && !MR) { { const w = 3.2 + 1.2 * Math.sin(T * .7), o = eio(map(T, 2, 3.4)) * fa; g2[1] = g2[2] = [0, 0, 0, lift(0)]; for (let k = 0; k < 6; k++) g2[3 + k] = [0, (k + .3) * w * o, 0, lift(3)]; g2[9] = [0, 0, 0, lift(7)] } g2[23] = [0, 0, 0, lift(5)] }
  const ug2 = new Float32Array(g2.flat())
  if (FLB) FLB.forEach((e, k) => { const [x, y0] = proj(MR ? MR.pos(k) : FRONT3[k]), y = y0 - (k ? FLB.top : (FLB.top = e.offsetParent.getBoundingClientRect().top)); e.style.transform = `translate(${MR && MR.dx ? '0' : '-50%'},0) translate(${x}px,${y + (MR ? MR.dy : 16)}px)`; e.style.opacity = fa * map(T, 1.2 + k * .5, 1.7 + k * .5) })
  const ug = new Float32Array(G.flat()), city = (nFL || WD || MR) && i === 0 ? CITY[j] * smooth(WD ? map(f, .02, .5) : map(f, .3, .92)) : mix(CITY), fog = only(RO.year) > .5 ? [420, 980] : [c[3] * 1.2 + 200, c[3] * 1.6 + 700]
  /* 그 장면 안에서 내린 만큼: 물음이 적히고 → 서류를 훑고 → 한 장(세 장)이 나온다. 떠날 때는 제자리로 */
  const hk = (k) => (k < 0 ? 0 : i === k ? h : f > 0 && j === k ? H0[k] * map(f, .5, 1) : i > k ? 1 : 0), stay = (k) => (k < 0 ? 0 : i === k ? (f > 0 ? 1 - map(f, 0, .3) : 1) : f > 0 && j === k && H0[k] ? 1 : 0), pF = FD ? FD.v : 0, pC = hk(RO.check)
  QS.forEach((q) => type(q, REDUCE || H0[q.s] ? 1 : map(hk(q.s), .02, .26)))
  const scan = !REDUCE && only(RO.find) > .5 && pF > .3 && pF < .5 ? lerp(-200, 200, map(pF, .3, .5)) : -999
  sel = (REDUCE ? 1 : smooth(map(pF, .42, .56))) * (small ? 0 : stay(RO.find)); pull = (REDUCE ? 1 : smooth(map(pC, .3, .52))) * stay(RO.check)
  SP = small ? [0, 134, 120] : [Math.min(74, 40 * as), 123, 140]; SS = small ? 6.6 : 5
  /* 찾은 서류는 왼쪽 회의록 자리로 날아와 그대로 겹친다 */
  if (FD && !small && only(RO.find) > 0) { const e = FD.doc ||= $('.fdoc', FD.el), w = e.offsetWidth, hh = e.offsetHeight, nx = (e.offsetLeft + w / 2) / s.w * 2 - 1, ny = 1 - (e.offsetTop + hh / 2) / s.h * 2, dd = c[3] * .42, tn = Math.tan(14 * D), X = (nx - c[6]) * dd * as * tn, Y2 = (ny - c[7]) * dd * tn; SP = eye.map((v, k) => v - VC.back[k] * dd + right[k] * X + up[k] * Y2); SS = hh / s.h * 2 * dd * tn / 10 }
  gl.viewport(0, 0, cv.width, cv.height)
  const base = (P2, W = VC) => { const u = P2.u; gl.uniformMatrix4fv(u.u_m, false, W.M); gl.uniform3f(u.u_eye, ...W.eye); gl.uniform2f(u.u_fog, ...fog); if (u.u_px) gl.uniform2f(u.u_px, cv.width / 2, cv.height / 2); if (u.u_w) gl.uniform1f(u.u_w, .62 * s.dpr); if (u.u_ink) gl.uniform3f(u.u_ink, ...TH.ink); if (u.u_ln) gl.uniform3f(u.u_ln, ...TH.ln); if (u.u_wn) gl.uniform3f(u.u_wn, ...TH.wn); if (u.u_pn) gl.uniform3f(u.u_pn, ...TH.pn); if (u.u_g) gl.uniform4fv(u.u_g, ug); return u }
  const drawWord = (th) => { TH = th; const VW = view(cw); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1.5); const lvl = eio(map(T, .25, 2.7)), sw = REDUCE ? -9999 : -WD.w * .9 + ((Math.max(0, T - 2.2) * 150) % (WD.w * 2.4)), wu = (u, m) => { gl.uniform1f(u.u_mir, m); gl.uniform1f(u.u_lv, lvl); gl.uniform1f(u.u_sw, sw); gl.uniform1f(u.u_k, 1); gl.uniform2f(u.u_fog, cw[3] * 1.2 + 200, cw[3] * 1.6 + 700); gl.uniform2f(u.u_sz, WD.w, WD.h); if (u.u_lamp) gl.uniform3f(u.u_lamp, ...TH.lamp); if (u.u_w) gl.uniform1f(u.u_w, .7 * s.dpr) }
    for (const m of [-1, 1]) { bind(bWF, WPF); wu(base(WPF, VW), m); gl.drawArrays(gl.TRIANGLES, 0, nWF); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); bind(bWL, WPL); wu(base(WPL, VW), m); gl.drawArrays(gl.TRIANGLES, 0, nWL); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL) } }
  const paint = (th, over) => { TH = th; gl.clearColor(...TH.ink, 1); gl.clear(over ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  const sa = SHAPE[i], sb = f > 0 ? SHAPE[j] : sa, paper = sa || sb, pu = (u) => { gl.uniform1f(u.u_t, REDUCE ? 20 : T); gl.uniform1f(u.u_mix, f > 0 ? map(f, .04, .96) : 1); gl.uniform1i(u.u_a, sa); gl.uniform1i(u.u_b, sb); gl.uniform1f(u.u_sel, sel); gl.uniform1f(u.u_pull, pull); gl.uniform1f(u.u_spread, 1); gl.uniform3f(u.u_off, -20, 6, 66); gl.uniform3f(u.u_sp, ...SP); gl.uniform1f(u.u_ss, SS); gl.uniform1f(u.u_dm, TH === DAY ? .18 : .62); if (u.u_flow) gl.uniform1f(u.u_flow, REDUCE ? 0 : T * .03) }
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1.5); let u = (bind(bF, PF), base(PF)); gl.uniform1f(u.u_al, city); if (!(nFL || WD || MR) || i || city > .01) gl.drawArrays(gl.TRIANGLES, 0, nF)
  if (fa && MR) MR.draw({ T, TH, s, base, fa, f, h })
  if (fa && nFF) { bind(bFF, PF); u = base(PF); gl.uniform4fv(u.u_g, ug2); gl.uniform1f(u.u_al, fa); gl.drawArrays(gl.TRIANGLES, 0, nFF) }
  if (paper) { bind(bP, QF); pu(base(QF)); gl.drawArrays(gl.TRIANGLES, 0, nP) } gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false)
  bind(bL, PL); u = base(PL); gl.uniform3f(u.u_r, ...right); gl.uniform3f(u.u_up, ...up); gl.uniform1f(u.u_draw, REDUCE ? 9 : T * .5); gl.uniform1f(u.u_al, city); if (city > .01) gl.drawArrays(gl.TRIANGLES, 0, nL)
  if (fa && nFL) { gl.uniform4fv(u.u_g, ug2); gl.uniform1f(u.u_al, fa); bind(bFL, PL); gl.drawArrays(gl.TRIANGLES, 0, nFL); if (bFM) { gl.uniform3f(u.u_ln, ...TH.lamp); gl.uniform1f(u.u_w, 1.5 * s.dpr); bind(bFM, PL); gl.drawArrays(gl.TRIANGLES, 0, nFM); gl.uniform3f(u.u_ln, ...TH.ln); gl.uniform1f(u.u_w, .62 * s.dpr) } }
  const ro = mix(ROAD); if (ro > .01) { bind(bR, PL); gl.uniform4fv(u.u_g, new Float32Array(NG * 4).map((_, k) => (k % 4 === 3 ? 1 : 0))); gl.uniform1f(u.u_al, ro); gl.drawArrays(gl.TRIANGLES, 0, nR) }
  if (paper) { bind(bQ, QL); u = base(QL); pu(u); gl.uniform1f(u.u_scan, scan); gl.uniform1f(u.u_al, 1); gl.uniform3f(u.u_lamp, ...TH.lamp); gl.drawArrays(gl.TRIANGLES, 0, nQ) } gl.depthMask(true) }
  if (cw && LITE) { gl.clearColor(...DAY.ink, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); drawWord(DAYW); paint(DAY, 1) }
  else if (cw) { const cut = Math.min(cv.height, Math.round(yb * s.dpr)); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - cut, cv.width, cut); gl.clearColor(...NIGHT.ink, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); drawWord(NIGHT); if (cut < cv.height) { gl.scissor(0, 0, cv.width, cv.height - cut); paint(DAY) } gl.disable(gl.SCISSOR_TEST) }
  else if (LITE) paint(DAY); else if (yb >= s.h) paint(NIGHT); else if (yb <= 0) paint(DAY); else { const cut = Math.round(yb * s.dpr); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - cut, cv.width, cut); paint(NIGHT); gl.scissor(0, 0, cv.width, cv.height - cut); paint(DAY); gl.disable(gl.SCISSOR_TEST) }
  /* 머리줄: 지금 보는 곳에 밑줄 */
  const nc = +(secs[f > .6 ? j : i].dataset.nav || 0); if (nc !== navAt) { navAt = nc; NAV.forEach((a) => a.classList.toggle('now', +a.dataset.ch === nc)) }
  /* 글과 그 뒤의 어두운 막은 장면과 함께 나타나고 사라진다 */
  secs.forEach((_, k) => { const o = WD && !k ? (yb > 0 ? 1 : 0) : k === i ? 1 - (k ? map(f, .05, .4) : map(f, .04, .27)) : k === i + 1 ? (k === LAST && !LTB[i] ? map(f, .84, .98) : map(f, .58, .92)) : 0; if (scrim[k].o !== o) { scrim[k].o = o; scrim[k].style.opacity = (k === RO.find && FD ? TXF ||= $('.tx', inner[k]) : inner[k]).style.opacity = o; /* 자료 찾기의 채팅창과 서류는 흐려지지 않고 그대로 지나간다 */ if (k !== RO.find) inner[k].style.visibility = o ? '' : 'hidden' } })
  /* 이름표와 지시선 */
  const hit = (k) => (i === k && EDGE[0] < .12) || (f > 0 && j === k && EDGE[1] < .1)
  TAGS.forEach((t, k) => { const z = t[6]; let on = hit(t[0]) && (z !== 'sel' || sel > .9) && (z !== 'st' || pull > .6); if (!on && !tagEl[k].classList.contains('show')) return
    const [x, y, w] = proj(z === 'sel' ? (small ? [SP[0] - 2.4 * SS, SP[1] - 5 * SS, SP[2]] : [SP[0] - 3.5 * SS, SP[1] + SS, SP[2]]) : t[1]()), bw = tagEl[k].offsetWidth, bh = tagEl[k].offsetHeight, kf = small ? .45 : Math.min(1.15, s.h / 900)
    if (z === 'yr') { on = on && w > 70 && w < 420; const sc = clamp(210 / w, .6, 1.9); tagEl[k].classList.toggle('show', on); tagEl[k].style.transform = `translate(${x - bw / 2}px,${y - bh / 2 - 13 * sc}px) scale(${sc})`; return }
    if (small && z === 'sel' && RO.find >= 0 && secs[RO.find].dataset.tag) on = false; if (small && t[0] === RO.bldg && (k % 2 || k > 3)) on = false; const dx = small && z === 'sel' ? 40 : t[4], dy = small && z === 'sel' ? 56 : t[5]; tagEl[k].classList.toggle('show', on); tagG[k].classList.toggle('show', on)
    const dir = dx < 0 ? -1 : 1, ex = clamp(x + dx * kf, dir < 0 ? bw + 14 : 12, dir < 0 ? s.w - 12 : s.w - bw - 16), ey = clamp(y + dy * kf, 84, s.h - bh - 16)
    tagG[k].firstChild.setAttribute('points', `${x},${y} ${ex},${ey} ${ex + dir * (bw + 4)},${ey}`); tagG[k].lastChild.setAttribute('cx', x); tagG[k].lastChild.setAttribute('cy', y); tagEl[k].style.transform = `translate(${dir < 0 ? ex - bw - 2 : ex + 2}px,${ey + 4}px)` })
  /* 서류 더미를 잇는 선은 장충 AI 쪽(법·규약·서류 대조)에서만. 회사 소개의 과거 장면은 모으기만 한다 */ const lp = RO.check < 0 || secs[RO.check].dataset.tag ? 0 : REDUCE ? (pull > .5 ? 1 : 0) : map(pC, .56, .8) * stay(RO.check), LP = PL3.map((id, q) => proj([(q - 1) * 50, .4 + (id - [0, 190, 290][q]) * .62, 27])); links.forEach((l, q) => { l.style.strokeDashoffset = 1 - lp; const a = LP[q], b = LP[q + 1], mxx = (a[0] + b[0]) / 2; l.setAttribute('points', `${a[0]},${a[1]} ${mxx},${a[1]} ${mxx},${b[1]} ${b[0]},${b[1]}`); l.style.opacity = hit(RO.check) ? 1 : 0 })
  if (yrEl && only(RO.year) > .3) yrEl.textContent = 2027 + Math.round(clamp((i === RO.year ? h : i > RO.year ? 1 : 0) * 39, 0, 39))
}, { gl: true })

}
