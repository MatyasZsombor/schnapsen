/**
 * Card drawings. Everything is SVG drawn here (no image files), in the style
 * of a classic French-suited pack: corner indexes, pips, and mirrored
 * court cards.
 */
import { RANK_LABELS, lang } from "./i18n";

const NS = "http://www.w3.org/2000/svg";
export const RED = "#c0141c";
export const BLACK = "#1b1b1b";

const isRed = (suit: string) => suit === "hearts" || suit === "diamonds";

const SPRITE = `
<svg xmlns="${NS}" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="suit-hearts" viewBox="0 0 20 20">
      <path d="M10 19C3 13 0 9.5 0 5.8 0 2.6 2.4 0.5 5.2 0.5 7.3 0.5 9 1.8 10 3.6 11 1.8 12.7 0.5 14.8 0.5 17.6 0.5 20 2.6 20 5.8 20 9.5 17 13 10 19Z"/>
    </symbol>
    <symbol id="suit-diamonds" viewBox="0 0 20 20">
      <path d="M10 0 18 10 10 20 2 10Z"/>
    </symbol>
    <symbol id="suit-spades" viewBox="0 0 20 20">
      <path d="M10 0C12.8 4.6 20 7.8 20 12.4 20 15.3 17.8 17 15.3 17 13.6 17 12.2 16.1 11.2 14.8 11.5 17 12.5 18.7 14.2 20H5.8C7.5 18.7 8.5 17 8.8 14.8 7.8 16.1 6.4 17 4.7 17 2.2 17 0 15.3 0 12.4 0 7.8 7.2 4.6 10 0Z"/>
    </symbol>
    <symbol id="suit-clubs" viewBox="0 0 20 20">
      <circle cx="10" cy="5" r="4.6"/><circle cx="4.7" cy="11.2" r="4.6"/><circle cx="15.3" cy="11.2" r="4.6"/>
      <path d="M9 10h2l1.6 10H7.4Z"/>
    </symbol>
    <pattern id="back-lattice" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#7d1418"/>
      <path d="M0 5h10M5 0v10" stroke="#b8323a" stroke-width="1.4"/>
      <circle cx="5" cy="5" r="1.6" fill="#e9c46a"/>
    </pattern>
    <symbol id="card-back" viewBox="0 0 100 140">
      <rect width="100" height="140" rx="7" fill="#fdfbf5"/>
      <rect x="6" y="6" width="88" height="128" rx="4" fill="url(#back-lattice)"/>
      <rect x="6" y="6" width="88" height="128" rx="4" fill="none" stroke="#e9c46a" stroke-width="1.2"/>
      <rect x="11" y="11" width="78" height="118" rx="3" fill="none" stroke="#fdfbf5" stroke-width="0.8" opacity="0.7"/>
      <ellipse cx="50" cy="70" rx="17" ry="23" fill="#7d1418" stroke="#e9c46a" stroke-width="1.5"/>
      <path d="M50 54 58 70 50 86 42 70Z" fill="#e9c46a"/>
    </symbol>
  </defs>
</svg>`;

let spriteAdded = false;
function ensureSprite() {
  if (spriteAdded) return;
  spriteAdded = true;
  document.body.insertAdjacentHTML("afterbegin", SPRITE);
}

function svg(tag: string, attrs: Record<string, string | number>, children: Element[] = []) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) el.appendChild(c);
  return el;
}

const pip = (suit: string, x: number, y: number, size: number, flip = false) =>
  svg("use", {
    href: `#suit-${suit}`,
    x: x - size / 2,
    y: y - size / 2,
    width: size,
    height: size,
    ...(flip ? { transform: `rotate(180 ${x} ${y})` } : {}),
  });

function corner(rank: string, suit: string) {
  const label = RANK_LABELS[lang][rank] ?? rank;
  const text = svg("text", {
    x: 11,
    y: 21,
    "text-anchor": "middle",
    "font-size": label.length > 1 ? 15 : 18,
    "font-weight": 700,
    "font-family": "Georgia, 'Times New Roman', serif",
    "letter-spacing": label.length > 1 ? -1.5 : 0,
  });
  text.textContent = label;
  return svg("g", {}, [text, pip(suit, 11, 31, 11)]);
}

/** One half of a court card; the other half is the same, turned around. */
function courtHalf(rank: string, suit: string, color: string) {
  const robe = isRed(suit) ? "#b3261e" : "#1f3f8a";
  const second = isRed(suit) ? "#1f3f8a" : "#b3261e";
  const gold = "#e0a92e";
  const skin = "#f4d6b8";
  const hair = rank === "Q" ? "#8a4b20" : rank === "K" ? "#6b6b6b" : "#3d2a1a";
  const parts: Element[] = [
    // Shoulders and robe.
    svg("path", { d: "M27 70C27 58 35 52 50 52S73 58 73 70Z", fill: robe }),
    svg("path", { d: "M43 52 50 70 57 52Z", fill: second }),
    svg("path", {
      d: "M27 70C27 58 35 52 50 52S73 58 73 70",
      fill: "none",
      stroke: gold,
      "stroke-width": 1.6,
    }),
    // Hair, face.
    svg("ellipse", { cx: 50, cy: 40, rx: 11, ry: 12, fill: hair }),
    svg("ellipse", { cx: 50, cy: 42, rx: 8, ry: 9, fill: skin }),
    svg("circle", { cx: 47, cy: 41, r: 0.9, fill: "#222" }),
    svg("circle", { cx: 53, cy: 41, r: 0.9, fill: "#222" }),
    svg("path", {
      d: "M47.5 46.5Q50 48 52.5 46.5",
      fill: "none",
      stroke: "#a33",
      "stroke-width": 0.8,
    }),
  ];
  if (rank === "K") {
    parts.push(
      svg("path", { d: "M45 48Q50 56 55 48Q53 53 50 53.5Q47 53 45 48Z", fill: "#9a9a9a" }),
      svg("path", {
        d: "M39 31 41 22 45.5 28 50 20 54.5 28 59 22 61 31Z",
        fill: gold,
        stroke: "#8a6512",
        "stroke-width": 0.6,
      }),
      svg("circle", { cx: 50, cy: 27, r: 1.3, fill: RED }),
    );
  } else if (rank === "Q") {
    parts.push(
      svg("path", {
        d: "M41 31Q50 24 59 31L57 27Q50 21 43 27Z",
        fill: gold,
        stroke: "#8a6512",
        "stroke-width": 0.6,
      }),
      svg("circle", { cx: 50, cy: 24.5, r: 1.4, fill: "#2f7dd1" }),
      svg("path", {
        d: "M36 58Q38 45 41 36M64 58Q62 45 59 36",
        stroke: hair,
        "stroke-width": 3,
        fill: "none",
      }),
    );
  } else {
    parts.push(
      svg("path", {
        d: "M38 33Q50 21 62 33Q50 29 38 33Z",
        fill: second,
        stroke: gold,
        "stroke-width": 0.8,
      }),
      svg("path", {
        d: "M58 29Q66 18 70 22Q64 23 60 31Z",
        fill: "#f2efe6",
        stroke: "#999",
        "stroke-width": 0.5,
      }),
    );
  }
  parts.push(pip(suit, 30, 30, 11));
  return svg("g", { fill: color }, parts);
}

function face(rank: string, suit: string): SVGElement {
  const color = isRed(suit) ? RED : BLACK;
  const root = svg("svg", { viewBox: "0 0 100 140", class: "card-svg", "aria-hidden": "true" });
  root.appendChild(svg("rect", { width: 100, height: 140, rx: 7, fill: "#fdfbf5" }));
  const g = svg("g", { fill: color });
  root.appendChild(g);
  g.appendChild(corner(rank, suit));
  const bottom = corner(rank, suit);
  bottom.setAttribute("transform", "rotate(180 50 70)");
  g.appendChild(bottom);

  if (rank === "A") {
    g.appendChild(pip(suit, 50, 70, 46));
    g.appendChild(
      svg("circle", {
        cx: 50,
        cy: 70,
        r: 31,
        fill: "none",
        stroke: color,
        "stroke-width": 0.6,
        opacity: 0.4,
      }),
    );
  } else if (rank === "10") {
    const spots: [number, number][] = [
      [34, 28],
      [66, 28],
      [50, 42],
      [34, 56],
      [66, 56],
      [34, 84],
      [66, 84],
      [50, 98],
      [34, 112],
      [66, 112],
    ];
    for (const [x, y] of spots) g.appendChild(pip(suit, x, y, 17, y > 70));
  } else {
    const frame = svg("g", {});
    frame.appendChild(
      svg("rect", {
        x: 22,
        y: 16,
        width: 56,
        height: 108,
        rx: 2,
        fill: "#f6efdc",
        stroke: color,
        "stroke-width": 1,
      }),
    );
    const clip = `clip-${rank}-${suit}`;
    const clipPath = svg("clipPath", { id: clip }, [
      svg("rect", { x: 22, y: 16, width: 56, height: 108, rx: 2 }),
    ]);
    frame.appendChild(clipPath);
    const art = svg("g", { "clip-path": `url(#${clip})` });
    art.appendChild(courtHalf(rank, suit, color));
    const lower = courtHalf(rank, suit, color);
    lower.setAttribute("transform", "rotate(180 50 70)");
    art.appendChild(lower);
    frame.appendChild(art);
    frame.appendChild(
      svg("line", { x1: 22, y1: 70, x2: 78, y2: 70, stroke: color, "stroke-width": 0.8 }),
    );
    g.appendChild(frame);
  }
  return root;
}

/** Only our own upload URLs go into CSS. */
export function cssImage(url: string): string {
  return /^\/uploads\/[\w.-]+$/.test(url) ? `url("${url}")` : "none";
}

export interface CardLike {
  suit: string;
  rank: string;
}

/** A face-up card. */
export function cardFace(card: CardLike, tag: "div" | "button" = "div"): HTMLElement {
  ensureSprite();
  const el = document.createElement(tag);
  el.className = `card face ${isRed(card.suit) ? "red" : "black"}`;
  el.dataset.card = `${card.suit}-${card.rank}`;
  el.appendChild(face(card.rank, card.suit));
  return el;
}

/** A face-down card, with a venue's own back image when given. */
export function cardBack(image = ""): HTMLElement {
  ensureSprite();
  const el = document.createElement("div");
  el.className = "card back";
  if (image) {
    el.classList.add("custom");
    el.style.backgroundImage = cssImage(image);
  } else {
    const s = svg("svg", { viewBox: "0 0 100 140", class: "card-svg", "aria-hidden": "true" });
    s.appendChild(svg("use", { href: "#card-back" }));
    el.appendChild(s);
  }
  return el;
}

/** A small suit symbol for text. */
export function suitIcon(suit: string, size = 16): SVGElement {
  ensureSprite();
  const s = svg("svg", {
    viewBox: "0 0 20 20",
    width: size,
    height: size,
    class: "suit-icon",
    fill: isRed(suit) ? RED : BLACK,
    "aria-hidden": "true",
  });
  s.appendChild(svg("use", { href: `#suit-${suit}` }));
  return s;
}
