"use strict";
const $ = (id) => document.getElementById(id);
const SAVE = "lafdamons_story_v1";
const regions = [
  {
    name: "Dholakpur 2100",
    desc: "A futuristic city of endless roads, neon signs and skyscrapers.",
    theme: "city",
    ticket: "Jungle Ticket",
    npc: "Professor Baba Tillu",
    mission:
      "Meet Professor Baba Tillu and defeat the Dholakpur final trainer.",
    boss: "Captain Metro",
    lines: [
      "Welcome to my lab, trainer! I am Professor Baba Tillu. Choose a partner and let the adventure begin!",
      "The city has changed a lot, but the Lafdamons are as mischievous as ever. Explore the roads and find the final trainer!",
    ],
  },
  {
    name: "Bada Jungle",
    desc: "A vast green jungle hiding wild Lafdamons and a route to the sea.",
    theme: "jungle",
    ticket: "Island Ticket",
    npc: "Ranger Jhumru",
    mission:
      "Find the ranger, collect the lost supply crate and reach the shore.",
    boss: "Captain Vanraj",
    lines: [
      "Careful in these trees. Some Lafdamons hide in the thick bushes.",
      "The boat is ready, but first help me recover the supply crate!",
    ],
  },
  {
    name: "Ajeeb Island",
    desc: "A strange island full of unusual creatures, winding paths and secrets.",
    theme: "island",
    ticket: "Cave Ticket",
    npc: "Explorer Tiklu",
    mission:
      "Explore the island and discover the hidden entrance to Kala Ghufa.",
    boss: "Captain Samundar",
    lines: [
      "People say the island changes its paths when nobody is looking.",
      "I found crystal dust on the northern trail. It must lead somewhere underground.",
    ],
  },
  {
    name: "Kala Ghufa",
    desc: "A deep cave system illuminated by enormous glowing crystals.",
    theme: "cave",
    ticket: "Electricity Ticket",
    npc: "Dr. Chamak",
    mission:
      "Investigate the crystal chamber and locate the entrance to Bijli Duniya.",
    boss: "Captain Shila",
    lines: [
      "These crystals are humming. That energy is not natural.",
      "The tunnel below this chamber leads to a place that never sleeps: Bijli Duniya.",
    ],
  },
  {
    name: "Bijli Duniya",
    desc: "A brilliant electric world powered by lightning and strange machines.",
    theme: "electric",
    ticket: "Haunted Mansion Ticket",
    npc: "Engineer Current",
    mission:
      "Restore the power core and earn a seat on the flight to Dholakpur.",
    boss: "Captain Voltage",
    lines: [
      "The power grid has been unstable since the crystals started glowing.",
      "Your flight is ready. I hope the skies stay clear on the way home.",
    ],
  },
  {
    name: "Bhootiya Mehal",
    desc: "A haunted mansion where your crashed flight has brought you face to face with a ghost.",
    theme: "haunted",
    ticket: "Final Region Pass",
    npc: "Bhoot Bawla",
    mission:
      "Explore the mansion, uncover who caused the crash and challenge its master.",
    boss: "The Phantom",
    lines: [
      "You should not have landed here. The mansion has been waiting for a visitor.",
      "The ghost brought down your flight. But why? Find the answer inside.",
    ],
  },
];
const starterDefs = [
  {
    name: "Flambun",
    type: "Fire",
    emoji: "🐰",
    bg: "fire",
    desc: "A two-legged orange rabbit with a white belly and a flame-tipped tail.",
    hp: 44,
    atk: 12,
    evolutions: [
      ["Pyrohop", 16, "🐇"],
      ["Inferobun", 36, "🔥"],
    ],
  },
  {
    name: "Bushroot",
    type: "Grass",
    emoji: "🌿",
    bg: "grass",
    desc: "A leafy bush with stick arms and sturdy root legs.",
    hp: 50,
    atk: 10,
    evolutions: [
      ["Thornbush", 16, "🌳"],
      ["Treemonstr", 36, "🌲"],
    ],
  },
  {
    name: "Aquafin",
    type: "Water",
    emoji: "🐟",
    bg: "water",
    desc: "A bright blue fish with quick fins and a powerful tail.",
    hp: 42,
    atk: 13,
    evolutions: [
      ["Aquazor", 16, "🐠"],
      ["Hydragon", 36, "🐉"],
    ],
  },
];
const wildNames = {
  Psychic: ["Prismanta"],
  Fire: [
    "Cindercub",
    "Emberling",
    "Scorchick",
    "Blazetail",
    "Flarekit",
    "Ashpup",
    "Torchimp",
  ],
  Grass: [
    "Mossbit",
    "Twiggle",
    "Leaflet",
    "Thornip",
    "Fernip",
    "Acornox",
    "Bloomlet",
  ],
  Water: [
    "Bubblit",
    "Finnyx",
    "Driplet",
    "Coraloo",
    "Splashfin",
    "Shellyp",
    "Rilloo",
  ],
  Electric: ["Voltiny", "Zaplet", "Coilbug", "Zinglet", "Ampup"],
  Ghost: ["Wispup", "Boolet", "Shadeling", "Hauntlet", "Phantip"],
  Rock: ["Pebblit", "Craglet", "Rumblet", "Bouldo", "Pebblisk"],
};
// Original character-inspired Lafdamons. Each has exactly three stages.
const characterMons = [
  {
    name: "No-Man",
    type: "Ghost",
    emoji: "🎭",
    character: "noman",
    desc: "A mysterious masked wanderer wrapped in a midnight cloak.",
    evolutions: [
      ["No-Maniac", 16, "🌀"],
      ["NullKnight", 36, "🌑"],
    ],
  },
  {
    name: "Ai-yush",
    type: "Fire",
    emoji: "🧢",
    character: "aiyush",
    desc: "A quick-footed challenger with a blazing crest and sporty gear.",
    evolutions: [
      ["Ayushift", 16, "🔥"],
      ["Ayushura", 36, "☄️"],
    ],
  },
  {
    name: "Huh? Mad!",
    type: "Electric",
    emoji: "🤪",
    character: "huhmad",
    desc: "A wild-eyed prankster creature crackling with unpredictable energy.",
    evolutions: [
      ["Huhazard", 16, "⚡"],
      ["Madstorm", 36, "🌩️"],
    ],
  },
  {
    name: "Huss Huss Un",
    type: "Rock",
    emoji: "🍱",
    character: "huss",
    desc: "A sturdy tiffin-box guardian with a fearless, comic attitude.",
    evolutions: [
      ["Huss Hurrican", 16, "🥡"],
      ["Husscalibur", 36, "🛡️"],
    ],
  },
  {
    name: "Ow Kick",
    type: "Fighting",
    emoji: "🥋",
    character: "owkick",
    desc: "A spring-loaded martial creature built around powerful kicks.",
    evolutions: [
      ["Kicklash", 16, "💥"],
      ["Owstrike", 36, "🥊"],
    ],
  },
  {
    name: "FAHH-z",
    type: "Fire",
    emoji: "💨",
    character: "fahhz",
    desc: "A fast, smoky trickster that leaves a streak of glowing sparks.",
    evolutions: [
      ["Fazzle", 16, "✨"],
      ["Fahrenox", 36, "🌋"],
    ],
  },
  {
    name: "Gajar Badmosh",
    type: "Grass",
    emoji: "🥕",
    character: "gajar",
    desc: "A mischievous carrot rogue with leafy hair and a cheeky grin.",
    evolutions: [
      ["Gajarogue", 16, "🥕"],
      ["Carrotron", 36, "🌱"],
    ],
  },
  {
    name: "Ironman",
    type: "Steel",
    emoji: "🧺",
    character: "ironman",
    desc: "A dhoti-and-shirt-wearing laundry ironer who carries a mighty pressing iron.",
    evolutions: [
      ["Pressman", 16, "♨️"],
      ["Iron Maharaj", 36, "👑"],
    ],
  },
  {
    name: "MathsGuy",
    type: "Psychic",
    emoji: "📐",
    character: "mathsguy",
    desc: "A clever maths mentor creature surrounded by floating number-runes.",
    evolutions: [
      ["Mathlete", 16, "➗"],
      ["Mathmagus", 36, "🔢"],
    ],
  },
];
// 16 two-stage lines, 20 additional three-stage lines plus the 3 starters and 9 character lines = 48 species / 128 forms.
const evolutionDex = {
  // Five existing wild species are three-stage.
  Cindercub: [
    ["Cinderclaw", 16, "🔥"],
    ["Pyrolynx", 36, "🐅"],
  ],
  Mossbit: [
    ["Mossling", 16, "🌿"],
    ["Verdantaur", 36, "🌳"],
  ],
  Bubblit: [
    ["Bubblisk", 16, "💧"],
    ["Tsunamite", 36, "🌊"],
  ],
  Voltiny: [
    ["Voltiger", 16, "⚡"],
    ["Thundrake", 36, "🐉"],
  ],
  Wispup: [
    ["Wispirit", 16, "👻"],
    ["Phantasmor", 36, "🌌"],
  ],
  // Remaining sixteen original wild lines have one evolution.
  Emberling: [["Emberox", 24, "🔥"]],
  Scorchick: [["Scorchowl", 24, "🦉"]],
  Blazetail: [["Blazehound", 24, "🐺"]],
  Twiggle: [["Twigrove", 24, "🌳"]],
  Leaflet: [["Leaflare", 24, "🍃"]],
  Thornip: [["Thornox", 24, "🌵"]],
  Finnyx: [["Finshark", 24, "🦈"]],
  Driplet: [["Drizzilla", 24, "🌧️"]],
  Coraloo: [["Coralord", 24, "🪸"]],
  Zaplet: [["Zapwing", 24, "⚡"]],
  Coilbug: [["Coilossus", 24, "🪲"]],
  Boolet: [["Booquake", 24, "👻"]],
  Shadeling: [["Shadefang", 24, "🌑"]],
  Pebblit: [["Pebblord", 24, "🪨"]],
  Craglet: [["Cragoyle", 24, "🗿"]],
  Rumblet: [["Rumbleon", 24, "⛰️"]],
  // Fifteen new three-stage species.
  Flarekit: [
    ["Flarelynx", 16, "🔥"],
    ["Solarclaw", 36, "☀️"],
  ],
  Ashpup: [
    ["Ashhound", 16, "🌋"],
    ["Volcanox", 36, "🌋"],
  ],
  Torchimp: [
    ["Torchilla", 16, "🔥"],
    ["Magmajape", 36, "🦍"],
  ],
  Fernip: [
    ["Fernox", 16, "🍃"],
    ["Sylvabloom", 36, "🌺"],
  ],
  Acornox: [
    ["Oakorn", 16, "🌰"],
    ["Elderbark", 36, "🌳"],
  ],
  Bloomlet: [
    ["Bloomora", 16, "🌸"],
    ["Floraking", 36, "🌼"],
  ],
  Splashfin: [
    ["Splashray", 16, "💦"],
    ["Abyssail", 36, "🌊"],
  ],
  Shellyp: [
    ["Shelladon", 16, "🐚"],
    ["Tortide", 36, "🐢"],
  ],
  Rilloo: [
    ["Rillodon", 16, "💧"],
    ["Riverex", 36, "🌊"],
  ],
  Zinglet: [
    ["Zingor", 16, "⚡"],
    ["Voltusk", 36, "⚡"],
  ],
  Ampup: [
    ["Ampwolf", 16, "🔋"],
    ["Overvolt", 36, "🌩️"],
  ],
  Hauntlet: [
    ["Hauntusk", 16, "👻"],
    ["Dreadwisp", 36, "💀"],
  ],
  Phantip: [
    ["Phantusk", 16, "🌫️"],
    ["Spectragon", 36, "🐉"],
  ],
  Bouldo: [
    ["Boulderox", 16, "🪨"],
    ["Mountainox", 36, "⛰️"],
  ],
  Pebblisk: [
    ["Pebblord", 16, "🪨"],
    ["Titanolith", 36, "💎"],
  ],
};
characterMons.forEach((m) => {
  evolutionDex[m.name] = m.evolutions;
});
const rosterSpecies = 49,
  rosterForms = 128;
const dexRoster = [
  { name: "Flambun", type: "Fire" },
  { name: "Bushroot", type: "Grass" },
  { name: "Aquafin", type: "Water" },
  { name: "Cindercub", type: "Fire" },
  { name: "Emberling", type: "Fire" },
  { name: "Scorchick", type: "Fire" },
  { name: "Blazetail", type: "Fire" },
  { name: "Flarekit", type: "Fire" },
  { name: "Ashpup", type: "Fire" },
  { name: "Torchimp", type: "Fire" },
  { name: "Mossbit", type: "Grass" },
  { name: "Twiggle", type: "Grass" },
  { name: "Leaflet", type: "Grass" },
  { name: "Thornip", type: "Grass" },
  { name: "Fernip", type: "Grass" },
  { name: "Acornox", type: "Grass" },
  { name: "Bloomlet", type: "Grass" },
  { name: "Bubblit", type: "Water" },
  { name: "Finnyx", type: "Water" },
  { name: "Driplet", type: "Water" },
  { name: "Coraloo", type: "Water" },
  { name: "Splashfin", type: "Water" },
  { name: "Shellyp", type: "Water" },
  { name: "Rilloo", type: "Water" },
  { name: "Voltiny", type: "Electric" },
  { name: "Zaplet", type: "Electric" },
  { name: "Coilbug", type: "Electric" },
  { name: "Zinglet", type: "Electric" },
  { name: "Ampup", type: "Electric" },
  { name: "Wispup", type: "Ghost" },
  { name: "Boolet", type: "Ghost" },
  { name: "Shadeling", type: "Ghost" },
  { name: "Hauntlet", type: "Ghost" },
  { name: "Phantip", type: "Ghost" },
  { name: "Pebblit", type: "Rock" },
  { name: "Craglet", type: "Rock" },
  { name: "Rumblet", type: "Rock" },
  { name: "Bouldo", type: "Rock" },
  { name: "Pebblisk", type: "Rock" },
  { name: "No-Man", type: "Ghost" },
  { name: "Ai-yush", type: "Fire" },
  { name: "Huh? Mad!", type: "Electric" },
  { name: "Huss Huss Un", type: "Rock" },
  { name: "Ow Kick", type: "Fighting" },
  { name: "FAHH-z", type: "Fire" },
  { name: "Gajar Badmosh", type: "Grass" },
  { name: "Ironman", type: "Steel" },
  { name: "MathsGuy", type: "Psychic" },
  { name: "Pyrohop", type: "Unknown" },
  { name: "Inferobun", type: "Unknown" },
  { name: "Thornbush", type: "Grass" },
  { name: "Treemonstr", type: "Unknown" },
  { name: "Aquazor", type: "Water" },
  { name: "Hydragon", type: "Unknown" },
  { name: "No-Maniac", type: "Ghost" },
  { name: "NullKnight", type: "Unknown" },
  { name: "Ayushift", type: "Fire" },
  { name: "Ayushura", type: "Unknown" },
  { name: "Huhazard", type: "Electric" },
  { name: "Madstorm", type: "Unknown" },
  { name: "Huss Hurrican", type: "Rock" },
  { name: "Husscalibur", type: "Unknown" },
  { name: "Kicklash", type: "Fighting" },
  { name: "Owstrike", type: "Unknown" },
  { name: "Fazzle", type: "Fire" },
  { name: "Fahrenox", type: "Unknown" },
  { name: "Gajarogue", type: "Grass" },
  { name: "Carrotron", type: "Unknown" },
  { name: "Pressman", type: "Steel" },
  { name: "Iron Maharaj", type: "Unknown" },
  { name: "Mathlete", type: "Psychic" },
  { name: "Mathmagus", type: "Unknown" },
  { name: "Cinderclaw", type: "Fire" },
  { name: "Pyrolynx", type: "Fire" },
  { name: "Mossling", type: "Fire" },
  { name: "Verdantaur", type: "Fire" },
  { name: "Bubblisk", type: "Fire" },
  { name: "Tsunamite", type: "Fire" },
  { name: "Voltiger", type: "Fire" },
  { name: "Thundrake", type: "Fire" },
  { name: "Wispirit", type: "Fire" },
  { name: "Phantasmor", type: "Fire" },
  { name: "Emberox", type: "Fire" },
  { name: "Scorchowl", type: "Fire" },
  { name: "Blazehound", type: "Fire" },
  { name: "Twigrove", type: "Fire" },
  { name: "Leaflare", type: "Fire" },
  { name: "Thornox", type: "Fire" },
  { name: "Finshark", type: "Fire" },
  { name: "Drizzilla", type: "Fire" },
  { name: "Coralord", type: "Fire" },
  { name: "Zapwing", type: "Fire" },
  { name: "Coilossus", type: "Fire" },
  { name: "Booquake", type: "Fire" },
  { name: "Shadefang", type: "Fire" },
  { name: "Pebblord", type: "Fire" },
  { name: "Cragoyle", type: "Fire" },
  { name: "Rumbleon", type: "Fire" },
  { name: "Flarelynx", type: "Fire" },
  { name: "Solarclaw", type: "Fire" },
  { name: "Ashhound", type: "Fire" },
  { name: "Volcanox", type: "Fire" },
  { name: "Torchilla", type: "Fire" },
  { name: "Magmajape", type: "Fire" },
  { name: "Fernox", type: "Fire" },
  { name: "Sylvabloom", type: "Fire" },
  { name: "Oakorn", type: "Fire" },
  { name: "Elderbark", type: "Fire" },
  { name: "Bloomora", type: "Fire" },
  { name: "Floraking", type: "Fire" },
  { name: "Splashray", type: "Fire" },
  { name: "Abyssail", type: "Fire" },
  { name: "Shelladon", type: "Fire" },
  { name: "Tortide", type: "Fire" },
  { name: "Rillodon", type: "Fire" },
  { name: "Riverex", type: "Fire" },
  { name: "Zingor", type: "Fire" },
  { name: "Voltusk", type: "Fire" },
  { name: "Ampwolf", type: "Fire" },
  { name: "Overvolt", type: "Fire" },
  { name: "Hauntusk", type: "Fire" },
  { name: "Dreadwisp", type: "Fire" },
  { name: "Phantusk", type: "Fire" },
  { name: "Spectragon", type: "Fire" },
  { name: "Boulderox", type: "Fire" },
  { name: "Mountainox", type: "Fire" },
  { name: "Titanolith", type: "Fire" },
  { name: "Prismanta", type: "Psychic" },
];

const icons = {
  Fire: "🔥",
  Grass: "🌿",
  Water: "💧",
  Electric: "⚡",
  Ghost: "👻",
  Rock: "🪨",
  Fighting: "🥋",
  Steel: "🧺",
  Psychic: "📐",
};
const attacks = {
  Fire: [
    ["Spark Hop", 10, "A quick fiery leap"],
    ["Tail Flick", 13, "A flaming tail swipe"],
    ["Ember Burst", 17, "A burst of hot embers"],
    ["Inferno Rush", 23, "A powerful flame charge"],
  ],
  Grass: [
    ["Vine Tap", 9, "A quick vine strike"],
    ["Root Snare", 13, "Roots trap the target"],
    ["Leaf Storm", 17, "A swirl of sharp leaves"],
    ["Thornquake", 22, "A heavy thorny slam"],
  ],
  Water: [
    ["Bubble Pop", 10, "A burst of bubbles"],
    ["Fin Slice", 13, "A sharp fin attack"],
    ["Water Jet", 18, "A focused water blast"],
    ["Tidal Crash", 23, "A crashing wave"],
  ],
  Electric: [
    ["Static Peck", 10, "A tiny electric jolt"],
    ["Spark Dash", 14, "A fast electric dash"],
    ["Thunder Ring", 18, "A ring of lightning"],
    ["Volt Crash", 24, "A powerful electric strike"],
  ],
  Ghost: [
    ["Spooky Tap", 9, "A ghostly touch"],
    ["Mist Veil", 13, "A confusing mist"],
    ["Night Howl", 18, "A chilling wave"],
    ["Phantom Pulse", 23, "A ghostly pulse"],
  ],
  Rock: [
    ["Pebble Toss", 10, "A flying pebble"],
    ["Rock Bash", 14, "A heavy bash"],
    ["Stone Roll", 18, "A rolling attack"],
    ["Quake Break", 23, "A ground-shaking strike"],
  ],
  Fighting: [
    ["Quick Jab", 10, "A fast close-range strike"],
    ["Roundhouse", 14, "A spinning kick"],
    ["Combo Rush", 19, "A rapid combo"],
    ["Meteor Kick", 24, "A heavy finishing kick"],
  ],
  Steel: [
    ["Iron Tap", 10, "A firm metal strike"],
    ["Press Slam", 14, "A heavy pressing blow"],
    ["Steam Burst", 18, "A burst of hot steam"],
    ["Royal Press", 24, "A mighty iron press"],
  ],
  Psychic: [
    ["Number Pop", 10, "A floating number strikes"],
    ["Angle Twist", 14, "A geometry trick"],
    ["Mind Matrix", 19, "A mental energy wave"],
    ["Formula Force", 24, "A powerful equation blast"],
  ],
};
let state = null,
  activeScreen = "welcome",
  battle = null,
  selectedStarter = 0,
  dialogueQueue = [],
  dialogueDone = null,
  toastTimer;
function fresh() {
  return {
    username: "Trainer",
    coins: 30,
    tickets: 0,
    region: 0,
    x: 3,
    y: 4,
    party: [],
    box: [],
    active: 0,
    cleared: [],
    wins: 0,
    encounters: 0,
    missions: [],
    flags: {},
    collected: [],
    caught: 0,
    seenDex: [],
    caughtDex: [],
    potions: 3,
  };
}
function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    console.warn("Storage unavailable:", e);
    return null;
  }
}
function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.warn("Could not save progress:", e);
    return false;
  }
}
function safeStorageRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    console.warn("Could not clear saved progress:", e);
  }
}
function save() {
  safeStorageSet(SAVE, JSON.stringify(state));
  updateTop();
}
function load() {
  try {
    const x = JSON.parse(safeStorageGet(SAVE));
    if (x && Array.isArray(x.party)) {
      const s = { ...fresh(), ...x };
      s.box = Array.isArray(s.box) ? s.box : [];
      s.seenDex = Array.isArray(s.seenDex) ? s.seenDex : [];
      s.caughtDex = Array.isArray(s.caughtDex) ? s.caughtDex : [];
      [...s.party, ...s.box].forEach((m) => {
        if (m?.name) {
          s.seenDex.push(m.name);
          s.caughtDex.push(m.name);
        }
      });
      s.seenDex = [...new Set(s.seenDex)];
      s.caughtDex = [...new Set(s.caughtDex)];
      return s;
    }
  } catch (e) {
    console.warn("Could not load saved progress:", e);
  }
  return fresh();
}
function updateTop() {
  $("coins").textContent = state?.coins || 0;
  $("tickets").textContent = state?.tickets || 0;
}
function screen(id) {
  document
    .querySelectorAll("main>.screen")
    .forEach((x) => x.classList.add("hidden"));
  $(id).classList.remove("hidden");
  activeScreen = id;
}
function toast(s) {
  const t = $("toast");
  t.textContent = s;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2200);
}
function creatureCard(c, selectable = false, i = 0) {
  return `<article class="starter-card ${selectable ? "selectable" : ""}" ${ selectable ? `data-starter="${i}"` : "" }><div class="creature-art ${ String(c.bg || "").endsWith("-bg") ? c.bg : typeBg(c.type) }">${creatureArt(c)}</div><h3>${c.name}</h3><span class="type ${String( c.type ).toLowerCase()}">${c.type} TYPE · LV. ${c.level || 5}</span><p>${ c.desc || "A wild Lafdamon ready to battle." }</p>${ selectable ? '<button class="primary choose-starter">Choose partner</button>' : `<p>❤️ ${c.hp}/${c.maxHp} HP · ⚔️ ${c.atk} ATK</p>` }</article>`;
}
function typeBg(t) {
  return (
    {
      Fire: "fire-bg",
      Grass: "grass-bg",
      Water: "water-bg",
      Electric: "water-bg",
      Ghost: "grass-bg",
      Rock: "fire-bg",
      Fighting: "fire-bg",
      Steel: "water-bg",
      Psychic: "grass-bg",
    }[t] || "water-bg"
  );
}
function creatureArt(c) {
  const starterSprites = {
    Flambun: "assets/flambun.png",
    Bushroot: "assets/bushroot.png",
    Aquafin: "assets/aquafin.png",
  };
  if (starterSprites[c.name] && (c.stage || 0) === 0)
    return `<img class="la
