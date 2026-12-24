import { noise2, seeded, type StippleLayer, type StippleMark, type StippleScene } from "./engine";

/**
 * The Bandra-Worli Sea Link seen from the Bandra rocks, painted in code.
 *
 * Everything is laid out on a 560-unit-tall stage whose width follows the
 * container. The bridge is a small 3D model in metres put through a camera, so
 * its cables and piers fall into perspective on their own.
 */
const STAGE = 560;
const HORIZON = 345;

type RGB = [number, number, number];
type Point = [number, number];
type Point3 = [number, number, number];

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const css = (c: RGB) => `rgb(${c.map(Math.round).join(",")})`;
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const BLUES = ["#1d4f9c", "#2a66b8", "#143c80", "#4b86c9", "#1b458c"];
const GREENS = ["#2d6b66", "#5c9489", "#8db3a5", "#1f4f55", "#3f7f78"];
const PINKS = ["#d88f98", "#e8b3b5", "#c9727f"];

export const seaLink: StippleScene = (width, height, night) => {
  const unit = height / STAGE;
  const w = width / unit;
  const centre = w / 2;

  const surface = (cw = w, ch = STAGE) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(cw * unit);
    canvas.height = Math.ceil(ch * unit);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.scale(unit, unit);
    return ctx;
  };

  /** Moonlit version of a daylight colour. */
  const tone = (hex: string) => {
    const c = rgb(hex);
    return css(night ? [c[0] * 0.23 + 10, c[1] * 0.29 + 13, c[2] * 0.44 + 28] : c);
  };
  const pick = (day: string, dark: string) => (night ? dark : day);
  const choose = (random: () => number, list: string[]) => list[Math.floor(random() * list.length)];

  // ── Camera and bridge geometry ───────────────────────────────────────────
  const FOCAL = 1000;
  const EYE = 8;
  const TOWER_Z = 394;
  const DECK = 24;
  const along: Point = [-0.75, 0.66]; // away from us, to the left
  const across: Point = [0.66, 0.75];
  const towerX = (0.1 * w * TOWER_Z) / FOCAL;

  /** s: metres along the deck from the main tower, t: metres across, y: height. */
  const at = (s: number, t: number, y: number): Point3 => [
    towerX + along[0] * s + across[0] * t,
    y,
    TOWER_Z + along[1] * s + across[1] * t,
  ];
  const project = ([x, y, z]: Point3): Point => [centre + (FOCAL * x) / z, HORIZON - (FOCAL * (y - EYE)) / z];

  // ── Sky and city ─────────────────────────────────────────────────────────
  const back = surface();
  {
    const sky = back.createLinearGradient(0, 40, 0, HORIZON);
    if (night) {
      sky.addColorStop(0, "#26337a");
      sky.addColorStop(0.6, "#343d86");
      sky.addColorStop(0.85, "#5a4b86");
      sky.addColorStop(1, "#96627c");
    } else {
      sky.addColorStop(0, "#a3cefc");
      sky.addColorStop(0.75, "#a9d1fb");
      sky.addColorStop(1, "#cfe2f4");
    }
    back.fillStyle = sky;
    back.fillRect(0, 0, w, HORIZON + 2);

    const random = seeded(21);
    const rows = [
      { rise: 128, face: ["#a9c8ea", "#9dbfe6"], shade: "#8fb4df", lit: 0.12 },
      { rise: 96, face: ["#c9d6e6", "#8fb0d9", "#b7cbe2"], shade: "#7398c8", lit: 0.24 },
      { rise: 56, face: ["#f1e6d8", "#e6d8cb", "#cfd8e4", "#e9c9b4"], shade: "#6f8fbc", lit: 0.34 },
    ];
    rows.forEach(({ rise, face, shade, lit }, row) => {
      let x = -10;
      while (x < w + 10) {
        const p = x / w;
        // Tallest left of the bridge, thinning out towards the right.
        const envelope = 0.3 + 0.7 * Math.exp(-(((p - 0.3) / 0.24) ** 2)) + 0.24 * Math.exp(-(((p - 0.82) / 0.1) ** 2));
        const bw = 9 + random() * 15 - row * 1.5;
        const bh = Math.max(8, rise * envelope * (0.4 + random() * 0.65));
        const top = HORIZON - 4 - bh;
        const roof = random();
        back.fillStyle = night ? css(mix(rgb("#2c3672"), rgb("#141a40"), row / 2)) : choose(random, face);
        if (night) random();
        back.fillRect(x, top, bw, bh + 6);
        if (roof > 0.72) back.fillRect(x + bw * 0.25, top - 7, bw * 0.5, 8);
        if (roof < 0.16) back.fillRect(x + bw * 0.45, top - 14, 2, 15);
        back.fillStyle = night ? "rgba(8,10,34,.45)" : tone(shade);
        back.fillRect(x + bw * 0.66, top, bw * 0.34, bh + 6);
        for (let wy = top + 5; wy < HORIZON - 8; wy += 6) {
          for (let wx = x + 2.5; wx < x + bw - 3; wx += 5) {
            const on = random();
            if (night ? on < lit : on < 0.4) {
              back.fillStyle = night ? (on < lit * 0.75 ? "#ffcf87" : "#ffe9c4") : "rgba(74,112,168,.55)";
              back.fillRect(wx, wy, 2.6, 2.6);
            }
          }
        }
        x += bw + (random() < 0.2 ? random() * 9 : 0.5);
      }
    });

    // Shoreline trees.
    for (let i = 0; i < w * 0.9; i++) {
      const x = random() * w;
      back.fillStyle = tone(choose(random, random() < 0.7 ? GREENS : BLUES));
      back.beginPath();
      back.ellipse(x, HORIZON - 2 - random() * 7 * (0.6 + noise2(x / 40, 3)), 3 + random() * 3, 2.4 + random() * 2, 0, 0, 7);
      back.fill();
    }
  }

  // ── Bridge ───────────────────────────────────────────────────────────────
  const bridge = surface();
  const cables: StippleMark[] = [];
  {
    const path = (points: Point[]) => {
      bridge.beginPath();
      points.forEach(([x, y], i) => (i ? bridge.lineTo(x, y) : bridge.moveTo(x, y)));
      bridge.closePath();
    };
    /** A tapering bar between two points in the model, lit from the left. */
    const bar = (a: Point3, b: Point3, wa: number, wb: number) => {
      const [ax, ay] = project(a);
      const [bx, by] = project(b);
      const ra = Math.max(1.3, (wa * FOCAL) / a[2] / 2);
      const rb = Math.max(1.3, (wb * FOCAL) / b[2] / 2);
      bridge.fillStyle = pick("#f0e6da", "#ffe2b8");
      path([[ax - ra, ay], [ax + ra, ay], [bx + rb, by], [bx - rb, by]]);
      bridge.fill();
      bridge.fillStyle = pick("#a5a3bd", "#a77f78");
      path([[ax + ra * 0.15, ay], [ax + ra, ay], [bx + rb, by], [bx + rb * 0.15, by]]);
      bridge.fill();
    };
    const tower = (s: number, top: number, reach: number, stays: number) => {
      const fork = DECK + (top - DECK) * 0.5;
      for (const side of [1, -1]) {
        bar(at(s, side * 9, 0), at(s, side * 17, DECK), 6, 5);
        bar(at(s, side * 17, DECK), at(s, 0, fork), 5, 5);
      }
      bar(at(s, 0, fork - 4), at(s, 0, top), 7, 3.6);

      for (const side of [1, -1]) {
        const colour = side > 0 ? rgb(pick("#7f9fcd", "#a98a78")) : rgb(pick("#476da8", "#ffd596"));
        for (const direction of [1, -1]) {
          for (let k = 1; k <= stays; k++) {
            const f = k / stays;
            const a = project(at(s, 0, fork + (top - 6 - fork) * f));
            const b = project(at(s + direction * (12 + (reach - 12) * f), side * 12, DECK + 1));
            const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const n = Math.floor((length * unit) / 2.1);
            for (let i = 0; i <= n; i++) {
              const x = (a[0] + ((b[0] - a[0]) * i) / n) * unit;
              const y = (a[1] + ((b[1] - a[1]) * i) / n) * unit;
              if (x > -4 && x < width + 4) cables.push({ x, y, size: side > 0 ? 1.1 : 1.45, color: colour });
            }
          }
        }
      }
    };

    // Piers and deck, furthest first.
    const NEAR = -430;
    const FAR = 3200;
    for (let s = FAR; s >= NEAR; s -= 50) {
      const onSpan = Math.abs(s) < 245 || Math.abs(s - 620) < 120;
      if (onSpan || at(s, 0, 0)[2] < 70) continue;
      for (const side of [1, -1]) bar(at(s, side * 9, 0), at(s, side * 9, DECK - 3), 5, 5);
    }
    const strip = (t0: number, y0: number, t1: number, y1: number, colour: string) => {
      const upper: Point[] = [];
      const lower: Point[] = [];
      for (let s = NEAR; s <= FAR; s += 30) {
        upper.push(project(at(s, t0, y0)));
        lower.push(project(at(s, t1, y1)));
      }
      bridge.fillStyle = colour;
      path([...upper, ...lower.reverse()]);
      bridge.fill();
    };
    tower(620, 72, 115, 9);
    strip(14, DECK - 3, -14, DECK - 3, pick("#7d86a8", "#2b2a55")); // underside
    strip(-14, DECK + 1.6, -14, DECK - 3.4, pick("#e9ded3", "#d9a878")); // side
    strip(-14, DECK - 1.6, -14, DECK - 3.4, pick("#b9b4c6", "#7c5f70"));
    tower(0, 126, 240, 24);
  }

  // ── Water, with the city and bridge mirrored in it ───────────────────────
  const water = surface();
  {
    const sea = water.createLinearGradient(0, HORIZON, 0, STAGE);
    if (night) {
      sea.addColorStop(0, "#4a4682");
      sea.addColorStop(0.3, "#28316e");
      sea.addColorStop(1, "#141b48");
    } else {
      sea.addColorStop(0, "#8abef6");
      sea.addColorStop(0.35, "#68a9ec");
      sea.addColorStop(1, "#4a8fdd");
    }
    water.fillStyle = sea;
    water.fillRect(0, HORIZON, w, STAGE - HORIZON);

    const DEPTH = 150;
    for (let d = 0; d < DEPTH; d += 1.5) {
      const from = HORIZON - d * 1.75;
      const shift = Math.sin(d * 0.5) * (1 + d * 0.035) + Math.sin(d * 0.17) * 2;
      water.globalAlpha = (night ? 0.72 : 0.5) * (1 - d / DEPTH);
      water.drawImage(back.canvas, 0, from * unit, width, 2 * unit, shift, HORIZON + d, w, 1.6);
      water.globalAlpha = (night ? 0.8 : 0.62) * (1 - d / DEPTH);
      water.drawImage(bridge.canvas, 0, from * unit, width, 2 * unit, shift * 1.6, HORIZON + d, w, 1.6);
    }
    water.globalAlpha = 1;

    const random = seeded(33);
    for (let i = 0; i < w * 2.2; i++) {
      const p = random() ** 1.3;
      const y = HORIZON + 3 + p * (STAGE - HORIZON);
      const light = random() < 0.5;
      water.fillStyle = light ? pick("rgba(190,222,252,.55)", "rgba(110,118,196,.4)") : pick("rgba(48,116,200,.42)", "rgba(10,14,48,.5)");
      water.fillRect(random() * w - 20, y, 8 + random() * 40 * (0.3 + p), 1 + p * 2.2);
    }
  }

  // ── Bandra rocks, planting and palms ─────────────────────────────────────
  const shore = surface();
  {
    const random = seeded(58);
    /** An angular rock: lit top faces, shaded right side, dark foot. */
    const boulder = (x: number, y: number, r: number) => {
      const n = 9;
      const rim: Point[] = [];
      for (let i = 0; i < n; i++) {
        const a = ((i + random() * 0.5) / n) * Math.PI * 2;
        const k = r * (0.78 + random() * 0.4);
        rim.push([x + Math.cos(a) * k * 1.4, y + Math.sin(a) * k * (Math.sin(a) > 0 ? 0.62 : 0.85)]);
      }
      const peak: Point = [x + (random() - 0.6) * r * 0.5, y - r * (0.2 + random() * 0.2)];
      for (let i = 0; i < n; i++) {
        const p = rim[i];
        const q = rim[(i + 1) % n];
        const mx = (p[0] + q[0]) / 2 - x;
        const my = (p[1] + q[1]) / 2 - y;
        // Light falls from the upper left.
        const light = clamp(0.56 - (mx / r) * 0.26 - (my / r) * 0.62 + (random() - 0.5) * 0.26);
        const face = light > 0.5
          ? mix(rgb("#cfc4c8"), rgb("#fbf2e8"), (light - 0.5) * 2)
          : mix(rgb("#4f5988"), rgb("#cfc4c8"), light * 2);
        shore.fillStyle = tone(`#${face.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`);
        shore.strokeStyle = shore.fillStyle;
        shore.lineWidth = 0.8;
        shore.beginPath();
        shore.moveTo(peak[0], peak[1]);
        shore.lineTo(p[0], p[1]);
        shore.lineTo(q[0], q[1]);
        shore.closePath();
        shore.fill();
        shore.stroke();
      }
      // Weathering, then cracks.
      shore.save();
      shore.beginPath();
      rim.forEach(([px, py], i) => (i ? shore.lineTo(px, py) : shore.moveTo(px, py)));
      shore.closePath();
      shore.clip();
      for (let i = 0; i < 34; i++) {
        const px = x + (random() - 0.5) * r * 2.6;
        const py = y + (random() - 0.5) * r * 1.6;
        const high = random() > 0.35 + ((py - y) / r) * 0.6;
        shore.fillStyle = tone(high ? choose(random, ["#fdf6ee", "#efe0d2"]) : choose(random, ["#8480a3", "#a89cab", "#5f6894"]));
        shore.globalAlpha = 0.6;
        shore.beginPath();
        shore.ellipse(px, py, r * (0.06 + random() * 0.16), r * (0.03 + random() * 0.05), -0.6 + random() * 0.6, 0, 7);
        shore.fill();
      }
      shore.globalAlpha = 0.85;
      shore.strokeStyle = tone("#4a5382");
      shore.lineWidth = Math.max(1.6, r * 0.07);
      let px = peak[0];
      let py = peak[1];
      shore.beginPath();
      shore.moveTo(px, py);
      for (let i = 0; i < 4; i++) shore.lineTo((px += (random() - 0.4) * r * 0.5), (py += r * 0.26));
      shore.stroke();
      shore.restore();
    };
    /** Leaves in a few overlapping clumps, light on top and dark beneath. */
    const bush = (x: number, y: number, r: number, colours: string[], blossom = 0) => {
      for (let c = 0; c < 6; c++) {
        const cr = r * (0.42 + random() * 0.3);
        const cx = x + (random() - 0.5) * r * 2.1;
        const cy = y + (random() - 0.6) * r * 0.9;
        for (let i = 0; i < cr * 6; i++) {
          const a = random() * Math.PI * 2;
          const k = Math.sqrt(random()) * cr;
          const lx = cx + Math.cos(a) * k * 1.25;
          const ly = cy + Math.sin(a) * k * 0.9;
          const under = clamp(0.45 + (ly - cy) / (cr * 1.3) + (random() - 0.5) * 0.5);
          const flower = random() < blossom * (1.1 - under);
          const leaf = mix(rgb(choose(random, flower ? PINKS : colours)), rgb("#12305c"), flower ? 0 : under * 0.7);
          shore.fillStyle = tone(`#${leaf.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`);
          shore.beginPath();
          shore.ellipse(lx, ly, 2 + random() * 2.4, 1.4 + random() * 1.2, random() * 3, 0, 7);
          shore.fill();
        }
      }
    };
    const palm = (x: number, y: number, tall: number, lean: number) => {
      const tx = x + lean;
      const ty = y - tall;
      const steps = 40;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const px = x + lean * t * t;
        shore.fillStyle = tone(i % 3 ? "#9a7f74" : "#5f4b52");
        shore.fillRect(px - 4 + t * 1.4, y - tall * t - tall / steps, 8 - t * 2.8, tall / steps + 1);
      }
      // Back fronds first and darker, so the crown has some depth.
      const fronds = [-3.5, 0.36, -2.75, -0.4, -1.2, -1.95, -3.12, -0.02, -2.4, -0.75, -1.55];
      fronds.forEach((base, f) => {
        const angle = base + (random() - 0.5) * 0.14;
        const reach = tall * (0.42 + random() * 0.12);
        const droop = reach * (0.42 + Math.abs(Math.cos(angle)) * 0.34);
        const dark = f < 5;
        const tip: Point[] = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30;
          tip.push([tx + Math.cos(angle) * reach * t, ty + Math.sin(angle) * reach * t * 0.8 + droop * t * t]);
        }
        for (let i = 2; i < 30; i++) {
          const [px, py] = tip[i];
          const dx = tip[i + 1][0] - px;
          const dy = tip[i + 1][1] - py;
          const length = Math.hypot(dx, dy) || 1;
          const leaf = tall * 0.075 * Math.sin(Math.PI * Math.min(1, (i / 30) * 0.8 + 0.18));
          for (const side of [-1, 1]) {
            // Leaflets sweep towards the tip and hang.
            const ex = px + (dx / length) * leaf * 0.7 + (-dy / length) * side * leaf * 0.8;
            const ey = py + (dy / length) * leaf * 0.7 + (dx / length) * side * leaf * 0.8 + leaf * 0.35;
            shore.strokeStyle = tone(dark ? choose(random, ["#1c4a55", "#235a63"]) : choose(random, side < 0 ? ["#5f9c8d", "#86b5a0"] : ["#2d6b66", "#3f7f78"]));
            shore.lineWidth = 1.7;
            shore.beginPath();
            shore.moveTo(px, py);
            shore.lineTo(ex, ey);
            shore.stroke();
          }
        }
      });
    };

    const k = Math.min(1, Math.max(0.52, w / 1250));
    const right = (x: number) => w - x * k;
    /** Top edge of the right-hand shore, x units in from the edge. */
    const ridge = (x: number) => STAGE - 158 * k * smooth(600, 40, x) - 14;

    palm(right(84), ridge(70) + 26, 262 * k, -40 * k);
    palm(right(196), ridge(170) + 30, 166 * k, -26 * k);
    for (let row = 0; row < 5; row++) {
      for (let x = 610; x > -40; x -= 42 + random() * 26) {
        const y = ridge(x) + 6 + row * 34 * k + random() * 12;
        if (y > STAGE + 30) continue;
        boulder(right(x), y, (24 + random() * 20 + row * 2) * k);
        const roll = random();
        if (x < 430 && row < 4 && roll < 0.36) {
          bush(right(x + 20), y - 10 * k, (22 + random() * 18) * k, roll < 0.19 ? BLUES : GREENS, roll > 0.27 ? 0.95 : 0.03);
        }
      }
    }
    // Low rocks off to the left.
    const skerry = (x: number, y: number, size: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const p = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        boulder(x + p * size * n * 0.62, y + random() * 5 - (1 - p * p) * size * 0.4, size * (0.62 + 0.5 * (1 - p * p)));
      }
    };
    if (w > 700) {
      skerry(w * 0.33, 500, 22, 6);
      skerry(w * 0.45, 516, 12, 3);
      skerry(w * 0.07, 484, 15, 4);
    } else {
      skerry(w * 0.2, 486, 13, 4);
    }
  }

  // ── Boats, each on its own small canvas ──────────────────────────────────
  /** Draws a boat, then its broken reflection. (0, 0) is midships on the waterline. */
  const boat = (scale: number, paint: (ctx: CanvasRenderingContext2D) => void) => {
    const bw = 120 * scale;
    const ctx = surface(bw, 180 * scale);
    const solo = surface(bw, 180 * scale);
    solo.scale(scale, scale);
    solo.translate(60, 100);
    paint(solo);
    ctx.drawImage(solo.canvas, 0, 0, bw, 180 * scale);
    for (let d = 1; d < 62; d += 1.5) {
      if (Math.sin(d * 0.9) > 0.75 - d * 0.014) continue;
      const strip = Math.max(0, (100 - d * 1.1) * scale * unit);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(solo.canvas, 0, strip, solo.canvas.width, 1.6 * scale * unit, Math.sin(d * 0.5) * 2 * scale, (101 + d) * scale, bw, 1.6 * scale);
    }
    // Sink the reflection into the water's colour.
    ctx.globalAlpha = 0.5;
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = pick("#5fa3ea", "#28316e");
    ctx.fillRect(0, 103.5 * scale, bw, 80 * scale);
    return ctx.canvas;
  };
  const shape = (ctx: CanvasRenderingContext2D, colour: string, points: Point[]) => {
    ctx.fillStyle = tone(colour);
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };
  const sail = pick("#fdf1e4", "#e9e4f2");
  const sailboat = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = sail;
    ctx.beginPath();
    ctx.moveTo(-3, -84);
    ctx.quadraticCurveTo(-14, -40, -28, -13);
    ctx.lineTo(-3, -11);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, -72);
    ctx.quadraticCurveTo(14, -36, 25, -13);
    ctx.lineTo(3, -11);
    ctx.fill();
    shape(ctx, "#8d7468", [[-1.6, -90], [1.6, -90], [1.6, -6], [-1.6, -6]]);
    shape(ctx, "#b98b6b", [[-33, -9], [33, -10], [31, -5], [-31, -5]]);
    shape(ctx, "#24395f", [[-32, -5], [32, -5], [24, 2], [-26, 2]]);
  };
  // A Koli fishing boat: high prow, painted stripes, flags.
  const fishingBoat = (ctx: CanvasRenderingContext2D) => {
    shape(ctx, "#6d5a5c", [[-15, -48], [-12.6, -48], [-12.6, -8], [-15, -8]]);
    shape(ctx, "#6d5a5c", [[30, -40], [32, -40], [30, -12], [28, -12]]);
    shape(ctx, "#e0683c", [[-12.6, -48], [4, -43], [-12.6, -37]]);
    shape(ctx, "#d9483f", [[32, -40], [45, -36], [31.5, -31]]);
    shape(ctx, "#f3e6d6", [[-34, -26], [-8, -26], [-8, -10], [-34, -10]]);
    shape(ctx, "#2b66b5", [[-37, -30], [-5, -30], [-5, -25], [-37, -25]]);
    ctx.fillStyle = pick("#3b5f94", "#ffd08a");
    ctx.fillRect(-30, -22, 7, 6);
    ctx.fillRect(-19, -22, 7, 6);
    shape(ctx, "#2b66b5", [[-46, -13], [30, -11], [54, -25], [47, -6], [-45, -6]]);
    shape(ctx, "#f3e6d6", [[-45, -7], [47, -7], [44, -3.5], [-44, -3.5]]);
    shape(ctx, "#c9483c", [[-44, -3.5], [44, -3.5], [36, 3], [-38, 3]]);
  };

  // ── Timing: foreground first, then up and back; water fills from the right ─
  const patchy = (x: number, y: number) => noise2(x / 90 / unit, y / 70 / unit);
  const rise = (y: number) => clamp(1 - y / height);
  const horizon = HORIZON * unit;

  const afloat = (x: number, y: number, scale: number, speed: number, paint: (ctx: CanvasRenderingContext2D) => void, delay: number): StippleLayer => ({
    canvas: boat(scale, paint),
    offset: [(x - 60 * scale) * unit, (y - 100 * scale) * unit],
    delay: (_, dy) => delay + clamp((y * unit - dy) / (90 * unit)) * 0.35,
    sway: (_, dy) => (dy > (y + 3 * scale) * unit ? 1.4 : 0),
    drift: { speed: speed * unit, anchor: x * unit },
  });
  const small = w < 700 ? 0.72 : 1;

  return [
    {
      canvas: back.canvas,
      // Thins out with height until only the page is left.
      density: (_, y) => (y > horizon ? 0 : smooth(0.02 * height, 0.56 * height, y) ** 1.35),
      delay: (x, y) => 0.7 + rise(y) * 1.1 + patchy(x, y) * 0.7,
    },
    {
      canvas: water.canvas,
      delay: (x, y) => 0.75 + (1 - x / width) * 1.1 + patchy(x, y) * 0.3,
      sway: (_, y) => 1 + 1.4 * clamp((y - horizon) / (height - horizon)),
    },
    afloat(w * 0.42, HORIZON + 13, 0.24 * small, 3, sailboat, 2.2),
    {
      canvas: bridge.canvas,
      marks: cables,
      delay: (x, y) => 0.55 + rise(y) * 1.5 + patchy(x, y) * 0.35,
    },
    afloat(w * (w < 700 ? 0.62 : 0.4), HORIZON + 52, 0.78 * small, 9, fishingBoat, 2.3),
    afloat(w * (w < 700 ? 0.24 : 0.16), HORIZON + 84, 1.05 * small, 14, sailboat, 2.4),
    {
      canvas: shore.canvas,
      delay: (x, y) => 0.1 + rise(y) * 1.7 + patchy(x, y) * 0.7,
    },
  ];
};
