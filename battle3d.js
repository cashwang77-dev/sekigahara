/* ================= v16 立體戰場（2026-12-19）=================
   把平面六角地圖換成 Three.js 立體戰場：起伏地形、足輕方陣、旗指物、霧與日照、合戰運鏡。
   規則完全沿用 index.html（units／state／onHex…），這裡只負責「看」與「點」。
   ?b3=0 關閉；畫面右下角 2D／3D 可切換；WebGL 失敗自動退回平面地圖。 */
(() => {
'use strict';
if (AUTO || !window.THREE || /[?&]b3=0/.test(location.search)) return;
if (LANG === 'en') Object.assign(I18N, {
  '平面': '2D', '立體': '3D', '運鏡': 'Cinema', '切換平面地圖／立體戰場': 'Switch flat map / 3D battlefield', '左轉': 'Rotate left', '右轉': 'Rotate right',
  '合戰運鏡：': 'Battle camera: ', '開': 'On', '關': 'Off',
  '拖曳移動・滾輪縮放・右鍵拖曳旋轉': 'Drag to move · wheel to zoom · right-drag to rotate',
  '單指移動・雙指縮放與旋轉': 'One finger to move · two fingers to zoom and rotate',
});
const T3 = THREE, K = .1, HX = S * K, TOUCH = matchMedia('(pointer:coarse)').matches, LOW = TOUCH || /[?&]low=1/.test(location.search);
const $ = id => document.getElementById(id), MW = document.querySelector('.mapwrap');
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const wx = x => (x - VW / 2) * K, wz = y => (y - VH / 2) * K;
const hexW = (c, r) => { const [x, y] = px(c, r); return [wx(x), wz(y)]; };
const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hs(i, j), hs(i + 1, j), u), lerp(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .15;

let on = ls('sekiB3') !== '0', cineOn = ls('sekiCine3') !== '0', ok = false, dead = false;
let gl, scene, cam, sun, hemi, sky, water, terrain, grp, cv, lab, root, raf = 0, dirty = true, builtKey = '', time = 0;
const U_TIME = { value: 0 }, U_WIND = { value: 1 };

/* ---------- 版面 ---------- */
const css = document.createElement('style'); css.textContent = `
.mapwrap.b3{padding:0!important;width:100%;height:100%;max-height:none!important;overflow:hidden;position:relative}
.mapwrap.b3>#map{display:none!important}
#b3{position:absolute;inset:0;z-index:0;isolation:isolate;display:none;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;overflow:hidden;background:#b9c3c4}
.b3>#b3{display:block}#b3.drag{cursor:grabbing}
#b3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#b3 .vig{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 130px 20px rgba(20,12,4,.5)}
#b3lab{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#b3lab>*{position:absolute;left:0;top:0;will-change:transform;white-space:nowrap}
.bu{pointer-events:auto;cursor:pointer;width:34px;margin:-44px 0 0 -17px;text-align:center;transition:opacity .25s;font-family:var(--brush)}
.bu .tk{position:relative;height:20px;background:var(--c);color:#fff;border:1px solid rgba(255,245,215,.75);border-radius:2px;font:700 13px/18px var(--brush);box-shadow:0 1px 4px rgba(0,0,0,.55);overflow:hidden}
.bu .tk img,.bu .tk svg{display:none}
.bu .br{height:3px;background:#2a2118;margin-top:1px;overflow:hidden;border-radius:1px}.bu .br i{display:block;height:100%}
.bu .nm{display:none;font:700 12px/1.25 var(--brush);color:#fff;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 6px #000;margin:2px -40px 0}
.bu .ic{position:absolute;right:-7px;top:-8px;min-width:15px;height:15px;border-radius:8px;background:#f6f0e1;color:#2a2118;font:900 10px/15px sans-serif;border:1px solid #2a2118}
.bu.cmd .tk{border:2px solid #e5b93c;line-height:16px}
.bu.sel .tk{box-shadow:0 0 0 2px #ffe08a,0 0 14px #ffd35a}.bu.tg .tk{box-shadow:0 0 0 2px #ff5a3c,0 0 12px #ff5a3c}
.bu.done{opacity:.55}.bu.hid{opacity:.65}.bu.waver .tk,.bu.out .tk{filter:saturate(.6)}
.near .bu{width:46px;margin:-72px 0 0 -23px}.near .bu .tk{height:46px;border-radius:50%;line-height:43px;font-size:19px;border-width:2px}
.near .bu .tk img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 8%}.near .bu .tk.f b{display:none}
.near .bu .nm{display:block}.near .bu .ic{right:-3px;top:-3px}.bu .wp{position:relative}
.bl{font-family:var(--brush);font-weight:700;color:#f7ecd2;text-shadow:0 0 4px #2a1a08,0 0 7px #2a1a08,0 1px 2px #000;letter-spacing:.16em;margin-left:-2em;opacity:.92}
.bl.big{font-size:17px}.bl.sm{font-size:12.5px;opacity:.8}.near .bl.sm{font-size:14px}
.bt{font:900 21px/1 var(--brush);margin:-72px 0 0 -60px;width:120px;text-align:center}
.bt i{display:block;font-style:normal;animation:btx 1.5s cubic-bezier(.2,.9,.3,1) both;-webkit-text-stroke:4px #fff8e6;paint-order:stroke fill}
@keyframes btx{0%{opacity:0;transform:translateY(22px) scale(.5)}14%{opacity:1;transform:translateY(-2px) scale(1.25)}28%{transform:translateY(-6px) scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-40px)}}
.bs{transform-origin:50% 100%}.bs span{position:absolute;bottom:60px;left:0;transform:translateX(-50%);background:#fffaf0;border:2px solid var(--c);color:var(--c);font:700 14px/1.35 var(--brush);padding:4px 11px;border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.4);animation:bsx 2.8s ease both}
.bs span:after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:var(--c)}
@keyframes bsx{0%{opacity:0;transform:translateX(-50%) translateY(8px)}8%{opacity:1;transform:translateX(-50%)}88%{opacity:1}100%{opacity:0}}
.b3bar{position:absolute;left:0;right:0;height:0;background:#0c0805;z-index:4;pointer-events:none;transition:height .45s cubic-bezier(.3,.8,.3,1)}.b3bar.t{top:0}.b3bar.b{bottom:0}.cine3 .b3bar{height:7%}
.b3hint{position:absolute;left:12px;bottom:12px;z-index:5;background:rgba(32,24,16,.84);color:#f6f0e1;font-size:13px;padding:7px 13px;border-left:3px solid var(--gold);pointer-events:none;animation:hdin .4s both}
.zoomui button.z3{font-size:12px}
@media(min-width:981px){.mapbox.b3on{align-items:stretch}}
@media(max-width:980px) and (orientation:portrait){.mapwrap.b3{height:58vh;height:58dvh}.bu{width:30px;margin-left:-15px}.bu .tk{font-size:12px}}
`; document.head.appendChild(css);

/* ---------- 幾何工具 ---------- */
function merge(parts) {   // [幾何, 顏色, 變換, 染色比例]
  const P = [], N = [], C = [], A = [], c = new T3.Color();
  for (const [g0, col, m, tint = 0] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal; c.set(col).convertSRGBToLinear();
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); A.push(tint); }
  }
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('aT', new T3.Float32BufferAttribute(A, 1)); return g;
}
const mx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T3.Matrix4().compose(new T3.Vector3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), new T3.Vector3(sx, sy, sz));
const bx = (w, h, d) => new T3.BoxGeometry(w, h, d), cy = (a, b, h, n = 6) => new T3.CylinderGeometry(a, b, h, n, 1), sp = (r, a = 7, b = 5) => new T3.SphereGeometry(r, a, b), cn = (r, h, n = 8) => new T3.ConeGeometry(r, h, n, 1);
function tintMat(extra) {   // 依 aT 決定「吃多少實例色」，盔甲染陣營色、皮膚與木桿維持原色
  const m = new T3.MeshLambertMaterial({ vertexColors: true, side: extra === 'cloth' ? T3.DoubleSide : T3.FrontSide });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U_TIME; s.uniforms.uW = U_WIND;
    s.vertexShader = 'attribute float aT;uniform float uT,uW;\n' + s.vertexShader.replace('#include <color_vertex>', `vColor=color;
#ifdef USE_INSTANCING_COLOR
 vColor=mix(color,instanceColor*(.55+.9*color.r),aT);
#endif`).replace('#include <begin_vertex>', `vec3 transformed=position;
#ifdef USE_INSTANCING
 ${extra === 'tree' ? 'float sw=sin(uT*1.4+instanceMatrix[3].x*.8+instanceMatrix[3].z)*.03*uW*max(0.,position.y);transformed.x+=sw;' : ''}
 ${extra === 'man' ? 'if(aT>.85&&position.y>.78){transformed.x+=sin(uT*6.+instanceMatrix[3].x*3.+position.y*5.)*.05*uW;}' : ''}
#endif`);
  };
  return m;
}
/* 士兵朝 +Z 方向；高約 .75 */
const GEO = {};
function makeGeo() {
  const skin = '#d9b48c', dark = '#2b2522', wood = '#6d4a2a', steel = '#cfd3d6', cloth = '#cbbfa6', W1 = '#ffffff';
  const man = (o = 0, ride) => [
    ...(ride ? [[bx(.09, .2, .1), cloth, mx(-.13, o + .16, .02, -.5)], [bx(.09, .2, .1), cloth, mx(.13, o + .16, .02, -.5)]]
      : [[bx(.085, .22, .1), cloth, mx(-.07, o + .11, 0)], [bx(.085, .22, .1), cloth, mx(.07, o + .11, 0)]]),
    [cy(.13, .18, .13, 7), W1, mx(0, o + .27, 0), .9], [cy(.125, .13, .2, 7), W1, mx(0, o + .41, 0), 1],
    [bx(.1, .1, .12), W1, mx(-.17, o + .46, 0, 0, 0, .25), .8], [bx(.1, .1, .12), W1, mx(.17, o + .46, 0, 0, 0, -.25), .8],
    [bx(.06, .06, .2), skin, mx(.16, o + .38, .1, .3)], [bx(.06, .06, .2), skin, mx(-.14, o + .38, .1, .3)],
    [sp(.085, 6, 5), skin, mx(0, o + .58, .01)]];
  const jin = o => [[cn(.17, .11, 9), '#4a4038', mx(0, o + .67, 0), .45]];
  const kab = o => [[sp(.105, 8, 5), dark, mx(0, o + .63, -.01)], [cy(.1, .16, .08, 8), '#3b332c', mx(0, o + .58, -.03)], [bx(.2, .1, .012), '#e2bb4e', mx(0, o + .74, .09)]];
  const flag = (o, h = .62) => [[cy(.011, .011, h + .28, 4), wood, mx(0, o + .68, -.13)], [bx(.2, h * .72, .012), W1, mx(.11, o + .68 + h * .23, -.13), 1]];
  GEO.foot = merge([...man(), ...jin(0), [cy(.014, .014, 1.7, 4), wood, mx(.19, .78, .16, .12)], [cn(.026, .16, 4), steel, mx(.19, 1.68, .27, .12)]]);
  GEO.flagman = merge([...man(), ...jin(0), ...flag(0)]);
  GEO.gun = merge([...man(), ...jin(0), [bx(.035, .045, .62), '#3b2a1c', mx(.09, .5, .3)], [cy(.014, .014, .6, 5), '#555', mx(.09, .53, .38, Math.PI / 2)]]);
  GEO.cav = merge([
    [new T3.SphereGeometry(.2, 8, 6), '#6b4527', mx(0, .46, 0, 0, 0, 0, .85, .95, 1.75)], [bx(.13, .36, .17), '#6b4527', mx(0, .68, .36, .65)], [bx(.11, .13, .3), '#5c3a20', mx(0, .83, .53, .5)], [bx(.03, .3, .1), '#241a12', mx(0, .76, .3, .65)],
    ...[[-.1, .24], [.1, .24], [-.1, -.24], [.1, -.24]].map(([x, z]) => [bx(.06, .38, .07), '#4b3019', mx(x, .19, z)]), [bx(.05, .3, .07), '#241a12', mx(0, .42, -.38, .35)],
    ...man(.5, 1), ...kab(.5), ...flag(.5, .7), [cy(.013, .013, 1.3, 4), wood, mx(.2, .95, .3, 1.15)], [cn(.026, .16, 4), steel, mx(.2, 1.23, .93, 1.15)]]);
  GEO.gen = merge([...man(0), ...kab(0), [bx(.3, .46, .03), W1, mx(0, .34, -.15, .12), 1], [cy(.02, .02, .3, 5), wood, mx(.18, .42, .22, 1.2)], [bx(.18, .16, .02), '#e2bb4e', mx(.18, .5, .38)]]);
  GEO.cannon = merge([[cy(.09, .13, 1.1, 9), '#3a3a3c', mx(0, .42, .1, Math.PI / 2 - .18)], [bx(.34, .2, .8), wood, mx(0, .22, -.05)], [cy(.2, .2, .07, 10), '#4c3320', mx(-.24, .2, .1, 0, 0, Math.PI / 2)], [cy(.2, .2, .07, 10), '#4c3320', mx(.24, .2, .1, 0, 0, Math.PI / 2)]]);
  GEO.pine = merge([[cy(.06, .09, .5, 5), '#5a4028', mx(0, .25, 0)], [cn(.62, .9, 7), '#3e5a35', mx(0, .8, 0), .85], [cn(.48, .8, 7), '#4a683d', mx(0, 1.25, 0), .85], [cn(.3, .65, 6), '#587848', mx(0, 1.7, 0), .85]]);
  GEO.leaf = merge([[cy(.06, .1, .7, 5), '#5a4028', mx(0, .35, 0)], [new T3.IcosahedronGeometry(.55, 0), '#dddddd', mx(0, 1.02, 0, .3, .4), 1], [new T3.IcosahedronGeometry(.4, 0), '#bbbbbb', mx(.34, .86, .12, .9, 0), 1], [new T3.IcosahedronGeometry(.36, 0), '#ffffff', mx(-.28, 1.2, -.1, .2, 1), 1]]);
  GEO.tuft = merge([0, 1, 2, 3, 4].map(i => [cn(.025, .42, 3), '#d9c489', mx(Math.cos(i * 1.26) * .07, .2, Math.sin(i * 1.26) * .07, Math.sin(i * 1.26) * .35, 0, -Math.cos(i * 1.26) * .35), .4]));
  GEO.rock = merge([[new T3.DodecahedronGeometry(.3, 0), '#8b8577', mx(0, .08, 0, 0, 0, 0, 1, .6, .85)]]);
  GEO.house = merge([[bx(1, .5, .72), '#c9b48c', mx(0, .25, 0)], [bx(.24, .34, .02), '#4a3524', mx(.12, .17, .365)], [bx(.3, .2, .02), '#e9dfc4', mx(-.25, .28, .365)], [cy(.01, .72, .55, 4), '#8d7443', mx(0, .74, 0, 0, Math.PI / 4, 0, 1.12, 1, .92)], [bx(.62, .07, .1), '#5f4c2b', mx(0, 1, 0)]]);
  GEO.fence = merge([...[-.8, -.27, .27, .8].map(x => [cy(.035, .045, .85, 5), '#7a5a35', mx(x, .4, 0, 0, 0, rnd(-.06, .06))]), [cy(.028, .028, 2, 5), '#8a6a42', mx(0, .55, .04, 0, 0, Math.PI / 2)], [cy(.028, .028, 2, 5), '#8a6a42', mx(0, .28, .04, 0, 0, Math.PI / 2)], [cy(.03, .02, 1, 5), '#6b4d2c', mx(-.5, .35, .25, -.8)], [cy(.03, .02, 1, 5), '#6b4d2c', mx(.5, .35, .25, -.8)]]);
  const roof = (y, w, d, h) => [[cy(w * .32, w * .72, h, 4), '#39454c', mx(0, y, 0, 0, Math.PI / 4, 0, 1, 1, d / w)]];
  GEO.keep = merge([[cy(1.35, 1.75, 1.1, 4), '#7f786b', mx(0, .5, 0, 0, Math.PI / 4)], [bx(1.75, .75, 1.5), '#f2ebda', mx(0, 1.4, 0)], ...roof(1.95, 2.4, 2.1, .5), [bx(1.25, .6, 1.1), '#f2ebda', mx(0, 2.4, 0)], ...roof(2.85, 1.85, 1.65, .45), [bx(.85, .5, .75), '#3b332c', mx(0, 3.2, 0)], ...roof(3.65, 1.4, 1.25, .5), [cn(.07, .3, 5), '#e2bb4e', mx(-.35, 3.95, 0)], [cn(.07, .3, 5), '#e2bb4e', mx(.35, 3.95, 0)]]);
  GEO.yagura = merge([[cy(.9, 1.15, .7, 4), '#7f786b', mx(0, .3, 0, 0, Math.PI / 4)], [bx(1.1, .6, .95), '#f2ebda', mx(0, .9, 0)], ...roof(1.38, 1.6, 1.4, .42), [bx(.16, .12, .02), '#2a2118', mx(-.25, .95, .48)], [bx(.16, .12, .02), '#2a2118', mx(.25, .95, .48)]]);
  GEO.wall = merge([[bx(2, .35, .34), '#7f786b', mx(0, .15, 0)], [bx(2, .42, .16), '#f2ebda', mx(0, .52, 0)], [bx(2.05, .09, .34), '#39454c', mx(0, .77, 0)]]);
}

/* ---------- 地形 ---------- */
const HT = { p: .12, v: .16, r: 0, f: .25, h: 1.55, m: 3.3, c: .95, w: -.75 };
const EX = 96, EZ = 76; let GS = .62, GNX, GNZ, HG;   // 高度網格
function nearHex(x, z) {
  const X = x / K + VW / 2, Y = z / K + VH / 2; let r = Math.round((Y - M - S) / (1.5 * S)), best = [0, 0], bd = 1e9;
  for (let rr = r - 1; rr <= r + 1; rr++) { const c0 = Math.round((X - M - SQ * S / 2) / (SQ * S) - .5 * (rr & 1)); for (let cc = c0 - 1; cc <= c0 + 1; cc++) { const [a, b] = px(cc, rr), d = (a - X) ** 2 + (b - Y) ** 2; if (d < bd) { bd = d; best = [cc, rr]; } } }
  return best;
}
const tAt = (c, r) => T[cl(r, 0, H - 1)][cl(c, 0, W - 1)];
const inB = (c, r) => c >= 0 && r >= 0 && c < W && r < H;
let segR = [], segD = [];
const seg = (lines, off) => lines.flatMap(l => { const p = l.map(([c, r]) => hexW(c, r)); return p.slice(1).map((q, i) => [p[i][0], p[i][1], q[0], q[1]]); });
function dSeg(list, x, z) { let b = 99; for (const [x1, z1, x2, z2] of list) { const dx = x2 - x1, dz = z2 - z1, t = cl(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - x1 - dx * t, z - z1 - dz * t); if (d < b) b = d; } return b; }
const weights = {};
function sampleW(x, z) {   // 附近六角格的權重混合
  const [c, r] = nearHex(x, z); for (const k in HT) weights[k] = 0; let tot = 0;
  for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 2; cc <= c + 2; cc++) { const [a, b] = hexW(cc, rr), d2 = (a - x) ** 2 + (b - z) ** 2, w = Math.exp(-d2 / 3.6); weights[tAt(cc, rr)] += w; tot += w; }
  for (const k in weights) weights[k] /= tot; return weights;
}
const hAt = (x, z) => { const fx = cl((x + EX) / GS, 0, GNX - 1.001), fz = cl((z + EZ) / GS, 0, GNZ - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * GNX + i;
  return (HG[o] * (1 - u) + HG[o + 1] * u) * (1 - v) + (HG[o + GNX] * (1 - u) + HG[o + GNX + 1] * u) * v; };
const inst = (geo, mat, list, cast, parent = grp) => {   // list: [Matrix4, color?]
  const m = new T3.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length; const c = new T3.Color();
  list.forEach(([M4, col], i) => { m.setMatrixAt(i, M4); m.setColorAt(i, c.set(col || '#fff').convertSRGBToLinear()); }); m.castShadow = cast && !LOW; m.frustumCulled = false; parent.add(m); return m;
};
function detailTex() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (Math.sin(x / n * 6.283 * 3 + Math.sin(y / n * 6.283 * 2) * 2) + Math.sin(y / n * 6.283 * 5 + Math.cos(x / n * 6.283 * 3))) * 7, v = 214 + k + Math.random() * 46 - 18, o = (y * n + x) * 4; im.data[o] = v; im.data[o + 1] = v; im.data[o + 2] = v - 6; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); g.strokeStyle = 'rgba(255,255,230,.22)'; for (let i = 0; i < 900; i++) { const x = Math.random() * n, y = Math.random() * n; g.strokeStyle = Math.random() < .5 ? 'rgba(255,255,220,.2)' : 'rgba(40,40,10,.16)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(3, 8)); g.stroke(); }
  const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(EX * 2 / 7, EZ * 2 / 7); t.anisotropy = 4; return t;
}
let TEXD, treeMat, manMat, clothMat, plainMat;
function buildTerrain() {
  if (grp) { scene.remove(grp); grp.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry && o.userData.own) o.geometry.dispose(); }); }
  grp = new T3.Group(); scene.add(grp);
  segR = seg(RIVERS); segD = seg(ROADS);
  RIVERS.forEach(rv => { for (const [a, b] of [[rv[0], rv[1]], [rv.at(-1), rv.at(-2)]]) if (b && (a[0] % (W - 1) === 0 || a[1] % (H - 1) === 0)) { const p = hexW(...a), q = hexW(...b), dx = p[0] - q[0], dz = p[1] - q[1]; segR.push([p[0], p[1], p[0] + dx * 12, p[1] + dz * 12]); } });   // 河流延伸到圖外
  GS = LOW ? .85 : .62; GNX = Math.floor(EX * 2 / GS) + 1; GNZ = Math.floor(EZ * 2 / GS) + 1; HG = new Float32Array(GNX * GNZ);
  const pos = new Float32Array(GNX * GNZ * 3), col = new Float32Array(GNX * GNZ * 3), uv = new Float32Array(GNX * GNZ * 2), C = new T3.Color(), tmp = new T3.Color();
  const lin = s => new T3.Color(s).convertSRGBToLinear(), CO = { g1: lin('#8f9553'), g2: lin('#b7a562'), g3: lin('#6f7f45'), fo: lin('#59653a'), mt: lin('#5c6b41'), rk: lin('#8a8473'), so: lin('#b09a70'), rd: lin('#cdb285'), sa: lin('#b9a981'), ri: lin('#d3b45e'), ri2: lin('#a98b4a'), bed: lin('#5b5c4a'), rg: lin('#6d7040'), st: lin('#a29a86') };
  const bxE = VW * K / 2, bzE = VH * K / 2;
  for (let j = 0, o = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++, o++) {
    const x = -EX + i * GS, z = -EZ + j * GS, w = sampleW(x, z), n = fbm(x * .22, z * .22), n2 = noise(x * .9, z * .9), [hc, hr] = nearHex(x, z);
    let h = 0; for (const k in HT) h += HT[k] * w[k];
    h += (n - .5) * (.35 + w.h * 1.1 + w.m * 3.2) + (n2 - .5) * (.05 + w.m * .55);
    const od = Math.max(Math.abs(x) - bxE, Math.abs(z) - bzE, 0), wet = w.w;
    if (od > 0) h += smooth(0, 22, od) * (3 + 13 * fbm(x * .07 + 5, z * .07)) * (1 - wet) * (z > 0 ? .55 : 1);
    const dr = dSeg(segR, x, z), dd = dSeg(segD, x, z);
    const carve = 1 - smooth(.35, 1.5, dr + (n2 - .5) * .4); h = lerp(h, -.62, carve);
    if (dd < 1) h = lerp(h, Math.max(.1, h - .06), 1 - dd);
    if (h < .06 && carve < .05 && wet < .25) h = .06;
    HG[o] = h;
    // 顏色
    C.copy(CO.g1).lerp(CO.g2, smooth(.35, .75, n)).lerp(CO.g3, smooth(.55, .9, n2) * .5);
    const pd = tAt(hc, hr) === 'p' && inB(hc, hr) && hs(hc * 3.1, hr * 5.7) < .3;
    if (pd && w.p > .5 && dd > .7 && dr > 1.5) { const a = .35, u = x * Math.cos(a) + z * Math.sin(a), v = -x * Math.sin(a) + z * Math.cos(a), fu = ((u / 1.7) % 1 + 1) % 1, fv = ((v / 1.25) % 1 + 1) % 1;   // 收割前的稻田
      if (fu < .1 || fv < .13) C.lerp(CO.rg, .85); else C.lerp(hs(Math.floor(u / 1.7), Math.floor(v / 1.25)) < .6 ? CO.ri : CO.ri2, .8); }
    C.lerp(CO.fo, cl(w.f * 1.25, 0, 1)).lerp(CO.mt, cl(w.h * .65 + w.m * 1.1, 0, 1)).lerp(CO.so, w.v * .8).lerp(CO.st, w.c * .9);
    if (od > 0) C.lerp(CO.mt, smooth(2, 12, od) * (1 - wet));
    C.lerp(CO.sa, 1 - smooth(.9, 2, dr)); C.lerp(CO.bed, 1 - smooth(.3, 1, dr)); C.lerp(CO.bed, wet * .9);
    if (dr > .9) C.lerp(CO.rd, (1 - smooth(.32, .62, dd + (n2 - .5) * .3)) * .95);
    C.multiplyScalar(.82 + n2 * .34);
    pos[o * 3] = x; pos[o * 3 + 1] = h; pos[o * 3 + 2] = z; col[o * 3] = C.r; col[o * 3 + 1] = C.g; col[o * 3 + 2] = C.b; uv[o * 2] = i / GNX; uv[o * 2 + 1] = j / GNZ;
  }
  // 陡坡露出岩石
  for (let j = 1; j < GNZ - 1; j++) for (let i = 1; i < GNX - 1; i++) { const o = j * GNX + i, s = Math.hypot(HG[o + 1] - HG[o - 1], HG[o + GNX] - HG[o - GNX]) / (2 * GS); if (s > .75) { const k = smooth(.75, 1.5, s) * .7; col[o * 3] = lerp(col[o * 3], CO.rk.r, k); col[o * 3 + 1] = lerp(col[o * 3 + 1], CO.rk.g, k); col[o * 3 + 2] = lerp(col[o * 3 + 2], CO.rk.b, k); } }
  const idx = new Uint32Array((GNX - 1) * (GNZ - 1) * 6); let q = 0;
  for (let j = 0; j < GNZ - 1; j++) for (let i = 0; i < GNX - 1; i++) { const a = j * GNX + i; idx[q++] = a; idx[q++] = a + GNX; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = a + GNX; idx[q++] = a + GNX + 1; }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setAttribute('color', new T3.BufferAttribute(col, 3)); g.setAttribute('uv', new T3.BufferAttribute(uv, 2)); g.setIndex(new T3.BufferAttribute(idx, 1)); g.computeVertexNormals();
  terrain = new T3.Mesh(g, new T3.MeshLambertMaterial({ vertexColors: true, map: TEXD })); terrain.receiveShadow = !LOW; terrain.userData.own = 1; grp.add(terrain);
  // 六角格線（貼地）
  const L = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const [x, z] = hexW(c, r); for (let e = 0; e < 3; e++) { const a0 = (e * 60 - 30) * Math.PI / 180, a1 = a0 + Math.PI / 3; for (let s = 0; s < 4; s++) for (const t of [s / 4, (s + 1) / 4]) { const X = x + HX * lerp(Math.cos(a0), Math.cos(a1), t), Z = z + HX * lerp(Math.sin(a0), Math.sin(a1), t); L.push(X, Math.max(hAt(X, Z), -.2) + .07, Z); } } }
  const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(L, 3)); const ln = new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: '#2d2410', transparent: true, opacity: .3, depthWrite: false })); ln.userData.own = 1; grp.add(ln);
  // 樹、草、石、屋
  const pine = [], leaf = [], tuft = [], rock = [], house = [], keep = [], yag = [], wall = [], mt = (x, z, s, sy = s, dy = 0) => mx(x, hAt(x, z) + dy, z, 0, rnd(0, 6.28), 0, s, sy, s), PC = ['#5b7a49', '#4d6b3f', '#668450', '#3f5d3a'], LC = ['#b5462c', '#d07a2c', '#d9a53a', '#9c3426', '#7f8a3c', '#c4652b'];
  const G = SCN[state && state.mode] && SCN[state.mode].goal, den = LOW ? .6 : 1;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const t = T[r][c], [x, z] = hexW(c, r), put = (n, r0, fn) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), d = rnd(r0, 2.35), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (dSeg(segR, X, Z) < 1.1 || dSeg(segD, X, Z) < .75) continue; fn(X, Z); } };
    if (t === 'f') { put(17 * den, 1.15, (X, Z) => (Math.random() < .74 ? pine : leaf).push([mt(X, Z, rnd(.75, 1.25)), null])); }
    if (t === 'm') put(13 * den, 1.45, (X, Z) => (Math.random() < .72 ? pine : leaf).push([mt(X, Z, rnd(.6, 1.05)), null]));
    if (t === 'h') put(5 * den, 1.6, (X, Z) => (Math.random() < .5 ? pine : leaf).push([mt(X, Z, rnd(.6, .95)), null]));
    if (t === 'v') for (let i = 0; i < 6; i++) { const a = i * 1.05 + hs(c, r), X = x + Math.cos(a) * 1.65, Z = z + Math.sin(a) * 1.55; if (dSeg(segD, X, Z) < .6 || dSeg(segR, X, Z) < 1.2) continue; house.push([mx(X, hAt(X, Z) - .03, Z, 0, -a + Math.PI / 2 + rnd(-.25, .25), 0, rnd(.62, .85)), '#fff']); }
    if ('ph'.includes(t)) put(7 * den, .3, (X, Z) => tuft.push([mt(X, Z, rnd(.8, 1.5)), '#e8d49a']));
    if ('mhr'.includes(t)) for (let i = 0; i < 2; i++) { const X = x + rnd(-2, 2), Z = z + rnd(-2, 2); rock.push([mt(X, Z, rnd(.4, 1.1)), '#fff']); }
    if (t === 'c') { const main = G && G[0] === c && G[1] === r; (main ? keep : yag).push([mx(x + (main ? 0 : .9), hAt(x, z) - .15, z - 1.05, 0, 0, 0, main ? 1.05 : .95), '#fff']);
      for (let e = 0; e < 6; e++) { const a = e * Math.PI / 3, [nc, nr] = nearHex(x + Math.cos(a) * 4.4, z + Math.sin(a) * 4.4); if (tAt(nc, nr) === 'c') continue; const X = x + Math.cos(a) * 2.15, Z = z + Math.sin(a) * 2.15; wall.push([mx(X, hAt(X, Z) - .05, Z, 0, -a + Math.PI / 2, 0, 1.15, 1, 1), '#fff']); } }
  }
  for (let i = 0; i < 1500 * den; i++) { const x = rnd(-EX + 4, EX - 4), z = rnd(-EZ + 4, EZ - 4), od = Math.max(Math.abs(x) - bxE, Math.abs(z) - bzE); if (od < 1.2 || hAt(x, z) < .3 || dSeg(segR, x, z) < 2) continue; (Math.random() < .75 ? pine : leaf).push([mt(x, z, rnd(.9, 1.7)), null]); }
  pine.forEach(p => p[1] = PC[Math.random() * 4 | 0]); leaf.forEach(p => p[1] = LC[Math.random() * 6 | 0]);
  inst(GEO.pine, treeMat, pine, 1); inst(GEO.leaf, treeMat, leaf, 1); inst(GEO.tuft, treeMat, tuft); inst(GEO.rock, plainMat, rock, 1); inst(GEO.house, plainMat, house, 1); inst(GEO.keep, plainMat, keep, 1); inst(GEO.yagura, plainMat, yag, 1); inst(GEO.wall, plainMat, wall, 1);
  grp.add(hl = new T3.Group(), fenceG = new T3.Group()); fenceKey = '';
  // 地名
  lab.querySelectorAll('.bl').forEach(e => e.remove()); places = LABELS.map(([t, c, r, big]) => { const e = document.createElement('div'); e.className = 'bl ' + (big ? 'big' : 'sm'); e.textContent = t; lab.appendChild(e); const [x, y] = px(0, 0), X = wx(x + c * SQ * S), Z = wz(y + r * 1.5 * S); return { e, x: X, z: Z, y: hAt(X, Z) + .6 }; });
}
let places = [], hl, fenceG, fenceKey = '';

/* ---------- 天空、光線、霧 ---------- */
const DAY = [   // [回合, 天頂, 地平線, 日光色, 日光強度, 環境強度, 霧密度, 太陽高度(度), 方位(0=東,180=西)]
  [1, '#7f93a3', '#c3cbcc', '#eef2f2', .8, 1.25, .0105, 22, 18], [3, '#7d98ad', '#ccd3d2', '#fbf3e0', .95, 1.1, .008, 30, 32], [5, '#5d93bf', '#d6dfdc', '#fff3da', 1.15, .72, .0032, 42, 55],
  [9, '#4a8ac2', '#cfdedd', '#fff8ea', 1.3, .7, .0022, 58, 95], [12, '#5987b0', '#e6d3ab', '#ffe3ae', 1.22, .64, .0028, 34, 138], [14, '#5d6e94', '#eba766', '#ffb668', 1.12, .55, .0038, 17, 158], [16, '#4a4a72', '#d96f42', '#ff8248', .95, .5, .0048, 9, 168]];
const DC = DAY.map(d => ({ t: d[0], a: new T3.Color(d[1]).convertSRGBToLinear(), b: new T3.Color(d[2]).convertSRGBToLinear(), s: new T3.Color(d[3]).convertSRGBToLinear(), n: d.slice(4) }));
const now = { a: new T3.Color(), b: new T3.Color(), s: new T3.Color(), n: [0, 0, 0, 0, 0] }, NP = [], fogS = []; let dayT = -1, fogA = 0;
function daylight(dt) {
  const want = cl(state ? state.turn : 1, 1, 16), k0 = dayT < 0 ? want : dayT + cl(want - dayT, -dt * .8, dt * .8); dayT = k0;
  let i = 0; while (i < DC.length - 2 && DC[i + 1].t < k0) i++; const A = DC[i], B = DC[i + 1], k = cl((k0 - A.t) / (B.t - A.t), 0, 1);
  now.a.copy(A.a).lerp(B.a, k); now.b.copy(A.b).lerp(B.b, k); now.s.copy(A.s).lerp(B.s, k); for (let j = 0; j < 5; j++) now.n[j] = lerp(A.n[j], B.n[j], k);
  const foggy = state && !state.over && fogNow(), wet = state && rainNow && rainNow(), tgt = foggy ? 1 : 0; fogA += cl(tgt - fogA, -dt * .5, dt * .5);
  if (wet) { now.b.lerp(GREY, .55); now.a.lerp(GREY, .6); now.n[0] *= .55; }
  const dens = foggy ? Math.max(now.n[2], .006) : Math.min(now.n[2], .0048) + (wet ? .004 : 0);
  scene.fog.density += (dens * 60 / Math.max(40, view.d) * (view.d > 60 ? 1 : .9) - scene.fog.density) * Math.min(1, dt * 2); scene.fog.color.copy(now.b);
  sky.material.uniforms.a.value.copy(now.a); sky.material.uniforms.b.value.copy(now.b); sky.material.uniforms.s.value.copy(now.s);
  const el = now.n[3] * Math.PI / 180, az = now.n[4] * Math.PI / 180; sun.position.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el) * .8 + .12).multiplyScalar(90); sky.material.uniforms.d.value.copy(sun.position).normalize();
  sun.color.copy(now.s); sun.intensity = now.n[0] * 1.25; hemi.intensity = now.n[1] * .85; hemi.color.copy(now.a).lerp(WHITE, .55);
  water.material.uniforms.c.value.copy(now.b).lerp(now.a, .4); water.material.uniforms.s.value.copy(now.s); water.material.uniforms.d.value.copy(sky.material.uniforms.d.value);
  fogS.forEach((s, j) => { s.material.opacity = fogA * s.userData.o; s.visible = fogA > .01; s.position.x += dt * s.userData.v * (1 + (1 - tgt) * 6); if (s.position.x > 62) s.position.x = -62; });
  U_WIND.value = !state ? 1 : state.turn <= 4 ? .6 : state.turn >= 12 ? 1.6 : 1;
}
const GREY = new T3.Color('#8b949a').convertSRGBToLinear(), WHITE = new T3.Color(1, 1, 1);

/* ---------- 粒子 ---------- */
const PN = LOW ? 700 : 1500, parts = []; let ptG, ptP, ptC, ptS;
function initParts() {
  ptG = new T3.BufferGeometry(); ptP = new Float32Array(PN * 3); ptC = new Float32Array(PN * 4); ptS = new Float32Array(PN);
  ptG.setAttribute('position', new T3.BufferAttribute(ptP, 3)); ptG.setAttribute('c', new T3.BufferAttribute(ptC, 4)); ptG.setAttribute('s', new T3.BufferAttribute(ptS, 1));
  const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 600 } }, vertexShader: 'attribute vec4 c;attribute float s;varying vec4 v;uniform float h;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(260.,s*h/max(1.,-p.z));gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec4 v;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a=smoothstep(1.,.15,r);if(a*v.a<.01)discard;gl_FragColor=vec4(v.rgb,v.a*a);}', blending: T3.NormalBlending });
  const p = new T3.Points(ptG, m); p.frustumCulled = false; p.renderOrder = 5; scene.add(p); scene.userData.pt = p;
}
function pt(x, y, z, o) { if (parts.length >= PN) parts.splice(0, 40); parts.push(Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, l: 1, t: 0, s0: .4, s1: 1.4, a: .7, r: .8, gr: .78, b: .72, dr: .96 }, o)); }
function stepParts(dt) {
  let n = 0; for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if ((p.w = (p.w || 0) - dt) > 0) continue; p.t += dt; if (p.t >= p.l) { parts[i] = parts.at(-1); parts.pop(); } }
  for (const p of parts) { if (p.w > 0) continue; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const d = Math.pow(p.dr, dt * 60); p.vx *= d; p.vz *= d; if (!p.g) p.vy *= d;
    const k = p.t / p.l; ptP[n * 3] = p.x; ptP[n * 3 + 1] = p.y; ptP[n * 3 + 2] = p.z; ptC[n * 4] = p.r; ptC[n * 4 + 1] = p.gr; ptC[n * 4 + 2] = p.b; ptC[n * 4 + 3] = p.a * (k < .12 ? k / .12 : 1 - (k - .12) / .88); ptS[n] = lerp(p.s0, p.s1, Math.sqrt(k)); n++; }
  ptG.setDrawRange(0, n); for (const a of ['position', 'c', 's']) ptG.attributes[a].needsUpdate = true;
}
const puff = (x, z, n, o = {}) => { const y = hAt(x, z); for (let i = 0; i < n; i++) pt(x + rnd(-1, 1), y + rnd(.3, .8), z + rnd(-1, 1), { vx: rnd(-.4, .9), vy: rnd(.3, .9), vz: rnd(-.4, .4), l: rnd(1.2, 2.4), s0: .5, s1: rnd(1.6, 2.8), a: .55, w: i * .04, ...o }); };
const dust = (x, z, n) => puff(x, z, n, { r: .55, gr: .45, b: .3, a: .4, s1: 1.7, l: .9 });
const spark = (x, y, z, n, sp1 = 4) => { for (let i = 0; i < n; i++) pt(x, y, z, { vx: rnd(-sp1, sp1), vy: rnd(1, sp1), vz: rnd(-sp1, sp1), g: 9, l: rnd(.25, .55), s0: .2, s1: .06, r: 1, gr: .82, b: .4, a: 1 }); };
const flash = (x, y, z, s = 1.2) => pt(x, y, z, { l: .14, s0: s, s1: s * 1.6, r: 1, gr: .86, b: .5, a: 1 });

/* ---------- 部隊 ---------- */
const V = new Map(), MAXM = LOW ? 900 : 1700, pools = {}; let corpses = [];
const SC = { E: '#3e62ad', W: '#b23a2f', v: '#a8935a', o: '#8f897b' };
const sideCol = u => u.state === 'waver' ? SC.v : u.state === 'out' ? SC.o : SC[u.side] || SC.v;
const uType = u => utype(u);
function initPools() {
  for (const [k, n] of [['foot', MAXM], ['flagman', 420], ['gun', MAXM], ['cav', 420], ['gen', 90], ['cannon', 24]]) { const m = new T3.InstancedMesh(GEO[k], manMat, n); m.instanceMatrix.setUsage(T3.DynamicDrawUsage); m.setColorAt(0, WHITE); m.instanceColor.setUsage(T3.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.castShadow = !LOW; scene.add(m); pools[k] = m; }
}
function form(st, i, n, cavl) {   // 陣形：本地座標（+z 為前方）
  const g = cavl ? .62 : .42;
  if (st === 'atk') { let r = 0, k = i; while (k > r) { k -= r + 1; r++; } const rows = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2); return [(k - r / 2) * g * 1.05, (rows / 2 - r) * g * 1.05]; }   // 魚鱗
  if (st === 'def') { const w = Math.ceil(n / 2.4), r = Math.floor(i / w), k = i % w - (w - 1) / 2, sp = Math.min(g, 4 / w); return [k * sp, .5 - r * g * 1.2 + Math.abs(k * sp) * .38]; }   // 鶴翼
  if (st === 'col') { const r = Math.floor(i / 3), k = i % 3 - 1; return [k * g, (n / 6 - r) * Math.min(g, 4.2 / (n / 3))]; }   // 長蛇
  const w = Math.max(3, Math.ceil(Math.sqrt(n * 1.7))), r = Math.floor(i / w), k = i % w - (w - 1) / 2; return [k * g, (n / w / 2 - r) * g * 1.15];
}
const menN = u => { const t = uType(u), b = cl(Math.sqrt(u.max) / 3.5, 8, LOW ? 30 : 46), f = cl(u.troops / u.max, 0, 1); return Math.max(2, Math.round(b * (t === 'cav' ? .48 : 1) * (t === 'cannon' ? .6 : 1) * (.25 + .75 * f))); };
function bannerTex(u, done) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 256; const g = c.getContext('2d'), t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; let im = null;
  const draw = () => { const col = sideCol(u); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 96, 256); g.fillStyle = col; g.fillRect(0, 0, 96, 22); g.fillRect(0, 206, 96, 50); g.fillRect(0, 0, 8, 256);
    if (im) g.drawImage(im, 12, 30, 76, 76); else { g.fillStyle = '#2a2118'; g.font = '700 44px serif'; g.textAlign = 'center'; g.fillText(u.short[0], 52, 84); }
    g.fillStyle = '#2a2118'; g.textAlign = 'center'; const nm = LANG === 'en' ? '' : u.name.slice(0, 2); g.font = '700 40px "Yuji Syuku","Noto Serif TC",serif'; [...nm].forEach((ch, i) => g.fillText(ch, 52, 148 + i * 44)); t.needsUpdate = true; };
  draw(); const svgS = crestOf(u, 96); if (/^\s*<svg/.test(svgS)) { const i = new Image(); i.onload = () => { im = i; draw(); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgS.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')); }
  t.redraw = draw; return t;
}
let clothGeo, poleGeo;
function banner(u) {
  const g = new T3.Group(), p = new T3.Mesh(poleGeo, plainMat); p.castShadow = !LOW; g.add(p);
  const tex = bannerTex(u), m = new T3.MeshLambertMaterial({ map: tex, side: T3.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uT = U_TIME; s.uniforms.uW = U_WIND; s.vertexShader = 'uniform float uT,uW;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;float k=position.x;transformed.z+=sin(uT*4.+position.x*3.-position.y*1.4+modelMatrix[3].x)*.16*k*uW;'); };
  const c = new T3.Mesh(clothGeo, m); c.position.set(.03, 2.35, 0); c.castShadow = !LOW; g.add(c); g.userData.tex = tex; g.scale.setScalar(u.cmd ? 1.3 : u.max >= 8000 ? 1.12 : .95); return g;
}
function maku(u) {   // 本陣陣幕
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); const col = SC[u.side] || '#333'; g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 512, 64); g.fillStyle = col; g.fillRect(0, 0, 512, 9); g.fillRect(0, 50, 512, 5); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding;
  const i = new Image(); i.onload = () => { for (let k = 0; k < 6; k++) g.drawImage(i, 24 + k * 84, 13, 34, 34); t.needsUpdate = true; }; const s = crestOf(u, 64); if (/^\s*<svg/.test(s)) i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
  const m = new T3.Mesh(new T3.CylinderGeometry(1.95, 1.95, .85, 22, 1, true, Math.PI * .62, Math.PI * 1.25), new T3.MeshLambertMaterial({ map: t, side: T3.DoubleSide })); m.castShadow = !LOW; return m;
}
function shown(u) { return u.state !== 'routed' && u.group !== 'reserve' && u.c >= 0 && u.r >= 0 && visibleTo(u, state.player); }
function addV(u) {
  const [x, z] = hexW(u.c, u.r), v = { u, x, z, c: u.c, r: u.r, a: u.side === 'E' ? -Math.PI / 2 : Math.PI / 2, men: [], lunge: 0, hit: 0, show: false, k: 0, ban: banner(u), type: uType(u), col: new T3.Color(), ck: '' };
  v.a0 = v.a; scene.add(v.ban); if (u.cmd && u.state === 'active') { v.maku = maku(u); v.maku.position.set(x, hAt(x, z) + .35, z); v.maku.rotation.y = v.a + Math.PI * .5 - .4; scene.add(v.maku); }
  const e = document.createElement('div'); e.className = 'bu'; e.innerHTML = `<div class="wp"><div class="tk"><b></b></div><span class="ic"></span></div><div class="br"><i></i></div><div class="br"><i></i></div><div class="nm"></div>`; e.dataset.u = u.id; lab.appendChild(e); v.e = e; v.q = { tk: e.querySelector('.tk'), b: e.querySelector('b'), ic: e.querySelector('.ic'), t: e.querySelectorAll('.br i')[0], m: e.querySelectorAll('.br i')[1], n: e.querySelector('.nm') };
  if (hasFace(u.id)) { const i = new Image(); i.onload = () => { v.q.tk.classList.add('f'); v.q.tk.appendChild(i); }; i.src = `img/p_${u.id}.webp`; i.alt = ''; }
  V.set(u.id, v); return v;
}
function clearV() { V.forEach(v => { scene.remove(v.ban); if (v.maku) scene.remove(v.maku); v.e.remove(); }); V.clear(); corpses = []; parts.length = 0; }
function sync() {   // 依遊戲資料更新單位（每次 renderUnits 後）
  if (!ok || !state) return; const ids = new Set();
  for (const u of units) {
    ids.add(u.id); let v = V.get(u.id); if (!v || v.u !== u) { if (v) { scene.remove(v.ban); if (v.maku) scene.remove(v.maku); v.e.remove(); } v = addV(u); }
    const s = shown(u), q = v.q, col = sideCol(u); if (s && !v.show && v.k < .1) { const [x, z] = hexW(u.c, u.r); v.x = x; v.z = z; v.men.length = 0; } v.show = s;
    const done = u.state === 'active' && u.side === state.phase && !isAI(u.side) && mineU(u) && u.moved && u.attacked, tg = TG.some(t => t.e === u);
    v.e.className = 'bu ' + (u.cmd ? 'cmd ' : '') + (sel === u ? 'sel ' : '') + (tg ? 'tg ' : '') + (done ? 'done ' : '') + (u.hid ? 'hid ' : '') + u.state;
    if (v.ck !== col) { v.ck = col; v.col.set(col).convertSRGBToLinear(); v.e.style.setProperty('--c', col); v.ban.userData.tex.redraw(); }
    q.b.textContent = u.short; const ic = u.state === 'waver' ? '?' : u.state === 'out' ? '−' : u.defected ? _L('寢') : u.hid ? _L('伏') : bf(u, 'lock') ? _L('止') : u.st && u.st !== 'n' ? ST[u.st].k : UT[uType(u)].k; q.ic.textContent = ic;
    const f = cl(u.troops / u.max, 0, 1), m = cl(u.morale, 0, 100); q.t.style.cssText = `width:${f * 100}%;background:${f > .5 ? '#86c06c' : f > .3 ? '#e8ad3c' : '#e0472f'}`; q.m.style.cssText = `width:${m}%;background:${m > 50 ? '#e8cf7a' : m > 25 ? '#e39a3c' : '#d23a2a'}`; q.n.innerHTML = `${u.name}<br>${u.troops.toLocaleString()}`;
    if (u.c !== v.c || u.r !== v.r) { const [x0, z0] = hexW(v.c, v.r), [x1, z1] = hexW(u.c, u.r); v.c = u.c; v.r = u.r; v.mv = Math.atan2(x1 - x0, z1 - z0); if (s) { for (let i = 0; i < 4; i++) dust(x0, z0, 2); } }
    const n = menN(u), old = v.men.length, dmg = v.lt !== undefined && u.troops < v.lt; v.lt = u.troops;
    if (old > n) { const out = v.men.splice(n); if (s && dmg) out.forEach(p => corpse(v, p)); }
    v.eng = u.state === 'active' && s && units.some(o => o !== u && o.state === 'active' && o.side !== u.side && shown(o) && hdist(o, u) === 1);
  }
  V.forEach((v, id) => { if (!ids.has(id)) { scene.remove(v.ban); if (v.maku) scene.remove(v.maku); v.e.remove(); V.delete(id); } });
  fences(); dirty = true;
}
function fences() {
  const f = units.filter(u => u.fort && shown(u)), k = f.map(u => u.id + u.c + '_' + u.r).join(); if (k === fenceKey) return; fenceKey = k; fenceG.children.slice().forEach(m => { fenceG.remove(m); m.dispose && m.dispose(); });
  inst(GEO.fence, plainMat, f.flatMap(u => { const [x, z] = hexW(u.c, u.r), a = (u.side === 'E' ? -1 : 1) * Math.PI / 2; return [-.62, 0, .62].map(d => { const X = x + Math.sin(a + d) * 2, Z = z + Math.cos(a + d) * 2; return [mx(X, hAt(X, Z) - .05, Z, 0, a + d, 0, .68), '#fff']; }); }), 1, fenceG);
}
function corpse(v, p) { if (corpses.length > (LOW ? 60 : 180)) corpses.shift(); corpses.push({ k: p.k, x: p.x, z: p.z, a: p.a, t: 0, col: v.col.clone(), d: Math.random() < .5 ? 1 : -1, l: 26 + Math.random() * 10 }); }
function scatterV(u) { const v = V.get(u.id); if (!v) return; const [x, z] = [v.x, v.z], away = u.origSide === 'E' ? 1 : -1; v.men.forEach((p, i) => { if (i % 3 === 0) corpse(v, p); else corpses.push({ k: p.k, x: p.x, z: p.z, a: 0, t: 0, run: [rnd(-3, 3) + away * 3.4, rnd(-3.4, 3.4)], col: v.col.clone(), l: 2.6 }); }); v.men.length = 0; v.fallT = 1; for (let i = 0; i < 5; i++) dust(x, z, 3); corpses.push({ k: 'ban' }); corpses.pop(); }

const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), EU = new T3.Euler(0, 0, 0, 'YXZ'), P3 = new T3.Vector3(), S3 = new T3.Vector3(1, 1, 1), cnt = {};
function putMan(k, x, y, z, a, tilt, roll, col, s = 1) { const m = pools[k], i = cnt[k]; if (i >= m.instanceMatrix.count) return; EU.set(tilt, a, roll); Q.setFromEuler(EU); S3.setScalar(s); M4.compose(P3.set(x, y, z), Q, S3); m.setMatrixAt(i, M4); m.setColorAt(i, col); cnt[k]++; }
const turnTo = (a, b, k) => { let d = (b - a) % 6.28319; if (d > 3.14159) d -= 6.28319; if (d < -3.14159) d += 6.28319; return a + d * k; };
const KINDS = { foot: i => i % 6 === 2 ? 'flagman' : 'foot', gun: i => i % 7 === 3 ? 'flagman' : 'gun', cav: () => 'cav', cannon: i => i < 2 ? 'cannon' : i % 5 === 0 ? 'flagman' : 'foot' };
function stepUnits(dt) {
  for (const k in pools) cnt[k] = 0; const spd = Math.max(1, SPEED || 1);
  V.forEach(v => {
    const u = v.u; v.k += ((v.show ? 1 : 0) - v.k) * Math.min(1, dt * 5); const gone = v.k < .04; if (v.fallT && (v.fallT -= dt * .9) <= 0) v.fallT = 0;
    v.ban.visible = !gone || v.fallT > 0; if (v.maku) v.maku.visible = u.state !== 'routed'; if (gone && !v.fallT) { return; }
    const [tx, tz] = hexW(u.c, u.r), dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), st = Math.min(d, Math.max(6, d * 2.6) * dt * spd), mv = d > .06; if (mv) { v.x += dx / d * st; v.z += dz / d * st; }
    let fa = v.a0; if (mv) fa = Math.atan2(dx, dz); else if (u.state === 'active') { if (v.foe === undefined || (v.ft = (v.ft || 0) - dt) < 0) { v.ft = .7; v.foe = null; let b = 5; for (const o of units) if (o.state === 'active' && o.side !== u.side && shown(o)) { const q = hdist(o, u); if (q < b) { b = q; v.foe = o; } } } if (v.foe) { const [ex, ez] = hexW(v.foe.c, v.foe.r); fa = Math.atan2(ex - v.x, ez - v.z); } }
    if (v.to) fa = v.to; v.a = turnTo(v.a, fa, Math.min(1, dt * 5)); v.lunge = Math.max(0, v.lunge - dt * 1.5 * spd); v.hit = Math.max(0, v.hit - dt * 2.2);
    const lu = v.lunge > 0 ? Math.sin(Math.min(1, v.lunge) * Math.PI) * 2.1 : 0, ca = Math.cos(v.a), sa = Math.sin(v.a), n = menN(u), cavl = v.type === 'cav', stn = u.state === 'active' ? u.st || 'n' : 'n';
    if (u.state !== 'routed') while (v.men.length < n) { const i = v.men.length, [fx, fz] = form(stn, i, n, cavl); v.men.push({ k: KINDS[v.type](i), x: v.x + fx * ca + fz * sa, z: v.z - fx * sa + fz * ca, a: v.a, ph: Math.random() * 6.28, s: rnd(.94, 1.07), st: rnd(4, 8) }); }
    if (v.eng && (v.et = (v.et || 0) - dt) < 0) { v.et = rnd(.5, 1.3); dust(v.x + sa * 1.8, v.z + ca * 1.8, 1); if (view.d < 50) spark(v.x + sa * 2, hAt(v.x, v.z) + .6, v.z + ca * 2, 3, 2); }
    let walk = 0;
    for (let i = 0; i < v.men.length; i++) {
      const p = v.men[i]; let [fx, fz] = v.type === 'cannon' && i < 2 ? [i * 1.3 - .65, 1.1] : form(stn, i, v.men.length, cavl); fz += lu; if (v.eng) { fz += .35 + Math.sin(time * 3 + p.ph) * .16; fx += Math.sin(time * 2.1 + p.ph * 2) * .05; } fx += Math.sin(p.ph * 7) * .05; fz += Math.cos(p.ph * 5) * .05; if (v.hit) fz -= v.hit * .5 * Math.random();
      const gx = v.x + fx * ca + fz * sa, gz = v.z - fx * sa + fz * ca, ex = gx - p.x, ez = gz - p.z, k = Math.min(1, dt * p.st * (lu ? 1.8 : 1) * Math.min(spd, 2)); p.x += ex * k; p.z += ez * k; const sp0 = Math.hypot(ex, ez), run = Math.min(1, sp0 * 1.6); walk += run;
      p.a = turnTo(p.a, v.a, Math.min(1, dt * 7)); const y = Math.max(hAt(p.x, p.z), -.28), bob = run > .1 ? Math.abs(Math.sin(time * (cavl ? 9 : 11) + p.ph)) * .09 * run : Math.sin(time * 1.6 + p.ph) * .008;
      putMan(p.k, p.x, y + bob, p.z, p.a, run * .16 + (v.eng ? .1 + Math.sin(time * 5 + p.ph) * .06 : 0) + (cavl && run > .3 ? Math.sin(time * 9 + p.ph) * .07 : 0), 0, v.col, p.s * v.k * (view.d > 62 ? 1.22 : 1.06));
    }
    if (v.men.length && walk / v.men.length > .45 && Math.random() < dt * (cavl ? 14 : 6)) { const p = v.men[Math.random() * v.men.length | 0]; pt(p.x, hAt(p.x, p.z) + .12, p.z, { vx: rnd(-.3, .3), vy: .35, vz: rnd(-.3, .3), r: .55, gr: .45, b: .3, a: .42, s0: .3, s1: 1.2, l: .9 }); }
    const gy = Math.max(hAt(v.x, v.z), 0), bxx = v.x - sa * .9 + sa * lu * .5, bz = v.z - ca * .9 + ca * lu * .5;   // 大將與旗
    if (u.state !== 'routed') putMan(cavl ? 'cav' : 'gen', v.x - sa * .55 + ca * .5, Math.max(hAt(v.x - sa * .55 + ca * .5, v.z - ca * .55 - sa * .5), -.2), v.z - ca * .55 - sa * .5, v.a, 0, 0, v.col, 1.32 * v.k);
    v.ban.position.set(bxx, Math.max(hAt(bxx, bz), gy - .5), bz); v.ban.rotation.set(0, view.yaw * -1 + .35, v.fallT ? (1 - v.fallT) * 1.5 : (mv ? Math.sin(time * 8) * .05 : 0)); v.y = gy;
  });
  for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; c.t += dt; if (c.t > c.l) { corpses.splice(i, 1); continue; }
    if (c.run) { c.x += c.run[0] * dt; c.z += c.run[1] * dt; putMan(c.k, c.x, Math.max(hAt(c.x, c.z), -.2) + Math.abs(Math.sin(c.t * 12 + i)) * .1, c.z, Math.atan2(c.run[0], c.run[1]), .25, 0, c.col, Math.min(1, (c.l - c.t) * 1.5)); }
    else { const f = Math.min(1, c.t * 2.6), sk = Math.max(0, c.t - c.l + 4) * .08; putMan(c.k, c.x, hAt(c.x, c.z) + .07 * f - sk, c.z, c.a, -f * f * 1.5 * c.d, 0, c.col, .98); } }
  for (const k in pools) { const m = pools[k]; m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
}

/* ---------- 高亮格 ---------- */
const HM = {}; const hmat = (c, o) => HM[c + o] || (HM[c + o] = new T3.MeshBasicMaterial({ color: new T3.Color(c).convertSRGBToLinear(), transparent: true, opacity: o, depthWrite: false, side: T3.DoubleSide, fog: false }));
function hexGeo(cells, s0, s1, lift = .1) {   // s0=0 實心；否則為環
  const P = [], N = 6; for (const [c, r] of cells) { const [x, z] = hexW(c, r), pt2 = (k, a) => { const e = Math.floor(a * 6) % 6, t = a * 6 - Math.floor(a * 6), a0 = (e * 60 - 30) * Math.PI / 180, a1 = a0 + Math.PI / 3, X = x + HX * k * lerp(Math.cos(a0), Math.cos(a1), t), Z = z + HX * k * lerp(Math.sin(a0), Math.sin(a1), t); return [X, Math.max(hAt(X, Z), -.22) + lift, Z]; };
    const rings = s0 ? [s0, s1] : [0, s1 * .35, s1 * .7, s1]; for (let q = 0; q < rings.length - 1; q++) for (let i = 0; i < 6 * N; i++) { const a = i / (6 * N), b = (i + 1) / (6 * N), A = pt2(rings[q], a), B = pt2(rings[q + 1], a), C = pt2(rings[q + 1], b), D = pt2(rings[q], b); P.push(...A, ...B, ...C, ...A, ...C, ...D); } }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); return g;
}
const addHL = (cells, s0, s1, c, o, lift, tag) => { if (!cells.length) return; const m = new T3.Mesh(hexGeo(cells, s0, s1, lift), hmat(c, o)); m.renderOrder = 2; m.userData.tag = tag; hl.add(m); return m; };
let beam, hov = null, hovM = null, pathM = null, readyM = null;
function drawHL() {
  if (!ok || !hl) return; hl.children.slice().forEach(m => { hl.remove(m); m.geometry.dispose(); }); hovM = pathM = readyM = null;
  if (!state || !state.player) return;
  if (sel) { const r = [...R.values()]; addHL(r, 0, .9, '#fff6da', .34); addHL(r, .86, .94, '#fffdf2', .85, .12); addHL(TG.filter(t => t.e !== pend).map(t => [t.e.c, t.e.r]), 0, .95, '#ff3b1e', .34); addHL(TG.map(t => [t.e.c, t.e.r]), .86, .98, pend ? '#ffd35a' : '#ff5a36', .95, .13); if (pend) addHL([[pend.c, pend.r]], 0, .95, '#ff2a10', .55); addHL([[sel.c, sel.r]], .84, .98, '#ffd35a', 1, .14); }
  if (plot) { const p = plotTargets(state.player, plot); addHL(p, 0, .92, '#ffc83a', .32); addHL(p, .84, .94, '#ffd76a', .95, .12); }
  if (!isAI(state.phase) && !busy && !state.over && typeof readyU === 'function') readyM = addHL(units.filter(u => u !== sel && readyU(u) && shown(u)).map(u => [u.c, u.r]), .8, .9, '#ffe9a8', .8, .12);
  const S0 = SCN[state.mode]; if ($('exitZone') && typeof EXIT !== 'undefined') { addHL(EXIT, 0, .95, '#e5b93c', .4); addHL(EXIT, .86, .96, '#ffd35a', 1, .12); } if (S0 && S0.goal) addHL([S0.goal], .84, .98, '#ffd35a', .9, .16);
  burnL = Object.keys(state.fire || {}).filter(k => state.fire[k] >= state.tick).map(k => hexW(...k.split(',').map(Number))); addHL(Object.keys(state.fire || {}).filter(k => state.fire[k] >= state.tick).map(k => k.split(',').map(Number)), 0, .95, '#3a1206', .5);
}
let burnL = [];
function pathTo(u, c, r) { const goal = key(c, r), prev = new Map([[key(u.c, u.r), null]]), q = [[u.c, u.r]]; while (q.length) { const [x, y] = q.shift(); if (key(x, y) === goal) break; for (const [nx, ny] of nbrs(x, y)) { const k = key(nx, ny); if (prev.has(k) || !R.has(k)) continue; prev.set(k, key(x, y)); q.push([nx, ny]); } } if (!prev.has(goal)) return null; const o = []; for (let k = goal; k; k = prev.get(k)) o.unshift(k.split(',').map(Number)); return o; }
function hover(h) {
  const k = h && inB(...h) ? h.join() : null; if (k === hov) return; hov = k; for (const m of [hovM, pathM]) if (m) { hl.remove(m); m.geometry.dispose(); } hovM = pathM = null; if (!k) return;
  hovM = addHL([h], .88, .97, '#ffffff', .6, .15);
  if (sel && !busy && R.has(key(...h))) { const p = pathTo(sel, ...h); if (p && p.length > 1) { const P = []; const pts = p.map(q => hexW(...q)); for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * .17, nz = (x1 - x0) / L * .17; for (let s = 0; s < 8; s++) { const A = s / 8, B = (s + 1) / 8, f = (t, sg) => { const X = lerp(x0, x1, t) + nx * sg, Z = lerp(z0, z1, t) + nz * sg; return [X, Math.max(hAt(X, Z), -.2) + .2, Z]; }; P.push(...f(A, 1), ...f(A, -1), ...f(B, 1), ...f(B, 1), ...f(A, -1), ...f(B, -1)); } }
    const [ax, az] = pts.at(-2), [bx2, bz2] = pts.at(-1), L = Math.hypot(bx2 - ax, bz2 - az), ux = (bx2 - ax) / L, uz = (bz2 - az) / L, hy = (X, Z) => [X, Math.max(hAt(X, Z), -.2) + .24, Z]; P.push(...hy(bx2 + ux, bz2 + uz), ...hy(bx2 - uz * .7, bz2 + ux * .7), ...hy(bx2 + uz * .7, bz2 - ux * .7));
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); pathM = new T3.Mesh(g, hmat('#ffe08a', .95)); pathM.renderOrder = 3; hl.add(pathM); } }
}

/* ---------- 鏡頭 ---------- */
const view = { x: 0, z: 0, d: 78, p: 52, yaw: 0 }, want = { ...view }; let home = null, cineT = 0, shk = 0, camK = 5, intro = 0;
const lim = v => { v.d = cl(v.d, 11, 125); v.p = cl(v.p, 16, 84); const mxx = VW * K / 2, mz = VH * K / 2; v.x = cl(v.x, -mxx, mxx); v.z = cl(v.z, -mz, mz); return v; };
function fitView(v = want) { const r = cv.clientWidth / Math.max(1, cv.clientHeight), t = Math.tan(cam.fov * Math.PI / 360); v.yaw = 0; v.p = r < 1 ? 60 : 55; v.x = 0; v.z = r < 1 ? 0 : 1.5; v.d = r < 1 ? 78 : Math.max(VW * K / 2 * .93 / (t * r), VH * K / 2 * 1.02 / t * .9); return lim(v); }
function ownView() { const p = state.player, a = units.filter(u => u.side === p && u.state === 'active' && u.group !== 'reserve' && u.c >= 0), v = fitView({ ...want }); if ((cv.clientWidth < 700 || state.easy1) && a.length) { let x = 0, z = 0; a.forEach(u => { const [X, Z] = hexW(u.c, u.r); x += X; z += Z; }); v.x = x / a.length; v.z = z / a.length; v.d = cv.clientWidth < cv.clientHeight ? 62 : 46; } return lim(v); }
const setW = (o, k = 5) => { Object.assign(want, o); lim(want); camK = k; };
function applyCam(dt) {
  const k = 1 - Math.exp(-dt * camK * (cineT > 0 ? Math.max(1, SPEED) : 1)); for (const q of ['x', 'z', 'd', 'p']) view[q] += (want[q] - view[q]) * k; view.yaw = turnTo(view.yaw, want.yaw, k);
  const p = view.p * Math.PI / 180, y0 = hAt(view.x, view.z) * .8; let cx = view.x + Math.sin(view.yaw) * Math.cos(p) * view.d, cz = view.z + Math.cos(view.yaw) * Math.cos(p) * view.d, cyy = y0 + Math.sin(p) * view.d; cyy = Math.max(cyy, hAt(cx, cz) + 1.6);
  if (shk > 0) { shk -= dt; cx += rnd(-1, 1) * shk * view.d * .03; cyy += rnd(-1, 1) * shk * view.d * .03; } cam.position.set(cx, cyy, cz); cam.lookAt(view.x, y0 + .4, view.z); cam.far = view.d + 220; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function cine(a, b, hold = 1.5) { if (!on || !cineOn || !a || drag || pinch) return; const [x1, z1] = hexW(a.c, a.r), [x2, z2] = b ? hexW(b.c, b.r) : [x1, z1]; if (!home) home = { ...want }; let yaw = home.yaw; if (b) { const ang = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2; yaw = Math.cos(ang - home.yaw) > 0 ? ang : ang + Math.PI; yaw = turnTo(home.yaw, yaw, .6); } setW({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, d: b ? 19 : 24, p: 27, yaw }, 3.4); cineT = hold; root.classList.toggle('cine3', SPEED < 3); }
function cineEnd() { cineT = 0; root.classList.remove('cine3'); if (home) { setW(home, 2.6); home = null; } }

/* ---------- 輸入 ---------- */
const PT = new Map(); let drag = null, pinch = null, movedP = false; const RC = new T3.Raycaster(), V2 = new T3.Vector2();
function groundAt(cx, cy2) { const r = cv.getBoundingClientRect(); V2.set((cx - r.left) / r.width * 2 - 1, -((cy2 - r.top) / r.height) * 2 + 1); RC.setFromCamera(V2, cam); const o = RC.ray.origin, d = RC.ray.direction; let t = 0, s = .5; for (let i = 0; i < 700; i++) { const y = o.y + d.y * t, h = Math.max(hAt(o.x + d.x * t, o.z + d.z * t), -.3); if (y < h) { t -= s; s *= .3; if (s < .02) break; } t += s; if (t > 400) return null; } return [o.x + d.x * t, o.z + d.z * t]; }
function bindInput() {
  root.addEventListener('contextmenu', e => e.preventDefault());
  root.addEventListener('pointerdown', e => { if (intro) { intro = 0; } PT.set(e.pointerId, [e.clientX, e.clientY]); movedP = false; if (home) { home = null; cineT = 0; root.classList.remove('cine3'); Object.assign(want, view); }
    if (PT.size === 1) drag = { x: e.clientX, y: e.clientY, rot: e.button === 2 || e.ctrlKey, ...{ vx: want.x, vz: want.z, yaw: want.yaw, p: want.p }, u: e.target.closest && e.target.closest('.bu') };
    else if (PT.size === 2) { const [a, b] = [...PT.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), my: (a[1] + b[1]) / 2, vd: want.d, yaw: want.yaw, p: want.p }; drag = null; movedP = true; } });
  addEventListener('pointermove', e => {
    if (!PT.has(e.pointerId)) { if (e.pointerType !== 'touch' && on && root.contains(e.target)) { const g = groundAt(e.clientX, e.clientY); hover(g && nearHex(...g)); } return; }
    PT.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && PT.size === 2) { const [a, b] = [...PT.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); setW({ d: pinch.vd * pinch.d / Math.max(20, d), yaw: pinch.yaw + (an - pinch.a), p: pinch.p + ((a[1] + b[1]) / 2 - pinch.my) * .18 }, 14); return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!movedP && Math.hypot(dx, dy) < 7) return; movedP = true; root.classList.add('drag');
    if (drag.rot) { setW({ yaw: drag.yaw - dx * .006, p: drag.p + dy * .22 }, 14); return; }
    const f = 2 * want.d * Math.tan(cam.fov * Math.PI / 360) / cv.clientHeight, c = Math.cos(want.yaw), s = Math.sin(want.yaw), mx1 = -dx * f, mz1 = -dy * f / Math.max(.45, Math.sin(want.p * Math.PI / 180)); setW({ x: drag.vx + mx1 * c + mz1 * s, z: drag.vz - mx1 * s + mz1 * c }, 14);
  });
  const up = e => { if (!PT.has(e.pointerId)) return; PT.delete(e.pointerId); if (PT.size < 2) pinch = null; if (PT.size) return; root.classList.remove('drag'); const dg = drag; drag = null; if (e.type !== 'pointerup' || movedP || !dg || dg.rot || !state || !state.player) return;
    if (dg.u) { const v = V.get(dg.u.dataset.u); if (v) { onHex(v.u.c, v.u.r); return; } } const g = groundAt(e.clientX, e.clientY); if (!g) return; const h = nearHex(...g); if (inB(...h)) onHex(...h); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  root.addEventListener('wheel', e => { e.preventDefault(); const g = groundAt(e.clientX, e.clientY), k = e.deltaY > 0 ? 1.14 : 1 / 1.14, o = want.d; setW({ d: want.d * k }, 9); if (g && want.d < o) { const q = 1 - want.d / o; setW({ x: lerp(want.x, g[0], q), z: lerp(want.z, g[1], q) }, 9); } }, { passive: false });
  addEventListener('keydown', e => { if (!on || !ok || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; const c = Math.cos(want.yaw), s = Math.sin(want.yaw), q = want.d * .07, mv = (x, z) => { setW({ x: want.x + x * c + z * s, z: want.z - x * s + z * c }, 8); e.preventDefault(); }; switch (e.key) { case 'ArrowLeft': mv(-q, 0); break; case 'ArrowRight': mv(q, 0); break; case 'ArrowUp': mv(0, -q); break; case 'ArrowDown': mv(0, q); break; case '[': setW({ yaw: want.yaw - .35 }); break; case ']': setW({ yaw: want.yaw + .35 }); break; } });
}

/* ---------- 標籤投影 ---------- */
const PV = new T3.Vector3(), floats = [];
const proj = (x, y, z) => { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * cv.clientWidth, (1 - PV.y) / 2 * cv.clientHeight, PV.z]; };
const put = (e, p, z) => { e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; if (z) e.style.zIndex = Math.round(p[1]); };
function labels() {
  lab.classList.toggle('near', view.d < 34); const w = cv.clientWidth, h = cv.clientHeight, vis = p => p[2] < 1 && p[0] > -60 && p[0] < w + 60 && p[1] > -40 && p[1] < h + 90;
  V.forEach(v => { const s = v.k > .5; let p; if (s) p = proj(v.x, (v.y || 0) + 1.15, v.z); const o = s && vis(p); if (o !== v.eo) { v.eo = o; v.e.style.display = o ? '' : 'none'; } if (o) put(v.e, p, 1); });
  places.forEach(l => { const p = proj(l.x, l.y, l.z), o = vis(p) && view.p > 22; l.e.style.display = o ? '' : 'none'; if (o) put(l.e, p); });
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; if (time > f.end) { f.e.remove(); floats.splice(i, 1); continue; } const v = V.get(f.id); if (v) put(f.e, proj(v.x, (v.y || 0) + 1.6, v.z)); }
}
function floatEl(u, cls, html, life, col) { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.zIndex = 5000; if (col) e.style.setProperty('--c', col); lab.appendChild(e); floats.push({ e, id: u.id, end: time + life }); const v = V.get(u.id); if (v) put(e, proj(v.x, (v.y || 0) + 1.6, v.z)); }

/* ---------- 初始化 ---------- */
function init() {
  if (ok || dead) return ok;
  try {
    root = document.createElement('div'); root.id = 'b3'; cv = document.createElement('canvas'); lab = document.createElement('div'); lab.id = 'b3lab'; const vg = document.createElement('div'); vg.className = 'vig'; root.append(cv, vg, lab); root.insertAdjacentHTML('beforeend', '<div class="b3bar t"></div><div class="b3bar b"></div>'); MW.insertBefore(root, MW.firstChild);
    gl = new T3.WebGLRenderer({ canvas: cv, antialias: !LOW, powerPreference: 'high-performance' }); gl.outputEncoding = T3.sRGBEncoding; gl.toneMapping = T3.ACESFilmicToneMapping; gl.toneMappingExposure = 1.35; gl.shadowMap.enabled = !LOW; gl.shadowMap.type = T3.PCFSoftShadowMap; pr = Math.min(devicePixelRatio || 1, LOW ? 1.5 : 1.75); gl.setPixelRatio(pr);
    scene = new T3.Scene(); scene.fog = new T3.FogExp2('#c3cbcc', .01); cam = new T3.PerspectiveCamera(34, 1, .5, 400);
    hemi = new T3.HemisphereLight('#dfe8f0', '#6b5b3c', .7); scene.add(hemi); sun = new T3.DirectionalLight('#fff', 1); if (!LOW) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -56; c.right = 56; c.top = 44; c.bottom = -44; c.near = 10; c.far = 190; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; } scene.add(sun, sun.target);
    sky = new T3.Mesh(new T3.SphereGeometry(190, 24, 12), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T3.Color() }, b: { value: new T3.Color() }, s: { value: new T3.Color() }, d: { value: new T3.Vector3(0, 1, 0) } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 a,b,s,d;void main(){float h=clamp(v.y,0.,1.);vec3 c=mix(b,a,pow(h,.55));float k=max(0.,dot(normalize(v),d));c+=s*(pow(k,600.)*1.6+pow(k,14.)*.28);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' })); scene.add(sky);
    water = new T3.Mesh(new T3.PlaneGeometry(EX * 2, EZ * 2), new T3.ShaderMaterial({ transparent: true, fog: true, uniforms: T3.UniformsUtils.merge([T3.UniformsLib.fog, { c: { value: new T3.Color() }, s: { value: new T3.Color() }, d: { value: new T3.Vector3() } }]), vertexShader: 'varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec3 w;uniform vec3 c,s,d;uniform float uT;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){vec2 p=w.xz;float t=uT;vec3 n=normalize(vec3(sin(p.x*3.1+t*1.3+sin(p.y*2.3+t))*.09+sin(p.x*7.7-t*2.1+p.y*3.)*.05,1.,cos(p.y*3.7+t*1.1+sin(p.x*1.9))*.09+cos(p.y*8.3+t*1.7)*.04));vec3 v=normalize(cameraPosition-w);float f=.22+.6*pow(1.-max(0.,dot(n,v)),3.);vec3 k=mix(vec3(.05,.13,.14),c,f);k+=s*pow(max(0.,dot(reflect(-v,n),d)),90.)*1.3;gl_FragColor=vec4(k,.86);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}' })); water.material.uniforms.uT = U_TIME; water.rotation.x = -Math.PI / 2; water.position.y = -.26; scene.add(water);
    makeGeo(); TEXD = detailTex(); TEXD.encoding = T3.sRGBEncoding; treeMat = tintMat('tree'); manMat = tintMat('man'); plainMat = tintMat(); clothGeo = new T3.PlaneGeometry(.78, 2.05, 5, 8); clothGeo.translate(.39, 0, 0); poleGeo = merge([[cy(.035, .05, 3.6, 6), '#4a3320', mx(0, 1.8, 0)], [cy(.025, .025, .85, 5), '#4a3320', mx(.4, 3.4, 0, 0, 0, Math.PI / 2)], [sp(.08), '#e2bb4e', mx(0, 3.65, 0)]]);
    initPools(); initParts();
    const fc = document.createElement('canvas'); fc.width = fc.height = 128; const fg = fc.getContext('2d'); for (let i = 0; i < 26; i++) { const x = 64 + rnd(-34, 34), y = 64 + rnd(-16, 16), r = rnd(14, 30), gr = fg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); fg.fillStyle = gr; fg.fillRect(0, 0, 128, 128); } const ft = new T3.CanvasTexture(fc);
    for (let i = 0; i < (LOW ? 14 : 26); i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, color: '#e9eeee', opacity: 0 })); s.scale.set(rnd(24, 44), rnd(9, 15), 1); s.position.set(rnd(-60, 60), rnd(1.4, 3.4), rnd(-32, 32)); s.userData = { o: rnd(.22, .5), v: rnd(.3, .9) }; s.renderOrder = 4; scene.add(s); fogS.push(s); }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setOn(false); dead = true; });
    bindInput(); ok = true;
  } catch (e) { console.warn('[b3] 退回平面地圖：', e); dead = true; on = false; root && root.remove(); apply2D(); }
  return ok;
}
let pr = 1, slow = 0, lastT = 0, cw = 0, ch = 0;
function resize() { const w = root.clientWidth, h = root.clientHeight; if (w === cw && h === ch || !w || !h) return; cw = w; ch = h; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); scene.userData.pt.material.uniforms.h.value = h * pr / (2 * Math.tan(cam.fov * Math.PI / 360)); }
function loop(t) {
  raf = requestAnimationFrame(loop); if (!on || !ok || document.hidden || document.getElementById('act') || $('game').classList.contains('hidden')) { lastT = t; return; }
  const rdt = (t - lastT) / 1000, dt = Math.min(.05, rdt); lastT = t; time += dt; U_TIME.value = time; resize(); if (!cw) return;
  if (rdt > .04 && rdt < .5) { if (++slow > 90 && pr > .8) { slow = 0; pr = Math.max(.8, pr * .8); gl.setPixelRatio(pr); cw = 0; if (gl.shadowMap.enabled && pr < 1.1) { gl.shadowMap.autoUpdate = false; } } } else slow = Math.max(0, slow - .5);
  if (cineT > 0 && (cineT -= dt) <= 0) cineEnd(); if (intro > 0 && (intro -= dt) <= 0) setW(ownView(), 1.8);
  daylight(dt); applyCam(dt); stepUnits(dt); if (Math.random() < dt * 9) for (const [x, z] of burnL) { const X = x + rnd(-1.6, 1.6), Z = z + rnd(-1.6, 1.6), y = hAt(X, Z) + .6; pt(X, y, Z, { vy: rnd(1.4, 2.4), l: .6, s0: 1.1, s1: .4, r: 1, gr: .5, b: .12, a: .85, dr: 1 }); pt(X, y + .8, Z, { vx: .7, vy: rnd(1.2, 2), l: 3.4, s0: .8, s1: 4, r: .16, gr: .15, b: .15, a: .55, dr: 1 }); }
  stepParts(dt); if (readyM) readyM.material.opacity = .5 + .4 * Math.sin(time * 4); gl.render(scene, cam); labels(); window.__b3.frames++;
}
const mapKey = () => (state.mode || 'main') + (state.map || '') + T.map(r => r.join('')).join('');
function rebuild(fresh) { if (!on || !init() || !state) return; MW.classList.add('b3'); $('mapbox').classList.add('b3on'); const k = mapKey(); if (k !== builtKey) { builtKey = k; buildTerrain(); fresh = true; } if (fresh) clearV(); resize(); if (fresh) { dayT = -1; home = null; cineT = 0; fitView(view); const a = units.filter(u => u.side === state.player && u.cmd)[0] || units.find(u => u.side === state.player && u.c >= 0); if (a && a.c >= 0) { const [x, z] = hexW(a.c, a.r); Object.assign(view, { x, z, d: 20, p: 20, yaw: a.side === 'E' ? .9 : -.9 }); Object.assign(want, { ...view, d: 27, p: 24 }); intro = 2.2; camK = .8; } else setW(ownView()); hint(); } sync(); drawHL(); if (!raf) raf = requestAnimationFrame(loop); }
function hint() { if (ls('sekiB3Hint')) return; ls('sekiB3Hint', '1'); const h = document.createElement('div'); h.className = 'b3hint'; h.textContent = TOUCH ? _L('單指移動・雙指縮放與旋轉') : _L('拖曳移動・滾輪縮放・右鍵拖曳旋轉'); root.appendChild(h); setTimeout(() => h.remove(), 7000); }
function apply2D() { MW.classList.remove('b3'); $('mapbox').classList.remove('b3on'); }
function setOn(v) { on = v && !dead; ls('sekiB3', on ? '1' : '0'); if (on) rebuild(true); else apply2D(); btns(); }

/* ---------- 按鈕 ---------- */
const ui = document.querySelector('.zoomui'); let b3b, cnb;
if (ui) {
  const mk = (z, l, t) => { const b = document.createElement('button'); b.className = 'z3'; b.dataset.z3 = z; b.title = t; b.setAttribute('aria-label', t); b.innerHTML = l; ui.appendChild(b); return b; };
  const L1 = mk('l', '⟲', _L('左轉')), R1 = mk('r', '⟳', _L('右轉')); cnb = mk('c', '', ''); b3b = mk('3', '', _L('切換平面地圖／立體戰場')); ui._lr = [L1, R1, cnb];
  ui.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const z = b.dataset.z, q = b.dataset.z3; if (q === '3') { e.stopPropagation(); setOn(!on); return; } if (q === 'c') { e.stopPropagation(); cineOn = !cineOn; ls('sekiCine3', cineOn ? '1' : '0'); btns(); return; } if (!on) return; if (z === 'in' || z === 'out' || z === 'fit' || q) e.stopPropagation(); home = null; cineT = 0; root && root.classList.remove('cine3'); if (z === 'in') setW({ d: want.d / 1.35 }); else if (z === 'out') setW({ d: want.d * 1.35 }); else if (z === 'fit') setW(fitView({ ...want })); else if (q === 'l') setW({ yaw: want.yaw - Math.PI / 6 }); else if (q === 'r') setW({ yaw: want.yaw + Math.PI / 6 }); }, true);
}
function btns() { if (!b3b) return; b3b.textContent = on ? _L('平面') : _L('立體'); cnb.innerHTML = '🎥'; cnb.classList.toggle('on', cineOn); cnb.title = _L('合戰運鏡：') + (cineOn ? _L('開') : _L('關')); ui._lr.forEach(b => b.style.display = on ? '' : 'none'); }
btns();

/* ---------- 接上遊戲函式 ---------- */
const A3 = () => on && ok && state;
{ const f = buildBoard; buildBoard = function (...a) { const r = f.apply(this, a); if (on && state) rebuild(true); return r; }; }
{ const f = renderUnits; renderUnits = function (...a) { const r = f.apply(this, a); if (on && state) { if (!ok || mapKey() !== builtKey) rebuild(); else sync(); } return r; }; }
{ const f = renderHL; renderHL = function (...a) { const r = f.apply(this, a); if (A3()) { hov = null; drawHL(); } return r; }; }
{ const f = renderAll; renderAll = function (...a) { const r = f.apply(this, a); if (A3()) drawHL(); return r; }; }
window.camFocus = (f => (a, b) => { if (A3()) cine(a, b, 1.6); else f && f(a, b); })(window.camFocus);
{ const f = attack; attack = async function (a, d, g, m) { if (!A3()) return f(a, d, g, m); if (visibleTo(d, state.player) || visibleTo(a, state.player)) cine(a, d, 9); try { return await f(a, d, g, m); } finally { if (cineT > 0) cineT = 1.1 / Math.max(1, SPEED); } }; }
{ const f = lunge; lunge = async function (a, b) { if (A3()) { const v = V.get(a.id), w = V.get(b.id); if (v && w) { const t = Math.atan2(w.x - v.x, w.z - v.z); v.to = t; w.to = t + Math.PI; v.lunge = 1; w.hit = 1; dust(v.x, v.z, 5); setTimeout(() => { v.to = w.to = 0; }, 1300); setTimeout(() => { const X = lerp(v.x, w.x, .55), Z = lerp(v.z, w.z, .55); spark(X, hAt(X, Z) + .7, Z, 26); dust(X, Z, 6); }, 330 / SPEED); } await sleep(220); } return f(a, b); }; }
{ const f = fxText; fxText = function (u, t, c) { if (A3()) { if (shown(u) || u.state === 'routed') floatEl(u, 'bt', `<i style="color:${c}">${t}</i>`, 1.5); } else f(u, t, c); }; }
{ const f = say; say = function (u, t, force) { if (!A3()) return f(u, t, force); if (!t || !u || (!force && u.said === state.turn)) return; u.said = state.turn; if (!shown(u)) return; floats.filter(q => q.id === u.id && q.s).forEach(q => q.end = 0); floatEl(u, 'bs', `<span>${t}</span>`, 2.8, sideCol(u)); floats.at(-1).s = 1; }; }
{ const f = fxBoom; fxBoom = function (u) { if (A3()) { const v = V.get(u.id); if (v && v.show) { v.hit = 1; spark(v.x, (v.y || 0) + .7, v.z, 14, 5); } } else f(u); }; }
{ const f = fxSmoke; fxSmoke = function (u, n = 4, big) { if (!A3()) return f(u, n, big); const v = V.get(u.id); if (!v || !v.show) return; const sa = Math.sin(v.a), ca = Math.cos(v.a); puff(v.x + sa * 1.5, v.z + ca * 1.5, n * 3, { vx: sa * 2.6, vz: ca * 2.6, s1: big ? 4 : 2.6, l: big ? 3.4 : 2.4, a: .62 }); }; }
{ const f = fxTracer; fxTracer = function (a, b) { if (!A3()) return f(a, b); const v = V.get(a.id), [x2, z2] = hexW(b.c, b.r); if (!v) return; const ang = Math.atan2(x2 - v.x, z2 - v.z), big = v.type === 'cannon'; v.to = ang; setTimeout(() => v.to = 0, 1400); const sa = Math.sin(ang), ca = Math.cos(ang), D = Math.hypot(x2 - v.x, z2 - v.z);
    for (let i = 0; i < (big ? 2 : 14); i++) { const o = big ? i * 1.3 - .65 : rnd(-1.5, 1.5), X = v.x + ca * o + sa * 1.5, Z = v.z - sa * o + ca * 1.5, Y = hAt(X, Z) + .6, w = big ? i * .12 : i * .03, t = Math.max(.12, (D - 1.5) / (big ? 22 : 42)); pt(X, Y, Z, { w, l: .13, s0: big ? 2.6 : 1.1, s1: big ? 3.8 : 1.7, r: 1, gr: .85, b: .45, a: 1 }); pt(X, Y, Z, { w, l: t, vx: sa * (D - 1.5) / t, vz: ca * (D - 1.5) / t, vy: (hAt(x2, z2) - hAt(v.x, v.z)) / t + (big ? t * 4.5 : 0), g: big ? 9 : 0, dr: 1, s0: big ? .5 : .22, s1: big ? .5 : .16, r: big ? .15 : 1, gr: big ? .13 : .9, b: big ? .12 : .55, a: 1 }); if (big) setTimeout(() => { if (!ok) return; spark(x2, hAt(x2, z2) + .3, z2, 24, 6); dust(x2, z2, 9); flash(x2, hAt(x2, z2) + .5, z2, 3); shk = .35; }, (w + t) * 1000); } }; }
{ const f = fxSpark; fxSpark = function (a, b) { if (!A3()) return f(a, b); const v = V.get(a.id), w = V.get(b.id); if (v && w) { const X = lerp(v.x, w.x, .5), Z = lerp(v.z, w.z, .5); spark(X, hAt(X, Z) + .7, Z, 18); } }; }
{ const f = shake; shake = function () { if (A3()) shk = .45; else f(); }; }
{ const f = fxDie; fxDie = function (u) { if (A3()) scatterV(u); return f(u); }; }
window.__b3 = { V, view, want, frames: 0, setW, get on() { return on; }, hexW, proj, get parts() { return parts.length; }, setOn };
if (state && state.player) { rebuild(true); renderAll(); }
})();
