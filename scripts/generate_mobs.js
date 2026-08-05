const fs = require('fs');
const path = require('path');

const mobsDir = path.join(__dirname, '../data/mobs');
if (!fs.existsSync(mobsDir)) fs.mkdirSync(mobsDir, { recursive: true });

// 1. Iron's Spells 'n Spellbooks
const ironsSpellsData = {
  modId: "irons-spells-n-spellbooks",
  modName: "Iron's Spells 'n Spellbooks",
  mobs: [
    {
      id: "dead_king",
      name: "The Dead King",
      type: "boss",
      health: 150,
      biomes: ["Catacombs Dungeon"],
      behavior: "A multi-phase undead boss found at the bottom of Catacombs dungeons. Wields dark magic spells, summons skeleton minions, and wields a massive greatsword.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/dead_king/dead_king.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/The-Dead-King",
      drops: [
        { item: "Blood Staff", chance: "100%", amount: "1" },
        { item: "Arcane Essence", chance: "100%", amount: "4-12" },
        { item: "Blank Scroll", chance: "100%", amount: "2-5" }
      ],
      notes: "Prepare Holy and Fire magic to counter his life-drain and minion summons!"
    },
    {
      id: "pyromancer",
      name: "Pyromancer",
      type: "hostile",
      health: 60,
      biomes: ["Nether", "Mountain Peaks", "Structures"],
      behavior: "Hostile mage specializing in Fire magic. Casts Fireballs, Wall of Fire, and Fire Breath at long range.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/pyromancer.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Pyromancer",
      drops: [
        { item: "Fire Spell Book", chance: "25%", amount: "1" },
        { item: "Blaze Powder", chance: "60%", amount: "1-3" }
      ],
      notes: "Wear Fire Resistance gear to negate their burn damage!"
    },
    {
      id: "cryomancer",
      name: "Cryomancer",
      type: "hostile",
      health: 60,
      biomes: ["Ice Plains", "Frozen Peaks", "Snowy Taiga"],
      behavior: "Hostile mage skilled in Ice magic. Freezes targets with Icicles, Ray of Frost, and Blizzard spells.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/cryomancer.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Cryomancer",
      drops: [
        { item: "Ice Runic Paper", chance: "30%", amount: "1-2" },
        { item: "Snowball", chance: "100%", amount: "4-8" }
      ],
      notes: "Keep moving to dodge their slow-inducing Ray of Frost."
    },
    {
      id: "archevoker",
      name: "Archevoker",
      type: "boss",
      health: 75,
      biomes: ["Woodland Mansions", "Illager Camps"],
      behavior: "Master of Evocation magic. Casts Fang Swirls, Magic Missiles, and summons spectral claymores to strike enemies.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/archevoker.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Archevoker",
      drops: [
        { item: "Evoker Spell Book", chance: "50%", amount: "1" },
        { item: "Totem of Undying", chance: "100%", amount: "1" }
      ],
      notes: "Stay out of the glowing magic circles on the floor to avoid heavy fang damage."
    },
    {
      id: "apothecarist",
      name: "Apothecarist",
      type: "hostile",
      health: 60,
      biomes: ["Swamp", "Old Growth Taiga"],
      behavior: "Hostile alchemical mage throwing acid orbs, poison clouds, and healing himself when wounded.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/apothecarist.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Apothecarist",
      drops: [
        { item: "Nature Essence", chance: "50%", amount: "1-3" },
        { item: "Glass Bottle", chance: "80%", amount: "2-4" }
      ],
      notes: "Drink Milk or use Poison Immunity rings to nullify splash potions."
    },
    {
      id: "necromancer",
      name: "Necromancer",
      type: "hostile",
      health: 60,
      biomes: ["Catacombs", "Soul Sand Valley"],
      behavior: "Dark caster that summons waves of Skeletons and Vexes while shooting Wither Skulls.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/necromancer.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Necromancer",
      drops: [
        { item: "Ender Essence", chance: "30%", amount: "1-2" },
        { item: "Wither Bone", chance: "40%", amount: "1" }
      ],
      notes: "Focus down the Necromancer first to stop continuous minion spawning."
    },
    {
      id: "priest",
      name: "Priest",
      type: "hostile",
      health: 60,
      biomes: ["Plains", "Villages"],
      behavior: "Divine spellcaster that channels Holy magic, casting Sunbeams and Guiding Bolts while healing allies.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/priest.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Priest",
      drops: [
        { item: "Holy Spell Scroll", chance: "35%", amount: "1" },
        { item: "Divine Pearl", chance: "20%", amount: "1" }
      ],
      notes: "Extremely effective healer in group encounters."
    },
    {
      id: "cultist",
      name: "Cultist",
      type: "hostile",
      health: 40,
      biomes: ["Underground Ruins", "Catacombs"],
      behavior: "Fanatical acolyte wielding daggers and basic eldritch orbs in worship of ancient entities.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/cultist.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Cultist",
      drops: [
        { item: "Arcane Fabric", chance: "40%", amount: "1-2" }
      ],
      notes: "Weak individually but dangerous in ritual groups."
    },
    {
      id: "citadel_keeper",
      name: "Citadel Keeper",
      type: "hostile",
      health: 80,
      biomes: ["Catacombs Fortress"],
      behavior: "Heavily armored knight guarding the inner chambers of the Dead King's citadel. Uses heavy shield bashes and ground stomps.",
      image: "https://raw.githubusercontent.com/iron431/Irons-Spells-n-Spellbooks/1.20.1/src/main/resources/assets/irons_spellbooks/textures/entity/citadel_keeper.png",
      wikiUrl: "https://github.com/iron431/Irons-Spells-n-Spellbooks/wiki/Citadel-Keeper",
      drops: [
        { item: "Keeper Helmet", chance: "15%", amount: "1" },
        { item: "Iron Ingot", chance: "100%", amount: "2-4" }
      ],
      notes: "Flank behind him when he raises his heavy tower shield."
    }
  ]
};

// 2. L'Ender's Cataclysm
const cataclysmData = {
  modId: "l_enders-cataclysm",
  modName: "L_Ender's Cataclysm",
  mobs: [
    {
      id: "ignis",
      name: "Ignis",
      type: "boss",
      health: 400,
      biomes: ["Burning Arena (Nether)"],
      behavior: "A towering fiery knight boss found in the Nether Burning Arena. Wields the Incinerator sword, unleashing firestorms, shield breaks, and multi-stage phase transitions.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/4/4b/Ignis_Render.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/Ignis",
      drops: [
        { item: "Incinerator", chance: "100%", amount: "1" },
        { item: "Ignite Essence", chance: "100%", amount: "1-3" }
      ],
      notes: "Requires Nethex Core key to summon. Use Fire Protection IV and high mobility mounts!"
    },
    {
      id: "netherite_monstrosity",
      name: "Netherite Monstrosity",
      type: "boss",
      health: 500,
      biomes: ["Soul Blacksmith"],
      behavior: "A colossal beast clad in thick Netherite armor. Slams the ground with a massive hammer, releasing lava pillars and pulling players with soul magnetic waves.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/5/52/Netherite_Monstrosity.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/Netherite_Monstrosity",
      drops: [
        { item: "Monstrous Horn", chance: "100%", amount: "1-2" },
        { item: "Netherite Ingot", chance: "100%", amount: "2-5" }
      ],
      notes: "Kite with ranged attacks and stay clear of his ground smash radius."
    },
    {
      id: "the_harbinger",
      name: "The Harbinger",
      type: "boss",
      health: 300,
      biomes: ["Ancient Factory"],
      behavior: "A mechanical wither-tech construct equipped with laser cannons, homing missiles, and EMP blasts.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/0/09/The_Harbinger.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/The_Harbinger",
      drops: [
        { item: "Witherite Ingot", chance: "100%", amount: "2-4" },
        { item: "Laser Gatling", chance: "50%", amount: "1" }
      ],
      notes: "Take shelter behind factory pillars during laser ray charges."
    },
    {
      id: "the_leviathan",
      name: "The Leviathan",
      type: "boss",
      health: 400,
      biomes: ["Sunken City"],
      behavior: "An abyssal sea monster guarding the deepest ocean trenches. Summons tidal waves, whirlpools, and abyssal lasers.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/8/87/The_Leviathan.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/The_Leviathan",
      drops: [
        { item: "Abyssal Sac", chance: "100%", amount: "1" },
        { item: "Tidal Claws", chance: "50%", amount: "1" }
      ],
      notes: "Equip Depth Strider III and Water Breathing potions before entering his sunken domain."
    },
    {
      id: "maledictus",
      name: "Maledictus",
      type: "boss",
      health: 350,
      biomes: ["Curses Citadel"],
      behavior: "An ancient dark phantom ruler casting curse bolts, illusions, and shadow waves.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/2/23/Maledictus.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/Maledictus",
      drops: [
        { item: "Cursed Blade", chance: "100%", amount: "1" },
        { item: "Shadow Gem", chance: "100%", amount: "2-3" }
      ],
      notes: "Watch out for his shadow clones; only the true boss takes full damage."
    },
    {
      id: "the_prowler",
      name: "The Prowler",
      type: "hostile",
      health: 70,
      biomes: ["Ancient Factory"],
      behavior: "A stealthy mechanical quad-legged security unit firing energy bursts and leaping onto targets.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/6/69/The_Prowler.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/The_Prowler",
      drops: [
        { item: "Machine Scrap", chance: "80%", amount: "1-3" }
      ],
      notes: "Listen for mechanical footsteps to detect its ambush."
    },
    {
      id: "deepling_brute",
      name: "Deepling Brute",
      type: "hostile",
      health: 60,
      biomes: ["Sunken City"],
      behavior: "A heavy deep-sea aquatic warrior wielding a coral hammer to crush intruders.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/7/74/Deepling_Brute.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/Deepling_Brute",
      drops: [
        { item: "Coral Chunk", chance: "50%", amount: "1-2" }
      ],
      notes: "High knockback resistance; stay out of melee range."
    },
    {
      id: "amethyst_crab",
      name: "Amethyst Crab",
      type: "neutral",
      health: 40,
      biomes: ["Geode Caves"],
      behavior: "A subterranean crab with a crystal shell that reflects magical projectiles.",
      image: "https://static.wikia.nocookie.net/lenders-cataclysm/images/a/a2/Amethyst_Crab.png",
      wikiUrl: "https://lenders-cataclysm.fandom.com/wiki/Amethyst_Crab",
      drops: [
        { item: "Amethyst Shard", chance: "100%", amount: "2-6" }
      ],
      notes: "Use physical melee weapons rather than magic spells to bypass its reflective shell."
    }
  ]
};

// 3. The Twilight Forest
const twilightForestData = {
  modId: "twilightforest",
  modName: "The Twilight Forest",
  mobs: [
    {
      id: "naga",
      name: "The Naga",
      type: "boss",
      health: 200,
      biomes: ["Naga Courtyard"],
      behavior: "A serpentine green boss that slithers rapidly around its courtyard walls, breaking stone pillars as it charges.",
      image: "https://twilightforest.wiki.gg/images/4/47/Naga.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Naga",
      drops: [
        { item: "Naga Scale", chance: "100%", amount: "6-12" },
        { item: "Naga Trophy", chance: "100%", amount: "1" }
      ],
      notes: "Sidestep its straight charge attack to strike its vulnerable head."
    },
    {
      id: "twilight_lich",
      name: "Twilight Lich",
      type: "boss",
      health: 100,
      biomes: ["Lich Tower"],
      behavior: "An ancient undead sorcerer residing at the peak of Lich Towers. Protected by a shield of 5 magic shields, throwing ender pearls and fireballs.",
      image: "https://twilightforest.wiki.gg/images/8/8e/Twilight_Lich.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Twilight_Lich",
      drops: [
        { item: "Lich Scepter", chance: "100%", amount: "1" },
        { item: "Lich Trophy", chance: "100%", amount: "1" }
      ],
      notes: "Deflect its glowing ender projectiles back at the Lich using your sword to break its shields!"
    },
    {
      id: "hydra",
      name: "The Hydra",
      type: "boss",
      health: 360,
      biomes: ["Hydra Lair"],
      behavior: "A multi-headed reptilian terror spawning in fiery swamps. Grows additional heads when damaged and breathes fire, mortar bombs, and bite attacks.",
      image: "https://twilightforest.wiki.gg/images/0/05/Hydra.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Hydra",
      drops: [
        { item: "Hydra Chop", chance: "100%", amount: "12-24" },
        { item: "Fiery Blood", chance: "100%", amount: "5-10" },
        { item: "Hydra Trophy", chance: "100%", amount: "1" }
      ],
      notes: "Shoot into its open mouth when it prepares to roar or breathe fire for critical extra damage!"
    },
    {
      id: "ur_ghast",
      name: "Ur-Ghast",
      type: "boss",
      health: 250,
      biomes: ["Dark Tower"],
      behavior: "A massive tentacles ghast boss hovering atop the Dark Tower. Summons Ghastlings and weeps tantrum rains.",
      image: "https://twilightforest.wiki.gg/images/6/6c/Ur-Ghast.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Ur-Ghast",
      drops: [
        { item: "Carminite", chance: "100%", amount: "8-16" },
        { item: "Fiery Tears", chance: "100%", amount: "5-10" }
      ],
      notes: "Activate the Ghast Traps surrounding the tower arena to pull the Ur-Ghast down and deal huge damage!"
    },
    {
      id: "alpha_yeti",
      name: "Alpha Yeti",
      type: "boss",
      health: 200,
      biomes: ["Yeti Lair"],
      behavior: "A giant ferocious furred beast dwelling in snowy caves. Throws ice bombs and enters a rampage state when wounded.",
      image: "https://twilightforest.wiki.gg/images/5/52/Alpha_Yeti.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Alpha_Yeti",
      drops: [
        { item: "Alpha Yeti Fur", chance: "100%", amount: "6-10" },
        { item: "Ice Bomb", chance: "100%", amount: "4-8" }
      ],
      notes: "Stay clear when he pounds his chest and starts throwing falling ice boulders."
    },
    {
      id: "snow_queen",
      name: "Snow Queen",
      type: "boss",
      health: 200,
      biomes: ["Aurora Palace"],
      behavior: "Ruler of the ice palace riding atop a floating ice crystal matrix. Casts ice beams and summons snow guardians.",
      image: "https://twilightforest.wiki.gg/images/d/d4/Snow_Queen.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Snow_Queen",
      drops: [
        { item: "Tri-Bow", chance: "50%", amount: "1" },
        { item: "Seeker Bow", chance: "50%", amount: "1" }
      ],
      notes: "Target her head when she hovers low; her ice sled blocks damage from below."
    },
    {
      id: "quest_ram",
      name: "Quest Ram",
      type: "passive",
      health: 70,
      biomes: ["Enchanted Grove"],
      behavior: "A rare magical ram with colorful stripe patterns. Accepts 16 colors of wool to reward valuable magical treasure.",
      image: "https://twilightforest.wiki.gg/images/9/91/Quest_Ram.png",
      wikiUrl: "https://twilightforest.wiki.gg/wiki/Quest_Ram",
      drops: [
        { item: "Crumble Horn", chance: "100%", amount: "1 (upon quest completion)" }
      ],
      notes: "Feed it 1 of every Minecraft wool color to receive the magical Quest Ram reward!"
    }
  ]
};

// 4. The Undergarden
const undergardenData = {
  modId: "the-undergarden",
  modName: "The Undergarden",
  mobs: [
    {
      id: "masticator",
      name: "The Masticator",
      type: "boss",
      health: 300,
      biomes: ["Catacombs / Undergarden Ruins"],
      behavior: "A gigantic, mouth-filled abomination boss that devours blocks and enemies alike in the subterranean underworld.",
      image: "https://raw.githubusercontent.com/quek04/Undergarden/main/src/main/resources/assets/undergarden/textures/entity/masticator.png",
      wikiUrl: "https://github.com/quek04/Undergarden/wiki/Masticator",
      drops: [
        { item: "Masticator Scale", chance: "100%", amount: "4-8" },
        { item: "Resplendent Spark", chance: "100%", amount: "1" }
      ],
      notes: "Keep your distance during its bite animation to avoid massive armor-ignoring damage."
    },
    {
      id: "forgotten_guardian",
      name: "Forgotten Guardian",
      type: "boss",
      health: 160,
      biomes: ["Catacombs Fortress"],
      behavior: "An ancient stony construct armed with a heavy Forgotten ingot hammer guarding underground reliquaries.",
      image: "https://raw.githubusercontent.com/quek04/Undergarden/main/src/main/resources/assets/undergarden/textures/entity/forgotten_guardian.png",
      wikiUrl: "https://github.com/quek04/Undergarden/wiki/Forgotten-Guardian",
      drops: [
        { item: "Forgotten Ingot", chance: "100%", amount: "2-4" },
        { item: "Forgotten Nugget", chance: "100%", amount: "4-8" }
      ],
      notes: "Use Uricite weapons for bonus damage against Forgotten constructs."
    },
    {
      id: "rotbeast",
      name: "Rotbeast",
      type: "hostile",
      health: 80,
      biomes: ["Smogstem Forest", "Barren Abyss"],
      behavior: "A mutated fungal beast infected by the Rot, charging enemies with high speed and disease slowness.",
      image: "https://raw.githubusercontent.com/quek04/Undergarden/main/src/main/resources/assets/undergarden/textures/entity/rotbeast.png",
      wikiUrl: "https://github.com/quek04/Undergarden/wiki/Rotbeast",
      drops: [
        { item: "Utherium Crystal", chance: "20%", amount: "1" }
      ],
      notes: "Inflicts Rot poison on hit; carry Milk buckets or anti-rot remedies."
    },
    {
      id: "gloomper",
      name: "Gloomper",
      type: "neutral",
      health: 40,
      biomes: ["Mushroom Bog"],
      behavior: "A large bouncy frog-like creature that leaps across subterranean bogs.",
      image: "https://raw.githubusercontent.com/quek04/Undergarden/main/src/main/resources/assets/undergarden/textures/entity/gloomper.png",
      wikiUrl: "https://github.com/quek04/Undergarden/wiki/Gloomper",
      drops: [
        { item: "Gloomper Leg", chance: "80%", amount: "1-2" }
      ],
      notes: "Can be ridden using a Gloomgourd on a Stick!"
    }
  ]
};

// 5. Illager Invasion
const illagerInvasionData = {
  modId: "illager-invasion",
  modName: "Illager Invasion",
  mobs: [
    {
      id: "invoker",
      name: "Invoker",
      type: "boss",
      health: 120,
      biomes: ["Illager Citadel", "Raids"],
      behavior: "A master illager warlord that channels telekinetic forcefields, fire pillars, and heavy telekinetic throws.",
      image: "https://cdn.modrinth.com/data/jSV9w0J5/03f8cea7f5184d88454f7bf63f2b3c3a85577b1e_96.webp",
      wikiUrl: "https://modrinth.com/mod/illager-invasion",
      drops: [
        { item: "Platinum Chunk", chance: "100%", amount: "1-2" },
        { item: "Hallowed Gem", chance: "50%", amount: "1" }
      ],
      notes: "Dodge his telekinetic levitation pulse by ducking under low arches."
    },
    {
      id: "pyromancer",
      name: "Pyromancer",
      type: "hostile",
      health: 32,
      biomes: ["Illager Forts", "Raids"],
      behavior: "Wields a flame torch throwing fireballs that leave lasting magma fire trails.",
      image: "https://cdn.modrinth.com/data/jSV9w0J5/03f8cea7f5184d88454f7bf63f2b3c3a85577b1e_96.webp",
      wikiUrl: "https://modrinth.com/mod/illager-invasion",
      drops: [
        { item: "Fire Charge", chance: "60%", amount: "1-2" }
      ],
      notes: "High priority target in raid waves to prevent town burnings."
    },
    {
      id: "necromancer",
      name: "Necromancer",
      type: "hostile",
      health: 40,
      biomes: ["Illager Forts"],
      behavior: "Summons undead illagers from the ground to shield himself while casting dark arrows.",
      image: "https://cdn.modrinth.com/data/jSV9w0J5/03f8cea7f5184d88454f7bf63f2b3c3a85577b1e_96.webp",
      wikiUrl: "https://modrinth.com/mod/illager-invasion",
      drops: [
        { item: "Undead Essence", chance: "40%", amount: "1" }
      ],
      notes: "Destroy his skull staff before he raises extra waves of guards."
    },
    {
      id: "basher",
      name: "Basher",
      type: "hostile",
      health: 50,
      biomes: ["Illager Camps", "Raids"],
      behavior: "A muscular illager wielding a heavy shield and mace that stuns players on impact.",
      image: "https://cdn.modrinth.com/data/jSV9w0J5/03f8cea7f5184d88454f7bf63f2b3c3a85577b1e_96.webp",
      wikiUrl: "https://modrinth.com/mod/illager-invasion",
      drops: [
        { item: "Iron Mace", chance: "20%", amount: "1" }
      ],
      notes: "Use axes to disable his shield in combat."
    }
  ]
};

// 6. Mutant Monsters
const mutantMonstersData = {
  modId: "mutant-monsters",
  modName: "Mutant Monsters",
  mobs: [
    {
      id: "mutant_zombie",
      name: "Mutant Zombie",
      type: "boss",
      health: 150,
      biomes: ["Overworld (Rare Spawn via Chemical X)"],
      behavior: "A hulking mutated zombie with 3 life stages. Uses roar stuns, ground slams that toss blocks into the air, and heavy punches.",
      image: "https://cdn.modrinth.com/data/derP0ten/56c47fb666da324d4c094465b6544fe970e0e064_96.webp",
      wikiUrl: "https://modrinth.com/mod/mutant-monsters",
      drops: [
        { item: "Hulk Hammer", chance: "100%", amount: "1" }
      ],
      notes: "You MUST burn its corpse with fire after depleting its HP, or it will revive with partial health!"
    },
    {
      id: "mutant_creeper",
      name: "Mutant Creeper",
      type: "boss",
      health: 120,
      biomes: ["Overworld"],
      behavior: "A scary 4-legged creeper mutant. Spawns creeper minions, leaps high into the sky to crush players, and unleashes a massive lethal explosion upon death.",
      image: "https://cdn.modrinth.com/data/derP0ten/56c47fb666da324d4c094465b6544fe970e0e064_96.webp",
      wikiUrl: "https://modrinth.com/mod/mutant-monsters",
      drops: [
        { item: "Creeper Egg", chance: "100%", amount: "1" }
      ],
      notes: "Run away immediately when its death animation begins to survive the final blast!"
    },
    {
      id: "mutant_skeleton",
      name: "Mutant Skeleton",
      type: "boss",
      health: 150,
      biomes: ["Overworld"],
      behavior: "A multi-jointed skeletal horror firing multi-arrow volleys, rib-cage crushing melee attacks, and backward acrobatics.",
      image: "https://cdn.modrinth.com/data/derP0ten/56c47fb666da324d4c094465b6544fe970e0e064_96.webp",
      wikiUrl: "https://modrinth.com/mod/mutant-monsters",
      drops: [
        { item: "Mutant Skeleton Armor Set", chance: "100%", amount: "1-2 parts" }
      ],
      notes: "Use shields to deflect its rapid 5-arrow barrage."
    },
    {
      id: "mutant_enderman",
      name: "Mutant Enderman",
      type: "boss",
      health: 200,
      biomes: ["Overworld / End"],
      behavior: "An entity of void terror with 4 arms. Teleports enemies into the air, hurls 4 terrain blocks simultaneously, and causes blindness.",
      image: "https://cdn.modrinth.com/data/derP0ten/56c47fb666da324d4c094465b6544fe970e0e064_96.webp",
      wikiUrl: "https://modrinth.com/mod/mutant-monsters",
      drops: [
        { item: "Ender Soul Hand", chance: "100%", amount: "1" }
      ],
      notes: "Wear a Carved Pumpkin or Ender Goggles to prevent gaze agro."
    }
  ]
};

// 7. Goblin Traders
const goblinTradersData = {
  modId: "goblintraders",
  modName: "Goblin Traders",
  mobs: [
    {
      id: "goblin_trader",
      name: "Goblin Trader",
      type: "passive",
      health: 20,
      biomes: ["Underground Caves"],
      behavior: "A friendly subterranean goblin trader holding a small sack. Sells over-enchanted weapons, armor, and rare enchanted books.",
      image: "https://media.forgecdn.net/avatars/thumbnails/871/321/256/256/638288811545199466.png",
      wikiUrl: "https://www.curseforge.com/minecraft/mc-mods/goblin-traders",
      drops: [
        { item: "Apple", chance: "50%", amount: "1-3" }
      ],
      notes: "Feed him Apples or Gold Ingots to change his active trades!"
    },
    {
      id: "vein_goblin_trader",
      name: "Vein Goblin Trader",
      type: "passive",
      health: 20,
      biomes: ["Nether Underground"],
      behavior: "A nether goblin trader selling fire-resistant goods, netherite upgrades, and special potions.",
      image: "https://media.forgecdn.net/avatars/thumbnails/871/321/256/256/638288811545199466.png",
      wikiUrl: "https://www.curseforge.com/minecraft/mc-mods/goblin-traders",
      drops: [
        { item: "Nether Quartz", chance: "80%", amount: "2-4" }
      ],
      notes: "Loves Nether Fungus and Gold Nuggets!"
    }
  ]
};

// 8. Deeper and Darker
const deeperDarkerData = {
  modId: "deeperdarker",
  modName: "Deeper and Darker",
  mobs: [
    {
      id: "sculk_snapper",
      name: "Sculk Snapper",
      type: "hostile",
      health: 45,
      biomes: ["Otherside Dimension"],
      behavior: "A blind sculk predator that listens for vibration and snaps its massive jaw shut on unsuspecting prey.",
      image: "https://cdn.modrinth.com/data/fnAffV0n/be8023f374038c6bd8a52a0e5b2cbc4eb1a37746_96.webp",
      wikiUrl: "https://modrinth.com/mod/deeperdarker",
      drops: [
        { item: "Sculk Bone", chance: "100%", amount: "1-2" }
      ],
      notes: "Sneak on Wool blocks to remain completely silent."
    },
    {
      id: "stalker",
      name: "The Stalker",
      type: "hostile",
      health: 60,
      biomes: ["Otherside Ancient Temple"],
      behavior: "A shadowy sculk creature that stalks players from behind, striking when they turn away.",
      image: "https://cdn.modrinth.com/data/fnAffV0n/be8023f374038c6bd8a52a0e5b2cbc4eb1a37746_96.webp",
      wikiUrl: "https://modrinth.com/mod/deeperdarker",
      drops: [
        { item: "Soul Dust", chance: "80%", amount: "2-4" }
      ],
      notes: "Maintain direct line of sight to freeze it in place!"
    }
  ]
};

// Save all generated files
fs.writeFileSync(path.join(mobsDir, 'irons-spells-n-spellbooks.json'), JSON.stringify(ironsSpellsData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'l_enders-cataclysm.json'), JSON.stringify(cataclysmData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'twilightforest.json'), JSON.stringify(twilightForestData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'the-undergarden.json'), JSON.stringify(undergardenData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'illager-invasion.json'), JSON.stringify(illagerInvasionData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'mutant-monsters.json'), JSON.stringify(mutantMonstersData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'goblintraders.json'), JSON.stringify(goblinTradersData, null, 2));
fs.writeFileSync(path.join(mobsDir, 'deeperdarker.json'), JSON.stringify(deeperDarkerData, null, 2));

console.log("Successfully generated all mob JSON databases!");
