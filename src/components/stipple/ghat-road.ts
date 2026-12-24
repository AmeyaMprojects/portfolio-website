import { noise2, seeded, type StippleMark, type StippleScene } from "./engine";

/**
 * A road winding up through the Western Ghats, for the Journey section. The
 * car climbs towards the newest entry, which is at the top.
 *
 * Drawn upright beside the timeline on wide screens, and as a low landscape
 * above it on narrow ones. Dots thin out towards the text on either.
 */
type RGB = [number, number, number];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
const css = (c: RGB) => `rgb(${c.map(Math.round).join(",")})`;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const DAY = {
  far: "#a9cdf5", mid: "#5c9489", near: "#1f4f55", mist: "#e4eef8", leaf: "#8db3a5",
  kerb: "#d6cfc4", tarmac: "#6d7f9c", line: "#fffaeb", car: "#d2413f", glass: "#dcebfa",
};
const NIGHT = {
  far: "#5f6cc0", mid: "#2f4a86", near: "#0f1a40", mist: "#9a93c8", leaf: "#33457f",
  kerb: "#8a83a8", tarmac: "#29345f", line: "#ffd68c", car: "#c04a4c", glass: "#ffe2a8",
};

export const ghatRoad: StippleScene = (width, height, night) => {
  const palette = night ? NIGHT : DAY;
  const far = rgb(palette.far);
  const mid = rgb(palette.mid);
  const near = rgb(palette.near);
  const mist = rgb(palette.mist);
  const leaf = rgb(palette.leaf);

  const upright = height > width;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const random = seeded(3);

  // ── Hills, far to near ───────────────────────────────────────────────────
  const ridges = upright ? 11 : 6;
  const relief = upright ? 1 : 0.42;
  const crest = (i: number, x: number) =>
    height * (upright ? 0.05 + 0.088 * i : 0.16 + 0.135 * i) +
    (noise2(x / 150 + i * 9, i) - 0.5) * 150 * relief +
    (noise2(x / 42 + i * 5, i + 40) - 0.5) * 34 * relief;

  for (let i = 0; i < ridges; i++) {
    const depth = i / (ridges - 1);
    const base = depth < 0.5 ? mix(far, mid, depth * 2) : mix(mid, near, depth * 2 - 1);
    const haze = css(mix(base, mist, 0.75 - depth * 0.45));
    const fall = height * (upright ? 0.17 : 0.3);
    for (let x = 0; x < width; x += 2) {
      const y = crest(i, x);
      const slope = c.createLinearGradient(0, y, 0, y + fall);
      slope.addColorStop(0, css(base));
      slope.addColorStop(1, haze);
      c.fillStyle = slope;
      c.fillRect(x, y, 2, height - y);
    }
    // Trees along each crest, larger as the hills come closer.
    for (let j = 0; j < (90 * depth * width) / 540; j++) {
      const x = random() * width;
      const y = crest(i, x) + random() * height * 0.05;
      const size = (3 + depth * 9 * (0.5 + random())) * (upright ? 1 : 0.6);
      c.fillStyle = css(mix(base, random() < 0.6 ? near : leaf, 0.55));
      c.beginPath();
      c.ellipse(x, y, size, size * 0.8, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  // ── Road: q runs from 0 at the far end to 1 at the near end ──────────────
  const swing = Math.min(width, 620);
  const at = (q: number): [number, number] =>
    upright
      ? [width * 0.56 + swing * (0.1 + 0.2 * q) * Math.sin(q * 15 + 0.6), height * (0.13 + 0.87 * q)]
      : [width * 0.54 + swing * (0.05 + 0.3 * q) * Math.sin(q * 9.5 + 0.6), height * (0.3 + 0.7 * q)];
  const scale = upright ? 1 : 0.62;
  const roadWidth = (q: number) => (5 + q * 27) * scale;

  c.lineCap = "round";
  for (const [colour, kerb] of [[palette.kerb, 7], [palette.tarmac, 0]] as const) {
    c.strokeStyle = colour;
    for (let q = 0; q < 1; q += 0.002) {
      c.lineWidth = roadWidth(q) + kerb * (0.4 + q) * scale;
      c.beginPath();
      c.moveTo(...at(q));
      c.lineTo(...at(q + 0.0025));
      c.stroke();
    }
  }

  // Centre line, left out under the car.
  const carAt = upright ? 0.535 : 0.6;
  const marks: StippleMark[] = [];
  const dash = upright ? 0.016 : 0.04;
  for (let q = 0.03; q < 1; q += dash / 4) {
    if (Math.floor(q / dash) % 2 || Math.abs(q - carAt) < dash * 1.2) continue;
    const [x, y] = at(q);
    marks.push({ x, y, size: 1.6 + q * 1.6 * scale, color: rgb(palette.line) });
  }

  // ── Car, heading up the road ─────────────────────────────────────────────
  const [carX, carY] = at(carAt);
  const [aheadX, aheadY] = at(carAt - 0.012);
  c.save();
  c.translate(carX, carY);
  c.rotate(Math.atan2(aheadX - carX, carY - aheadY));
  c.scale(upright ? 1 : 0.7, upright ? 1 : 0.7);
  if (night) {
    const beam = c.createLinearGradient(0, -20, 0, -78);
    beam.addColorStop(0, "rgba(255,226,168,0.85)");
    beam.addColorStop(1, "rgba(255,226,168,0)");
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(-7, -20);
    c.lineTo(-20, -78);
    c.lineTo(20, -78);
    c.lineTo(7, -20);
    c.fill();
  }
  c.fillStyle = palette.car;
  c.beginPath();
  c.roundRect(-9, -21, 18, 42, 5);
  c.fill();
  c.fillStyle = palette.glass;
  c.fillRect(-6, -13, 12, 8);
  c.fillRect(-6, 11, 12, 5);
  c.restore();

  // Thins out into the page: towards the cards when upright, top and bottom
  // when low.
  const density = (x: number, y: number) =>
    upright
      ? 0.92 * smooth(0, 0.42, x / width - 0.1 * (noise2(y / 90, 2) - 0.5)) * smooth(0, 0.2, y / height)
      : 0.92 * smooth(0, 0.4, y / height) * (1 - smooth(0.72, 1, y / height + 0.12 * (noise2(x / 60, 2) - 0.5)));

  return [
    {
      canvas,
      marks: marks.filter((mark) => upright || mark.y < height * 0.86),
      density,
      delay: (x, y) => 0.2 + (y / height) * (upright ? 1.6 : 0.9) + noise2(x / 60, y / 60) * 0.5,
    },
  ];
};
