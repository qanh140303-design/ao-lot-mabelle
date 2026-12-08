/* Bàn xoay 3D, vẽ bằng WebGL2, không dùng thư viện ngoài.
   - Phông rèm lụa và mặt bàn: tính thẳng trong shader nền.
   - Mỗi áo là một tấm lưới ôm theo thân người, hai bầu áo nhô ra, dán ảnh thật.
   Dùng: const canh = MBcanh(canvas, ds); canh.ve(trạng thái). Trả về null nếu máy không có WebGL2. */
window.MBcanh = (cv, DS) => {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const N = DS.length, TAU = Math.PI * 2, CAO = 1.7333, R = 2.02, RB = 3.2, CONG = .82, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const ct = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };

  const nen = ct('in vec2 a; out vec2 q; void main(){ q = a; gl_Position = vec4(a, 1., 1.); }', `
in vec2 q; out vec4 o; uniform vec3 mN, mS, mat_, len, truoc; uniform vec2 f, lech, dv; uniform float t, xoay; uniform vec4 bong[${N}];
float gan(float x, float w){ return 1. - smoothstep(0., w, abs(x)); }
void main(){
  /* rèm lụa: nếp dọc rộng hẹp khác nhau, đung đưa rất chậm */
  vec2 s = q * dv; float x = s.x + .05 * sin(s.y * 1.4 + s.x * 1.1 + t * .3), w = x * 4.3 + .9 * sin(x * 1.05 + .7) + .45 * sin(x * 2.9 + s.y * .25);
  float n = .5 + .5 * sin(w), nep = mix(pow(n, 1.6), smoothstep(.1, .95, n), .5), tren = smoothstep(1., .3, q.y);
  vec3 c = mN * (1. + (nep - .48) * .34 * tren); c += pow(n, 9.) * .055 * tren; float sang = exp(-dot(s * vec2(.62, .85), s * vec2(.62, .85))); c = mix(c, mix(mS, vec3(1.), .22), sang * .5 * tren);
  /* mặt bàn tròn */
  vec3 d = normalize(truoc + vec3(1., 0., 0.) * (q.x - lech.x) / f.x + len * (q.y - lech.y) / f.y);
  if (d.y < 0.) {
    vec3 h = mat_ - d * mat_.y / d.y; float r = length(h.xz), e = fwidth(r) * 1.2, m = 1. - smoothstep(${RB.toFixed(2)} - e, ${RB.toFixed(2)}, r);
    vec3 h2 = mat_ - d * (mat_.y + .17) / d.y; float r2 = length(h2.xz), m2 = 1. - smoothstep(${RB.toFixed(2)} - e, ${RB.toFixed(2)}, r2);
    vec3 h3 = mat_ - d * (mat_.y + .2) / d.y; c *= 1. - .42 * (1. - smoothstep(${RB.toFixed(2)} - .5, ${RB.toFixed(2)} + .75, length(h3.xz)));
    float g2 = atan(h2.x, h2.z); c = mix(c, mS * (.66 + .13 * cos(g2 * 2. + .8) + .05 * sin(g2 * 130.)), m2);
    vec3 b = mS * (1.02 + .1 * smoothstep(3.2, 0., length(h.xz - vec2(-1.1, -.6)))); b = mix(b, vec3(1.), .1 * exp(-pow((h.x + h.z * .35 + .9) * .9, 2.)));
    float toi = 1.; for (int i = 0; i < ${N}; i++) { vec2 k = h.xz - bong[i].xy; float cs = cos(bong[i].z), sn = sin(bong[i].z); k = vec2(k.x * cs - k.y * sn, k.x * sn + k.y * cs); toi *= 1. - .5 * exp(-(k.x * k.x * 1.15 + (k.y + .12) * (k.y + .12) * 7.)); } b *= toi;
    float g = atan(h.x, h.z) - xoay, b1 = abs(fract(g / ${TAU.toFixed(6)} * 40.) - .5); b = mix(b, vec3(1.), .5 * gan(r - 2.82, .008 + e)); b = mix(b, vec3(1.), .55 * smoothstep(.485, .495, b1) * step(2.82, r) * step(r, 2.93)); b = mix(b, vec3(1.), .55 * smoothstep(3.14, 3.18, r));
    c = mix(c, b, m);
  }
  float nh = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); o = vec4(c + (nh - .5) / 200., 1.);
}`);
  const ao = ct(`layout(location = 0) in vec3 a; layout(location = 1) in vec3 n; layout(location = 2) in vec2 u; uniform mat4 vp; uniform vec4 cho; uniform vec2 ty; out vec3 N; out vec2 U; out float Y; out vec3 W;
void main(){ float c = cos(cho.w), s = sin(cho.w); vec3 p = a; p.y *= ty.y; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); N = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); U = u; Y = a.y; W = p * vec3(1., 1., 1.) + cho.xyz; gl_Position = vp * vec4(W, 1.); }`, `
in vec3 N; in vec2 U; in float Y; in vec3 W; out vec4 o; uniform sampler2D A, B; uniform float tr, mo, soi; uniform vec3 mN, mat_;
void main(){
  vec4 c = mix(texture(A, U), texture(B, U), tr); if (c.a < .03) discard; vec3 n = normalize(N); if (!gl_FrontFacing) n = -n; vec3 v = normalize(mat_ - W);
  float l = dot(n, normalize(vec3(-.5, .42, .76))), k = 1. + (l - .76) * .5; float b = pow(max(dot(reflect(-normalize(vec3(-.62, .5, .6)), n), v), 0.), 14.) * .12; if (!gl_FrontFacing) k *= .72;
  vec3 m = c.rgb * k + b * c.a; m = mix(m, mN * c.a * .9, mo); float a = soi > 0. ? soi * (1. - smoothstep(0., .62, Y)) : 1.; o = vec4(m, c.a) * a;
}`);

  /* lưới áo */
  const GX = 84, GY = 72, tam = gl.createVertexArray(), bv = gl.createBuffer(); gl.bindVertexArray(tam); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); { const i = gl.getAttribLocation(nen.p, 'a'); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0); }
  const luoi = DS.map(({ cup: [cx, cy, rx, ry] }) => {
    const diem = (u, v) => { const x = (u - .5) * 2, g = x * CONG; let r = 1 / CONG, z = 0; for (const c of [cx, 1 - cx]) { const d = ((u - c) / rx) ** 2 + ((v - cy) / ry) ** 2; const k = Math.max(0, 1 - d / 1.5); z += .23 * k * k * (2.1 - 1.1 * k); } const t = Math.max(0, (cy - ry * .9 - v) / (cy - ry * .9)); r += z - .34 * t * t; return [Math.sin(g) * r, (1 - v) * CAO, Math.cos(g) * r - 1 / CONG]; };
    const d = [], k = [], e = .004; for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const u = i / GX, v = j / GY, p = diem(u, v), a = diem(u + e, v), b = diem(u - e, v), c = diem(u, v - e), f = diem(u, v + e), X = [0, 1, 2].map((m) => a[m] - b[m]), Yv = [0, 1, 2].map((m) => c[m] - f[m]), n = [X[1] * Yv[2] - X[2] * Yv[1], X[2] * Yv[0] - X[0] * Yv[2], X[0] * Yv[1] - X[1] * Yv[0]], l = Math.hypot(...n) || 1; d.push(...p, n[0] / l, n[1] / l, n[2] / l, u, v); }
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i, b = a + GX + 1; k.push(a, b, a + 1, a + 1, b, b + 1); }
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(k), gl.STATIC_DRAW); return { va, n: k.length };
  });

  const dan = (im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const K = DS.map(() => ({ a: null, b: null, t: 1, lan: 0 })), mau = { n: null, s: null };
  const nap = async (i, url) => { const k = K[i], lan = ++k.lan, im = new Image(); im.src = url; await im.decode(); if (lan !== k.lan) return; if (!k.a) { k.a = dan(im); return; } if (k.b) { gl.deleteTexture(k.a); k.a = k.b; } k.b = dan(im); k.t = 0; };

  let W = 1, H = 1, tl = Math.min(devicePixelRatio || 1, 2), cam = null;
  const co = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * tl); cv.height = Math.round(H * tl); cam = null; };
  /* máy quay: cạnh đáy áo đứng trước nằm đúng chỗ (dayY, tính từ mép trên của khung), áo cao caoAo điểm ảnh */
  const datMay = (dayY, caoAo) => {
    const F = 1 / Math.tan(13 * Math.PI / 180), ppu = Math.min(caoAo / CAO, W * .7 / 1.8), kc = F * H / (2 * ppu), g = .185, sg = Math.sin(g), cg = Math.cos(g), m = [0, .62 + kc * sg, R + kc * cg], f = [F * H / W, F], yc = -m[1] * cg + (m[2] - R) * sg, zc = m[1] * sg + (m[2] - R) * cg, ly = (1 - 2 * dayY / H) - F * yc / zc;
    cam = { m, f, lech: [0, ly], len: [0, cg, -sg], truoc: [0, -sg, -cg], dv: [W / ppu / 2, H / ppu / 2], sg, cg };
  };
  const vp = (lx) => { const { m, f, lech, sg, cg } = cam, n = .5, x = 40, A = -(x + n) / (x - n), B = -2 * x * n / (x - n); /* chiếu × nhìn */ const V = [[1, 0, 0, -m[0]], [0, cg, -sg, -(m[1] * cg - m[2] * sg)], [0, sg, cg, -(m[1] * sg + m[2] * cg)], [0, 0, 0, 1]], P = [[f[0], 0, -lx, 0], [0, f[1], -lech[1], 0], [0, 0, A, B], [0, 0, -1, 0]], o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += P[i][k] * V[k][j]; o[j * 4 + i] = s; } return o; };

  const ve = ({ goc, toc, t, dt, nen: cN, san: cS, dayY, caoAo, it }) => {
    if (cv.clientWidth !== W || cv.clientHeight !== H) co(); if (!cam) datMay(dayY, caoAo);
    const tN = hex(cN), tS = hex(cS), kk = it || !mau.n ? 1 : 1 - Math.exp(-dt / 190); mau.n = mau.n ? mau.n.map((v, i) => v + (tN[i] - v) * kk) : tN; mau.s = mau.s ? mau.s.map((v, i) => v + (tS[i] - v) * kk) : tS;
    const D = DS.map((_, i) => { let d = ((i - goc) % N + N) % N; if (d > N / 2) d -= N; const g = d * TAU / N, gan = Math.max(0, 1 - Math.abs(d)); return { i, x: Math.sin(g) * R, z: Math.cos(g) * R, y: Math.sin(g) * .62 + (it ? 0 : Math.sin(t / 1700 + i * 1.3) * .13 * (.35 + .65 * gan)) - toc * .16 * gan, g }; });
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(nen.p); let u = nen.u; gl.uniform3fv(u.mN, mau.n); gl.uniform3fv(u.mS, mau.s); gl.uniform3fv(u.mat_, cam.m); gl.uniform3fv(u.len, cam.len); gl.uniform3fv(u.truoc, cam.truoc); gl.uniform2fv(u.f, cam.f); gl.uniform2fv(u.lech, cam.lech); gl.uniform2fv(u.dv, cam.dv); gl.uniform1f(u.t, it ? 0 : t / 1000); gl.uniform1f(u.xoay, -goc * TAU / N); gl.uniform4fv(u.bong, D.flatMap((d) => [d.x, d.z, d.y, 0])); gl.bindVertexArray(tam); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(ao.p); u = ao.u; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(u.vp, false, vp(0)); gl.uniform3fv(u.mN, mau.n); gl.uniform3fv(u.mat_, cam.m); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1);
    const S = D.sort((a, b) => a.z - b.z), motAo = (d, soi) => { const k = K[d.i]; if (!k.a) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, k.b || k.a); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, k.a); gl.uniform1f(u.tr, k.b ? k.t : 0); gl.uniform4f(u.cho, d.x, 0, d.z, d.y); gl.uniform2f(u.ty, 1, soi ? -1 : 1); gl.uniform1f(u.soi, soi); gl.uniform1f(u.mo, Math.pow(1 - (d.z / R + 1) / 2, .8) * .74); gl.bindVertexArray(luoi[d.i].va); gl.drawElements(gl.TRIANGLES, luoi[d.i].n, gl.UNSIGNED_SHORT, 0); };
    S.forEach((d) => motAo(d, .2)); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); S.forEach((d) => { gl.clear(gl.DEPTH_BUFFER_BIT); motAo(d, 0); });
    K.forEach((k) => { if (k.b) { k.t = it ? 1 : Math.min(1, k.t + dt / 320); if (k.t >= 1) { gl.deleteTexture(k.a); k.a = k.b; k.b = null; } } });
  };
  /* Chọn độ nét một lần, trước khi hiện. Không dựa vào số hình mỗi giây: iPhone tiết kiệm pin luôn chạy 30 hình/giây dù máy khoẻ */
  const thu = (ve1) => { const m = new Uint8Array(4), do1 = () => { const a = performance.now(); ve1(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, m); return performance.now() - a; }; do1(); if (Math.min(do1(), do1()) > 26 && tl > 1.4) { tl = 1.4; co(); ve1(); } };
  co(); return { ve, nap, thu, lai: () => { cam = null; }, du: () => K.every((k) => k.a) };
};
