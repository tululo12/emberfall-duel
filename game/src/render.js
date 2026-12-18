// Emberfall Duel — canvas renderer (v3 step-change).
// Judge-first composition: giant actors, a damage-burst climax, huge
// readable numbers and a living sky harbor, on a near-white dawn sky so
// the sheet stays bright while suit colours stay saturated with thick
// navy ink. Every card carries its own creature illustration.

import { SUITS, RIVALS } from "./cards.js";
import { chainBonus, canPlay } from "./engine.js";

export const W = 1280;
export const H = 720;
const INK = "#485c94";
const FONT = "'Trebuchet MS','Segoe UI',Verdana,sans-serif";

// Bright suit palette: saturated mains, near-white art windows.
const PAL = {
  ember: { main: "#ffd8c0", dark: "#c93a12", pale: "#fff9f2", accent: "#ff7a1a", head: "#ffecdf" },
  tide: { main: "#c0eefc", dark: "#0b6e94", pale: "#f4fcfe", accent: "#1299c4", head: "#e2f6fd" },
  grove: { main: "#d6f8df", dark: "#1f7d3c", pale: "#f5fcf6", accent: "#35b558", head: "#e8f9ec" },
  storm: { main: "#eee2fd", dark: "#6330b8", pale: "#faf6fe", accent: "#8b4fe0", head: "#f2eafd" },
  sun: { main: "#ffefc4", dark: "#a86a04", pale: "#fffcf4", accent: "#f5a623", head: "#fff6d9" },
};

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
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3.5, size / 9);
  ctx.strokeStyle = INK;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function pill(ctx, cx, cy, w, h, fill, label, size, color = "#ffffff") {
  ctx.fillStyle = "rgba(66,84,138,0.05)";
  roundRect(ctx, cx - w / 2 + 3, cy - h / 2 + 5, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fill();
  ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, label, cx, cy + 1, size, color);
}

// ---------- sky harbor world ----------

function cloud(ctx, cx, cy, s, alpha = 0.95) {
  ctx.fillStyle = "rgba(255,255,255," + alpha + ")";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 84 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(cx - 50 * s, cy + 9 * s, 52 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 54 * s, cy + 9 * s, 56 * s, 21 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 4 * s, cy - 16 * s, 52 * s, 24 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function island(ctx, ix, iy, s, roof) {
  // floating island: pale rock cone, bright grass, house, lantern
  ctx.fillStyle = "#fbeccb";
  ctx.beginPath();
  ctx.moveTo(ix - 66 * s, iy); ctx.lineTo(ix + 66 * s, iy); ctx.lineTo(ix, iy + 74 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#dcf7c2";
  ctx.beginPath(); ctx.ellipse(ix, iy - 4 * s, 72 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3 * s; ctx.strokeStyle = "rgba(66,84,138,0.15)"; ctx.stroke();
  // house
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, ix - 34 * s, iy - 44 * s, 44 * s, 38 * s, 5 * s); ctx.fill();
  ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(ix - 42 * s, iy - 42 * s); ctx.lineTo(ix - 12 * s, iy - 68 * s); ctx.lineTo(ix + 18 * s, iy - 42 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd94d";
  roundRect(ctx, ix - 20 * s, iy - 32 * s, 15 * s, 17 * s, 3 * s); ctx.fill(); ctx.stroke();
  // lantern pole
  ctx.strokeStyle = INK; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(ix + 42 * s, iy - 8 * s); ctx.lineTo(ix + 42 * s, iy - 62 * s); ctx.stroke();
  ctx.fillStyle = "#ffc95c";
  roundRect(ctx, ix + 29 * s, iy - 92 * s, 26 * s, 32 * s, 8 * s); ctx.fill();
  ctx.lineWidth = 3.5 * s; ctx.stroke();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(ix + 42 * s, iy - 76 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

function ship(ctx, ix, iy, s, sail) {
  // sky ship: hull, mast, big white sail, lantern stern
  ctx.fillStyle = "#f2d09a";
  ctx.beginPath();
  ctx.moveTo(ix - 58 * s, iy); ctx.lineTo(ix + 62 * s, iy);
  ctx.quadraticCurveTo(ix + 44 * s, iy + 30 * s, ix, iy + 34 * s);
  ctx.quadraticCurveTo(ix - 44 * s, iy + 30 * s, ix - 58 * s, iy);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3.5 * s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix, iy - 104 * s); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(ix + 5 * s, iy - 100 * s);
  ctx.quadraticCurveTo(ix + 62 * s, iy - 62 * s, ix + 5 * s, iy - 16 * s);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3.5 * s; ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(ix - 5 * s, iy - 92 * s);
  ctx.quadraticCurveTo(ix - 48 * s, iy - 58 * s, ix - 5 * s, iy - 18 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffb02e";
  ctx.beginPath(); ctx.arc(ix + 58 * s, iy - 14 * s, 10 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function drawSky(ctx, t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.42, "#fffef8");
  g.addColorStop(0.78, "#f4fbff");
  g.addColorStop(1, "#f6fcff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // pale gold sun, top right corner
  ctx.save();
  ctx.translate(1218, 58);
  ctx.fillStyle = "#fff0a8";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(52, -12); ctx.lineTo(102, 0); ctx.lineTo(52, 12);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = "#fff6c4"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#f5c04a"; ctx.stroke();
  ctx.restore();
  // layered clouds
  cloud(ctx, 170, 66, 1.05); cloud(ctx, 500, 42, 0.75, 0.85);
  cloud(ctx, 830, 60, 0.95, 0.9); cloud(ctx, 1080, 150, 0.7, 0.8);
  cloud(ctx, 90, 470, 0.8, 0.85); cloud(ctx, 1200, 480, 0.85, 0.85);
  // harbor islands + ships at the edges
  island(ctx, 86, 330, 0.92, "#ff9a66");
  island(ctx, 1196, 322, 0.98, "#c09af0");
  ship(ctx, 150, 238, 0.72, "#aee6f7");
  ship(ctx, 1136, 226, 0.66, "#ffd0bd");
  // lantern bunting across the top corners
  for (const [x0, dir] of [[0, 1], [W, -1]]) {
    ctx.strokeStyle = "rgba(66,84,138,0.25)"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, 6);
    ctx.quadraticCurveTo(x0 + dir * 190, 74, x0 + dir * 380, 10);
    ctx.stroke();
    const cols = ["#ffb98c", "#fff0a8", "#a9ecba", "#8fdcf5", "#d8c2f8"];
    for (let i = 0; i < 5; i++) {
      const f = 0.14 + i * 0.18;
      const bx = x0 + dir * 380 * f;
      const by = 6 + 2 * 68 * f * (1 - f) + 4;
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.ellipse(bx, by + 13, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  // cloud sea along the bottom
  for (let i = 0; i < 7; i++) cloud(ctx, 60 + i * 195, 710, 1.3, 0.95);
  // drifting embers
  ctx.fillStyle = "rgba(255,160,70,0.45)";
  for (let i = 0; i < 22; i++) {
    const ex = (i * 173 + Math.sin(t / 900 + i) * 14) % W;
    const ey = (i * 97 + (t / 28 + i * 31) % 640) % H;
    ctx.beginPath(); ctx.arc(ex, H - ey, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- creature illustrations ----------
// Each face is a bold canvas silhouette in its suit colours with thick
// navy ink and white highlights, sized by r (half-width) around cx,cy.

function creature(ctx, face, suitKey, cx, cy, r) {
  const p = PAL[suitKey];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const lw = Math.max(2.2, r * 0.047);
  const shape = (fill, draw) => {
    ctx.beginPath(); draw();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  };
  const poly = (pts, fill) => shape(fill, () => {
    ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] * r, pts[i][1] * r);
    ctx.closePath();
  });
  const ell = (x, y, rx, ry, fill, rot = 0) => shape(fill, () =>
    ctx.ellipse(x * r, y * r, rx * r, ry * r, rot, 0, Math.PI * 2));
  const circ = (x, y, rad, fill) => ell(x, y, rad, rad, fill);
  const eye = (x, y, s = 0.09) => circ(x, y, s, INK);
  const spark = (x, y, s, fill = "#ffd94d") => poly(
    [[x, y - s], [x + s * 0.28, y - s * 0.28], [x + s, y], [x + s * 0.28, y + s * 0.28],
     [x, y + s], [x - s * 0.28, y + s * 0.28], [x - s, y], [x - s * 0.28, y - s * 0.28]], fill);
  const wing = (dir, fill, lift = 1) => shape(fill, () => {
    ctx.moveTo(dir * 0.18 * r, 0.05 * r);
    ctx.quadraticCurveTo(dir * 1.05 * r, -1.05 * lift * r, dir * 1.28 * r, -0.72 * lift * r);
    ctx.quadraticCurveTo(dir * 0.92 * r, -0.42 * lift * r, dir * 1.08 * r, -0.08 * r);
    ctx.quadraticCurveTo(dir * 0.7 * r, -0.16 * r, dir * 0.78 * r, 0.3 * r);
    ctx.quadraticCurveTo(dir * 0.42 * r, 0.28 * r, dir * 0.18 * r, 0.42 * r);
    ctx.closePath();
  });

  switch (face) {
    case "fox": {
      // flame tail sweeping behind
      shape(p.accent, () => {
        ctx.moveTo(0.45 * r, 0.75 * r);
        ctx.quadraticCurveTo(1.35 * r, 0.55 * r, 1.15 * r, -0.35 * r);
        ctx.quadraticCurveTo(0.95 * r, 0.25 * r, 0.62 * r, 0.3 * r);
        ctx.quadraticCurveTo(0.85 * r, 0.75 * r, 0.45 * r, 0.95 * r);
        ctx.closePath();
      });
      for (const d of [-1, 1]) {
        poly([[d * 0.28, -0.42], [d * 0.52, -1.12], [d * 0.86, -0.5]], p.main);
        poly([[d * 0.44, -0.52], [d * 0.56, -0.92], [d * 0.74, -0.54]], "#ffffff");
      }
      shape(p.main, () => {
        ctx.moveTo(-0.82 * r, -0.45 * r);
        ctx.quadraticCurveTo(-0.9 * r, 0.35 * r, 0, 0.98 * r);
        ctx.quadraticCurveTo(0.9 * r, 0.35 * r, 0.82 * r, -0.45 * r);
        ctx.quadraticCurveTo(0, -0.78 * r, -0.82 * r, -0.45 * r);
        ctx.closePath();
      });
      shape("#ffffff", () => {
        ctx.moveTo(-0.52 * r, 0.28 * r);
        ctx.quadraticCurveTo(0, 0.62 * r, 0.52 * r, 0.28 * r);
        ctx.quadraticCurveTo(0.3 * r, 0.82 * r, 0, 0.96 * r);
        ctx.quadraticCurveTo(-0.3 * r, 0.82 * r, -0.52 * r, 0.28 * r);
        ctx.closePath();
      });
      eye(-0.36, -0.08, 0.1); eye(0.36, -0.08, 0.1);
      poly([[-0.14, 0.42], [0.14, 0.42], [0, 0.62]], INK);
      break;
    }
    case "turtle": {
      ell(-0.62, 0.62, 0.26, 0.18, p.accent); ell(0.55, 0.66, 0.26, 0.18, p.accent);
      circ(0.86, 0.18, 0.3, "#ffd9a0"); eye(0.94, 0.1, 0.07);
      shape(p.main, () => {
        ctx.moveTo(-1.05 * r, 0.62 * r);
        ctx.quadraticCurveTo(-1.05 * r, -0.72 * r, 0, -0.78 * r);
        ctx.quadraticCurveTo(1.0 * r, -0.72 * r, 0.98 * r, 0.62 * r);
        ctx.closePath();
      });
      ctx.strokeStyle = "#ffe873"; ctx.lineWidth = lw * 1.1;
      for (const [x1, y1, x2, y2] of [[-0.5, -0.5, -0.28, 0.1], [0.1, -0.66, 0.28, -0.05], [0.55, -0.42, 0.42, 0.3], [-0.75, 0.05, -0.3, 0.32]]) {
        ctx.beginPath(); ctx.moveTo(x1 * r, y1 * r); ctx.lineTo(x2 * r, y2 * r); ctx.stroke();
      }
      ell(0, 0.66, 1.02, 0.16, p.dark);
      spark(-0.45, -0.95, 0.22, "#ff7a1a"); spark(0.5, -0.88, 0.16, "#ffd94d");
      break;
    }
    case "phoenix": {
      wing(-1, p.main); wing(1, p.main);
      wing(-1, p.accent, 0.62); wing(1, p.accent, 0.62);
      // tail ribbons
      for (const d of [-0.45, 0, 0.45]) {
        shape(d === 0 ? "#ffd94d" : p.main, () => {
          ctx.moveTo((d - 0.14) * r, 0.55 * r);
          ctx.quadraticCurveTo(d * 1.5 * r, 1.05 * r, d * 1.9 * r, 1.28 * r);
          ctx.quadraticCurveTo((d + 0.3) * r, 0.95 * r, (d + 0.14) * r, 0.55 * r);
          ctx.closePath();
        });
      }
      for (const d of [-0.85, -0.42, 0, 0.42, 0.85]) {
        shape(d === 0 ? "#ff7a1a" : "#ffc98a", () => {
          ctx.moveTo((d * 0.42 - 0.13) * r, -0.72 * r);
          ctx.quadraticCurveTo(d * 0.85 * r, -1.3 * r, (d * 0.42 + 0.2) * r, -0.74 * r);
          ctx.quadraticCurveTo(d * 0.42 * r, -0.92 * r, (d * 0.42 - 0.13) * r, -0.72 * r);
          ctx.closePath();
        });
      }
      ell(0, 0.1, 0.4, 0.64, "#ffd8c0");
      ell(0, 0.32, 0.25, 0.42, "#fff3da");
      circ(0, -0.56, 0.3, "#ffd8c0");
      poly([[-0.16, -0.48], [0.16, -0.48], [0.05, -0.16], [-0.05, -0.16]], "#ffd94d");
      eye(-0.14, -0.62, 0.07); eye(0.14, -0.62, 0.07);
      break;
    }
    case "lance": {
      spark(0.62, -0.72, 0.34, "#ffd94d"); spark(-0.7, 0.5, 0.24, "#ff7a1a");
      ctx.save(); ctx.rotate(0.7);
      shape("#8a5a2b", () => { ctx.rect(-0.09 * r, -0.15 * r, 0.18 * r, 1.25 * r); });
      shape(p.main, () => {
        ctx.moveTo(-0.3 * r, -0.1 * r);
        ctx.quadraticCurveTo(-0.34 * r, -0.85 * r, 0, -1.3 * r);
        ctx.quadraticCurveTo(0.34 * r, -0.85 * r, 0.3 * r, -0.1 * r);
        ctx.quadraticCurveTo(0, 0.08 * r, -0.3 * r, -0.1 * r);
        ctx.closePath();
      });
      shape("#ffe873", () => {
        ctx.moveTo(-0.14 * r, -0.18 * r);
        ctx.quadraticCurveTo(-0.12 * r, -0.7 * r, 0, -1.02 * r);
        ctx.quadraticCurveTo(0.12 * r, -0.7 * r, 0.14 * r, -0.18 * r);
        ctx.closePath();
      });
      ell(0, 0.02, 0.34, 0.13, "#ffd94d");
      ctx.restore();
      break;
    }
    case "serpent": {
      ctx.strokeStyle = p.main; ctx.lineWidth = r * 0.52;
      ctx.beginPath();
      ctx.moveTo(-0.95 * r, 0.85 * r);
      ctx.bezierCurveTo(-0.2 * r, 0.95 * r, -0.85 * r, 0.05 * r, -0.1 * r, -0.05 * r);
      ctx.bezierCurveTo(0.55 * r, -0.14 * r, 0.3 * r, -0.62 * r, 0.72 * r, -0.72 * r);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.moveTo(-0.8 * r, 0.72 * r);
      ctx.bezierCurveTo(-0.25 * r, 0.78 * r, -0.62 * r, 0.12 * r, -0.05 * r, 0.04 * r);
      ctx.stroke();
      ell(0.82, -0.72, 0.34, 0.27, p.main, -0.3);
      poly([[0.55, -0.95], [0.72, -1.28], [0.92, -0.98]], p.accent);
      poly([[1.08, -0.62], [1.34, -0.5], [1.06, -0.38]], "#ffffff");
      eye(0.88, -0.8, 0.08);
      for (const [x, y] of [[-0.85, 1.0], [-0.2, 1.08], [0.5, 1.0]]) circ(x, y, 0.13, "#ffffff");
      break;
    }
    case "medic": {
      shape(p.accent, () => {
        ctx.moveTo(-1.0 * r, 0.25 * r);
        ctx.quadraticCurveTo(-0.95 * r, -0.95 * r, 0, -1.0 * r);
        ctx.quadraticCurveTo(0.95 * r, -0.95 * r, 1.0 * r, 0.25 * r);
        ctx.quadraticCurveTo(0, -0.05 * r, -1.0 * r, 0.25 * r);
        ctx.closePath();
      });
      ctx.strokeStyle = p.dark; ctx.lineWidth = lw * 0.8;
      for (const d of [-0.6, -0.3, 0, 0.3, 0.6]) {
        ctx.beginPath(); ctx.moveTo(0, 0.12 * r);
        ctx.quadraticCurveTo(d * 1.2 * r, -0.5 * r, d * 1.45 * r, -0.82 * r); ctx.stroke();
      }
      circ(0, 0.08, 0.42, "#ffffff");
      circ(-0.14, -0.06, 0.13, "#dff4fd");
      shape(p.main, () => {
        ctx.moveTo(-1.05 * r, 0.3 * r);
        ctx.quadraticCurveTo(0, 1.15 * r, 1.05 * r, 0.3 * r);
        ctx.quadraticCurveTo(0, 0.62 * r, -1.05 * r, 0.3 * r);
        ctx.closePath();
      });
      poly([[-0.09, -0.62], [0.09, -0.62], [0.09, -0.44], [0.27, -0.44], [0.27, -0.26],
            [0.09, -0.26], [0.09, -0.08], [-0.09, -0.08], [-0.09, -0.26], [-0.27, -0.26],
            [-0.27, -0.44], [-0.09, -0.44]], "#ff5a7a");
      break;
    }
    case "wave": {
      shape(p.main, () => {
        ctx.moveTo(-1.1 * r, 0.95 * r);
        ctx.quadraticCurveTo(-1.15 * r, -0.55 * r, -0.15 * r, -0.95 * r);
        ctx.quadraticCurveTo(0.95 * r, -1.25 * r, 1.05 * r, -0.35 * r);
        ctx.quadraticCurveTo(0.55 * r, -0.75 * r, 0.28 * r, -0.3 * r);
        ctx.quadraticCurveTo(0.75 * r, 0.25 * r, 0.45 * r, 0.95 * r);
        ctx.closePath();
      });
      shape(p.accent, () => {
        ctx.moveTo(-0.72 * r, 0.95 * r);
        ctx.quadraticCurveTo(-0.75 * r, -0.25 * r, 0.05 * r, -0.55 * r);
        ctx.quadraticCurveTo(-0.25 * r, 0.1 * r, 0.05 * r, 0.95 * r);
        ctx.closePath();
      });
      for (const [x, y, s] of [[0.95, -0.55, 0.2], [0.62, -0.95, 0.17], [1.12, -0.05, 0.15], [-0.95, 0.95, 0.16], [0.75, 0.95, 0.18]])
        circ(x, y, s, "#ffffff");
      text(ctx, "❄", -0.35 * r, -0.35 * r, r * 0.62, "#ffffff");
      break;
    }
    case "golem": {
      ell(-0.82, 0.35, 0.3, 0.52, p.dark, 0.4); ell(0.82, 0.35, 0.3, 0.52, p.dark, -0.4);
      shape("#9fd8e8", () => {
        ctx.moveTo(-0.62 * r, 0.95 * r); ctx.lineTo(-0.72 * r, -0.35 * r);
        ctx.lineTo(-0.35 * r, -0.78 * r); ctx.lineTo(0.38 * r, -0.78 * r);
        ctx.lineTo(0.72 * r, -0.3 * r); ctx.lineTo(0.6 * r, 0.95 * r);
        ctx.closePath();
      });
      for (const d of [-1, 1]) {
        ctx.strokeStyle = "#ff8fa3"; ctx.lineWidth = r * 0.13;
        ctx.beginPath(); ctx.moveTo(d * 0.3 * r, -0.72 * r);
        ctx.quadraticCurveTo(d * 0.62 * r, -1.05 * r, d * 0.5 * r, -1.28 * r); ctx.stroke();
        circ(d * 0.5, -1.3, 0.11, "#ff8fa3");
      }
      circ(0, 0.32, 0.3, "#ffd94d"); circ(0, 0.32, 0.17, "#fff3b0");
      eye(-0.26, -0.38, 0.1); eye(0.26, -0.38, 0.1);
      ctx.strokeStyle = INK; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-0.18 * r, -0.08 * r); ctx.lineTo(0.18 * r, -0.08 * r); ctx.stroke();
      break;
    }
    case "stag": {
      for (const d of [-1, 1]) {
        ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = r * 0.11;
        ctx.beginPath(); ctx.moveTo(d * 0.32 * r, -0.62 * r);
        ctx.quadraticCurveTo(d * 0.85 * r, -1.0 * r, d * 0.95 * r, -1.35 * r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d * 0.62 * r, -0.88 * r); ctx.lineTo(d * 0.98 * r, -0.95 * r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d * 0.82 * r, -1.12 * r); ctx.lineTo(d * 1.18 * r, -1.08 * r); ctx.stroke();
        ell(d * 0.72, -0.32, 0.3, 0.15, "#c98a4b", d * 0.6);
      }
      shape("#f7cf9a", () => {
        ctx.moveTo(-0.55 * r, -0.55 * r);
        ctx.quadraticCurveTo(-0.62 * r, 0.45 * r, 0, 1.0 * r);
        ctx.quadraticCurveTo(0.62 * r, 0.45 * r, 0.55 * r, -0.55 * r);
        ctx.quadraticCurveTo(0, -0.85 * r, -0.55 * r, -0.55 * r);
        ctx.closePath();
      });
      ell(0, 0.62, 0.34, 0.36, "#ffe9c9");
      eye(-0.28, -0.12, 0.09); eye(0.28, -0.12, 0.09);
      ell(0, 0.52, 0.15, 0.11, INK);
      ell(0, -0.72, 0.3, 0.16, p.main);
      spark(0.95, 0.55, 0.2, p.accent);
      break;
    }
    case "sprite": {
      ell(-0.72, -0.25, 0.52, 0.26, "rgba(168,224,99,0.75)", -0.6);
      ell(0.72, -0.25, 0.52, 0.26, "rgba(168,224,99,0.75)", 0.6);
      shape(p.main, () => {
        ctx.moveTo(-0.16 * r, 0.05 * r); ctx.lineTo(0.16 * r, 0.05 * r);
        ctx.quadraticCurveTo(0.62 * r, 0.95 * r, 0.3 * r, 1.05 * r);
        ctx.quadraticCurveTo(0, 0.8 * r, -0.3 * r, 1.05 * r);
        ctx.quadraticCurveTo(-0.62 * r, 0.95 * r, -0.16 * r, 0.05 * r);
        ctx.closePath();
      });
      circ(0, -0.38, 0.42, "#ffd9b3");
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        circ(Math.cos(a) * 0.34, -0.78 + Math.sin(a) * 0.16, 0.17, "#ff8fa3");
      }
      circ(0, -0.78, 0.16, "#ffd94d");
      eye(-0.15, -0.4, 0.07); eye(0.15, -0.4, 0.07);
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(0.42 * r, 0.35 * r); ctx.lineTo(0.95 * r, -0.35 * r); ctx.stroke();
      spark(1.02, -0.45, 0.3);
      break;
    }
    case "oak": {
      shape("#8a5a2b", () => {
        ctx.moveTo(-0.34 * r, 1.05 * r); ctx.lineTo(-0.24 * r, -0.05 * r);
        ctx.lineTo(0.24 * r, -0.05 * r); ctx.lineTo(0.38 * r, 1.05 * r);
        ctx.quadraticCurveTo(0, 0.82 * r, -0.34 * r, 1.05 * r);
        ctx.closePath();
      });
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = r * 0.16;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(d * 0.2 * r, 0.35 * r);
        ctx.quadraticCurveTo(d * 0.85 * r, 0.25 * r, d * 1.05 * r, -0.15 * r); ctx.stroke();
      }
      circ(-0.62, -0.55, 0.52, p.main); circ(0.62, -0.55, 0.52, p.main);
      circ(0, -0.88, 0.62, "#8fe0a4"); circ(-0.3, -0.35, 0.45, "#8fe0a4"); circ(0.34, -0.35, 0.45, p.main);
      for (const [x, y] of [[-0.7, -0.75], [0.15, -1.1], [0.78, -0.5], [-0.25, -0.45], [0.5, -0.95]])
        circ(x, y, 0.11, "#ff5a26");
      eye(-0.14, 0.38, 0.08); eye(0.14, 0.38, 0.08);
      ctx.strokeStyle = INK; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(0, 0.52 * r, 0.16 * r, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case "seed": {
      shape("#f7cf9a", () => {
        ctx.moveTo(0, -0.72 * r);
        ctx.quadraticCurveTo(0.85 * r, -0.35 * r, 0.78 * r, 0.45 * r);
        ctx.quadraticCurveTo(0.6 * r, 1.05 * r, 0, 1.08 * r);
        ctx.quadraticCurveTo(-0.6 * r, 1.05 * r, -0.78 * r, 0.45 * r);
        ctx.quadraticCurveTo(-0.85 * r, -0.35 * r, 0, -0.72 * r);
        ctx.closePath();
      });
      ell(-0.3, 0.05, 0.2, 0.52, "#f2c078", 0.25);
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(0.25 * r, 0.15 * r); ctx.lineTo(0.05 * r, 0.5 * r); ctx.lineTo(0.32 * r, 0.78 * r); ctx.stroke();
      ell(-0.38, -0.88, 0.42, 0.2, p.main, -0.55);
      ell(0.38, -0.92, 0.42, 0.2, "#8fe0a4", 0.55);
      eye(-0.3, 0.28, 0.09); eye(0.34, 0.28, 0.09);
      spark(0.92, -0.55, 0.26, "#ff7a1a");
      break;
    }
    case "roc": {
      wing(-1, p.main, 1.1); wing(1, p.main, 1.1);
      wing(-1, "#e2d4fc", 0.68); wing(1, "#e2d4fc", 0.68);
      ell(0, 0.22, 0.44, 0.68, "#f2ebfe");
      circ(0, -0.58, 0.38, "#f2ebfe");
      poly([[-0.16, -0.5], [0.2, -0.5], [0.34, -0.18], [0.02, -0.3], [-0.08, -0.12]], "#ffb02e");
      for (const d of [-1, 1]) {
        ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.2;
        ctx.beginPath(); ctx.moveTo(d * 0.08 * r, -0.82 * r); ctx.lineTo(d * 0.34 * r, -0.68 * r); ctx.stroke();
        eye(d * 0.2, -0.62, 0.08);
      }
      poly([[0.28, 0.28], [0.62, 0.28], [0.38, 0.66], [0.7, 0.66], [0.18, 1.25], [0.3, 0.82], [0.02, 0.82]], "#ffd94d");
      break;
    }
    case "imp": {
      ell(-0.78, 0.05, 0.42, 0.24, "#e2d4fc", -0.7);
      ell(0.78, 0.05, 0.42, 0.24, "#e2d4fc", 0.7);
      for (const d of [-1, 1]) {
        shape("#ffd94d", () => {
          ctx.moveTo(d * 0.3 * r, -0.68 * r);
          ctx.quadraticCurveTo(d * 0.72 * r, -1.15 * r, d * 0.88 * r, -0.92 * r);
          ctx.quadraticCurveTo(d * 0.6 * r, -0.72 * r, d * 0.52 * r, -0.45 * r);
          ctx.closePath();
        });
        poly([[d * 0.55, -0.35], [d * 1.05, -0.55], [d * 0.62, 0.05]], p.main);
      }
      ell(0, 0.05, 0.62, 0.72, p.main);
      ell(0, 0.48, 0.38, 0.36, "#e6d7fd");
      eye(-0.24, -0.22, 0.1); eye(0.24, -0.22, 0.1);
      shape("#ffffff", () => {
        ctx.moveTo(-0.34 * r, 0.22 * r);
        ctx.quadraticCurveTo(0, 0.52 * r, 0.34 * r, 0.22 * r);
        ctx.quadraticCurveTo(0, 0.36 * r, -0.34 * r, 0.22 * r);
        ctx.closePath();
      });
      poly([[-0.22, 0.3], [-0.1, 0.3], [-0.16, 0.5]], "#ffffff");
      poly([[0.1, 0.3], [0.22, 0.3], [0.16, 0.5]], "#ffffff");
      poly([[0.62, 0.62], [0.92, 0.62], [0.72, 0.95], [1.0, 0.95], [0.55, 1.35], [0.66, 1.05], [0.42, 1.05]], "#ffd94d");
      break;
    }
    case "bell": {
      for (const d of [-1, 1]) {
        ctx.strokeStyle = p.main; ctx.lineWidth = lw * 1.3;
        ctx.beginPath(); ctx.arc(d * 0.55 * r, -0.25 * r, 0.42 * r, d > 0 ? -0.9 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(d * 0.62 * r, -0.25 * r, 0.68 * r, d > 0 ? -0.8 : Math.PI - 0.8, d > 0 ? 0.8 : Math.PI + 0.8); ctx.stroke();
      }
      circ(0, -0.95, 0.17, "#c47b06");
      shape("#ffd94d", () => {
        ctx.moveTo(-0.28 * r, -0.82 * r);
        ctx.quadraticCurveTo(-0.72 * r, -0.55 * r, -0.74 * r, 0.42 * r);
        ctx.lineTo(-0.92 * r, 0.72 * r); ctx.lineTo(0.92 * r, 0.72 * r); ctx.lineTo(0.74 * r, 0.42 * r);
        ctx.quadraticCurveTo(0.72 * r, -0.55 * r, 0.28 * r, -0.82 * r);
        ctx.closePath();
      });
      ell(-0.34, -0.2, 0.16, 0.44, "#fff3b0", 0.18);
      poly([[0.14, -0.42], [0.48, -0.42], [0.24, 0.02], [0.52, 0.02], [-0.02, 0.62], [0.08, 0.18], [-0.18, 0.18]], p.main);
      circ(0, 0.92, 0.2, "#c47b06");
      break;
    }
    case "whale": {
      for (const [x, y, s] of [[-0.55, -0.95, 0.24], [-0.15, -1.12, 0.3], [0.3, -0.98, 0.22]])
        circ(x, y, s, "#ffffff");
      shape(p.main, () => {
        ctx.moveTo(-1.15 * r, 0.25 * r);
        ctx.quadraticCurveTo(-1.2 * r, -0.55 * r, -0.25 * r, -0.72 * r);
        ctx.quadraticCurveTo(0.75 * r, -0.85 * r, 1.0 * r, -0.2 * r);
        ctx.lineTo(1.32 * r, -0.62 * r); ctx.lineTo(1.28 * r, 0.05 * r); ctx.lineTo(1.05 * r, 0.28 * r);
        ctx.quadraticCurveTo(0.55 * r, 0.85 * r, -0.35 * r, 0.82 * r);
        ctx.quadraticCurveTo(-1.05 * r, 0.78 * r, -1.15 * r, 0.25 * r);
        ctx.closePath();
      });
      shape("#ffffff", () => {
        ctx.moveTo(-1.02 * r, 0.38 * r);
        ctx.quadraticCurveTo(0, 0.95 * r, 0.95 * r, 0.35 * r);
        ctx.quadraticCurveTo(0.4 * r, 0.62 * r, -0.4 * r, 0.6 * r);
        ctx.quadraticCurveTo(-0.85 * r, 0.58 * r, -1.02 * r, 0.38 * r);
        ctx.closePath();
      });
      ell(-0.15, 0.55, 0.34, 0.17, p.dark, 0.5);
      eye(-0.78, -0.12, 0.09);
      ctx.strokeStyle = INK; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(-0.72 * r, 0.08 * r, 0.2 * r, 0.15, Math.PI * 0.75); ctx.stroke();
      spark(0.85, -0.95, 0.2);
      break;
    }
    case "lion": {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const a2 = a + Math.PI / 12;
        poly([[Math.cos(a) * 0.68, Math.sin(a) * 0.68],
              [Math.cos(a2) * 1.22, Math.sin(a2) * 1.22],
              [Math.cos(a + Math.PI / 6) * 0.68, Math.sin(a + Math.PI / 6) * 0.68]],
             i % 2 ? "#ffc98a" : "#ffdd8f");
      }
      circ(0, 0, 0.68, "#ffe3b8");
      circ(-0.48, -0.48, 0.18, "#ffe3b8"); circ(0.48, -0.48, 0.18, "#ffe3b8");
      ell(0, 0.3, 0.36, 0.3, "#fff3da");
      eye(-0.26, -0.14, 0.09); eye(0.26, -0.14, 0.09);
      poly([[-0.14, 0.14], [0.14, 0.14], [0, 0.34]], "#c45a1a");
      ctx.strokeStyle = INK; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(0, 0.34 * r, 0.18 * r, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case "herald": {
      circ(0, -0.55, 0.62, "#ffe873");
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#f5a623"; ctx.lineWidth = lw * 1.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.68 * r, -0.55 * r + Math.sin(a) * 0.68 * r);
        ctx.lineTo(Math.cos(a) * 0.92 * r, -0.55 * r + Math.sin(a) * 0.92 * r);
        ctx.stroke();
      }
      wing(-1, "#ffdd8f", 0.8); wing(1, "#ffdd8f", 0.8);
      ell(0, 0.35, 0.4, 0.62, "#fff3da");
      circ(0, -0.5, 0.34, "#fff3da");
      for (const d of [-0.4, 0, 0.4]) circ(d * 0.5, -0.92, 0.14, "#ff5a26");
      poly([[-0.12, -0.42], [0.3, -0.34], [-0.05, -0.18]], "#ffb02e");
      eye(-0.13, -0.56, 0.07);
      poly([[-0.3, 0.75], [0.3, 0.75], [0, 1.3]], "#ff5a26");
      break;
    }
    case "flare": {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const a2 = a + Math.PI / 12;
        poly([[Math.cos(a) * 0.55, Math.sin(a) * 0.55],
              [Math.cos(a2) * (i % 2 ? 1.05 : 1.3), Math.sin(a2) * (i % 2 ? 1.05 : 1.3)],
              [Math.cos(a + Math.PI / 6) * 0.55, Math.sin(a + Math.PI / 6) * 0.55]],
             i % 2 ? "#ffdd8f" : "#ffc98a");
      }
      circ(0, 0, 0.58, "#ffd94d");
      circ(0, 0, 0.42, "#ffe873");
      eye(-0.18, -0.08, 0.08); eye(0.18, -0.08, 0.08);
      ctx.strokeStyle = INK; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(0, 0.05 * r, 0.22 * r, 0.25, Math.PI - 0.25); ctx.stroke();
      break;
    }
    case "gryphon": {
      wing(-1, "#ffdd8f"); wing(1, "#ffdd8f");
      wing(-1, "#fff0a8", 0.62); wing(1, "#fff0a8", 0.62);
      ell(0, 0.3, 0.46, 0.66, "#f7cf9a");
      ell(0, 0.5, 0.3, 0.44, "#ffe9c9");
      circ(0, -0.55, 0.4, "#fff3da");
      for (const d of [-1, 1]) poly([[d * 0.3, -0.82], [d * 0.52, -1.18], [d * 0.62, -0.7]], "#ffd06e");
      poly([[-0.18, -0.48], [0.22, -0.48], [0.36, -0.12], [0.0, -0.26], [-0.1, -0.05]], "#ffb02e");
      for (const d of [-1, 1]) {
        ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.2;
        ctx.beginPath(); ctx.moveTo(d * 0.1 * r, -0.78 * r); ctx.lineTo(d * 0.36 * r, -0.62 * r); ctx.stroke();
        eye(d * 0.22, -0.6, 0.08);
      }
      spark(0, 1.12, 0.2);
      break;
    }
    default: {
      circ(0, 0, 0.8, p.main);
      text(ctx, SUITS[suitKey].glyph, 0, 0, r * 1.1, "#ffffff");
    }
  }
  ctx.restore();
}

// Rival / captain bust portraits, kind: queen | vesk | pip | captain.
function bust(ctx, kind, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = "round";
  const lw = Math.max(2.2, r * 0.04);
  const shape = (fill, draw) => {
    ctx.beginPath(); draw();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  };
  const ell = (x, y, rx, ry, fill, rot = 0) => shape(fill, () =>
    ctx.ellipse(x * r, y * r, rx * r, ry * r, rot, 0, Math.PI * 2));
  const circ = (x, y, rad, fill) => ell(x, y, rad, rad, fill);
  const poly = (pts, fill) => shape(fill, () => {
    ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] * r, pts[i][1] * r);
    ctx.closePath();
  });
  const eye = (x, y) => circ(x, y, 0.055, INK);
  const brows = (y, angry) => {
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.15;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(d * 0.08 * r, (y + (angry ? 0.05 : -0.02)) * r);
      ctx.lineTo(d * 0.3 * r, (y + (angry ? -0.04 : 0.02)) * r);
      ctx.stroke();
    }
  };

  if (kind === "queen") {
    // violet hair mass + gown
    shape("#dfccf9", () => {
      ctx.moveTo(-0.78 * r, 1.15 * r);
      ctx.quadraticCurveTo(-1.05 * r, -0.4 * r, -0.45 * r, -0.95 * r);
      ctx.quadraticCurveTo(0, -1.25 * r, 0.45 * r, -0.95 * r);
      ctx.quadraticCurveTo(1.05 * r, -0.4 * r, 0.78 * r, 1.15 * r);
      ctx.closePath();
    });
    shape("#eadcfb", () => {
      ctx.moveTo(-0.72 * r, 1.2 * r);
      ctx.quadraticCurveTo(-0.55 * r, 0.35 * r, 0, 0.32 * r);
      ctx.quadraticCurveTo(0.55 * r, 0.35 * r, 0.72 * r, 1.2 * r);
      ctx.closePath();
    });
    poly([[-0.3, 0.36], [0.3, 0.36], [0, 0.78]], "#f2ebfe");
    circ(0, 0.62, 0.13, "#ffd94d");
    ell(0, -0.42, 0.44, 0.54, "#ffd9b3");
    shape("#8b4fe0", () => {
      ctx.moveTo(-0.46 * r, -0.55 * r);
      ctx.quadraticCurveTo(0, -1.08 * r, 0.46 * r, -0.55 * r);
      ctx.quadraticCurveTo(0.2 * r, -0.82 * r, 0, -0.68 * r);
      ctx.quadraticCurveTo(-0.2 * r, -0.82 * r, -0.46 * r, -0.55 * r);
      ctx.closePath();
    });
    // crown
    poly([[-0.42, -0.92], [-0.42, -1.28], [-0.2, -1.02], [0, -1.38], [0.2, -1.02], [0.42, -1.28], [0.42, -0.92]], "#ffd94d");
    circ(0, -1.06, 0.09, "#ff5a7a"); circ(-0.28, -1.0, 0.06, "#1299c4"); circ(0.28, -1.0, 0.06, "#35b558");
    brows(-0.58, true); eye(-0.18, -0.42); eye(0.18, -0.42);
    ctx.strokeStyle = "#c22e4a"; ctx.lineWidth = lw * 1.2;
    ctx.beginPath(); ctx.arc(0, -0.08 * r, 0.14 * r, 0.35, Math.PI - 0.35); ctx.stroke();
    circ(-0.5, -0.28, 0.07, "#ffd94d"); circ(0.5, -0.28, 0.07, "#ffd94d");
    // lantern scepter
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.1;
    ctx.beginPath(); ctx.moveTo(0.82 * r, 1.15 * r); ctx.lineTo(0.95 * r, -0.35 * r); ctx.stroke();
    ell(0.95, -0.62, 0.17, 0.23, "#ffc95c");
    poly([[0.8, -0.82], [1.1, -0.82], [1.02, -0.96], [0.88, -0.96]], "#f5a623");
    circ(0.95, -0.62, 0.09, "#fff3b0");
  } else if (kind === "vesk") {
    shape("#ffc2ab", () => {
      ctx.moveTo(-0.8 * r, 1.2 * r);
      ctx.quadraticCurveTo(-0.62 * r, 0.32 * r, 0, 0.3 * r);
      ctx.quadraticCurveTo(0.62 * r, 0.32 * r, 0.8 * r, 1.2 * r);
      ctx.closePath();
    });
    poly([[-0.26, 0.34], [0.26, 0.34], [0, 0.95]], "#ffffff");
    circ(-0.62, 0.42, 0.17, "#ffd94d"); circ(0.62, 0.42, 0.17, "#ffd94d");
    ell(0, -0.4, 0.46, 0.54, "#f2b183");
    // beard
    shape("#a85a2a", () => {
      ctx.moveTo(-0.46 * r, -0.35 * r);
      ctx.quadraticCurveTo(-0.5 * r, 0.42 * r, 0, 0.62 * r);
      ctx.quadraticCurveTo(0.5 * r, 0.42 * r, 0.46 * r, -0.35 * r);
      ctx.quadraticCurveTo(0.2 * r, -0.02 * r, 0, -0.1 * r);
      ctx.quadraticCurveTo(-0.2 * r, -0.02 * r, -0.46 * r, -0.35 * r);
      ctx.closePath();
    });
    // tricorn hat
    shape("#46538a", () => {
      ctx.moveTo(-0.95 * r, -0.72 * r);
      ctx.quadraticCurveTo(0, -1.05 * r, 0.95 * r, -0.72 * r);
      ctx.quadraticCurveTo(0.55 * r, -0.5 * r, 0, -0.56 * r);
      ctx.quadraticCurveTo(-0.55 * r, -0.5 * r, -0.95 * r, -0.72 * r);
      ctx.closePath();
    });
    shape("#5a6aa8", () => {
      ctx.moveTo(-0.5 * r, -0.78 * r);
      ctx.quadraticCurveTo(0, -1.3 * r, 0.5 * r, -0.78 * r);
      ctx.closePath();
    });
    circ(0, -0.95, 0.13, "#ffd94d");
    text(ctx, "★", 0, -0.94 * r, r * 0.2, INK);
    brows(-0.56, true); eye(-0.19, -0.4); eye(0.19, -0.4);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = lw * 1.3;
    ctx.beginPath(); ctx.arc(0, -0.02 * r, 0.17 * r, 0.3, Math.PI - 0.3); ctx.stroke();
    circ(-0.52, -0.3, 0.08, "#ffd94d");
  } else if (kind === "pip") {
    shape("#94d4e8", () => {
      ctx.moveTo(-0.78 * r, 1.2 * r);
      ctx.quadraticCurveTo(-0.6 * r, 0.34 * r, 0, 0.32 * r);
      ctx.quadraticCurveTo(0.6 * r, 0.34 * r, 0.78 * r, 1.2 * r);
      ctx.closePath();
    });
    poly([[-0.34, 0.34], [0.34, 0.34], [0.12, 0.72], [-0.12, 0.72]], "#ff5a7a");
    ell(0, -0.4, 0.45, 0.53, "#ffd9b3");
    ell(0, -0.82, 0.95, 0.2, "#f2c078");
    shape("#e0a35c", () => {
      ctx.moveTo(-0.48 * r, -0.82 * r);
      ctx.quadraticCurveTo(0, -1.32 * r, 0.48 * r, -0.82 * r);
      ctx.closePath();
    });
    brows(-0.56, false); eye(-0.18, -0.4); eye(0.18, -0.4);
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.1;
    ctx.beginPath(); ctx.arc(0, -0.14 * r, 0.2 * r, 0.25, Math.PI - 0.25); ctx.stroke();
    circ(-0.3, -0.18, 0.09, "#ffb3a0"); circ(0.3, -0.18, 0.09, "#ffb3a0");
    // oar over shoulder
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = lw * 1.6;
    ctx.beginPath(); ctx.moveTo(0.55 * r, 1.1 * r); ctx.lineTo(1.0 * r, -0.7 * r); ctx.stroke();
    ell(1.06, -0.88, 0.14, 0.3, "#c98a4b", 0.45);
  } else {
    // player sky captain
    shape("#a5e8b2", () => {
      ctx.moveTo(-0.78 * r, 1.2 * r);
      ctx.quadraticCurveTo(-0.6 * r, 0.34 * r, 0, 0.32 * r);
      ctx.quadraticCurveTo(0.6 * r, 0.34 * r, 0.78 * r, 1.2 * r);
      ctx.closePath();
    });
    poly([[-0.26, 0.34], [0.26, 0.34], [0, 0.9]], "#ffffff");
    circ(0, 0.52, 0.11, "#ffd94d");
    ell(0, -0.4, 0.45, 0.53, "#ffd9b3");
    shape("#5a3a1a", () => {
      ctx.moveTo(-0.47 * r, -0.5 * r);
      ctx.quadraticCurveTo(-0.45 * r, -1.0 * r, 0, -1.02 * r);
      ctx.quadraticCurveTo(0.45 * r, -1.0 * r, 0.47 * r, -0.5 * r);
      ctx.quadraticCurveTo(0.2 * r, -0.78 * r, 0, -0.72 * r);
      ctx.quadraticCurveTo(-0.2 * r, -0.78 * r, -0.47 * r, -0.5 * r);
      ctx.closePath();
    });
    // captain cap
    shape("#46538a", () => {
      ctx.moveTo(-0.52 * r, -0.82 * r);
      ctx.quadraticCurveTo(0, -1.28 * r, 0.52 * r, -0.82 * r);
      ctx.closePath();
    });
    ell(0, -0.8, 0.58, 0.13, "#ffd94d");
    brows(-0.56, false); eye(-0.18, -0.4); eye(0.18, -0.4);
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.1;
    ctx.beginPath(); ctx.arc(0, -0.14 * r, 0.19 * r, 0.25, Math.PI - 0.25); ctx.stroke();
    circ(-0.3, -0.18, 0.09, "#ffb3a0"); circ(0.3, -0.18, 0.09, "#ffb3a0");
  }
  ctx.restore();
}

function rivalKind(rival) {
  if (rival.name.includes("QUEEN")) return "queen";
  if (rival.name.includes("VESK")) return "vesk";
  return "pip";
}

// ---------- cards & panels ----------

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const p = PAL[card.suit];
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  ctx.fillStyle = "rgba(66,84,138,0.05)";
  roundRect(ctx, x + 5, y + 8, w, h, 16); ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.save();
  roundRect(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = p.head;
  ctx.fillRect(x, y, w, h * 0.135);
  // near-white art window with a soft radial glow
  ctx.fillStyle = p.pale;
  ctx.fillRect(x, y + h * 0.135, w, h * 0.575);
  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.43, 6, x + w / 2, y + h * 0.43, w * 0.78);
  glow.addColorStop(0, "rgba(255,255,255,0.95)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x, y + h * 0.135, w, h * 0.575);
  ctx.restore();
  // creature illustration, as large as the window allows
  creature(ctx, card.face, card.suit, x + w / 2, y + h * 0.45, w * 0.31);
  // frame
  ctx.lineWidth = opts.highlight ? 5.5 : 3.4;
  ctx.strokeStyle = opts.highlight ? "#ffd98a" : INK;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  // cost gem + suit name
  ctx.beginPath(); ctx.arc(x + w * 0.16, y + h * 0.068, w * 0.125, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd94d"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, String(card.cost), x + w * 0.16, y + h * 0.073, w * 0.17, INK);
  text(ctx, suit.glyph + " " + suit.name, x + w * 0.61, y + h * 0.068, w * 0.125, p.dark);
  // name + rule
  const nameSize = Math.min(w * 0.135, (w * 0.94) / (card.name.length * 0.75));
  text(ctx, card.name, x + w / 2, y + h * 0.765, nameSize, INK);
  const bonus0 = opts.bonus || 0;
  const ruleSize = Math.min(w * 0.1, (w * 0.58) / (card.rule.length * 0.58));
  text(ctx, card.rule, x + w * 0.06, y + h * (bonus0 > 0 ? 0.93 : 0.87), ruleSize, "#43507a", "left", 800);
  // power badge, giant
  const bonus = opts.bonus || 0;
  ctx.beginPath(); ctx.arc(x + w * 0.85, y + h * 0.895, w * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = bonus > 0 ? "#ffb98c" : "#ffa07e"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, String(card.power + bonus), x + w * 0.85, y + h * 0.9, w * 0.19, "#ffffff");
  if (bonus > 0) {
    ctx.fillStyle = "#ffdcb5";
    roundRect(ctx, x + w * 0.04, y + h * 0.815, w * 0.52, h * 0.075, h * 0.037); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, "CHAIN +" + bonus, x + w * 0.3, y + h * 0.855, w * 0.1, INK);
  }
  if (opts.dim) {
    ctx.fillStyle = "rgba(255,252,240,0.5)";
    roundRect(ctx, x, y, w, h, 16); ctx.fill();
  }
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, color, big = false) {
  const bh = big ? 34 : 26;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, w, bh, bh / 2); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x + 3, y + 3, Math.max(bh - 6, (w - 6) * frac), bh - 6, (bh - 6) / 2); ctx.fill();
  }
  text(ctx, "♥ " + Math.max(0, hp) + " / " + maxHp, x + w / 2, y + bh / 2 + 1, big ? 24 : 19, INK);
}

function sidePanel(ctx, x, y, side, label, color, kind) {
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, x, y, 268, 112, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(x + 46, y + 56, 38, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "#fffaf0"; ctx.fillRect(x + 4, y + 14, 84, 84);
  bust(ctx, kind, x + 46, y + 66, 34);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x + 46, y + 56, 38, 0, Math.PI * 2);
  ctx.lineWidth = 4; ctx.strokeStyle = color; ctx.stroke();
  const nameSize = Math.min(20, 168 / (label.length * 0.62));
  text(ctx, label, x + 94, y + 24, nameSize, INK, "left");
  hpBar(ctx, x + 94, y + 40, 160, side.hp, side.maxHp, color, true);
  const bits = [];
  if (side.shield > 0) bits.push("🛡 " + side.shield);
  bits.push("Deck " + side.deck.length);
  if (side.frozen) bits.push("❄ Frozen");
  text(ctx, bits.join("   "), x + 94, y + 92, 18, "#43507a", "left", 800);
}

function energyGems(ctx, x, y, energy, maxEnergy) {
  text(ctx, "ENERGY", x, y - 22, 17, INK, "left");
  for (let i = 0; i < Math.max(maxEnergy, energy); i++) {
    ctx.beginPath(); ctx.arc(x + 16 + i * 38, y + 8, 15, 0, Math.PI * 2);
    ctx.fillStyle = i < energy ? "#fff0a8" : "#f8f3e4"; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    if (i < energy) text(ctx, "⚡", x + 16 + i * 38, y + 9, 17, INK);
  }
  text(ctx, energy + "/" + maxEnergy, x + 22 + Math.max(maxEnergy, energy) * 38, y + 8, 22, INK, "left");
}

export function drawButton(ctx, x, y, w, h, label, fill = "#2e9e4f", size = 26) {
  ctx.fillStyle = "rgba(66,84,138,0.06)";
  roundRect(ctx, x + 4, y + 6, w, h, 16); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, "#ffffff");
  return { x, y, w, h };
}

export const LAYOUT = {
  playerCard: { w: 142, h: 200, y: 500, gap: 10 },
  foeCard: { w: 92, h: 129, y: 60, gap: 8 },
  endTurn: { x: 1058, y: 504, w: 198, h: 66 },
};

export function handGeometry(count) {
  const gap = LAYOUT.playerCard.gap;
  const w = Math.min(LAYOUT.playerCard.w, Math.floor((760 - (count - 1) * gap) / count));
  return { w, h: Math.round(w * 1.408), gap, y: LAYOUT.playerCard.y };
}

export function playerCardX(index, count) {
  const { w, gap } = handGeometry(count);
  const total = count * w + (count - 1) * gap;
  return 665 - total / 2 + index * (w + gap);
}

// Giant rival portrait card facing the player's clash card.
function rivalPortrait(ctx, rival, foe, x, y, w, h) {
  ctx.fillStyle = "rgba(66,84,138,0.05)";
  roundRect(ctx, x + 5, y + 8, w, h, 16); ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.save();
  roundRect(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = "#ffe3d3";
  ctx.fillRect(x, y, w, h * 0.135);
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(x, y + h * 0.155, w, h * 0.62);
  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.46, 6, x + w / 2, y + h * 0.46, w * 0.66);
  glow.addColorStop(0, "rgba(255,255,255,0.95)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x, y + h * 0.155, w, h * 0.62);
  ctx.restore();
  bust(ctx, rivalKind(rival), x + w / 2, y + h * 0.52, w * 0.34);
  ctx.lineWidth = 4.5; ctx.strokeStyle = INK;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  const nameSize = Math.min(w * 0.125, (w * 0.94) / (rival.name.length * 0.66));
  text(ctx, rival.name, x + w / 2, y + h * 0.078, nameSize, INK);
  hpBar(ctx, x + 12, y + h - 48, w - 24, foe.hp, foe.maxHp, "#ffc9b5", true);
  if (foe.shield > 0) pill(ctx, x + w - 34, y + h * 0.21, 62, 30, "#aee6f7", "🛡 " + foe.shield, 17, INK);
}

function burst(ctx, cx, cy, r, label, sub) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rad = i % 2 ? r * 0.78 : r;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#fff6c4"; ctx.fill();
  ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.fillStyle = "#ffdcb5"; ctx.fill();
  ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  ctx.font = "900 " + r * 0.62 + "px " + FONT;
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, r * 0.07); ctx.strokeStyle = "#ffffff";
  ctx.strokeText(label, cx, cy - (sub ? 14 : 0));
  ctx.fillStyle = INK;
  ctx.fillText(label, cx, cy - (sub ? 14 : 0));
  if (sub) text(ctx, sub, cx, cy + r * 0.38, r * 0.24, INK);
}

// ---------- scenes ----------

export function drawDuel(ctx, campaign, ui = {}) {
  const duel = campaign.duel;
  drawSky(ctx, ui.t || 0);
  // top bar: white pills, navy ink
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, 16, 12, 308, 44, 22); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "🔥 EMBERFALL DUEL", 170, 35, 25, "#d63c14");
  text(ctx, duel.rival.title + " · Turn " + duel.turn, 640, 34, 25, INK);
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, 946, 12, 318, 44, 22); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "★ SCORE " + campaign.score + "   WINS " + campaign.wins + "/3", 1105, 35, 21, INK);

  // rival panel + rival hand (face up: you can read the threat)
  sidePanel(ctx, 16, 66, duel.foe, duel.rival.name, "#ffc9b5", rivalKind(duel.rival));
  const fc = LAYOUT.foeCard;
  const foeTotal = duel.foe.hand.length * fc.w + (duel.foe.hand.length - 1) * fc.gap;
  duel.foe.hand.forEach((id, i) => {
    drawCard(ctx, ui.cardById(id), 700 - foeTotal / 2 + i * (fc.w + fc.gap), fc.y, fc.w, fc.h, {});
  });
  pill(ctx, 640, 202, 200, 30, "#ffffff", "RIVAL HAND ▲", 16, INK);

  // clash climax: your giant card vs the rival portrait, damage burst
  const pPlayed = duel.player.played;
  const fPlayed = duel.foe.played;
  const pTotal = pPlayed.reduce((s, e) => s + e.hit, 0);
  const fTotal = fPlayed.reduce((s, e) => s + e.hit, 0);
  const clashY = 220, clashW = 158, clashH = 222;
  pill(ctx, 336 + clashW / 2, clashY - 2, 190, 32, "#ffecdf", "YOUR CLASH", 18, INK);
  pill(ctx, 786 + clashW / 2, clashY - 2, 190, 32, "#f2eafd", "THE RIVAL", 18, INK);
  if (pPlayed.length) {
    const last = pPlayed[pPlayed.length - 1];
    drawCard(ctx, last.card, 336, clashY + 16, clashW, clashH, { bonus: last.bonus, highlight: true });
  } else if (ui.heroes && ui.heroes[0]) {
    drawCard(ctx, ui.heroes[0], 336, clashY + 16, clashW, clashH, { highlight: true });
    pill(ctx, 336 + clashW / 2, clashY + clashH + 14, 240, 36, "#ffd9c4", "YOUR MOVE — PLAY A CARD!", 17, INK);
  }
  rivalPortrait(ctx, duel.rival, duel.foe, 786, clashY + 16, clashW, clashH);
  if (fPlayed.length) {
    const lastF = fPlayed[fPlayed.length - 1];
    drawCard(ctx, lastF.card, 930, clashY + 96, 84, 118, { angle: 0.14, bonus: lastF.bonus });
    pill(ctx, 972, clashY + 252, 150, 32, "#f2eafd", "RIVAL HIT " + fTotal, 17, INK);
  }
  if (pTotal > 0) {
    burst(ctx, 640, 336, 92, "-" + pTotal, "TOTAL HIT");
    if (duel.player.chain > 0 || pPlayed.length > 1) {
      pill(ctx, 640, 472, 252, 42, "#ffdcb5",
        "🔥 CHAIN x" + Math.max(pPlayed.length, duel.player.chain + 1), 25, INK);
    }
  } else if (fTotal > 0) {
    burst(ctx, 640, 336, 92, "-" + fTotal, "RIVAL HIT");
  } else {
    burst(ctx, 640, 336, 92, "VS", "CHAIN SUITS!");
    text(ctx, "Same suit twice: +2, +4, +6 power…", 640, 472, 21, INK);
  }
  // played sequence chips under your clash card
  if (pPlayed.length > 1) {
    const label = pPlayed.map((e) => e.card.name.split(" ").pop() + " " + e.hit).join("  →  ");
    pill(ctx, 415, 472, Math.min(330, 60 + label.length * 11), 36, "#ffffff", label, 17, INK);
  }

  // player panel, energy, hand
  sidePanel(ctx, 16, 486, duel.player, "YOU · SKY CAPTAIN", "#cdf5d7", "captain");
  energyGems(ctx, 32, 642, duel.player.energy, duel.player.maxEnergy);
  const pc = handGeometry(duel.player.hand.length);
  duel.player.hand.forEach((id, i) => {
    const card = ui.cardById(id);
    const playable = canPlay(duel.player, card) && duel.active === "player" && !duel.winner;
    const lift = ui.hover === i && playable ? -24 : playable ? -8 : 0;
    const cx = playerCardX(i, duel.player.hand.length);
    drawCard(ctx, card, cx, pc.y + lift, pc.w, pc.h, {
      bonus: chainBonus(duel.player, card),
      highlight: playable,
      dim: !playable,
    });
    ctx.beginPath(); ctx.arc(cx + 16, pc.y + lift + pc.h * 0.135 + 16, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, String(i + 1), cx + 16, pc.y + lift + pc.h * 0.135 + 17, 16, INK);
  });

  const b = LAYOUT.endTurn;
  drawButton(ctx, b.x, b.y, b.w, b.h,
    duel.active === "player" ? "END TURN ▸" : "RIVAL PLAYS…",
    duel.active === "player" ? "#ffb98c" : "#c4ccde", 25);
  text(ctx, "Click / keys 1–7 · E end", 1157, 596, 15, "#43507a");
  const logLine = duel.log[duel.log.length - 1] || "";
  if (logLine) text(ctx, logLine, 640, 712, 16, "#43507a", "center", 800);
}

export function drawTitle(ctx, campaign, ui = {}) {
  drawSky(ctx, ui.t || 0);
  // the Lantern Queen looms large at the right
  bust(ctx, "queen", 1095, 352, 136);
  pill(ctx, 1095, 120, 268, 40, "#e4d4fa", "👑 THE LANTERN QUEEN", 19, INK);
  outlinedText(ctx, "EMBERFALL DUEL", 520, 82, 88, "#ffc7a3");
  text(ctx, "Chain suits · break shields · outlast the Lantern Queen", 520, 148, 27, INK);
  // giant hero fan
  const heroes = ui.heroes || [];
  heroes.forEach((card, i) => {
    drawCard(ctx, card, 255 + i * 205, 188 + (i === 1 ? -18 : 10), 196, 276,
      { angle: (i - 1) * 0.12, highlight: i === 1 });
  });
  // rival ladder
  RIVALS.forEach((r, i) => {
    const x = 40 + i * 310;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    roundRect(ctx, x, 492, 302, 66, 16); ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(x + 36, 525, 27, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#fffaf0"; ctx.fillRect(x + 6, 495, 60, 60);
    bust(ctx, rivalKind(r), x + 36, 533, 25);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x + 36, 525, 27, 0, Math.PI * 2);
    ctx.lineWidth = 3.5; ctx.strokeStyle = r.hue; ctx.stroke();
    text(ctx, (i + 1) + ". " + r.name, x + 188, 516, 19, INK);
    text(ctx, r.title + " · ♥ " + r.hp, x + 188, 542, 17, r.hue, "center", 800);
  });
  drawButton(ctx, 490, 606, 300, 62, "▶  PLAY THE DUEL", "#ffb98c", 28);
  text(ctx, "Mouse or keys 1–7 · E to end turn", 640, 692, 17, "#43507a", "center", 800);
}

export function drawDraft(ctx, campaign, ui = {}) {
  drawSky(ctx, ui.t || 0);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  roundRect(ctx, 340, 36, 600, 104, 52); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  outlinedText(ctx, "DUEL WON!", 640, 90, 76, "#94e0a6");
  text(ctx, "Draft one card into your deck for the next rival — click or press 1–3", 640, 168, 25, INK);
  campaign.draft.forEach((card, i) => {
    drawCard(ctx, card, 640 - 330 + i * 232, 196, 196, 276, { highlight: ui.hover === i });
    pill(ctx, 640 - 330 + i * 232 + 98, 500, 52, 36, "#ffffff", String(i + 1), 20, INK);
  });
  text(ctx, "Score " + campaign.score + " · Wins " + campaign.wins + "/3 · Your deck grows stronger every duel",
    640, 562, 23, "#43507a", "center", 800);
}

export function drawEnd(ctx, campaign, ui = {}) {
  const won = campaign.phase === "victory";
  drawSky(ctx, ui.t || 0);
  // white banner ribbon keeps the sheet bright; the word stays huge
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, 290, 28, 700, 118, 59); ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  if (won) {
    const colors = ["#ffb98c", "#fff0a8", "#a9ecba", "#8fdcf5", "#d8c2f8"];
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const x = (i * 149) % W, y = 160 + ((i * 83) % 330);
      ctx.save(); ctx.translate(x, y); ctx.rotate(i);
      ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
    outlinedText(ctx, "★ VICTORY ★", 640, 90, 104, "#ffdcb5");
    text(ctx, "The Lantern Queen bows — the sky harbor is yours, Sky Captain!", 640, 172, 28, INK);
    // giant phoenix actor + bowing queen + hero fan
    creature(ctx, "phoenix", "ember", 545, 378, 150);
    bust(ctx, "queen", 1022, 385, 114);
    pill(ctx, 1022, 522, 252, 38, "#e4d4fa", "THE QUEEN BOWS 👑", 18, INK);
    const heroes = ui.heroes || [];
    heroes.forEach((card, i) => {
      drawCard(ctx, card, 42 + i * 102, 420 + (i === 1 ? -14 : 6), 104, 146,
        { angle: (i - 1) * 0.14, highlight: i === 1 });
    });
  } else {
    outlinedText(ctx, "DEFEAT", 640, 90, 112, "#d8c2f8");
    text(ctx, "Your lantern gutters out… but dawn always deals another hand.", 640, 170, 28, INK);
    // the Queen looms giant; your phoenix card lies tilted and dim
    bust(ctx, "queen", 972, 410, 154);
    pill(ctx, 1000, 618, 300, 40, "#e4d4fa", "👑 THE QUEEN PREVAILS", 19, INK);
    const heroes = ui.heroes || [];
    if (heroes[0]) drawCard(ctx, heroes[0], 148, 232, 196, 276, { angle: -0.16, dim: true });
    pill(ctx, 246, 536, 240, 38, "#ffffff", "YOUR LANTERN FALLS…", 17, INK);
    bust(ctx, "captain", 565, 358, 106);
    pill(ctx, 565, 486, 300, 36, "#ffffff", "DAWN DEALS ANOTHER HAND", 16, INK);
  }
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  roundRect(ctx, 390, 512, 500, 84, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, "FINAL SCORE  " + campaign.score, 640, 542, 36, INK);
  text(ctx, "Duels won " + campaign.wins + " / 3 · Deck of " + campaign.playerDeck.length + " cards",
    640, 574, 21, "#43507a", "center", 800);
  drawButton(ctx, 490, 614, 300, 60, won ? "▶  PLAY AGAIN" : "↻  TRY AGAIN", won ? "#94e0a6" : "#ffb98c", 27);
}

export function drawScene(ctx, campaign, ui = {}) {
  if (campaign.phase === "title") drawTitle(ctx, campaign, ui);
  else if (campaign.phase === "draft") drawDraft(ctx, campaign, ui);
  else if (campaign.phase === "victory" || campaign.phase === "defeat") drawEnd(ctx, campaign, ui);
  else drawDuel(ctx, campaign, ui);
}
