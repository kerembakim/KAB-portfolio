const PROJECTS = [
  {
    id: "viking-axe",
    title: "Viking Axe",
    category: "props",
    tools: ["Blender", "Substance Painter"],
    description:
      "A game-ready Viking battle axe with carved runic patterns on the blade and a leather-wrapped handle. Textured in Substance Painter with an emissive crack detail.",
    folder: "viking-axe",
    cover: "viking-axe.jpg",
    hero: "viking-axe2.jpg",
    tone: "#22366e",
    featured: true,
    images: [
      ["viking-axe4.jpg", "Render"],
      ["viking-axe.jpg", "Render"],
      ["viking-axe2.jpg", "Render"],
      ["viking-axe3.jpg", "Detail"],
      ["axeviewport.jpg", "Viewport"],
      ["axeviewport2.jpg", "Wireframe"],
      ["axeuv.jpg", "UV Layout"],
    ],
  },
  {
    id: "scifi",
    title: "Sci-Fi Hoverbike",
    category: "hard-surface",
    tools: ["Blender", "Substance Painter"],
    description:
      "A futuristic hoverbike and rider, built as a hard-surface study with neon emissive accents and a cinematic lighting setup.",
    folder: "as-scifi",
    cover: "cover.jpg",
    hero: "../scifi/scifi3.jpg",
    tone: "#6e1442",
    featured: true,
    images: [
      ["as-scifi-1.jpg", "Render"],
      ["as-scifi-2.jpg", "Renders"],
      ["as-scifi-4.jpg", "Render"],
      ["as-scifi-3.jpg", "Wireframe"],
      ["as-scifi-5.jpg", "Texture Sets"],
    ],
  },
  {
    id: "creature",
    title: "Alien Creature",
    category: "character",
    tools: ["ZBrush", "Blender", "Substance Painter"],
    description:
      "A quadruped alien creature with glowing bioluminescent details. Sculpted in ZBrush, retopologised and textured for a game pipeline.",
    folder: "creature",
    cover: "alienrender2.jpg",
    hero: "alienrender2.jpg",
    tone: "#7d3f1a",
    featured: true,
    images: [
      ["alienrender2.jpg", "Render"],
      ["alienrender.jpg", "Render"],
      ["monster-viewport.jpg", "Viewport"],
      ["monsteruv.jpg", "Texture Maps"],
    ],
  },
  {
    id: "ar",
    title: "Assault Rifle",
    category: "hard-surface",
    tools: ["Blender", "Substance Painter"],
    description:
      "A hard-surface assault rifle with scope and suppressor, modelled and textured as a game asset.",
    folder: "as-gun",
    cover: "as-gun-1.jpg",
    hero: "as-gun-1.jpg",
    tone: "#414a4d",
    featured: true,
    images: [
      ["as-gun-1.jpg", "Render"],
      ["as-gun-2.jpg", "Detail"],
      ["as-gun-3.jpg", "Detail"],
      ["as-gun-4.jpg", "Detail"],
      ["as-gun-7.jpg", "Render"],
      ["as-gun-5.jpg", "Wireframe & UV"],
      ["as-gun-6.jpg", "Substance Painter Layers"],
    ],
  },
  {
    id: "head",
    title: "Stylized Head",
    category: "character",
    tools: ["Blender", "Substance Painter"],
    description:
      "A stylized character head study focusing on facial features, expression and clean topology.",
    folder: "as-head",
    cover: "cover.jpg",
    hero: "as-head-1.jpg",
    tone: "#6c4b28",
    images: [
      ["as-head-1.jpg", "Render"],
      ["as-head-2.jpg", "Wireframe"],
      ["as-head-3.jpg", "UV Layout"],
    ],
  },
  {
    id: "props",
    title: "Sci-Fi Props",
    category: "props",
    tools: ["Blender"],
    description:
      "A set of sci-fi environment props (a workstation desk, a generator and a cargo crate) with clean topology and UV layouts.",
    folder: "as-props",
    cover: "as-props-2.jpg",
    hero: "as-props-2.jpg",
    tone: "#4b5863",
    images: [
      ["as-props-4.jpg", "Collection"],
      ["as-props-2.jpg", "Workstation"],
      ["as-props-1.jpg", "Generator"],
      ["as-props-3.jpg", "Crate"],
    ],
  },
  {
    id: "star-wars",
    title: "Space Battle: Star Wars Fan Art",
    category: "environment",
    tools: ["Blender"],
    description:
      "A fan-art space scene inspired by Star Wars, modelling the ships and composing a dramatic lighting setup.",
    folder: "star-wars",
    cover: "starwars-lightning.jpg",
    hero: "starwars-lightning.jpg",
    tone: "#154272",
    featured: true,
    images: [
      ["starwars-lightning.jpg", "Render"],
      ["starwarsviewport.jpg", "Viewport"],
    ],
  },
  {
    id: "backpack",
    title: "Adventurer Backpack",
    category: "props",
    tools: ["Blender", "Substance Painter"],
    description:
      "A worn travel backpack prop with straps, pouches and gear, focused on fabric and leather texturing.",
    folder: "as-backpack",
    cover: "cover.jpg",
    hero: "as-backpack-1.jpg",
    tone: "#4b4c2a",
    images: [
      ["as-backpack-1.jpg", "Render"],
      ["as-backpack-2.jpg", "Renders"],
      ["as-backpack-3.jpg", "Texturing & UV"],
    ],
  },
  {
    id: "perfume",
    title: "Berry Perfume",
    category: "props",
    tools: ["Blender", "Substance Painter"],
    description:
      "A product visualisation of a perfume bottle surrounded by berries, with a bold pink colour palette.",
    folder: "perfume",
    cover: "parfume.jpg",
    hero: "parfume.jpg",
    tone: "#8f2446",
    images: [
      ["parfume.jpg", "Render"],
      ["parfumeviewport.jpg", "Viewport"],
      ["parfumeuv.jpg", "UV Layout"],
    ],
  },
  {
    id: "fox",
    title: "Fox Plushie",
    category: "character",
    tools: ["Blender"],
    description: "A cute plush toy fox with a stitched fabric look.",
    folder: "fox",
    cover: "plushy-1.jpg",
    hero: "plushy-1.jpg",
    tone: "#36427f",
    images: [
      ["plushy-1.jpg", "Render"],
      ["plushy-2.jpg", "Render"],
      ["foxviewport.jpg", "Viewport"],
      ["foxuv.jpg", "UV Layout"],
    ],
  },
];

const DESIGN_WORKS = {
  category: "design",
  tools: ["Illustrator", "Photoshop"],
  description: "Logos, badges and merch designs made in Adobe Illustrator.",
  folder: "illustrator",
  // [dosya, ad, oda rengi, logonun zemin rengi]
  images: [
    ["illustrator-4.jpg", "Mountain Goat Logo", "#a3181b", "#fff"],
    ["illustrator-2.jpg", "T-Shirt Mockup", "#6e2a30"],
    ["illustrator-3.jpg", "Nature Club Badge", "#124450", "#141416"],
    ["illustrator-5.jpg", "Actinium Games Logo", "#96083e", "#fff"],
    ["illustrator-1.jpg", "Goat Emblem", "#3a3d45", "#000"],
    ["illustrator-6.jpg", "Mountaineering Logo", "#87510f", "#fff"],
  ],
};

const GAMES = [
  {
    id: "roll-that",
    title: "Roll That!",
    category: "game",
    tools: ["Godot 4", "GDScript", "Game Design", "Pixel Art"],
    description:
      "A pixel-art tavern game where you roll the dice, collect runes and take on bosses layer by layer. Designed and developed by me in Godot. This is an early demo of a game I'm still building.",
    note: "Best played on desktop with a mouse. All rights to this game are reserved by Kerem Ata Bakim, sole proprietorship. This demo may not be downloaded, copied or redistributed.",
    poster: "assets/games/roll-that-cover.jpg",
    play: "games/roll-that/index.html",
    playLabel: "Play demo",
    playInfo: "About 40 MB, runs in your browser",
    tone: "#3f2470",
  },
  {
    id: "hollow-heart",
    title: "Hollow Heart",
    category: "game",
    tools: ["Third-Person Action", "Character Design", "Gameplay", "Prototype"],
    description:
      "A dark third-person action game set in a city under a blood-red sky, developed together with my friend Çağan Meriç. Everything in it is our own work, from the characters to the code. This video walks through the prototype: the core mechanics, combat and a general overview of the game.",
    poster: "assets/video/hollow-heart-poster.jpg",
    loop: "assets/video/hero-clip2.mp4",
    video: "assets/video/hollow-heart.mp4",
    playLabel: "Watch video",
    playInfo: "Prototype overview, 3 minutes",
    tone: "#7a1515",
  },
];

const CATEGORIES = {
  "hard-surface": "Hard surface",
  character: "Characters",
  props: "Props",
  environment: "Environments",
  game: "Games",
  design: "2D design",
};

// "3D Work" bölümündeki sıra: aynı kategoriler yan yana dursun.
// Yeni 3D proje eklerken id'sini buraya, kendi kategorisinin yanına yaz.
const RING = [
  "scifi", "ar",
  "creature", "head", "fox",
  "viking-axe", "backpack", "perfume", "props",
  "star-wars",
];

// Halkanın arkasında dönen görüntüler: [hangi proje, dosya, konum]. .mp4 sessiz video olarak oynar.
const BACKDROP = [
  ["hollow-heart", "video/hero-clip2.mp4", "center"],
  ["creature", "works/creature/alienrender2.jpg", "60% center"],
  ["viking-axe", "works/viking-axe/viking-axe4.jpg", "center"],
  ["hollow-heart", "video/hero-clip1.mp4", "center"],
  ["scifi", "works/scifi/scifi3.jpg", "center"],
  ["star-wars", "works/star-wars/starwars-lightning.jpg", "center"],
  ["hollow-heart", "video/hero-clip3.mp4", "center"],
  ["perfume", "works/perfume/parfume.jpg", "65% center"],
];
