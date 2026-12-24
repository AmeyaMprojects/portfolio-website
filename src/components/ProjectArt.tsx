import * as React from "react";

/**
 * Small dotted drawings for the project cards, in the gulmohar's colours so
 * they belong to the tree behind them. Colours are the --petal and --leaf
 * tokens, so they follow the theme. Every dot is a round-capped stroke of
 * almost no length, which keeps hundreds of them in a few paths.
 */

const PETALS = ["var(--petal-1)", "var(--petal-2)", "var(--petal-3)", "var(--petal-4)"];
const LEAVES = ["var(--leaf-1)", "var(--leaf-2)"];

/** Seeded, so the drawing is the same on every render. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

type Point = [number, number];
const dots = (points: Point[]) => points.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join("");

function Dots({ points, colors, size }: { points: Point[]; colors: string[]; size: number }) {
  return (
    <>
      {colors.map((color, i) => (
        <path
          key={color}
          d={dots(points.filter((_, n) => n % colors.length === i))}
          stroke={color}
          strokeWidth={size}
          strokeLinecap="round"
        />
      ))}
    </>
  );
}

/** One service: a flower head built from dots, spaced on a sunflower spiral. */
function Blossom({ at: [x, y], r = 13.5, off = false }: { at: Point; r?: number; off?: boolean }) {
  const count = Math.round((r * r) / 4);
  const points = Array.from({ length: count }, (_, i): Point => {
    const reach = r * Math.sqrt((i + 0.5) / count);
    return [x + reach * Math.cos(i * 2.4), y + reach * Math.sin(i * 2.4)];
  });
  if (off) return <Dots points={points} colors={["hsl(var(--border))"]} size={3} />;
  return (
    <>
      <Dots points={points.slice(3)} colors={PETALS} size={3.4} />
      <Dots points={points.slice(0, 3)} colors={["var(--petal-heart)"]} size={3} />
    </>
  );
}

function Link({ d, off = false }: { d: string; off?: boolean }) {
  return (
    <path
      d={d}
      stroke={off ? "hsl(var(--border))" : "var(--leaf-1)"}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeDasharray="0.01 5.5"
    />
  );
}

function Label({ at: [x, y], anchor = "middle", children }: { at: Point; anchor?: "start" | "middle"; children: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={13.5} className="fill-muted-foreground">
      {children}
    </text>
  );
}

function Art({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 150" role="img" aria-label={label} fill="none" className="h-full w-full">
      {children}
    </svg>
  );
}

export function CardSwitchArt() {
  return (
    <Art label="CardSwitch’s six services: gateway, switch, issuer, vault, ledger and settlement">
      <Link d="M65 46H140M181 46H256M45 66V88M63 56L142 95M178 56L257 95M256 106H179" />
      <Blossom at={[45, 46]} />
      <Blossom at={[160, 46]} r={16.5} />
      <Blossom at={[275, 46]} />
      <Blossom at={[45, 106]} />
      <Blossom at={[160, 106]} />
      <Blossom at={[275, 106]} />
      <Label at={[45, 23]}>Gateway</Label>
      <Label at={[160, 23]}>Switch</Label>
      <Label at={[275, 23]}>Issuer</Label>
      <Label at={[45, 138]}>Vault</Label>
      <Label at={[160, 138]}>Ledger</Label>
      <Label at={[275, 138]}>Settlement</Label>
    </Art>
  );
}

export function ClubMcpArt() {
  return (
    <Art label="An AI assistant asks Club MCP, which reads HubSpot, Calendar and Notion while Gmail is down">
      <Link d="M53 75H100M140 66C172 60 166 21 201 21M143 72C170 71 174 57 201 57M140 84C176 88 164 129 201 129" />
      <Link off d="M143 78C170 79 174 93 201 93" />
      <Blossom at={[33, 75]} />
      <Blossom at={[121, 75]} r={16.5} />
      <Blossom at={[216, 21]} r={10} />
      <Blossom at={[216, 57]} r={10} />
      <Blossom at={[216, 93]} r={10} off />
      <Blossom at={[216, 129]} r={10} />
      <Label at={[33, 107]}>Assistant</Label>
      <Label at={[121, 110]}>Club MCP</Label>
      <Label at={[232, 26]} anchor="start">HubSpot</Label>
      <Label at={[232, 62]} anchor="start">Calendar</Label>
      <Label at={[232, 98]} anchor="start">Gmail (down)</Label>
      <Label at={[232, 134]} anchor="start">Notion</Label>
    </Art>
  );
}

/* 500 dots for the stocks in one scan. The 59 it kept are the ones nearest a
   rising price line. */
const [kept, passed] = (() => {
  const random = seeded(11);
  const price = (x: number) => 96 - x * 0.24 + 11 * Math.sin(x / 21) + 5 * Math.sin(x / 8);
  const field = Array.from({ length: 500 }, (_, i): Point => [
    8 + (i % 40) * 7.8 + (random() - 0.5) * 4,
    9 + Math.floor(i / 40) * 8.6 + (random() - 0.5) * 4,
  ]).sort(([ax, ay], [bx, by]) => Math.abs(ay - price(ax)) - Math.abs(by - price(bx)));
  return [field.slice(0, 59), field.slice(59)];
})();

export function ScreenerArt() {
  return (
    <Art label="500 dots, one per stock scanned, with the 59 picked ones in red along a rising line">
      <g opacity={0.45}>
        <Dots points={passed} colors={LEAVES} size={2.6} />
      </g>
      <Dots points={kept} colors={PETALS} size={5} />
      <Label at={[160, 143]}>500 scanned, 59 picked</Label>
    </Art>
  );
}
