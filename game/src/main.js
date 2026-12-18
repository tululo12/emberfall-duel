// Emberfall Duel — entry point. Wires mouse + keyboard to the engine,
// animates the sky, and lets the maker capture real game states with
// ?scene=cover|title|win|lose (each built by playing the engine).

import { cardById } from "./cards.js";
import {
  newCampaign, startDuel, playCard, endTurn, rivalTakeTurn,
  settleDuel, pickDraft, showcaseState,
} from "./engine.js";
import { drawScene, handGeometry, playerCardX, LAYOUT, W, H } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const scene = params.get("scene");
let campaign = scene ? showcaseState(scene) : newCampaign((Date.now() % 100000000) | 0);
const ui = {
  t: 0,
  hover: -1,
  cardById,
  heroes: [cardById("phoenix"), cardById("golden-gryphon"), cardById("cloud-whale")],
};

let audioCtx = null;
function blip(freq, dur = 0.12, type = "triangle") {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}

function frame(now) {
  ui.t = now;
  drawScene(ctx, campaign, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function handIndexAt(x, y) {
  const duel = campaign.duel;
  if (!duel) return -1;
  const pc = handGeometry(duel.player.hand.length);
  for (let i = 0; i < duel.player.hand.length; i++) {
    const cx = playerCardX(i, duel.player.hand.length);
    if (x >= cx && x <= cx + pc.w && y >= pc.y - 30 && y <= pc.y + pc.h) return i;
  }
  return -1;
}

function afterPlayerAction() {
  const duel = campaign.duel;
  if (duel.winner) {
    blip(duel.winner === "player" ? 880 : 220, 0.4, "sine");
    setTimeout(() => settleDuel(campaign), 900);
  }
}

function playFromHand(index) {
  const duel = campaign.duel;
  if (!duel || duel.active !== "player" || duel.winner) return;
  const ev = playCard(duel, "player", index);
  if (ev) {
    blip(ev.bonus > 0 ? 660 + ev.bonus * 60 : 440, 0.16);
    afterPlayerAction();
  } else {
    blip(160, 0.1, "square");
  }
}

function finishTurn() {
  const duel = campaign.duel;
  if (!duel || duel.active !== "player" || duel.winner) return;
  endTurn(duel, "player");
  blip(330, 0.12);
  setTimeout(() => {
    rivalTakeTurn(duel);
    blip(262, 0.14);
    afterPlayerAction();
  }, 650);
}

function primaryButtonAt(x, y) {
  // Title / end screens share one big button; draft uses the cards.
  return x >= 490 && x <= 790 && y >= 600 && y <= 710;
}

canvas.addEventListener("mousemove", (event) => {
  const { x, y } = canvasPos(event);
  ui.hover = campaign.phase === "duel" ? handIndexAt(x, y) : -1;
  canvas.style.cursor = ui.hover >= 0 || primaryButtonAt(x, y) ? "pointer" : "default";
});

canvas.addEventListener("click", (event) => {
  const { x, y } = canvasPos(event);
  if (campaign.phase === "title") {
    if (primaryButtonAt(x, y)) { startDuel(campaign); blip(523, 0.18); }
    return;
  }
  if (campaign.phase === "victory" || campaign.phase === "defeat") {
    if (primaryButtonAt(x, y)) {
      campaign = newCampaign((Date.now() % 100000000) | 0);
      startDuel(campaign);
    }
    return;
  }
  if (campaign.phase === "draft") {
    for (let i = 0; i < campaign.draft.length; i++) {
      const cx = 640 - 330 + i * 232;
      if (x >= cx && x <= cx + 196 && y >= 196 && y <= 472) {
        pickDraft(campaign, i);
        blip(740, 0.18);
        return;
      }
    }
    return;
  }
  const b = LAYOUT.endTurn;
  if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { finishTurn(); return; }
  const index = handIndexAt(x, y);
  if (index >= 0) playFromHand(index);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (campaign.phase === "title" && (key === " " || key === "enter")) {
    startDuel(campaign);
    return;
  }
  if ((campaign.phase === "victory" || campaign.phase === "defeat") &&
      (key === " " || key === "enter")) {
    campaign = newCampaign((Date.now() % 100000000) | 0);
    startDuel(campaign);
    return;
  }
  if (campaign.phase === "draft") {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 3) pickDraft(campaign, n - 1);
    return;
  }
  if (key === "e" || key === " ") { finishTurn(); return; }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 7) playFromHand(n - 1);
});

// Exposed for automated play-tests: the real engine state, read-only use.
window.__emberfall = {
  get campaign() { return campaign; },
  playFromHand, finishTurn,
};
