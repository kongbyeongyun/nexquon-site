(()=>{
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
/* 첫 화면: 단지가 솟고 → 오른쪽으로 비켜서고 → 그 위에 문구가 뜬다(문구는 jc.css 의 up). 이 화면만 움직이고 아래는 보통 페이지 */
const cv = $('#gl'), hero = cv.parentNode, gl = cv.getContext('webgl', { antialias: true, alpha: false, failIfMajorPerformanceCaveat: true })
if (!gl) hero.classList.add('nogl'); else {
const INK = [.0784, .2667, .2275], LNC = [.88, .96, .93], WNC = [.52, .78, .70]
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }
const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((a, i) => gl.bindAttribLocation(p, i, a[0])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n) } return { p, u, at, n: at.reduce((a, b) => a + b[1], 0) } }
const HEAD3 = 'precision highp float;uniform mat4 u_m;uniform vec3 u_eye;uniform vec2 u_px;uniform float u_w;'
const BAND = 'vec4 band(vec3 A,vec3 Q,vec2 s){A+=normalize(u_eye-A)*.4;Q+=normalize(u_eye-Q)*.4;vec4 a=u_m*vec4(A,1.),b=u_m*vec4(Q,1.);float nw=1.;if(a.w<nw&&b.w>nw)a=mix(a,b,(nw-a.w)/(b.w-a.w));else if(b.w<nw&&a.w>nw)b=mix(b,a,(nw-b.w)/(a.w-b.w));vec2 sa=a.xy/a.w*u_px,sb=b.xy/b.w*u_px,d=sb-sa;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 c=s.y<.5?a:b;c.xy+=vec2(-d.y,d.x)*s.x*u_w/u_px*c.w;return c;}'
const LFS = 'precision highp float;varying vec4 v_c;varying float v_d;uniform vec2 u_fog;void main(){float f=smoothstep(u_fog.x,u_fog.y,v_d);gl_FragColor=vec4(v_c.rgb,v_c.a*(1.-f));}'
const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b }
const bind = (b, P) => { gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (let i = 0; i < 8; i++) i < P.at.length ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i); P.at.forEach((a, i) => { gl.vertexAttribPointer(i, a[1], gl.FLOAT, false, P.n * 4, o * 4); o += a[1] }) }
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o }
gl.getExtension('OES_standard_derivatives')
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

gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
const bL = buf(LN), bF = buf(FC), nL = LN.length / 16, nF = FC.length / 10, G = Array.from({ length: NG }, () => [0, 0, 0, 1])
let W = 0, HH = 0, dpr = 1, t = REDUCE ? 99 : 0, last = performance.now(), vis = true, mx = 0, tx = 0
const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; HH = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr); if (REDUCE) draw() }
const draw = () => {
  const as = W / HH, m = W <= 900, k = Math.max(1, 1.8 / as), q = eio(map(t, .1, 2.3)), go = eio(map(t, 1.5, 2.7)), tk = t * 1.75
  /* [가운데 x,y,z, 거리, 내려보는 각, 도는 각, 가로 밀기, 세로 밀기] */
  const c = m ? [10, 20, 0, lerp(1240, 1000, q), lerp(52, 27, q), lerp(-8, 30, q), 0, lerp(-.02, -.64, go)] : [6, 26, 0, lerp(900, 600 * k, q), lerp(56, 23, q), lerp(-12, 30, q), lerp(0, .37, go), lerp(-.02, -.06, go)]
  if (!REDUCE) { c[5] += mx * 7 * go + Math.sin(t * .16) * 2 * go }
  const P = c[4] * D, Y = c[5] * D, cp = Math.cos(P), sp = Math.sin(P), cy = Math.cos(Y), sy = Math.sin(Y), back = [cp * sy, sp, cp * cy], up = [-sp * sy, cp, -sp * cy], right = [cy, 0, -sy], eye = [0, 1, 2].map((i) => c[i] + back[i] * c[3]), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const V = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1]), fv = 1 / Math.tan(14 * D), n = c[3] * .05, fr = c[3] + 2600
  const M = mul(new Float32Array([fv / as, 0, 0, 0, 0, fv, 0, 0, -c[6], -c[7], (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0]), V)
  const rise = (x) => Math.max(.001, eo(map(tk, .7 + ((x + 200) / 400) * 1.1, 2.3 + ((x + 200) / 400) * 1.1)))
  TW.forEach((w, i) => (G[i + 1] = [0, 0, 0, rise(w[0])])); G[10] = [0, 0, 0, rise(-20)]; const rf = rise(F.x); for (let i = 11; i < 20; i++) G[i] = [0, 0, 0, rf]
  const run = (v, o) => ((((t * v + o) % 372) + 372) % 372) - 186; G[20] = [run(16, 20), 0, 0, rf]; G[21] = [run(-13, 190), 0, 0, rf]; G[22] = [run(16, 240), 0, 0, rf]; G[23] = [0, 0, 0, rise(0)]
  const ug = new Float32Array(G.flat()), base = (p) => { const u = p.u; gl.uniformMatrix4fv(u.u_m, false, M); gl.uniform3f(u.u_eye, ...eye); gl.uniform2f(u.u_fog, c[3] * 1.2 + 200, c[3] * 1.6 + 700); if (u.u_px) gl.uniform2f(u.u_px, cv.width / 2, cv.height / 2); if (u.u_w) gl.uniform1f(u.u_w, .62 * dpr); if (u.u_ink) gl.uniform3f(u.u_ink, ...INK); if (u.u_ln) gl.uniform3f(u.u_ln, ...LNC); if (u.u_wn) gl.uniform3f(u.u_wn, ...WNC); gl.uniform4fv(u.u_g, ug); gl.uniform1f(u.u_al, 1); return u }
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...INK, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1.5); bind(bF, PF); base(PF); gl.drawArrays(gl.TRIANGLES, 0, nF); gl.disable(gl.POLYGON_OFFSET_FILL)
  gl.depthMask(false); bind(bL, PL); const u = base(PL); gl.uniform3f(u.u_r, ...right); gl.uniform3f(u.u_up, ...up); gl.uniform1f(u.u_draw, REDUCE ? 9 : tk * .5); gl.drawArrays(gl.TRIANGLES, 0, nL); gl.depthMask(true)
}
cv.addEventListener('webglcontextlost', () => hero.classList.add('nogl')); fit(); addEventListener('resize', fit); addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - .5 }, { passive: true })
new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(cv)
/* 느린 PC: 처음 열 장을 그리는 데 1초 반이 넘으면 움직임을 멈추고 그림으로 바꾼다 */
let cnt = 0, from = 0, off = false
const loop = (n) => { if (off) return; requestAnimationFrame(loop); const dt = clamp((n - last) / 1000, 0, .3); last = n; if (!document.hidden && cnt < 12 && ++cnt > 1) { if (cnt === 2) from = n; if (cnt === 12 && n - from > 1500) { off = true; hero.classList.add('nogl'); return } } if (!vis || document.hidden) return; t += dt; mx = lerp(mx, tx, 1 - Math.exp(-3 * dt)); draw() }
if (REDUCE) draw(); else requestAnimationFrame(loop)
}

})()