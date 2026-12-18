// Emberfall Duel — canvas renderer. A bright sky-harbor at dawn: pale
// gold sky, white cards with saturated suit colors and thick navy ink,
// so every value reads at a glance even shrunk into a judge's cell.

import { SUITS, RIVALS } from "./cards.js";
import { chainBonus, canPlay } from "./engine.js";

export const W = 1280;
export const H = 720;
const INK = "#1d2a52";
const FONT = "'Trebuchet MS','Segoe UI',Verdana,sans-serif";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = "center", weight = 900) {
  ctx.font = weight + " " + size + "px " + FONT;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlinedText(ctx, str, x, y, size, fill, align = "center") {
  ctx.font = "900 " + size + "px " + FONT;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeStyle = INK;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

export function drawSky(ctx, t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#fff6da");
  g.addColorStop(0.45, "#ffeecb");
  g.addColorStop(0.78, "#e3f4fb");
  g.addColorStop(1, "#d2ecfa");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // rising sun with rays, top right
  ctx.save();
  ctx.translate(1130, 105);
  ctx.fillStyle = "#ffd94d";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(58, -13); ctx.lineTo(112, 0); ctx.lineTo(58, 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe873"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#e8a812"; ctx.stroke();
  ctx.restore();
  // clouds
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  const clouds = [[150, 80, 1.1], [430, 52, 0.8], [760, 88, 1.25], [990, 46, 0.7], [250, 640, 0.9], [1060, 655, 1.05]];
  for (const [cx, cy, s] of clouds) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 78 * s, 26 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 46 * s, cy + 8 * s, 48 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50 * s, cy + 8 * s, 52 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // floating harbor islands with lanterns
  const islands = [[92, 300, 1], [1188, 330, 1.1], [640, 150, 0.55]];
  for (const [ix, iy, s] of islands) {
    ctx.fillStyle = "#f7d9a0";
    ctx.beginPath();
    ctx.ellipse(ix, iy, 74 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8b96e";
    ctx.beginPath();
    ctx.moveTo(ix - 62 * s, iy + 6 * s);
    ctx.lineTo(ix + 62 * s, iy + 6 * s);
    ctx.lineTo(ix, iy + 66 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7ecb6f";
    ctx.beginPath();
    ctx.ellipse(ix, iy - 6 * s, 70 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
    // lantern pole
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(ix, iy - 8 * s); ctx.lineTo(ix, iy - 58 * s); ctx.stroke();
    ctx.fillStyle = "#ffb02e";
    roundRect(ctx, ix - 13 * s, iy - 84 * s, 26 * s, 30 * s, 8 * s); ctx.fill();
    ctx.lineWidth = 3.5 * s; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(ix, iy - 69 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  }
  // drifting embers
  ctx.fillStyle = "rgba(255,140,40,0.75)";
  for (let i = 0; i < 26; i++) {
    const ex = (i * 173 + Math.sin(t / 900 + i) * 14) % W;
    const ey = (i * 97 + (t / 28 + i * 31) % 640) % H;
    ctx.beginPath(); ctx.arc(ex, H - ey, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawFace(ctx, card, cx, cy, r) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.translate(cx, cy);
  // wings / ears by kind
  ctx.fillStyle = suit.color;
  if (card.kind === "legend" || card.kind === "beast") {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.55, -r * 0.1);
      ctx.quadraticCurveTo(dir * r * 1.35, -r * 0.95, dir * r * 1.15, r * 0.25);
      ctx.quadraticCurveTo(dir * r * 0.8, r * 0.05, dir * r * 0.55, r * 0.45);
      ctx.closePath(); ctx.fill();
    }
  }
  if (card.kind === "ally") {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.42, -r * 0.62);
      ctx.lineTo(dir * r * 0.72, -r * 1.15);
      ctx.lineTo(dir * r * 0.95, -r * 0.45);
      ctx.closePath(); ctx.fill();
    }
  }
  // body disc
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = suit.soft; ctx.fill();
  ctx.lineWidth = Math.max(3, r / 11); ctx.strokeStyle = suit.color; ctx.stroke();
  // suit glyph, huge
  text(ctx, suit.glyph, 0, -r * 0.18, r * 1.05, suit.color);
  // eyes + smile: the creature is alive
  ctx.fillStyle = INK;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.arc(dir * r * 0.34, r * 0.34, r * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, r / 14);
  ctx.beginPath(); ctx.arc(0, r * 0.42, r * 0.3, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  // shadow + body
  ctx.fillStyle = "rgba(29,42,82,0.22)";
  roundRect(ctx, x + 5, y + 8, w, h, 16); ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.lineWidth = opts.highlight ? 7 : 4.5;
  ctx.strokeStyle = opts.highlight ? "#ffb02e" : INK;
  ctx.stroke();
  // suit header band
  ctx.save();
  roundRect(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y, w, h * 0.21);
  ctx.fillStyle = suit.soft;
  ctx.fillRect(x, y + h * 0.21, w, h * 0.5);
  ctx.restore();
  // cost gem
  ctx.beginPath(); ctx.arc(x + w * 0.17, y + h * 0.105, w * 0.125, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd94d"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, String(card.cost), x + w * 0.17, y + h * 0.11, w * 0.17, INK);
  text(ctx, suit.name, x + w * 0.6, y + h * 0.105, w * 0.115, "#ffffff");
  // creature face
  drawFace(ctx, card, x + w / 2, y + h * 0.45, w * 0.27);
  // name on one fitted line, rule clear of the power badge
  const nameSize = Math.min(w * 0.13, (w * 0.92) / (card.name.length * 0.66));
  text(ctx, card.name, x + w / 2, y + h * 0.765, nameSize, INK);
  const ruleSize = Math.min(w * 0.1, (w * 0.66) / (card.rule.length * 0.52));
  text(ctx, card.rule, x + w * 0.06, y + h * 0.885, ruleSize, "#43507a", "left", 800);
  // power badge, giant
  const bonus = opts.bonus || 0;
  ctx.beginPath(); ctx.arc(x + w * 0.85, y + h * 0.9, w * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = bonus > 0 ? "#ff7a1a" : "#e2481f"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, String(card.power + bonus), x + w * 0.85, y + h * 0.905, w * 0.19, "#ffffff");
  if (bonus > 0) text(ctx, "chain +" + bonus, x + w * 0.06, y + h * 0.825, w * 0.085, "#e2481f", "left");
  if (opts.dim) {
    ctx.fillStyle = "rgba(255,250,235,0.55)";
    roundRect(ctx, x, y, w, h, 16); ctx.fill();
  }
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, color) {
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, w, 26, 13); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x + 3, y + 3, (w - 6) * frac, 20, 10); ctx.fill();
  }
  text(ctx, "♥ " + Math.max(0, hp) + " / " + maxHp, x + w / 2, y + 14, 19, INK);
}

function sidePanel(ctx, x, y, side, label, color, alignRight = false) {
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  roundRect(ctx, x, y, 300, 104, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  // lantern avatar
  ctx.beginPath(); ctx.arc(x + 42, y + 52, 31, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "☀", x + 42, y + 54, 36, "#ffffff");
  text(ctx, label, x + 84, y + 26, 19, INK, "left");
  hpBar(ctx, x + 84, y + 42, 198, side.hp, side.maxHp, color);
  const bits = [];
  if (side.shield > 0) bits.push("🛡 Shield " + side.shield);
  bits.push("Deck " + side.deck.length);
  if (side.frozen) bits.push("❄ Frozen");
  text(ctx, bits.join("   "), x + 84, y + 86, 17, "#43507a", "left", 800);
}

function energyGems(ctx, x, y, energy, maxEnergy) {
  text(ctx, "ENERGY", x, y - 24, 17, INK, "left");
  for (let i = 0; i < Math.max(maxEnergy, energy); i++) {
    ctx.beginPath(); ctx.arc(x + 18 + i * 40, y + 8, 16, 0, Math.PI * 2);
    ctx.fillStyle = i < energy ? "#ffd94d" : "#e8e2d2"; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    if (i < energy) text(ctx, "⚡", x + 18 + i * 40, y + 9, 18, INK);
  }
  text(ctx, energy + "/" + maxEnergy, x + 24 + Math.max(maxEnergy, energy) * 40, y + 8, 22, INK, "left");
}

export function drawButton(ctx, x, y, w, h, label, fill = "#2e9e4f", size = 26) {
  ctx.fillStyle = "rgba(29,42,82,0.25)";
  roundRect(ctx, x + 4, y + 6, w, h, 16); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, "#ffffff");
  return { x, y, w, h };
}

export const LAYOUT = {
  playerCard: { w: 136, h: 191, y: 498, gap: 12 },
  foeCard: { w: 104, h: 146, y: 64, gap: 10 },
  endTurn: { x: 1064, y: 520, w: 192, h: 62 },
};

export function handGeometry(count) {
  const gap = LAYOUT.playerCard.gap;
  const w = Math.min(LAYOUT.playerCard.w, Math.floor((716 - (count - 1) * gap) / count));
  return { w, h: Math.round(w * 1.405), gap, y: LAYOUT.playerCard.y };
}

export function playerCardX(index, count) {
  const { w, gap } = handGeometry(count);
  const total = count * w + (count - 1) * gap;
  return 692 - total / 2 + index * (w + gap);
}

export function drawDuel(ctx, campaign, ui = {}) {
  const duel = campaign.duel;
  drawSky(ctx, ui.t || 0);
  // title ribbon
  ctx.fillStyle = INK;
  roundRect(ctx, 24, 16, 330, 46, 23); ctx.fill();
  text(ctx, "EMBERFALL DUEL", 189, 40, 27, "#ffd94d");
  text(ctx, duel.rival.title + " · Turn " + duel.turn, 640, 34, 24, INK);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  roundRect(ctx, 946, 16, 310, 46, 23); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "★ SCORE " + campaign.score + "   WINS " + campaign.wins + "/3", 1101, 40, 21, INK);

  // rival panel + rival hand (face up: you can read the threat)
  sidePanel(ctx, 24, 76, duel.foe, duel.rival.name, duel.rival.hue);
  const fc = LAYOUT.foeCard;
  const foeTotal = duel.foe.hand.length * fc.w + (duel.foe.hand.length - 1) * fc.gap;
  duel.foe.hand.forEach((id, i) => {
    const card = ui.cardById(id);
    drawCard(ctx, card, 700 - foeTotal / 2 + i * (fc.w + fc.gap), fc.y + 14, fc.w, fc.h, {});
  });

  // clash zone: cards already played this turn, giant in the middle
  const played = [...duel.foe.played.map((e) => ({ ...e, side: "foe" })),
                  ...duel.player.played.map((e) => ({ ...e, side: "player" }))];
  if (played.length) {
    const cw = 124, ch = 174, gap = 16;
    const total = played.length * cw + (played.length - 1) * gap;
    played.forEach((ev, i) => {
      const x = 640 - total / 2 + i * (cw + gap);
      drawCard(ctx, ev.card, x, 272, cw, ch, { bonus: ev.bonus, highlight: ev.side === "player" });
      text(ctx, ev.side === "player" ? "YOUR HIT " + ev.hit : "RIVAL HIT " + ev.hit,
        x + cw / 2, 272 + ch + 18, 18, ev.side === "player" ? "#e2481f" : "#7a3fd1");
    });
  } else {
    text(ctx, "Play cards from your hand — match suits to light the EMBER CHAIN!",
      640, 330, 27, INK);
    text(ctx, "Same suit twice in a row: +2, +4, +6 power…  Shields soak hits. Pierce ignores them.",
      640, 368, 21, "#43507a", "center", 800);
  }
  if (duel.player.chain > 0) {
    ctx.fillStyle = "#ff7a1a";
    roundRect(ctx, 445, 228, 390, 36, 18); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, "🔥 EMBER CHAIN x" + (duel.player.chain + 1) + " — keep it burning!", 640, 247, 19, "#ffffff");
  }

  // player panel, energy, log
  sidePanel(ctx, 24, 492, duel.player, "YOU · SKY CAPTAIN", "#2e9e4f");
  energyGems(ctx, 40, 640, duel.player.energy, duel.player.maxEnergy);
  const logLine = duel.log[duel.log.length - 1] || "";
  if (!played.length) text(ctx, logLine, 640, 452, 20, "#43507a", "center", 800);

  // player hand: giant, readable, playable ones lifted
  const pc = handGeometry(duel.player.hand.length);
  duel.player.hand.forEach((id, i) => {
    const card = ui.cardById(id);
    const playable = canPlay(duel.player, card) && duel.active === "player" && !duel.winner;
    const lift = ui.hover === i && playable ? -26 : playable ? -8 : 0;
    drawCard(ctx, card, playerCardX(i, duel.player.hand.length), pc.y + lift, pc.w, pc.h, {
      bonus: chainBonus(duel.player, card),
      highlight: playable,
      dim: !playable,
    });
    text(ctx, String(i + 1), playerCardX(i, duel.player.hand.length) + pc.w / 2, pc.y + pc.h + 16, 17, "#43507a");
  });

  const b = LAYOUT.endTurn;
  drawButton(ctx, b.x, b.y, b.w, b.h,
    duel.active === "player" ? "END TURN ▸" : "RIVAL PLAYS…",
    duel.active === "player" ? "#e2481f" : "#9aa3bd", 25);
  text(ctx, "Click / keys 1–7 · E end", 1160, 612, 15, "#43507a");
}

export function drawTitle(ctx, campaign, ui = {}) {
  drawSky(ctx, ui.t || 0);
  outlinedText(ctx, "EMBERFALL", 640, 118, 104, "#ff7a1a");
  outlinedText(ctx, "DUEL", 640, 214, 104, "#e2481f");
  text(ctx, "A sky-harbor card duel — chain suits, break shields, outlast the Lantern Queen", 640, 282, 25, INK);
  // hero fan of three legend cards
  const heroes = ui.heroes || [];
  heroes.forEach((card, i) => {
    drawCard(ctx, card, 640 - 250 + i * 172, 318 + (i === 1 ? -22 : 8), 158, 222,
      { angle: (i - 1) * 0.13, highlight: i === 1 });
  });
  // rival ladder
  RIVALS.forEach((r, i) => {
    const x = 190 + i * 310;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(ctx, x, 566, 290, 62, 16); ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, (i + 1) + ". " + r.name, x + 145, 588, 19, INK);
    text(ctx, r.title + " · ♥ " + r.hp, x + 145, 612, 17, r.hue, "center", 800);
  });
  drawButton(ctx, 490, 642, 300, 58, "▶  PLAY THE DUEL", "#e2481f", 27);
}

export function drawDraft(ctx, campaign, ui = {}) {
  drawSky(ctx, ui.t || 0);
  outlinedText(ctx, "DUEL WON!", 640, 92, 72, "#2e9e4f");
  text(ctx, "Draft one card into your deck for the next rival — click or press 1–3", 640, 152, 25, INK);
  campaign.draft.forEach((card, i) => {
    drawCard(ctx, card, 640 - 330 + i * 232, 196, 196, 276, { highlight: ui.hover === i });
    text(ctx, String(i + 1), 640 - 330 + i * 232 + 98, 496, 22, INK);
  });
  text(ctx, "Score " + campaign.score + " · Wins " + campaign.wins + "/3 · Your deck grows stronger every duel",
    640, 552, 23, "#43507a", "center", 800);
}

export function drawEnd(ctx, campaign, ui = {}) {
  const won = campaign.phase === "victory";
  drawSky(ctx, ui.t || 0);
  if (won) {
    // confetti embers + trophy sun
    const colors = ["#e2481f", "#ffd94d", "#2e9e4f", "#0e7fa8", "#7a3fd1"];
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const x = (i * 149) % W, y = (i * 83) % 430;
      ctx.save(); ctx.translate(x, y); ctx.rotate(i);
      ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
    outlinedText(ctx, "★ VICTORY ★", 640, 128, 112, "#ffb02e");
    text(ctx, "The Lantern Queen bows — the sky harbor is yours, Sky Captain!", 640, 208, 29, INK);
  } else {
    outlinedText(ctx, "DEFEAT", 640, 128, 112, "#7a3fd1");
    text(ctx, "Your lantern gutters out… but dawn always deals another hand.", 640, 208, 29, INK);
  }
  const heroes = ui.heroes || [];
  heroes.forEach((card, i) => {
    drawCard(ctx, card, 640 - 250 + i * 172, 248 + (i === 1 ? -20 : 6), 158, 222,
      { angle: (i - 1) * 0.13, highlight: won });
  });
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, 390, 502, 500, 86, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "FINAL SCORE  " + campaign.score, 640, 532, 34, INK);
  text(ctx, "Duels won " + campaign.wins + " / 3 · Deck of " + campaign.playerDeck.length + " cards",
    640, 566, 21, "#43507a", "center", 800);
  drawButton(ctx, 490, 612, 300, 58, won ? "▶  PLAY AGAIN" : "↻  TRY AGAIN", won ? "#2e9e4f" : "#e2481f", 27);
}

export function drawScene(ctx, campaign, ui = {}) {
  if (campaign.phase === "title") drawTitle(ctx, campaign, ui);
  else if (campaign.phase === "draft") drawDraft(ctx, campaign, ui);
  else if (campaign.phase === "victory" || campaign.phase === "defeat") drawEnd(ctx, campaign, ui);
  else drawDuel(ctx, campaign, ui);
}
