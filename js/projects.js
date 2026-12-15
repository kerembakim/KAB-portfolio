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
    images: [
      ["plushy-1.jpg", "Render"],
      ["plushy-2.jpg", "Render"],
      ["foxviewport.jpg", "Viewport"],
      ["foxuv.jpg", "UV Layout"],
    ],
  },
];

const DESIGN_WORKS = {
  folder: "illustrator",
  images: [
    ["illustrator-4.jpg", "Mountain Goat Logo"],
    ["illustrator-2.jpg", "T-Shirt Mockup"],
    ["illustrator-3.jpg", "Nature Club Badge"],
    ["illustrator-5.jpg", "Actinium Games Logo"],
    ["illustrator-1.jpg", "Goat Emblem"],
    ["illustrator-6.jpg", "Mountaineering Logo"],
  ],
};

const CATEGORIES = [
  ["all", "All"],
  ["hard-surface", "Hard Surface"],
  ["character", "Characters"],
  ["props", "Props"],
  ["environment", "Environments"],
];
