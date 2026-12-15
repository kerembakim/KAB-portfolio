(function () {
  const $ = (id) => document.getElementById(id);
  const WORKS = "assets/works/";
  const catName = Object.fromEntries(CATEGORIES);

  const reveal = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); reveal.unobserve(e.target); }
    }),
    { rootMargin: "0px 0px -8% 0px" }
  );

  const filters = $("filters");
  CATEGORIES.forEach(([key, label]) => {
    if (key !== "all" && !PROJECTS.some((p) => p.category === key)) return;
    const b = document.createElement("button");
    b.textContent = label;
    b.dataset.cat = key;
    b.setAttribute("role", "tab");
    if (key === "all") b.classList.add("is-active");
    b.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((x) => x.classList.toggle("is-active", x === b));
      renderGrid(key);
    });
    filters.appendChild(b);
  });

  const grid = $("grid");
  function openProject(p) {
    openViewer(
      p.title, p.description, p.tools,
      p.images.map(([file, label]) => ({ src: `${WORKS}${p.folder}/${file}`, thumb: `${WORKS}${p.folder}/thumb/${file}`, label }))
    );
  }

  function renderGrid(cat) {
    grid.innerHTML = "";
    PROJECTS.filter((p) => cat === "all" || p.category === cat).forEach((p, i) => {
      const card = document.createElement("button");
      card.className = "card" + (p.featured && cat === "all" ? " card--featured" : "");
      card.style.transitionDelay = `${Math.min(i % 3, 2) * 80}ms`;
      card.setAttribute("aria-label", `Open project: ${p.title}`);
      card.innerHTML = `
        <img src="${WORKS}${p.folder}/thumb/${p.cover}" alt="${p.title}" loading="lazy" />
        <span class="card__count">${p.images.length} images</span>
        <div class="card__info">
          <div class="card__cat">${catName[p.category] || ""}</div>
          <div class="card__title">${p.title}</div>
        </div>`;
      card.addEventListener("click", () => openProject(p));
      grid.appendChild(card);
      reveal.observe(card);
    });
  }
  renderGrid("all");

  const designGrid = $("designGrid");
  const designImages = DESIGN_WORKS.images.map(([file, label]) => ({
    src: `${WORKS}${DESIGN_WORKS.folder}/${file}`,
    thumb: `${WORKS}${DESIGN_WORKS.folder}/thumb/${file}`,
    label,
  }));
  designImages.forEach((img, i) => {
    const b = document.createElement("button");
    b.className = "design-item";
    b.setAttribute("aria-label", `Open ${img.label}`);
    b.innerHTML = `<img src="${img.thumb}" alt="${img.label}" loading="lazy" />`;
    b.addEventListener("click", () =>
      openViewer("2D & Branding", "Logo, badge and merch designs made in Adobe Illustrator.", ["Illustrator", "Photoshop"], designImages, i)
    );
    designGrid.appendChild(b);
    reveal.observe(b);
  });

  const viewer = $("viewer"), vImg = $("viewerImg"), vCap = $("viewerCaption"), vThumbs = $("viewerThumbs");
  let images = [], index = 0, lastFocus = null;

  function openViewer(title, desc, tools, imgs, start = 0) {
    images = imgs;
    lastFocus = document.activeElement;
    $("viewerTitle").textContent = title;
    $("viewerDesc").textContent = desc;
    $("viewerTools").innerHTML = tools.map((t) => `<li>${t}</li>`).join("");
    vThumbs.innerHTML = "";
    images.forEach((img, i) => {
      const t = document.createElement("button");
      t.innerHTML = `<img src="${img.thumb}" alt="${img.label}" />`;
      t.setAttribute("aria-label", img.label);
      t.addEventListener("click", () => show(i));
      vThumbs.appendChild(t);
    });
    const single = images.length < 2;
    $("viewerPrev").hidden = single;
    $("viewerNext").hidden = single;
    show(start);
    viewer.classList.add("is-open");
    viewer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("viewerClose").focus();
  }

  function show(i) {
    index = (i + images.length) % images.length;
    const img = images[index];
    vImg.classList.add("is-loading");
    vImg.onload = () => vImg.classList.remove("is-loading");
    vImg.src = img.src;
    vImg.alt = img.label;
    vCap.textContent = `${img.label} · ${index + 1} / ${images.length}`;
    [...vThumbs.children].forEach((t, n) => t.classList.toggle("is-active", n === index));
    if (images.length > 1) new Image().src = images[(index + 1) % images.length].src;
  }

  function closeViewer() {
    viewer.classList.remove("is-open");
    viewer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  $("viewerClose").addEventListener("click", closeViewer);
  $("viewerPrev").addEventListener("click", () => show(index - 1));
  $("viewerNext").addEventListener("click", () => show(index + 1));
  viewer.addEventListener("click", (e) => { if (e.target.classList.contains("viewer__stage")) closeViewer(); });
  document.addEventListener("keydown", (e) => {
    if (!viewer.classList.contains("is-open")) return;
    if (e.key === "Escape") closeViewer();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  let touchX = null;
  viewer.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  const nav = $("nav"), toggle = $("navToggle"), links = $("navLinks");
  const navItems = [...links.querySelectorAll('a[href^="#"]')]
    .map((a) => ({ a, section: document.querySelector(a.getAttribute("href")) }))
    .filter((x) => x.section);
  const markCurrent = () => {
    const line = window.innerHeight * 0.4;
    let current = null;
    let best = -Infinity;
    navItems.forEach((x) => {
      const top = x.section.getBoundingClientRect().top;
      if (top <= line && top >= best) { best = top; current = x; }
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = navItems.reduce((a, b) => (a.section.offsetTop > b.section.offsetTop ? a : b));
    }
    navItems.forEach((x) => x.a.classList.toggle("is-current", x === current));
  };
  const onScroll = () => { nav.classList.toggle("is-scrolled", window.scrollY > 40); markCurrent(); };
  window.addEventListener("resize", markCurrent);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("no-scroll", open);
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A" && links.classList.contains("is-open")) {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    }
  });

  function goTo(target) {
    const want = () => parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    target.scrollIntoView({ behavior: "smooth" });
    let tries = 0, lastY = -1;
    const check = () => {
      if (window.scrollY !== lastY) { lastY = window.scrollY; return setTimeout(check, 150); }
      const off = Math.abs(target.getBoundingClientRect().top - want());
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (off > 4 && !atBottom && tries++ < 4) {
        target.scrollIntoView({ behavior: "smooth" });
        lastY = -1;
        setTimeout(check, 300);
      }
    };
    setTimeout(check, 300);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute("href");
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    history.replaceState(null, "", id);
    goTo(target);
  });

  const gameStart = $("gameStart"), gamePlayer = $("gamePlayer"), gameFs = $("gameFullscreen");
  let gameFrame = null;
  gameStart.addEventListener("click", () => {
    if (location.protocol === "file:") {
      gameStart.querySelector(".game__size").textContent =
        "The demo can only be played on the website.";
      return;
    }
    gameFrame = document.createElement("iframe");
    gameFrame.src = "games/roll-that/index.html";
    gameFrame.title = "Roll That! playable demo";
    gameFrame.allow = "autoplay; fullscreen; gamepad";
    gameFrame.allowFullscreen = true;
    gameFrame.addEventListener("load", () => gameFrame.focus());
    gamePlayer.innerHTML = "";
    gamePlayer.appendChild(gameFrame);
    gamePlayer.classList.add("is-playing");
    gameFs.disabled = false;
  });
  gameFs.addEventListener("click", () => {
    if (!gameFrame) return;
    const el = gameFrame;
    (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el);
    gameFrame.focus();
  });

  $("heroPlay").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("games").scrollIntoView({ behavior: "smooth" });
    if (!gameFrame) gameStart.click();
  });

  const hhStart = $("hhStart"), hhVideo = $("hhVideo");
  hhStart.addEventListener("click", () => {
    hhStart.hidden = true;
    hhVideo.play().catch(() => {});
  });
  $("heroWatch").addEventListener("click", (e) => {
    e.preventDefault();
    $("hollow-heart").scrollIntoView({ behavior: "smooth", block: "center" });
    if (!hhStart.hidden) hhStart.click();
  });

  const HERO_SLIDES = [
    ["scifi", "works/scifi/scifi3.jpg", "center"],
    ["hollow-heart", "video/hero-clip1.mp4", "center"],
    ["creature", "works/creature/alienrender2.jpg", "60% center"],
    ["ar", "works/as-gun/as-gun-1.jpg", "center"],
    ["hollow-heart", "video/hero-clip2.mp4", "center"],
    ["perfume", "works/perfume/parfume.jpg", "65% center"],
    ["viking-axe", "works/viking-axe/viking-axe2.jpg", "70% center"],
    ["hollow-heart", "video/hero-clip3.mp4", "center"],
  ];
  const SLIDE_SECONDS = 7;
  const heroSlides = $("heroSlides"), heroCaption = $("heroCaption");
  const slides = HERO_SLIDES.map(([id, file, pos], i) => {
    const src = "assets/" + file;
    const isVideo = file.endsWith(".mp4");
    let el;
    if (i === 0) el = heroSlides.querySelector(".hero__bg");
    else if (isVideo) {
      el = document.createElement("video");
      el.muted = true; el.defaultMuted = true; el.playsInline = true; el.preload = "none";
      el.setAttribute("muted", ""); el.setAttribute("aria-hidden", "true");
      el.style.objectPosition = pos;
    } else el = document.createElement("div");
    el.className = "hero__bg" + (isVideo ? " hero__bg--video" : "") + (i === 0 ? " is-active" : "");
    el.dataset.src = src;
    if (!isVideo) el.style.backgroundPosition = pos;
    if (i === 0) el.style.backgroundImage = `url('${src}')`;
    else heroSlides.appendChild(el);
    const project = id === "hollow-heart"
      ? { title: "Hollow Heart", open: () => $("hollow-heart").scrollIntoView({ behavior: "smooth", block: "center" }) }
      : { title: PROJECTS.find((p) => p.id === id).title, open() { openProject(PROJECTS.find((p) => p.id === id)); } };
    return { el, isVideo, project };
  });
  let current = 0;
  const setCaption = () => { heroCaption.querySelector("span").textContent = slides[current].project.title; };
  setCaption();
  heroCaption.addEventListener("click", () => slides[current].project.open());

  function nextSlide(step = 1) {
    const next = (current + step) % slides.length;
    const s = slides[next], target = s.el;
    const go = () => {
      const old = slides[current];
      old.el.classList.replace("is-active", "is-leaving");
      setTimeout(() => { old.el.classList.remove("is-leaving"); if (old.isVideo) old.el.pause(); }, 1800);
      target.classList.add("is-active");
      current = next;
      heroCaption.classList.add("is-changing");
      setTimeout(() => { setCaption(); heroCaption.classList.remove("is-changing"); }, 400);
      if (s.isVideo) {
        const wait = Math.max(3, (target.duration || SLIDE_SECONDS) - 1.5);
        setTimeout(nextSlide, wait * 1000);
      } else setTimeout(nextSlide, SLIDE_SECONDS * 1000);
    };
    if (s.isVideo) {
      let started = false;
      const start = () => {
        if (started) return; started = true;
        target.currentTime = 0;
        target.play().then(go).catch(() => nextSlide(step + 1));
      };
      if (!target.src) { target.src = target.dataset.src; target.preload = "auto"; target.load(); }
      if (target.readyState >= 3) start();
      else {
        target.addEventListener("canplay", start, { once: true });
        setTimeout(() => { if (!started) { started = true; nextSlide(step + 1); } }, 10000);
      }
      return;
    }
    if (target.style.backgroundImage) return go();
    const img = new Image();
    img.onload = () => { target.style.backgroundImage = `url('${target.dataset.src}')`; go(); };
    img.onerror = () => setTimeout(nextSlide, SLIDE_SECONDS * 1000);
    img.src = target.dataset.src;
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(nextSlide, SLIDE_SECONDS * 1000);

  $("year").textContent = new Date().getFullYear();
})();
