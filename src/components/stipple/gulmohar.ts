import { noise2, seeded, type StippleMark, type StippleScene } from "./engine";

/**
 * A gulmohar in flower, for the Work section. The trunk stands in the left
 * margin, its branches arch over the heading and carry on past the edges of the
 * screen, and petals collect on the ground.
 *
 * Where there is no margin to stand in, only the branches overhead are drawn.
 */
type RGB = [number, number, number];
type Point = [number, number];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const DAY = {
  bark: "#8a675a", shade: "#6a4b45", light: "#b08f7c",
  leaves: ["#3f7f78", "#6fa394", "#2d6b66", "#8db3a5"],
  flowers: ["#d2413f", "#e8653f", "#b83246", "#f0915a"],
  heart: "#ffe3b0",
};
const NIGHT = {
  bark: "#4a4478", shade: "#343061", light: "#6d659c",
  leaves: ["#2c4f82", "#3f6796", "#223e70", "#5279a4"],
  flowers: ["#b8425a", "#cf6156", "#8f3560", "#d98a66"],
  heart: "#ffd68c",
};

/** The page's content column, which the tree grows around. */
const CONTENT = 1024;
/** How far the heading reaches across the column. */
const HEADING = 640;

export const gulmohar: StippleScene = (width, height, night) => {
  const palette = night ? NIGHT : DAY;
  const surface = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.lineCap = "round";
    return ctx;
  };
  const wood = surface();
  const bloom = surface();
  const random = seeded(17);

  const margin = Math.max(24, (width - CONTENT) / 2);
  const standing = margin >= 130;
  const right = width - margin;
  const headingEnd = Math.min(right, margin + HEADING);

  /** Lowest the leaves may hang at x, so they stay off the heading. */
  const overHeading = Math.max(128, height * 0.14) - 24;
  const hang = (x: number) => {
    const beside = overHeading + (height * 0.25 - overHeading) * smooth(headingEnd, headingEnd + 120, x);
    if (!standing) return beside;
    const left = height * 0.72 + (beside - height * 0.72) * smooth(margin - 60, margin - 14, x);
    return left + (height * 0.62 - left) * smooth(right + 8, right + 50, x);
  };

  /** Whether leaves may go here: above that line, or out of sight behind the cards. */
  const cards = overHeading + 170;
  const fits = (x: number, y: number) => y <= hang(x) || (standing && x > margin - 40 && x < right && y > cards);

  // ── Wood ─────────────────────────────────────────────────────────────────
  const stroke = (a: Point, b: Point, thick: number) => {
    const offset = thick * 0.24;
    for (const [colour, shift, size] of [
      [palette.shade, 0, 1], [palette.bark, -offset * 0.6, 0.72], [palette.light, -offset * 1.3, 0.24],
    ] as const) {
      if (size < 1 && thick < 7) continue;
      wood.strokeStyle = thick < 7 ? palette.bark : colour;
      wood.lineWidth = Math.max(2.6, thick * size);
      wood.beginPath();
      wood.moveTo(a[0] + shift, a[1]);
      wood.lineTo(b[0] + shift, b[1]);
      wood.stroke();
    }
  };

  const limb = (p: [Point, Point, Point, Point], from: number, to: number) => {
    const at = (t: number): Point => {
      const u = 1 - t;
      return [0, 1].map(
        (i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i],
      ) as Point;
    };
    const points: Point[] = [];
    for (let i = 0; i <= 60; i++) points.push(at(i / 60));
    for (let i = 0; i < 60; i++) stroke(points[i], points[i + 1], from + (to - from) * (i / 60));
    return points;
  };

  // ── Leaves and flowers ───────────────────────────────────────────────────
  const leaf = (x: number, y: number) => {
    const angle = random() * Math.PI * 2;
    const length = 13 + random() * 20;
    const colour = palette.leaves[Math.floor(random() * 4)];
    const tip = y + Math.sin(angle) * length * 0.7;
    if (!fits(x, Math.max(y, tip))) return;
    bloom.strokeStyle = colour;
    bloom.lineWidth = 4.5;
    bloom.beginPath();
    bloom.moveTo(x, y);
    bloom.lineTo(x + Math.cos(angle) * length, tip);
    bloom.stroke();
  };
  const cluster = (x: number, y: number) => {
    const petals = Array.from({ length: 8 }, () => ({
      x: x + (random() - 0.5) * 34,
      y: y + (random() - 0.55) * 24,
      size: 3.5 + random() * 5,
      turn: random() * 3,
      colour: palette.flowers[Math.floor(random() * 4)],
    }));
    if (!fits(x, y + 14)) return;
    for (const petal of petals) {
      bloom.fillStyle = petal.colour;
      bloom.beginPath();
      bloom.ellipse(petal.x, petal.y, petal.size, petal.size * 0.75, petal.turn, 0, Math.PI * 2);
      bloom.fill();
    }
    bloom.fillStyle = palette.heart;
    bloom.fillRect(x - 1.5, y - 3, 3.5, 3.5);
  };

  /** Side shoots along a limb, each carrying leaves and flowers. */
  const dress = (points: Point[], every: number, reach: number, start = 0) => {
    let travelled = 0;
    let next = 0;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      const [px, py] = points[i - 1];
      travelled += Math.hypot(x - px, y - py);
      if (i / points.length < start || travelled < next) continue;
      next = travelled + every * (0.7 + random() * 0.6);
      const along = Math.atan2(y - py, x - px);
      for (const side of [-1, 1]) {
        const angle = along + side * (0.55 + random() * 0.75);
        const length = reach * (0.45 + random() * 0.65);
        const ex = x + Math.cos(angle) * length;
        const droop = y + Math.sin(angle) * length + length * 0.18;
        const ey = fits(ex, droop + 8) ? droop : Math.min(droop, hang(ex) - 8);
        // Leave out a shoot that would have to bend far to miss the heading.
        if (droop - ey > 20) continue;
        stroke([x, y], [ex, ey], 3.2);
        for (const t of [0.35, 0.65, 0.85, 1]) {
          const lx = x + (ex - x) * t;
          const ly = y + (ey - y) * t;
          for (let k = 0; k < 5; k++) leaf(lx + (random() - 0.5) * 22, ly + (random() - 0.5) * 18);
          if (random() < 0.7) cluster(lx + (random() - 0.5) * 20, ly + (random() - 0.5) * 16);
        }
      }
    }
  };

  if (standing) {
    const m = margin;
    const h = height;
    const thick = Math.min(1.5, Math.max(0.8, m / 208));
    const reach = 88 * Math.min(1.35, Math.max(0.8, m / 208));
    limb([[m * 0.32, h + 20], [m * 0.38, h * 0.82], [m * 0.26, h * 0.66], [m * 0.4, h * 0.48]], 56 * thick, 38 * thick);
    // Every branch ends past an edge of the screen, or behind the cards.
    const arch = limb([[m * 0.4, h * 0.5], [m * 0.42, h * 0.16], [m * 0.6, h * 0.04], [width * 0.44, h * 0.045]], 33 * thick, 17 * thick);
    const over = limb([[width * 0.44, h * 0.045], [width * 0.66, h * 0.05], [width * 0.84, h * 0.02], [width + 50, h * 0.17]], 17 * thick, 9 * thick);
    const fall = limb([[width * 0.76, h * 0.045], [right, h * 0.06], [width - m * 0.62, h * 0.3], [width + 40, h * 0.46]], 11 * thick, 6 * thick);
    const outer = limb([[m * 0.3, h * 0.62], [m * 0.24, h * 0.44], [m * 0.1, h * 0.32], [-40, h * 0.2]], 23 * thick, 13 * thick);
    const low = limb([[m * 0.27, h * 0.56], [m * 0.16, h * 0.5], [m * 0.04, h * 0.5], [-40, h * 0.46]], 11 * thick, 7 * thick);
    const inner = limb([[m * 0.4, h * 0.52], [m * 0.56, h * 0.4], [m * 0.8, h * 0.36], [m + 60, h * 0.4]], 17 * thick, 8 * thick);
    dress(arch, 27, reach, 0.16);
    dress(over, 28, reach);
    dress(fall, 28, reach * 0.9, 0.2);
    dress(outer, 28, reach, 0.3);
    dress(low, 30, reach * 0.8, 0.3);
    dress(inner, 28, reach * 0.85, 0.2);
  } else {
    const over = limb([[-40, height * 0.13], [width * 0.2, 0], [width * 0.6, 6], [width + 40, height * 0.09]], 18, 11);
    dress(over, 24, 70);
  }

  // ── Petals, in the air and on the ground ─────────────────────────────────
  const flowers = palette.flowers.map(rgb);
  const falling: StippleMark[] = [];
  const fallen: StippleMark[] = [];
  const petal = (into: StippleMark[], x: number, y: number, flat: number) => {
    const color = flowers[Math.floor(random() * 4)];
    for (let i = 0; i < 7; i++) {
      into.push({ x: x + (random() - 0.5) * 7, y: y + (random() - 0.5) * 5 * flat, size: 2.1, color });
    }
  };
  for (let i = 0; i < width / 18; i++) {
    const x = random() * width;
    const y = height * (0.3 + random() * 0.62);
    petal(falling, x, y, 1);
  }
  const ground = Math.min(120, height * 0.11);
  for (let i = 0; i < width / 1.5; i++) {
    // Thickest under the tree, and towards the bottom edge.
    const x = Math.pow(random(), standing ? 1.7 : 1) * width;
    const y = height + 3 - ground * Math.pow(random(), 2.6);
    petal(fallen, x, y, 0.6);
  }

  const patchy = (x: number, y: number) => noise2(x / 50, y / 50) * 0.4;
  // Grows from the trunk outwards.
  const spread = (x: number, y: number) => 0.4 + (x / width) * 1.3 + (standing ? 0.4 * (1 - y / height) : 0);
  return [
    { marks: fallen, delay: (x) => 1.7 + (x / width) * 0.6 },
    { canvas: wood.canvas, delay: (x, y) => spread(x, y) - 0.3 + patchy(x, y) },
    { canvas: bloom.canvas, density: () => 0.95, delay: (x, y) => spread(x, y) + patchy(x, y), float: { range: 2.5, phase: 0 } },
    { marks: falling, delay: (_x, y) => 1.6 + (y / height) * 0.8, float: { range: 9, phase: 2 } },
  ];
};
