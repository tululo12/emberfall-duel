// Emberfall Duel — the card pool. Every card is a sky-harbor creature or
// spell with a cost, a power, a suit (element) and one readable rule.
// Suits chain: playing a card whose suit matches your previous card this
// turn lights the EMBER CHAIN and adds +2 power per link.

export const SUITS = {
  ember: { name: "EMBER", glyph: "▲", color: "#e2481f", soft: "#ffe3d3" },
  tide: { name: "TIDE", glyph: "●", color: "#0e7fa8", soft: "#d7f1fb" },
  grove: { name: "GROVE", glyph: "◆", color: "#2e9e4f", soft: "#ddf5df" },
  storm: { name: "STORM", glyph: "★", color: "#7a3fd1", soft: "#ecdefc" },
  sun: { name: "SUN", glyph: "☀", color: "#d9930d", soft: "#fff0cf" },
};

export const CARD_POOL = [
  { id: "cinder-fox", name: "CINDER FOX", suit: "ember", cost: 1, power: 3, kind: "beast", rule: "Chain +1 extra", face: "fox" },
  { id: "magma-turtle", name: "MAGMA TURTLE", suit: "ember", cost: 3, power: 6, kind: "beast", rule: "Gain 4 Shield", face: "turtle", shield: 4 },
  { id: "phoenix", name: "EMBER PHOENIX", suit: "ember", cost: 5, power: 11, kind: "legend", rule: "Heal 5", face: "phoenix", heal: 5 },
  { id: "lava-lance", name: "LAVA LANCE", suit: "ember", cost: 2, power: 5, kind: "spell", rule: "Pierces Shield", face: "lance", pierce: true },
  { id: "tide-serpent", name: "TIDE SERPENT", suit: "tide", cost: 4, power: 8, kind: "beast", rule: "Draw 1 card", face: "serpent", draw: 1 },
  { id: "pearl-medic", name: "PEARL MEDIC", suit: "tide", cost: 2, power: 2, kind: "ally", rule: "Heal 6", face: "medic", heal: 6 },
  { id: "frost-wave", name: "FROST WAVE", suit: "tide", cost: 3, power: 5, kind: "spell", rule: "Freeze foe card", face: "wave", freeze: true },
  { id: "coral-golem", name: "CORAL GOLEM", suit: "tide", cost: 3, power: 5, kind: "beast", rule: "Gain 6 Shield", face: "golem", shield: 6 },
  { id: "thorn-stag", name: "THORN STAG", suit: "grove", cost: 3, power: 7, kind: "beast", rule: "Chain +1 extra", face: "stag" },
  { id: "bloom-sprite", name: "BLOOM SPRITE", suit: "grove", cost: 1, power: 2, kind: "ally", rule: "Gain 1 Energy", face: "sprite", energy: 1 },
  { id: "elder-oak", name: "ELDER OAK", suit: "grove", cost: 5, power: 9, kind: "legend", rule: "Gain 8 Shield", face: "oak", shield: 8 },
  { id: "seed-bomb", name: "SEED BOMB", suit: "grove", cost: 2, power: 4, kind: "spell", rule: "Draw 1 card", face: "seed", draw: 1 },
  { id: "storm-roc", name: "STORM ROC", suit: "storm", cost: 4, power: 9, kind: "beast", rule: "Pierces Shield", face: "roc", pierce: true },
  { id: "volt-imp", name: "VOLT IMP", suit: "storm", cost: 1, power: 3, kind: "ally", rule: "Gain 1 Energy", face: "imp", energy: 1 },
  { id: "thunder-bell", name: "THUNDER BELL", suit: "storm", cost: 3, power: 6, kind: "spell", rule: "Freeze foe card", face: "bell", freeze: true },
  { id: "cloud-whale", name: "CLOUD WHALE", suit: "storm", cost: 5, power: 10, kind: "legend", rule: "Draw 2 cards", face: "whale", draw: 2 },
  { id: "sun-lion", name: "SUN LION", suit: "sun", cost: 4, power: 9, kind: "beast", rule: "Heal 4", face: "lion", heal: 4 },
  { id: "dawn-herald", name: "DAWN HERALD", suit: "sun", cost: 2, power: 3, kind: "ally", rule: "Gain 2 Energy", face: "herald", energy: 2 },
  { id: "solar-flare", name: "SOLAR FLARE", suit: "sun", cost: 3, power: 7, kind: "spell", rule: "Pierces Shield", face: "flare", pierce: true },
  { id: "golden-gryphon", name: "GOLD GRYPHON", suit: "sun", cost: 5, power: 12, kind: "legend", rule: "Chain +2 extra", face: "gryphon" },
];

export const RIVALS = [
  { name: "PIP THE FERRYMAN", title: "Harbor Duel I", hp: 30, deckBias: ["tide", "grove"], aggression: 0.55, hue: "#0e7fa8" },
  { name: "CAPTAIN VESK", title: "Harbor Duel II", hp: 38, deckBias: ["ember", "storm"], aggression: 0.75, hue: "#e2481f" },
  { name: "THE LANTERN QUEEN", title: "Final Duel", hp: 48, deckBias: ["sun", "storm", "ember"], aggression: 0.95, hue: "#7a3fd1" },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

export function starterDeck() {
  return [
    "cinder-fox", "cinder-fox", "lava-lance", "pearl-medic", "frost-wave",
    "bloom-sprite", "thorn-stag", "seed-bomb", "volt-imp", "thunder-bell",
    "dawn-herald", "solar-flare", "magma-turtle", "coral-golem",
    "tide-serpent", "storm-roc", "sun-lion", "elder-oak",
  ];
}

export function rivalDeck(rival, rand) {
  const favored = CARD_POOL.filter((c) => rival.deckBias.includes(c.suit));
  const rest = CARD_POOL.filter((c) => !rival.deckBias.includes(c.suit));
  const deck = [];
  for (let i = 0; i < 12; i++) deck.push(favored[Math.floor(rand() * favored.length)].id);
  for (let i = 0; i < 6; i++) deck.push(rest[Math.floor(rand() * rest.length)].id);
  return deck;
}

export function draftChoices(rand, ownedIds) {
  const picks = [];
  const pool = CARD_POOL.filter((c) => c.cost >= 2);
  while (picks.length < 3) {
    const c = pool[Math.floor(rand() * pool.length)];
    if (!picks.includes(c.id)) picks.push(c.id);
  }
  return picks.map(cardById);
}
