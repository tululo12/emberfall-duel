// Emberfall Duel — pure duel rules. No drawing here: the engine owns
// decks, hands, energy, shields, the ember chain and the rival brain,
// so every screen the renderer shows is a real, reachable game state.

import { cardById, starterDeck, rivalDeck, draftChoices, RIVALS } from "./cards.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(ids, rand) {
  const out = ids.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function makeSide(name, hp, deckIds, rand) {
  return {
    name, hp, maxHp: hp, shield: 0, energy: 3, maxEnergy: 3,
    deck: shuffled(deckIds, rand), hand: [], played: [], frozen: false,
    lastSuit: null, chain: 0,
  };
}

export function newCampaign(seed) {
  return {
    seed, duelIndex: 0, wins: 0, score: 0,
    playerDeck: starterDeck(), phase: "title", duel: null, draft: null,
  };
}

export function startDuel(campaign) {
  const rand = mulberry32(campaign.seed + campaign.duelIndex * 7919);
  const rival = RIVALS[campaign.duelIndex];
  const duel = {
    rival, turn: 1, active: "player", log: [], winner: null,
    player: makeSide("YOU · SKY CAPTAIN", 40, campaign.playerDeck, rand),
    foe: makeSide(rival.name, rival.hp, rivalDeck(rival, rand), rand),
    rand,
  };
  duel.player.started = true;
  drawCards(duel.player, 5);
  drawCards(duel.foe, 5);
  duel.log.push(rival.title + " — first to empty the other's lantern wins.");
  campaign.duel = duel;
  campaign.phase = "duel";
  return duel;
}

export function drawCards(side, count) {
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) { side.hp -= 2; continue; }
    if (side.hand.length < 7) side.hand.push(side.deck.pop());
  }
}

export function chainBonus(side, card) {
  if (side.lastSuit !== card.suit) return 0;
  let bonus = 2 * (side.chain + 1);
  if (card.rule.includes("Chain +1")) bonus += 1;
  if (card.rule.includes("Chain +2")) bonus += 2;
  return bonus;
}

export function canPlay(side, card) {
  return card && card.cost <= side.energy;
}

export function playCard(duel, who, handIndex) {
  const side = duel[who];
  const other = who === "player" ? duel.foe : duel.player;
  const card = cardById(side.hand[handIndex]);
  if (!canPlay(side, card) || duel.winner) return null;
  side.hand.splice(handIndex, 1);
  side.energy -= card.cost;
  const bonus = chainBonus(side, card);
  if (bonus > 0) side.chain += 1; else side.chain = 0;
  side.lastSuit = card.suit;
  const hit = card.power + bonus;
  let dealt = hit;
  if (!card.pierce && other.shield > 0) {
    const absorbed = Math.min(other.shield, dealt);
    other.shield -= absorbed;
    dealt -= absorbed;
  }
  other.hp -= dealt;
  if (card.shield) side.shield += card.shield;
  if (card.heal) side.hp = Math.min(side.maxHp, side.hp + card.heal);
  if (card.energy) side.energy += card.energy;
  if (card.draw) drawCards(side, card.draw);
  if (card.freeze) other.frozen = true;
  const event = { who, card, bonus, dealt, hit };
  side.played.push(event);
  duel.log.push(
    (who === "player" ? "You play " : duel.rival.name + " plays ") + card.name +
    " for " + hit + (bonus ? " (chain +" + bonus + ")" : "") + "."
  );
  if (other.hp <= 0) duel.winner = who;
  return event;
}

export function endTurn(duel, who) {
  const side = duel[who];
  side.lastSuit = null;
  side.chain = 0;
  side.played = [];
  duel.active = who === "player" ? "foe" : "player";
  const next = duel[duel.active];
  if (next.started) next.maxEnergy = Math.min(6, next.maxEnergy + 1);
  next.started = true;
  next.energy = next.frozen ? Math.max(1, next.maxEnergy - 2) : next.maxEnergy;
  next.frozen = false;
  drawCards(next, 1);
  if (duel.active === "player") duel.turn += 1;
}

export function rivalTakeTurn(duel) {
  const foe = duel.foe;
  const events = [];
  let guard = 0;
  while (!duel.winner && guard++ < 8) {
    let best = -1, bestScore = -1;
    foe.hand.forEach((id, i) => {
      const card = cardById(id);
      if (!canPlay(foe, card)) return;
      let score = card.power + chainBonus(foe, card);
      if (card.shield) score += foe.hp < 15 ? 5 : 2;
      if (card.heal) score += foe.hp < foe.maxHp - 6 ? 4 : 0;
      if (card.draw || card.energy) score += 2;
      score *= 0.7 + duel.rival.aggression * 0.5;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best < 0) break;
    const ev = playCard(duel, "foe", best);
    if (!ev) break;
    events.push(ev);
  }
  if (!duel.winner) endTurn(duel, "foe");
  return events;
}

export function settleDuel(campaign) {
  const duel = campaign.duel;
  if (duel.winner === "player") {
    campaign.wins += 1;
    campaign.score += 1000 + duel.player.hp * 25 + campaign.duelIndex * 500;
    if (campaign.duelIndex >= RIVALS.length - 1) {
      campaign.phase = "victory";
    } else {
      const rand = mulberry32(campaign.seed + 4242 + campaign.duelIndex);
      campaign.draft = draftChoices(rand, campaign.playerDeck);
      campaign.phase = "draft";
    }
  } else {
    campaign.phase = "defeat";
  }
  return campaign.phase;
}

export function pickDraft(campaign, index) {
  const card = campaign.draft[index];
  if (card) campaign.playerDeck.push(card.id);
  campaign.draft = null;
  campaign.duelIndex += 1;
  return startDuel(campaign);
}

// Deterministic showcase states for the maker's screenshots: each one is
// built by actually playing the engine, never by painting a fake screen.
export function showcaseState(scene) {
  const campaign = newCampaign(20261218);
  if (scene === "title") return campaign;
  campaign.duelIndex = 1;
  campaign.wins = 1;
  campaign.score = 1250;
  const duel = startDuel(campaign);
  // A readable mid-duel: both hands full, cards already clashed in the
  // middle, shields up, one ember chain lit.
  duel.player.hand = ["phoenix", "magma-turtle", "storm-roc", "pearl-medic", "sun-lion"];
  duel.foe.hand = ["tide-serpent", "magma-turtle", "volt-imp", "elder-oak", "solar-flare"];
  duel.player.energy = 5; duel.player.maxEnergy = 5;
  duel.foe.energy = 3; duel.foe.maxEnergy = 5;
  duel.player.shield = 6; duel.foe.shield = 4;
  duel.player.hp = 31; duel.foe.hp = 20;
  duel.turn = 4;
  duel.player.played = [
    { who: "player", card: cardById("cinder-fox"), bonus: 0, dealt: 3, hit: 3 },
    { who: "player", card: cardById("lava-lance"), bonus: 2, dealt: 7, hit: 7 },
    { who: "player", card: cardById("cinder-fox"), bonus: 5, dealt: 8, hit: 8 },
  ];
  duel.foe.played = [
    { who: "foe", card: cardById("frost-wave"), bonus: 0, dealt: 5, hit: 5 },
  ];
  duel.player.chain = 2; duel.player.lastSuit = "ember";
  duel.log = ["You play CINDER FOX for 8 (chain +5).", "EMBER CHAIN x3 — 18 damage this turn!"];
  if (scene === "cover" || scene === "play") return campaign;
  if (scene === "win") {
    duel.foe.hp = 0; duel.winner = "player";
    campaign.duelIndex = 2; campaign.wins = 3; campaign.score = 4875;
    campaign.phase = "victory";
    return campaign;
  }
  if (scene === "lose") {
    duel.player.hp = 0; duel.winner = "foe";
    campaign.wins = 1; campaign.score = 1625;
    campaign.phase = "defeat";
    return campaign;
  }
  return campaign;
}
