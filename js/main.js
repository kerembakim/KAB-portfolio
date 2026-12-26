(function () {
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement, body = document.body;
  const mod = (a, n) => ((a % n) + n) % n;

  /* ---------- Projeler ve bölümler ---------- */
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const designs = DESIGN_WORKS.images.map(([file, label, tone, paper], i, list) => ({
    ...DESIGN_WORKS, id: slug(label), title: label, tone, paper, hero: file,
    images: [list[i], ...list.filter((x) => x[0] !== file)],
  }));
  const works = RING.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean);
  const items = [...works, ...GAMES, ...designs].map((p, index) => {
    const path = `assets/works/${p.folder}/`;
    const images = (p.images || []).map(([file, label]) => ({ src: path + file, label }));
    if (p.hero) {
      const src = path + p.hero;
      const at = images.findIndex((m) => m.src === src);
      images.unshift(at < 0 ? { src, label: "Render" } : images.splice(at, 1)[0]);
    }
    const n = parseInt(p.tone.slice(1), 16);
    return {
      ...p, images, index,
      full: p.poster || images[0].src,
      thumb: p.poster || images[0].src.replace(/([^/]+)$/, "thumb/$1"),
      rgb: [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255),
    };
  });
  const sectionOf = (p) => (p.category === "game" ? "games" : p.category === "design" ? "2d" : "3d");
  const SECTIONS = Object.fromEntries(["3d", "games", "2d"].map((k) => [k, items.filter((p) => sectionOf(p) === k)]));
  let section = "3d", list = SECTIONS[section], N = list.length;
  const at = (k) => list[mod(k, N)];
  // Az işi olan bölümde liste tekrarlanır, halka her zaman tam tur döner
  const around = () => Array.from({ length: Math.ceil(6 / N) }, () => list).flat();

  /* ---------- Halka ---------- */
  const canvas = $("ring");
  let ring = null;
  try { if (location.protocol !== "file:") ring = createRing(canvas); } catch (e) { console.warn(e); }
  if (!ring) ring = createDomRing(canvas);
  const showRing = (on) => [canvas, ring.el].forEach((e) => { if (e) e.style.visibility = on ? "" : "hidden"; });

  let pos = 0, target = 0, base = 0, wire = 0, open = 0, rect = null, dirty = true;
  let current = null, last = 0, fade = 1, ready = false, isOpen = false;
  const loop = { el: null, item: null };

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, .05) || .016;
    last = now;
    const before = pos;
    pos += (target - pos) * (reduced ? 1 : 1 - Math.exp(-dt * 6.5));
    if (Math.abs(target - pos) < .0004) pos = target;
    const speed = reduced ? 0 : Math.min(Math.abs(pos - before) / dt * .55, 1);
    wire += (speed - wire) * (1 - Math.exp(-dt * (speed > wire ? 14 : 5)));
    if (wire < .003) wire = 0;

    if (fade < 1) { fade = reduced ? 1 : Math.min(1, fade + dt * 2.2); dirty = true; }
    const playing = loop.el && loop.item === current && !loop.el.paused && loop.el.readyState >= 2;
    if (pos === before && !wire && !dirty && !playing) return;
    dirty = false;

    const a = at(Math.floor(pos)).rgb, b = at(Math.floor(pos) + 1).rgb, f = pos - Math.floor(pos);
    const tone = a.map((v, i) => v + (b[i] - v) * f);
    root.style.setProperty("--tone", `rgb(${tone.map((v) => Math.round(v * 255)).join()})`);
    setCurrent(at(Math.round(pos)));
    if (ring.gl && ring.gl.isContextLost()) return;
    if (playing && ring.gl) ring.setTexture(loop.item.index, loop.el, loop.el.videoWidth, loop.el.videoHeight, false);
    ring.draw({ list: ids, papers, pos, open, rect, wire, tone, fade });
  }

  let ids, papers;
  const fillRing = () => { ids = around().map((p) => p.index); papers = around().map((p) => p.paper); };
  fillRing();
  function setCurrent(p) {
    if (p === current) return;
    current = p;
    $("capTitle").textContent = p.title;
    document.querySelectorAll("#ticks .tick").forEach((t) => {
      const on = t.item === p;
      t.classList.toggle("is-on", on);
      on ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current");
    });
    document.querySelectorAll("#ticks .group").forEach((g) => g.classList.toggle("is-on", g.cat === p.category));
    if (ready) sharpen();
    playLoop();
  }

  // Alttaki çizgiler: 3D bölümünde türlere göre gruplanır ve grubun adı altında yazar
  function buildTicks() {
    const cats = [...new Set(list.map((p) => p.category))];
    $("ticks").replaceChildren(...cats.map((c) => {
      const g = document.createElement("div"), row = document.createElement("div");
      g.className = "group"; g.cat = c; row.className = "group__ticks";
      const inGroup = list.filter((p) => p.category === c);
      inGroup.forEach((p) => {
        const b = document.createElement("button");
        b.className = "tick"; b.item = p; b.title = p.title;
        b.setAttribute("aria-label", p.title);
        b.addEventListener("click", () => goTo(p));
        row.append(b);
      });
      g.append(row);
      if (cats.length > 1) {
        const name = document.createElement("button");
        name.className = "group__name"; name.textContent = CATEGORIES[c];
        name.addEventListener("click", () => goTo(inGroup[0]));
        g.append(name);
      }
      return g;
    }));
    document.querySelectorAll(".tabs a").forEach((a) =>
      a.hash === "#" + section ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }
  function setSection(key, p) {
    if (key === section) return;
    section = key; list = SECTIONS[key]; N = list.length;
    fillRing();
    const k = p ? list.indexOf(p) : 0;
    clearTimeout(snapTimer); drag = null;
    base = target = k; pos = reduced || isOpen ? k : k + 1.4; fade = isOpen ? 1 : 0;
    dirty = true;
    buildTicks();
  }
  // Bir ya da daha fazla adım: küçük bir hareket bile en az bir proje ilerletir
  function snap() {
    const d = target - base;
    base = target = Math.abs(d) < .12 ? base : base + Math.sign(d) * Math.max(1, Math.round(Math.abs(d)));
  }
  const step = (n) => { base = target = Math.round(base) + n; };
  function goTo(p) {
    setSection(sectionOf(p), p);
    const d = list.indexOf(p) - Math.round(base), half = Math.floor((N - 1) / 2);
    step(mod(d + half, N) - half);
  }

  /* ---------- Dokular ---------- */
  const load = (src) => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = src; });
  const contain = (p, aspect) => p.category === "design" && aspect < 1.5;
  const sharp = new Set();
  async function sharpen() {
    if (Math.min(innerWidth, innerHeight) < 600) return;
    for (const k of [0, 1, -1]) {
      const p = at(list.indexOf(current) + k), i = p.index;
      if (sharp.has(i) || p.poster) continue;
      sharp.add(i);
      try {
        const m = await load(p.full);
        if (ring.dom) { ring.setTexture(i, m, m.naturalWidth, m.naturalHeight, true, contain(p, m.naturalWidth / m.naturalHeight)); dirty = true; continue; }
        const c = document.createElement("canvas"), s = Math.min(1, 1600 / m.naturalWidth);
        c.width = m.naturalWidth * s; c.height = m.naturalHeight * s;
        c.getContext("2d").drawImage(m, 0, 0, c.width, c.height);
        ring.setTexture(i, c, c.width, c.height, true, contain(p, c.width / c.height));
        dirty = true;
      } catch { sharp.delete(i); }
    }
  }
  function playLoop() {
    const p = current;
    if (loop.el) loop.el.pause();
    if (!ready || !ring.gl || !p.loop || reduced || isOpen) return;
    if (!loop.el) {
      loop.el = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src: p.loop });
      loop.item = p;
    }
    loop.el.play().catch(() => {});
  }
  async function loadThumbs() {
    let done = 0;
    await Promise.all(items.map(async (p, i) => {
      try {
        const m = await load(p.thumb);
        p.aspect = m.naturalWidth / m.naturalHeight;
        ring.setTexture(i, m, m.naturalWidth, m.naturalHeight, true, contain(p, p.aspect));
      } catch { console.warn("Görsel yüklenemedi:", p.thumb); }
      $("loader").firstElementChild.textContent = Math.round(++done / items.length * 100);
    }));
    dirty = true;
  }

  /* ---------- Fare, dokunma, klavye ---------- */
  let snapTimer = 0, drag = null;
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    target += Math.max(-1, Math.min(1, d * (e.deltaMode ? 30 : 1) * .0032));
    clearTimeout(snapTimer);
    snapTimer = setTimeout(snap, 130);
  }, { passive: false });
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    clearTimeout(snapTimer);
    drag = { x: e.clientX, from: target, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) { canvas.classList.toggle("is-over", ring.hit(e.clientX, e.clientY, pos) !== null); return; }
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    if (drag.moved > 6) { canvas.classList.add("is-dragging"); target = drag.from - dx / (ring.g.pw * .8); }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const click = drag.moved <= 6 && e.type === "pointerup";
    drag = null;
    canvas.classList.remove("is-dragging");
    snap();
    if (!click) return;
    const k = ring.hit(e.clientX, e.clientY, pos);
    if (k === 0) go(current.id); else if (k) step(k);
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  $("capTitle").addEventListener("click", () => go(current.id));
  document.addEventListener("keydown", (e) => {
    if ($("zoom").open) {
      if (e.key === "ArrowRight") zoomTo(zoomAt + 1);
      if (e.key === "ArrowLeft") zoomTo(zoomAt - 1);
      return;
    }
    if (document.querySelector("dialog[open]") || !ready || e.target.closest("video")) return;
    if (e.key === "Escape" && isOpen) go("");
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) isOpen ? sibling(d) : step(d);
  });

  /* ---------- Proje sayfası ---------- */
  const detail = $("detail"), media = $("dMedia");
  let shown = null, zoomAt = 0;

  function player(p) {
    const fig = document.createElement("figure");
    fig.innerHTML = `<div class="player"><img src="${p.poster}" alt="${p.title}" />
      <button class="player__go"><b>${p.playLabel}</b><span>${p.playInfo}</span></button></div>`;
    const box = fig.firstElementChild;
    box.lastElementChild.addEventListener("click", () => {
      if (p.play && location.protocol === "file:") {
        box.querySelector("span").textContent = "The demo can only be played on the website.";
        return;
      }
      const el = document.createElement(p.play ? "iframe" : "video");
      el.src = p.play || p.video;
      if (p.play) {
        Object.assign(el, { title: `${p.title} playable demo`, allow: "autoplay; fullscreen; gamepad", allowFullscreen: true });
        el.addEventListener("load", () => el.focus());
        const full = document.createElement("button");
        full.className = "full"; full.textContent = "Fullscreen";
        full.addEventListener("click", () => { (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); el.focus(); });
        fig.after(full);
      } else Object.assign(el, { controls: true, playsInline: true, poster: p.poster });
      box.replaceChildren(el);
      if (!p.play) { el.play().catch(() => {}); el.focus(); }
    });
    return fig;
  }

  function fill(p) {
    shown = p;
    $("dTitle").textContent = p.title;
    $("dCat").textContent = CATEGORIES[p.category];
    $("dDesc").textContent = p.description;
    $("dTools").textContent = p.tools.join(", ");
    $("dNote").textContent = p.note || "";
    $("dNote").hidden = !p.note;
    media.replaceChildren(); // çalışan oyun ya da video varsa durur
    $("dJump").replaceChildren();
    media.classList.toggle("is-pairs", p.category === "design");
    if (p.poster) media.append(player(p));
    p.images.forEach((m, i) => {
      const fig = document.createElement("figure");
      fig.innerHTML = `<button aria-label="Enlarge: ${m.label}"><img alt="${p.title}, ${m.label}" /></button><figcaption>${m.label}</figcaption>`;
      const img = fig.querySelector("img");
      if (i === 0 && p.aspect) {
        img.style.aspectRatio = p.aspect;
        if (p.aspect < 1.3) fig.style.maxWidth = `calc((100vh - 9rem) * ${p.aspect})`; // kare işler ekrana sığsın
      }
      // Küçük UV görselleri bulanıklaşmasın diye kendi boyutundan büyütülmez
      img.onload = () => { if (img.naturalWidth < 1000) fig.style.maxWidth = img.naturalWidth + "px"; };
      img.src = m.src;
      fig.querySelector("button").addEventListener("click", () => { zoomTo(i); $("zoom").showModal(); });
      media.append(fig);
      if (p.images.findIndex((x) => x.label === m.label) !== i) return; // aynı etiket bir kez yazılır
      const li = document.createElement("li"), b = document.createElement("button");
      b.textContent = m.label;
      b.addEventListener("click", () => fig.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
      li.append(b); $("dJump").append(li);
    });
    detail.scrollTop = 0;
    document.title = `${p.title} | Kerem Ata Bakim`;
  }
  function zoomTo(i) {
    zoomAt = mod(i, shown.images.length);
    const m = shown.images[zoomAt], img = $("zoom").firstElementChild;
    img.src = m.src; img.alt = `${shown.title}, ${m.label}`;
  }
  $("zoom").addEventListener("click", () => $("zoom").close());

  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const until = (test, max) => new Promise((r) => {
    const t0 = performance.now();
    (function f() { test() || performance.now() - t0 > max ? r() : setTimeout(f, 30); })();
  });
  function tween(to, ms) {
    if (reduced) { open = to; dirty = true; return Promise.resolve(); }
    const from = open, t0 = performance.now();
    return new Promise((ok) => (function f() {
      const k = Math.min((performance.now() - t0) / ms, 1);
      open = from + (to - from) * (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
      dirty = true;
      k < 1 ? requestAnimationFrame(f) : ok();
    })());
  }
  const measure = () => { rect = media.querySelector(".player, img").getBoundingClientRect(); };

  async function openProject(p) {
    if (isOpen) {
      if (shown === p) return;
      detail.classList.remove("is-shown");
      goTo(p);
      await wait(260);
      fill(p); measure();
      detail.classList.add("is-shown");
      detail.focus({ preventScroll: true });
      return;
    }
    goTo(p);
    await until(() => Math.abs(target - pos) < .02, 2500);
    isOpen = true;
    if (loop.el) loop.el.pause();
    body.classList.add("is-open");
    $("home").inert = true;
    detail.hidden = false;
    fill(p); measure();
    await tween(1, 900);
    detail.classList.add("is-shown");
    detail.focus({ preventScroll: true });
    await wait(260);
    showRing(false);
  }
  async function closeProject() {
    if (!isOpen) return;
    await until(() => Math.abs(target - pos) < .02, 1500);
    const far = detail.scrollTop > 40;
    if (far) { detail.classList.remove("is-shown"); await wait(250); detail.scrollTop = 0; }
    measure(); dirty = true;
    showRing(true);
    if (!far) { await wait(40); detail.classList.remove("is-shown"); }
    await tween(0, 800);
    media.replaceChildren();
    detail.hidden = true; shown = null; rect = null; isOpen = false; dirty = true;
    body.classList.remove("is-open");
    $("home").inert = false;
    document.title = homeTitle;
    $("capTitle").focus({ preventScroll: true, focusVisible: false });
    playLoop();
  }
  const sibling = (d) => go(list[mod(list.indexOf(shown) + d, N)].id);
  $("dPrev").addEventListener("click", () => sibling(-1));
  $("dNext").addEventListener("click", () => sibling(1));
  $("dClose").addEventListener("click", () => go(""));

  /* ---------- Paneller ---------- */
  Object.entries(CATEGORIES).forEach(([key, label]) => {
    const list = items.filter((p) => p.category === key);
    if (!list.length) return;
    const h = document.createElement("h3");
    h.textContent = label;
    $("indexBody").append(h);
    list.forEach((p) => {
      const a = document.createElement("a");
      const pic = new Image();
      pic.src = p.thumb; pic.alt = "";
      if (p.paper) pic.style.background = p.paper;
      a.href = "#" + p.id; a.append(pic, p.title);
      const show = () => { if (!isOpen) goTo(p); };
      a.addEventListener("pointerenter", show);
      a.addEventListener("focus", show);
      $("indexBody").append(a);
    });
  });
  const sheets = [$("indexSheet"), $("aboutSheet")];
  sheets.forEach((s) => {
    s.addEventListener("cancel", (e) => { e.preventDefault(); go(""); });
    s.addEventListener("click", (e) => { if (e.target === s || e.target.closest("[data-close]")) go(""); });
  });

  /* ---------- Adresler: #viking-axe, #about, #play … ---------- */
  const homeTitle = document.title;
  const OLD = { work: "3d", design: "2d", contact: "about", cv: "about" };
  let queue = Promise.resolve();
  function go(id) {
    if (location.hash.slice(1) === id) return;
    history.pushState(null, "", id ? "#" + id : location.pathname + location.search);
    route();
  }
  const route = () => { queue = queue.then(apply).catch((e) => console.error(e)); };
  async function apply() {
    const raw = decodeURIComponent(location.hash.slice(1)), id = OLD[raw] || raw;
    const sheet = { index: sheets[0], about: sheets[1] }[id];
    sheets.forEach((s) => { if (s !== sheet && s.open) s.close(); });
    const p = items.find((x) => x.id === (id === "play" ? "roll-that" : id));
    if (p) {
      await openProject(p);
      const start = id === "play" && media.querySelector(".player__go");
      if (start) start.click();
      return;
    }
    await closeProject();
    if (SECTIONS[id]) setSection(id);
    if (sheet && !sheet.open) sheet.showModal();
    if (raw === "contact") $("contactHead").scrollIntoView();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute("href").slice(1));
  });
  addEventListener("popstate", route);

  addEventListener("resize", () => {
    ring.resize();
    if (isOpen) measure();
    dirty = true;
  });
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { ring.init(); ring.resize(); sharp.clear(); loadThumbs().then(sharpen); });

  /* ---------- Arka plan: 3D ve Hollow Heart kesitleri ---------- */
  function startBackdrop() {
    const box = $("backdrop"), SECONDS = 7;
    const saving = navigator.connection && navigator.connection.saveData;
    const slides = BACKDROP.filter(([, f]) => !(f.endsWith(".mp4") && (reduced || saving)));
    let now = null, i = -1;
    const later = (s) => setTimeout(next, s * 1000);
    function show(el, seconds) {
      box.append(el);
      el.getBoundingClientRect(); // geçişin baştan başlaması için
      el.classList.add("is-on");
      const old = now;
      now = el;
      if (old) setTimeout(() => { if (old.pause) { old.pause(); old.removeAttribute("src"); old.load(); } old.remove(); }, 2300);
      if (!reduced) later(seconds);
    }
    async function next() {
      if (isOpen || document.hidden) return later(1); // proje açıkken arka plan bekler
      // Ortadaki projenin aynısı arkada da görünmesin
      for (let n = 0; n < slides.length; n++) {
        i = (i + 1) % slides.length;
        if (!current || slides[i][0] !== current.id) break;
      }
      const [, file, where] = slides[i], src = "assets/" + file;
      try {
        if (!file.endsWith(".mp4")) {
          const m = await load(src);
          m.alt = ""; m.style.objectPosition = where;
          return show(m, SECONDS);
        }
        const v = Object.assign(document.createElement("video"), { muted: true, playsInline: true, loop: true, preload: "auto", src });
        v.style.objectPosition = where;
        await Promise.race([
          new Promise((ok, no) => { v.oncanplay = ok; v.onerror = no; }),
          new Promise((_, no) => setTimeout(no, 10000)),
        ]);
        await v.play();
        show(v, Math.max(SECONDS, Math.min(v.duration - 1, 10)));
      } catch { later(1); }
    }
    next();
  }

  /* ---------- Başlangıç ---------- */
  $("year").textContent = new Date().getFullYear();
  loadThumbs().then(() => {
    ready = true;
    ring.resize();
    buildTicks();
    if (!reduced) pos = -4;
    startBackdrop();
    requestAnimationFrame(tick);
    body.classList.remove("is-loading");
    sharpen();
    if (location.hash) route();
  });
})();
