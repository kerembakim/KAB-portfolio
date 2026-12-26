// Halkanın ölçüleri ve fare isabeti: iki çizim yöntemi de bunu kullanır.
function ringGeometry() {
  const g = {};
  function measure() {
    g.w = innerWidth; g.h = innerHeight;
    const portrait = g.h > g.w;
    const aspect = portrait ? .84 : 16 / 9;
    // Başlık ile alttaki proje adı arasında kalan boşluk
    const top = document.querySelector(".top").getBoundingClientRect().bottom;
    const room = document.querySelector(".caption").getBoundingClientRect().top - top;
    g.pw = Math.min(g.w * (portrait ? .78 : .55), Math.min(g.h * (portrait ? .5 : .54), room - 14) * aspect, 1100);
    g.ph = g.pw / aspect;
    g.cy = Math.min(g.h * (portrait ? .02 : .045), g.h / 2 - top - g.ph / 2 - 7);
    g.R = g.pw * 1.45; g.D = g.pw * 2.4;
    g.step = g.pw * 1.09 / g.R;
  }
  // Ekrandaki noktanın hangi panele denk geldiği: ortadan uzaklık (0, ±1 …) ya da null
  function hit(x, y, pos) {
    const px = x - g.w / 2, py = g.h / 2 - y - g.cy;
    for (let k = Math.round(pos) - 2; k <= Math.round(pos) + 2; k++) {
      const c = (k - pos) * g.step, half = g.pw / g.R / 2;
      const at = (ang) => { const z = g.R * Math.cos(ang) - g.R, s = g.D / (g.D - z); return [g.R * Math.sin(ang) * s, s]; };
      if (Math.abs(c) > 1.3) continue;
      const [l] = at(c - half), [r] = at(c + half), [, s] = at(c);
      if (px >= l && px <= r && Math.abs(py) <= g.ph / 2 * s) return k - Math.round(pos);
    }
    return null;
  }
  return { g, measure, hit };
}

// Kavisli ekran halkası (WebGL2). Ölçüler piksel: z=0 düzlemi ekranla birebir çakışır,
// bu sayede ortadaki ekran proje sayfasındaki ilk görselin tam üstüne oturabilir.
function createRing(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;

  const SEG_X = 32, SEG_Y = 18;
  const VS = `#version 300 es
  in vec2 a;
  uniform vec2 uRes, uSize, uTC, uTS;
  uniform float uTheta, uR, uD, uT, uCy;
  out vec2 vA; out float vShade; out float vFace;
  void main() {
    float ang = uTheta + (a.x - .5) * uSize.x / uR;
    vec3 c = vec3(uR * sin(ang), (a.y - .5) * uSize.y, uR * cos(ang) - uR);
    vec3 f = vec3(uTC + (a - .5) * uTS, 0.);
    vec3 p = mix(c, f, uT);
    float w = (uD - p.z) / uD;
    gl_Position = vec4(p.x * 2. / uRes.x, (p.y + uCy * w * (1. - uT)) * 2. / uRes.y, 0., w);
    vA = a;
    // Halkanın ufkunun arkasında kalan kısım eksi olur ve çizilmez
    vFace = mix(cos(ang) - uR / (uR + uD), 1., uT);
    vShade = mix(smoothstep(.1, .95, cos(ang)), 1., uT);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 vA; in float vShade; in float vFace;
  uniform sampler2D uTex;
  uniform vec2 uPx; uniform float uAspect, uWire, uAlpha, uContain; uniform vec3 uTone;
  out vec4 o;
  float line(float v) { float d = abs(fract(v - .5) - .5) / fwidth(v); return 1. - min(d, 1.); }
  void main() {
    if (vFace < 0.) discard;
    float box = uPx.x / uPx.y;
    vec2 s = box > uAspect ? vec2(1., uAspect / box) : vec2(box / uAspect, 1.);
    vec2 uv = (vA - .5) * s + .5; uv.y = 1. - uv.y;
    vec3 col = texture(uTex, uv).rgb;
    if (uContain > .5) { // logolar kesilmez, kenarları kendi zemin rengiyle dolar
      vec2 c = box > uAspect ? vec2(box / uAspect, 1.) : vec2(1., uAspect / box);
      vec2 cv = (vA - .5) * c + .5; cv.y = 1. - cv.y;
      vec2 off = step(vec2(.003), cv) * step(cv, vec2(.997));
      col = mix(textureLod(uTex, vec2(.006), 0.).rgb, texture(uTex, cv).rgb, off.x * off.y);
    }
    vec2 g = vA * vec2(${SEG_X}., ${SEG_Y}.);
    float w = max(max(line(g.x), line(g.y)), line(g.x - g.y));
    float lum = dot(col, vec3(.3, .59, .11));
    vec3 clay = uTone * .55 + lum * .4;
    col = mix(col, mix(clay, vec3(.96), w * .16), uWire);
    col = mix(uTone * .6, col, .35 + .65 * vShade);
    vec2 q = abs(vA - .5) * uPx - uPx * .5 + 4.;
    float d = length(max(q, 0.)) - 4.;
    float al = uAlpha * (1. - smoothstep(-1., .5, d));
    o = vec4(col * al, al);
  }`;

  const U = {};
  let textures = [];
  function init() {
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    });
    gl.bindAttribLocation(prog, 0, "a");
    gl.linkProgram(prog); gl.useProgram(prog);
    ["uRes", "uSize", "uTC", "uTS", "uTheta", "uR", "uD", "uT", "uCy", "uPx", "uAspect", "uWire", "uAlpha", "uTone", "uContain"]
      .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

    const v = [], ix = [];
    for (let y = 0; y <= SEG_Y; y++) for (let x = 0; x <= SEG_X; x++) v.push(x / SEG_X, y / SEG_Y);
    for (let y = 0; y < SEG_Y; y++) for (let x = 0; x < SEG_X; x++) {
      const i = y * (SEG_X + 1) + x;
      ix.push(i, i + 1, i + SEG_X + 2, i, i + SEG_X + 2, i + SEG_X + 1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    textures = [];
  }
  init();

  const { g, measure, hit } = ringGeometry();
  function resize() {
    measure();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(g.w * dpr); canvas.height = Math.round(g.h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();

  function setTexture(i, source, width, height, mip = true, contain = false) {
    let t = textures[i];
    if (!t) t = textures[i] = { tex: gl.createTexture() };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.aspect = width / height; t.contain = contain;
  }

  // list: halkadaki dokuların numaraları, sırayla
  function draw({ list, pos, open, rect, wire, tone, fade }) {
    const count = list.length;
    const wrap = (d) => ((d + count / 2) % count + count) % count - count / 2;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, g.w, g.h); gl.uniform2f(U.uSize, g.pw, g.ph);
    gl.uniform1f(U.uR, g.R); gl.uniform1f(U.uD, g.D); gl.uniform1f(U.uCy, g.cy);
    gl.uniform3fv(U.uTone, tone); gl.uniform1f(U.uWire, wire);
    for (let i = 0; i < count; i++) {
      const tx = textures[list[i]];
      if (!tx) continue;
      const off = wrap(i - pos), centre = Math.abs(off) < .5;
      const theta = off * g.step + (centre ? 0 : Math.sign(off) * open);
      if (Math.abs(theta) > 1.9) continue;
      const t = centre ? open : 0;
      const tw = rect ? rect.width : g.pw, th = rect ? rect.height : g.ph;
      gl.uniform1f(U.uTheta, theta); gl.uniform1f(U.uT, t);
      gl.uniform2f(U.uTS, tw, th);
      if (rect) gl.uniform2f(U.uTC, rect.left + tw / 2 - g.w / 2, g.h / 2 - rect.top - th / 2);
      gl.uniform2f(U.uPx, g.pw + (tw - g.pw) * t, g.ph + (th - g.ph) * t);
      gl.uniform1f(U.uAspect, tx.aspect);
      gl.uniform1f(U.uContain, tx.contain ? 1 : 0);
      gl.uniform1f(U.uAlpha, fade * (centre ? 1 : 1 - open));
      gl.bindTexture(gl.TEXTURE_2D, tx.tex);
      gl.drawElements(gl.TRIANGLES, SEG_X * SEG_Y * 6, gl.UNSIGNED_SHORT, 0);
    }
  }

  return { gl, g, init, resize, setTexture, draw, hit };
}

// Yedek halka: WebGL yoksa ya da site dosyaya çift tıklanarak açıldıysa (tarayıcı o zaman
// görselleri WebGL'e vermez). Her ekran, silindire dizilmiş ince HTML şeritlerinden oluşur.
function createDomRing(canvas) {
  const { g, measure, hit } = ringGeometry();
  const STRIPS = 16, PANELS = 5;
  const el = document.createElement("div");
  el.className = "domring";
  canvas.before(el);
  const pool = Array.from({ length: PANELS }, () => {
    const strips = Array.from({ length: STRIPS }, () => {
      const d = document.createElement("div");
      d.append(document.createElement("i"));
      el.append(d);
      return d;
    });
    return { strips, key: "" };
  });
  const images = [];

  function resize() { measure(); el.style.perspective = g.D + "px"; pool.forEach((p) => { p.key = ""; }); }
  resize();

  function setTexture(i, source, width, height, mip, contain) {
    if (!source.src) return;
    images[i] = { src: source.src, aspect: width / height, contain };
    pool.forEach((p) => { p.key = ""; });
  }

  function paint(panel, im, id, paper) {
    const key = id + im.src;
    if (panel.key === key) return;
    panel.key = key;
    const box = g.pw / g.ph, wide = im.contain ? im.aspect > box : im.aspect < box;
    const w = wide ? g.pw : g.ph * im.aspect, h = wide ? g.pw / im.aspect : g.ph;
    const sw = g.pw / STRIPS;
    panel.strips.forEach((d, n) => {
      // Şeritler arasında çizgi görünmesin diye her biri yarım piksel taşar
      d.style.width = sw + 1 + "px"; d.style.height = g.ph + "px";
      d.style.marginLeft = -(sw + 1) / 2 + "px"; d.style.marginTop = -g.ph / 2 + "px";
      d.style.background = `url("${im.src}") ${(g.pw - w) / 2 - n * sw}px ${(g.ph - h) / 2}px / ${w}px ${h}px no-repeat ${paper || "#111"}`;
    });
  }

  function draw({ list, papers, pos, open, rect, wire, fade }) {
    const count = list.length, near = Math.round(pos);
    pool.forEach((panel, slot) => {
      // Her panel sabit bir sıra numarasını taşır, böylece dönerken görsel yeniden yüklenmez
      const k = near + ((slot - near) % PANELS + PANELS + 2) % PANELS - 2;
      const i = (k % count + count) % count, im = images[list[i]];
      const off = k - pos, centre = k === near;
      const t = centre ? open : 0;
      const theta = off * g.step + (centre ? 0 : Math.sign(off) * open);
      if (im) paint(panel, im, list[i], papers[i]);
      const tw = rect ? rect.width : g.pw, th = rect ? rect.height : g.ph;
      panel.strips.forEach((d, n) => {
        const u = (n + .5) / STRIPS - .5, a = theta + u * g.pw / g.R;
        const seen = im && Math.cos(a) > g.R / (g.R + g.D) + .02;
        d.style.visibility = seen ? "" : "hidden";
        if (!seen) return;
        const mix = (from, to) => from + (to - from) * t;
        const x = mix(g.R * Math.sin(a), rect ? rect.left + tw / 2 - g.w / 2 + u * tw : 0);
        const y = mix(-g.cy, rect ? rect.top + th / 2 - g.h / 2 : 0);
        const z = mix(g.R * Math.cos(a) - g.R, 0);
        d.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${a * (1 - t)}rad) scale(${mix(1, tw / g.pw)},${mix(1, th / g.ph)})`;
        d.style.opacity = fade * (centre ? 1 : 1 - open);
        d.firstChild.style.opacity = wire * .55;
      });
    });
  }
  return { dom: true, el, g, resize, setTexture, draw, hit };
}
