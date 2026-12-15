import React from "react";

const EMBED_URL =
  "https://backgrounds.supply/tools/animated-background/embed#s=eyJ2IjozLCJwIjp7InNoYXBlIjoid2F2ZSIsIm1vZGUiOiJyaWJib24iLCJmbGlwIjpmYWxzZSwiY29sb3JzIjpbIiM3ZGQzZmMiLCIjMmY3YmZmIiwiI2E1YjRmYyJdLCJiZyI6IiMwNTA3MGYiLCJzYXR1cmF0aW9uIjoxLCJ0aGlja25lc3MiOjAuMjUsImdsb3ciOjAuNCwidmVpbCI6MC4zNSwicHJpc20iOjAuMTUsInBvc2l0aW9uIjowLCJzY2FsZSI6MC41LCJzdGlwcGxlIjowLjY1LCJzcGVjayI6MC4zNSwic3ByZWFkIjowLjQ1LCJzcGFya2xlIjowLjQ1LCJncmFpbiI6MC4yNSwic3BlZWQiOjEsIndvYmJsZSI6MC41LCJzZWNvbmRhcnkiOjAuNSwidHJhdmVsIjowLjQsIm1hc2siOiJub25lIiwibWFza1NpemUiOjAuNSwibWFza1NvZnQiOjAuNSwibGVucyI6Im5vbmUiLCJsZW5zQW1vdW50IjowLjUsInZpZ25ldHRlIjowLjM1LCJmcmFtZVNoYXBlIjoicmVjdCIsIm1hcmdpbiI6MCwic2VlZCI6MTIsIndpZHRoIjowLjQ1LCJzaGVldCI6MC41NSwic3BsaXQiOjAuNCwiYmFsQ1IiOjAsImJhbEJZIjowLCJwaGFzZU9mZiI6MCwib2ZmWCI6MCwib2ZmWSI6MCwicm90YXRlIjowLCJzdHJldGNoIjoxLCJtYXNrWCI6MCwibWFza1kiOjAsIm1hc2tBc3BlY3QiOjEsImZsYXJlIjowLCJjb2hlc2lvbiI6MCwicGluY2giOjB9LCJtIjoiZm9sbG93IiwiZiI6eyJzdHJlbmd0aCI6MC45MiwicmFkaXVzIjowLjExLCJpbmVydGlhIjowLjc4fX0";

/**
 * Animated ribbon background, embedded from backgrounds.supply.
 *
 * Place inside a container with `position: relative` and a height. The embed
 * paints its own near-black backdrop (#05070f), so whatever sits on top of it
 * should use light text.
 */
export function AnimatedBackground({ style }: { style?: React.CSSProperties }) {
  return (
    <iframe
      src={EMBED_URL}
      title="Animated background"
      loading="lazy"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, ...style }}
    />
  );
}
