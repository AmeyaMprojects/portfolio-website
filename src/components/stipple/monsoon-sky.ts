import { noise2, seeded, type StippleLayer, type StippleMark, type StippleScene } from "./engine";

/**
 * Clouds building over Mumbai, for the hero. The page starts in this sky and
 * ends at the sea in the footer, so both share a palette.
 *
 * Dots thin out to nothing around the middle, where the hero's text sits.
 */
type RGB = [number, number, number];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Clouds are shaded at a third of full size; the dots are coarser than that. */
const COARSE = 3;

/** x and base: share of the scene. size: share of the cloud unit. */
const CLOUDS = [
  { x: 0.3, base: 0.14, size: 0.5, seed: 15 },
  { x: 0.7, base: 0.13, size: 0.42, seed: 16 },
  { x: 0.1, base: 0.45, size: 1, seed: 11 },
  { x: 0.92, base: 0.38, size: 0.92, seed: 12 },
  { x: 0.02, base: 0.92, size: 0.9, seed: 14 },
  { x: 0.98, base: 0.85, size: 1.05, seed: 13 },
];

export const monsoonSky: StippleScene = (width, height, night) => {
  const surface = (w: number, h: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(w));
    canvas.height = Math.max(1, Math.ceil(h));
    return canvas.getContext("2d", { willReadFrequently: true });
  };

  /** 0 over the hero's text, 1 well clear of it. */
  const rx = Math.min(width * 0.5, 400);
  // On phones the text fills nearly the whole height.
  const ry = height * (width < 640 ? 0.48 : 0.39);
  const open = (x: number, y: number) =>
    smooth(0.88, 1.38, Math.hypot((x - width / 2) / rx, (y - height * 0.51) / ry));

  // ── Sky ──────────────────────────────────────────────────────────────────
  const sky = surface(width, height);
  const gradient = sky.createLinearGradient(0, 0, 0, height);
  const stops = night ? ["#1d2a6b", "#2f3a86", "#5a4b86"] : ["#6fabec", "#a3cefc", "#cfe2f4"];
  stops.forEach((colour, i) => gradient.addColorStop(i / 2, colour));
  sky.fillStyle = gradient;
  sky.fillRect(0, 0, width, height);

  // Stars at night. By day the same dots are sky blue, so they disappear.
  const stars: StippleMark[] = [];
  const random = seeded(5);
  for (let i = 0; i < Math.min(180, width / 7); i++) {
    const x = random() * width;
    const y = random() * height * 0.6;
    const size = 1.6 + random() * 1.8;
    if (open(x, y) > 0.3) stars.push({ x, y, size, color: night ? [255, 240, 205] : [150, 198, 248] });
  }

  const layers: StippleLayer[] = [
    {
      canvas: sky.canvas,
      marks: stars,
      density: (x, y) => 0.8 * open(x, y) * (1 - smooth(0.1, 0.8, y / height)),
      delay: (x, y) => 0.2 + (y / height) * 1.1 + noise2(x / 90, y / 90) * 0.6,
    },
  ];

  // ── Clouds ───────────────────────────────────────────────────────────────
  const shade = rgb(night ? "#353f86" : "#8fb2de");
  const body = rgb(night ? "#6672b6" : "#cfe0f4");
  const light = rgb(night ? "#aab4e4" : "#fbfdff");
  const blush = rgb(night ? "#b27f9f" : "#e6b4bb");
  const unit = Math.max(150, Math.min(width * 0.18, 290));

  for (const { x: cx, base, size, seed } of CLOUDS) {
    const span = unit * size;
    const w = span * 2.7;
    const h = span * 1.35;
    const floor = h * 0.88;
    const r = seeded(seed);
    // Balls of vapour, biggest and tallest in the middle.
    const puffs = Array.from({ length: 30 }, () => {
      const u = r() * 2 - 1;
      const rise = 1 - u * u;
      const radius = span * (0.09 + rise * 0.2 * (0.45 + r() * 0.7));
      return {
        x: w / 2 + u * w * 0.4,
        y: floor - radius * 0.35 - r() * rise * h * 0.46,
        z: r() * span * 0.16,
        radius,
      };
    });

    const small = surface(w / COARSE, h / COARSE);
    const image = small.createImageData(small.canvas.width, small.canvas.height);
    for (let j = 0; j < image.height; j++) {
      for (let i = 0; i < image.width; i++) {
        const px = i * COARSE;
        const py = j * COARSE;
        // Wobble the lookup so outlines billow instead of tracing circles.
        const qx = px + (noise2(px / 13 + seed, py / 13) - 0.5) * 16;
        const qy = py + (noise2(px / 13, py / 13 + seed) - 0.5) * 16;
        let top = -1;
        let lit = 0;
        for (const p of puffs) {
          const dx = (qx - p.x) / p.radius;
          const dy = (qy - p.y) / p.radius;
          const d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const nz = Math.sqrt(1 - d);
          const z = p.z + nz * p.radius;
          if (z <= top) continue;
          top = z;
          lit = -0.45 * dx - 0.62 * dy + 0.5 * nz;
        }
        const edge = floor + (noise2(px / 24, seed) - 0.5) * span * 0.08;
        if (top < 0 || py > edge) continue;
        const depth = py / floor;
        const tone = lit * 0.75 + 0.5 - depth * 0.42 + 0.16;
        let colour = tone < 0.5 ? mix(shade, body, smooth(0.05, 0.5, tone)) : mix(body, light, smooth(0.5, 0.85, tone));
        colour = mix(colour, blush, 0.8 * smooth(0.76, 1, depth));
        image.data.set([...colour, 255], (j * image.width + i) * 4);
      }
    }
    small.putImageData(image, 0, 0);
    const cloud = surface(w, h);
    cloud.imageSmoothingEnabled = true;
    cloud.drawImage(small.canvas, 0, 0, small.canvas.width * COARSE, small.canvas.height * COARSE);

    const left = cx * width - w / 2;
    const bottom = base * height;
    layers.push({
      canvas: cloud.canvas,
      offset: [left, bottom - floor],
      density: (x, y) => 0.95 * open(x, y) * (1 - 0.6 * smooth(bottom - span * 0.22, bottom, y)),
      delay: (x) => 0.7 + noise2(x / 60, seed) * 0.8,
      float: { range: 7 + size * 9, phase: seed },
    });
  }

  return layers;
};
