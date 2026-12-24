/**
 * Stipple engine: rebuilds a painted picture out of round dots and animates
 * them on the GPU. It knows nothing about what the picture shows; a scene
 * hands it layers (see `StippleLayer`) and it does the rest.
 *
 * Every dot stores its place, its light and dark colour, when it appears and
 * how it moves, so after the buffers are filled each frame is one draw call.
 */

/** A dot placed by hand, for lines too thin for scattered dots to describe. */
export interface StippleMark {
  x: number;
  y: number;
  size: number;
  color: [number, number, number];
}

/** Lengths are CSS px. Layers draw in order, first at the back. */
export interface StippleLayer {
  /** Picture to sample, one canvas px per CSS px. Transparent areas get no dots. */
  canvas?: HTMLCanvasElement;
  /** Exact dots, drawn after the sampled ones. */
  marks?: StippleMark[];
  /** Where the canvas's top-left sits in the scene. */
  offset?: [number, number];
  /** Chance (0 to 1) that a dot is kept here. Thin it out to fade to the page. */
  density?: (x: number, y: number) => number;
  /** Seconds after the reveal starts that a dot here begins to grow. */
  delay: (x: number, y: number) => number;
  /** Sideways sway in px: 0 for land, about 2 for water. */
  sway?: (x: number, y: number) => number;
  /** Carries the whole layer sideways, wrapping round the scene's edges. */
  drift?: { speed: number; anchor: number };
  /** Eases the whole layer up to `range` px either way and back, about once a minute. */
  float?: { range: number; phase: number };
}

/**
 * Paints the scene at a size. Called once for each theme, and both calls must
 * return the same shapes in the same order: only the colours may differ.
 */
export type StippleScene = (width: number, height: number, night: boolean) => StippleLayer[];

export interface StippleOptions {
  night: boolean;
  /** Show the finished picture, with no reveal or motion. */
  still: boolean;
  /** Distance between dots. Smaller is denser and slower. */
  spacing?: number;
  dotSize?: number;
}

const GROW_SECONDS = 0.6;
const DRIFT_MARGIN = 120;
/** Past this many grid cells the dots get bigger instead of more numerous. */
const MAX_CELLS = 300_000;
const FRAME_MS = 1000 / 30;

const VERTEX = `#version 300 es
in vec2 aPos; in vec4 aDay; in vec4 aNight; in vec4 aInfo; in vec4 aDrift;
uniform vec2 uSize; uniform float uDpr, uTime, uReveal, uNight, uMargin;
out vec3 vColor; out float vPx;
void main() {
  float delay = aInfo.x, size = aInfo.y, sway = aInfo.z, seed = aInfo.w * 6.2832;
  vec2 p = aPos;
  p.x += sin(uTime * 1.1 + seed + p.y * 0.21) * sway;
  size *= 1.0 + 0.14 * sin(uTime * 1.7 + seed * 3.0) * min(sway, 1.0);
  if (aDrift.x != 0.0) {
    float span = uSize.x + 2.0 * uMargin;
    p.x += mod(aDrift.y + aDrift.x * uTime + uMargin, span) - uMargin - aDrift.y;
    p.y += sin(uTime * 0.9 + aDrift.y) * 0.8;
  }
  p.x += sin(uTime * 0.1 + aDrift.w) * aDrift.z;
  float g = clamp((uReveal - delay) / ${GROW_SECONDS.toFixed(2)}, 0.0, 1.0);
  g = 1.0 - pow(1.0 - g, 3.0);
  vPx = size * g * uDpr;
  gl_PointSize = vPx + 1.0;
  gl_Position = g > 0.0
    ? vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0)
    : vec4(2.0, 2.0, 2.0, 1.0);
  vColor = mix(aDay.rgb, aNight.rgb, uNight);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor; in float vPx; out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * (vPx + 1.0);
  float a = clamp(vPx * 0.5 - d + 0.5, 0.0, 1.0);
  outColor = vec4(vColor * a, a);
}`;

/** Small seeded generator, so a scene comes out the same every time. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 2D noise, 0 to 1. Use it in `delay` so the reveal grows in patches. */
export function noise2(x: number, y: number) {
  const hash = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
  const bottom = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
  return top * (1 - v) + bottom * v;
}

interface Dots {
  count: number;
  floats: Float32Array; // x y | delay size sway seed | driftSpeed driftAnchor floatRange floatPhase
  colors: Uint8ClampedArray; // day rgba | night rgba
  lastDelay: number;
  /** Whether anything still moves once the picture has grown in. */
  moves: boolean;
}

function buildDots(scene: StippleScene, width: number, height: number, spacing: number, dotSize: number): Dots {
  const day = scene(width, height, false);
  const night = scene(width, height, true);
  const floats: number[] = [];
  const colors: number[] = [];
  const random = seeded(7);
  let lastDelay = 0;

  const scale = Math.max(1, Math.sqrt((width * height) / (spacing * spacing) / MAX_CELLS));
  const step = spacing * scale;
  const size = dotSize * scale;

  day.forEach((layer, index) => {
    const dark = night[index];
    const [ox, oy] = layer.offset ?? [0, 0];
    const speed = layer.drift?.speed ?? 0;
    const anchor = layer.drift?.anchor ?? 0;
    const range = layer.float?.range ?? 0;
    const phase = layer.float?.phase ?? 0;

    const add = (x: number, y: number, s: number, a: ArrayLike<number>, b: ArrayLike<number>, ai: number, bi: number, tint: number) => {
      const delay = layer.delay(x, y);
      if (delay > lastDelay) lastDelay = delay;
      floats.push(x, y, delay, s, layer.sway?.(x, y) ?? 0, random(), speed, anchor, range, phase);
      colors.push(a[ai] * tint, a[ai + 1] * tint, a[ai + 2] * tint, 255);
      colors.push(b[bi] * tint, b[bi + 1] * tint, b[bi + 2] * tint, 255);
    };

    if (layer.canvas && dark.canvas) {
      const { width: cw, height: ch } = layer.canvas;
      const a = layer.canvas.getContext("2d").getImageData(0, 0, cw, ch).data;
      const b = dark.canvas.getContext("2d").getImageData(0, 0, cw, ch).data;
      // One dot per grid cell, thrown anywhere in the cell: even cover, no
      // visible grid.
      for (let gy = 0; gy < ch; gy += step) {
        for (let gx = 0; gx < cw; gx += step) {
          const x = gx + random() * step;
          const y = gy + random() * step;
          const keep = random();
          const vary = random();
          if (x >= cw || y >= ch) continue;
          const i = ((y | 0) * cw + (x | 0)) * 4;
          if (a[i + 3] < 128) continue;
          if (layer.density && keep > layer.density(x + ox, y + oy)) continue;
          add(x + ox, y + oy, size * (0.85 + vary * 0.3), a, b, i, i, 0.94 + vary * 0.1);
        }
      }
    }
    layer.marks?.forEach((mark, i) => {
      add(mark.x + ox, mark.y + oy, mark.size, mark.color, dark.marks[i].color, 0, 0, 1);
    });
  });

  return {
    count: floats.length / 10,
    floats: new Float32Array(floats),
    colors: new Uint8ClampedArray(colors),
    lastDelay,
    moves: day.some((layer) => layer.sway || layer.drift || layer.float),
  };
}

/** Returns null where WebGL2 is missing; show the page without the picture. */
export function createStipple(canvas: HTMLCanvasElement, scene: StippleScene, options: StippleOptions) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const { spacing = 1.8, dotSize = 2.3 } = options;
  const { still } = options;
  let { night } = options;
  let program: WebGLProgram;
  let floatBuffer: WebGLBuffer;
  let colorBuffer: WebGLBuffer;
  let uniforms: Record<string, WebGLUniformLocation>;
  let count = 0;
  let lastDelay = 0;
  let moves = false;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let previous = 0;
  let time = 0;

  const setup = () => {
    program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    uniforms = {};
    for (const name of ["uSize", "uDpr", "uTime", "uReveal", "uNight", "uMargin"]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    floatBuffer = gl.createBuffer();
    colorBuffer = gl.createBuffer();
  };

  const attribute = (name: string, size: number, type: number, normalized: boolean, stride: number, offset: number) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, type, normalized, stride, offset);
  };

  const fill = () => {
    const dots = buildDots(scene, width, height, spacing, dotSize);
    count = dots.count;
    lastDelay = dots.lastDelay;
    moves = dots.moves;
    gl.bindBuffer(gl.ARRAY_BUFFER, floatBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, dots.floats, gl.STATIC_DRAW);
    attribute("aPos", 2, gl.FLOAT, false, 40, 0);
    attribute("aInfo", 4, gl.FLOAT, false, 40, 8);
    attribute("aDrift", 4, gl.FLOAT, false, 40, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, dots.colors, gl.STATIC_DRAW);
    attribute("aDay", 4, gl.UNSIGNED_BYTE, true, 8, 0);
    attribute("aNight", 4, gl.UNSIGNED_BYTE, true, 8, 4);
  };

  const draw = () => {
    if (!count || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.uSize, width, height);
    gl.uniform1f(uniforms.uDpr, dpr);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uReveal, still ? lastDelay + GROW_SECONDS : time);
    gl.uniform1f(uniforms.uNight, night ? 1 : 0);
    gl.uniform1f(uniforms.uMargin, DRIFT_MARGIN);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const elapsed = now - previous;
    // Full rate while the picture grows in, then 30fps: the drift is slow
    // enough that more frames only cost battery.
    if (time > lastDelay + GROW_SECONDS && elapsed < FRAME_MS - 2) return;
    previous = now;
    time += Math.min(elapsed, 100) / 1000;
    draw();
    if (!moves && time > lastDelay + GROW_SECONDS) pause();
  };

  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const play = () => {
    if (still) return draw();
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const onLost = (event: Event) => event.preventDefault();
  const onRestored = () => {
    setup();
    if (width) fill();
    draw();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  setup();

  return {
    play,
    pause,
    /** Repaints at a new size. The reveal does not run again. */
    resize(w: number, h: number) {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || !h || (w === width && h === height && nextDpr === dpr)) return;
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      fill();
      if (still || time > 0) draw();
    },
    setNight(value: boolean) {
      night = value;
      if (still || time > 0) draw();
    },
    destroy() {
      pause();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(floatBuffer);
      gl.deleteBuffer(colorBuffer);
      gl.deleteProgram(program);
    },
  };
}

export type Stipple = NonNullable<ReturnType<typeof createStipple>>;
