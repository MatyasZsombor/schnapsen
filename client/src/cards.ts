/**
 * Card drawings. Everything is SVG drawn here (no image files), in the style
 * of the Austrian double-German pack ("doppeldeutsche Karten"): Herz,
 * Schellen, Eichel and Laub, with König, Ober and Unter as mirrored
 * double-headed figures.
 *
 * The rules code keeps the suit ids hearts, diamonds, clubs and spades:
 * Herz = hearts, Schellen = diamonds, Eichel = clubs, Laub = spades.
 * Ober is the rank "Q", Unter is "J".
 */
import { RANK_LABELS, lang } from "./i18n";

const NS = "http://www.w3.org/2000/svg";

/** Ink colour of each suit, used for corner labels and frames. */
export const SUIT_COLOR: Record<string, string> = {
  hearts: "#c0141c",
  diamonds: "#a8650a",
  clubs: "#6b4423",
  spades: "#23702f",
};
const ink = (suit: string) => SUIT_COLOR[suit] ?? "#1b1b1b";

/** Robe colours of the figures, per suit. */
const ROBES: Record<string, [string, string]> = {
  hearts: ["#b3261e", "#1f3f8a"],
  diamonds: ["#1f3f8a", "#d18f1c"],
  clubs: ["#2c6e36", "#b3261e"],
  spades: ["#b3261e", "#2c6e36"],
};

const SPRITE = `
<svg xmlns="${NS}" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="suit-hearts" viewBox="0 0 20 20">
      <path d="M10 19C3 13 0 9.5 0 5.8 0 2.6 2.4 0.5 5.2 0.5 7.3 0.5 9 1.8 10 3.6 11 1.8 12.7 0.5 14.8 0.5 17.6 0.5 20 2.6 20 5.8 20 9.5 17 13 10 19Z" fill="#c8141e" stroke="#7d0c12" stroke-width="0.6"/>
      <path d="M4 4.2Q5.5 2.6 7.4 3.6" fill="none" stroke="#f3a0a0" stroke-width="0.9" stroke-linecap="round"/>
    </symbol>
    <symbol id="suit-diamonds" viewBox="0 0 20 20">
      <circle cx="10" cy="2.4" r="1.6" fill="#e8a317" stroke="#6e4204" stroke-width="0.6"/>
      <circle cx="10" cy="11.2" r="8" fill="#eab02a" stroke="#6e4204" stroke-width="0.8"/>
      <path d="M2.2 9.6h15.6v2.6H2.2Z" fill="#c0141c"/>
      <path d="M2.4 8.6h15.2M2.4 13.2h15.2" stroke="#6e4204" stroke-width="0.5"/>
      <circle cx="10" cy="15.6" r="1.5" fill="#3a2205"/>
      <path d="M10 16.6v2.6" stroke="#3a2205" stroke-width="0.9"/>
      <path d="M5.5 6.4Q7 4.6 9 4.4" fill="none" stroke="#fde7a6" stroke-width="0.9" stroke-linecap="round"/>
    </symbol>
    <symbol id="suit-clubs" viewBox="0 0 20 20">
      <path d="M10 0.6v3.6" stroke="#4a2e12" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="10" cy="13.4" rx="5.1" ry="6.1" fill="#d6a043" stroke="#6b4423" stroke-width="0.7"/>
      <path d="M8 11.5Q8.4 15.5 10 17.6" fill="none" stroke="#f1d28f" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M3.4 9.6C3.4 5.8 6.3 3.6 10 3.6S16.6 5.8 16.6 9.6C16.6 10.5 15.8 11 14.8 11H5.2C4.2 11 3.4 10.5 3.4 9.6Z" fill="#6b4423"/>
      <path d="M5 6.8h10M4.3 8.8h11.4M7.5 4.4 6.5 11M10 3.8v7.2M12.5 4.4l1 6.6" stroke="#a87443" stroke-width="0.55"/>
    </symbol>
    <symbol id="suit-spades" viewBox="0 0 20 20">
      <path d="M10 15.5V19.6" stroke="#14501d" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M10 0.6C14.9 3.8 17.6 7.8 16.6 11.8 15.8 14.9 12.8 16.2 10 15.4 7.2 16.2 4.2 14.9 3.4 11.8 2.4 7.8 5.1 3.8 10 0.6Z" fill="#2f8c3c" stroke="#14501d" stroke-width="0.7"/>
      <path d="M10 3.2V15.4M10 6.6 7.4 5.2M10 6.6l2.6-1.4M10 9.6 6.2 7.6M10 9.6l3.8-2M10 12.6 6.6 11M10 12.6l3.4-1.6" fill="none" stroke="#14501d" stroke-width="0.6" stroke-linecap="round"/>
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
    fill: ink(suit),
  });
  text.textContent = label;
  return svg("g", {}, [text, pip(suit, 11, 31, 11)]);
}

/** One half of a figure (König, Ober or Unter); the other half is the same, turned around. */
function courtHalf(rank: string, suit: string) {
  const [robe, second] = ROBES[suit] ?? ROBES.hearts;
  const gold = "#e0a92e";
  const skin = "#f4d6b8";
  const hair = rank === "K" ? "#8c8c8c" : rank === "Q" ? "#6b3e1c" : "#3d2a1a";
  const parts: Element[] = [
    // Shoulders and robe with a collar.
    svg("path", { d: "M26 70C26 57 35 52 50 52S74 57 74 70Z", fill: robe }),
    svg("path", { d: "M42 52 50 66 58 52Z", fill: second }),
    svg("path", { d: "M44 52Q50 57 56 52", fill: "none", stroke: "#fdfbf5", "stroke-width": 1.6 }),
    svg("path", {
      d: "M26 70C26 57 35 52 50 52S74 57 74 70",
      fill: "none",
      stroke: gold,
      "stroke-width": 1.6,
    }),
    // Hair and face.
    svg("ellipse", { cx: 50, cy: 40, rx: 10.5, ry: 11.5, fill: hair }),
    svg("ellipse", { cx: 50, cy: 42, rx: 8, ry: 9, fill: skin }),
    svg("circle", { cx: 47, cy: 41, r: 0.9, fill: "#222" }),
    svg("circle", { cx: 53, cy: 41, r: 0.9, fill: "#222" }),
  ];
  if (rank === "K") {
    // König: crown and a full beard.
    parts.push(
      svg("path", { d: "M43 46Q50 58 57 46Q55 53 50 54Q45 53 43 46Z", fill: "#9a9a9a" }),
      svg("path", {
        d: "M46.5 46.2Q50 44.8 53.5 46.2",
        fill: "none",
        stroke: "#777",
        "stroke-width": 1,
      }),
      svg("path", {
        d: "M39 32 41 21 45.5 28 50 19 54.5 28 59 21 61 32Z",
        fill: gold,
        stroke: "#8a6512",
        "stroke-width": 0.6,
      }),
      svg("circle", { cx: 50, cy: 27, r: 1.4, fill: "#c0141c" }),
      svg("circle", { cx: 43, cy: 29.5, r: 0.9, fill: "#2f7dd1" }),
      svg("circle", { cx: 57, cy: 29.5, r: 0.9, fill: "#2f7dd1" }),
      pip(suit, 31, 29, 11),
    );
  } else if (rank === "Q") {
    // Ober: moustache, broad hat with a feather, the suit sign held up high.
    parts.push(
      svg("path", {
        d: "M45.5 46.6Q48 45 50 46.4Q52 45 54.5 46.6Q52 48 50 47.2Q48 48 45.5 46.6Z",
        fill: "#5a3a1c",
      }),
      svg("path", {
        d: "M36 33Q50 26 64 33Q50 31 36 33Z",
        fill: second,
        stroke: gold,
        "stroke-width": 0.8,
      }),
      svg("path", {
        d: "M41 31Q42 21 50 21Q58 21 59 31Z",
        fill: second,
        stroke: gold,
        "stroke-width": 0.8,
      }),
      svg("path", {
        d: "M57 24Q66 14 71 18Q65 19 60 27Z",
        fill: "#f2efe6",
        stroke: "#999",
        "stroke-width": 0.5,
      }),
      // Raised arm holding the sign.
      svg("path", {
        d: "M33 62Q30 46 31 34",
        fill: "none",
        stroke: robe,
        "stroke-width": 4,
        "stroke-linecap": "round",
      }),
      pip(suit, 31, 27, 13),
    );
  } else {
    // Unter: young face, cap, the suit sign held low at the side.
    parts.push(
      svg("path", {
        d: "M47.5 46.6Q50 48 52.5 46.6",
        fill: "none",
        stroke: "#a33",
        "stroke-width": 0.8,
      }),
      svg("path", {
        d: "M39.5 34Q41 23 50 23Q59 23 60.5 34Q50 30 39.5 34Z",
        fill: robe,
        stroke: gold,
        "stroke-width": 0.8,
      }),
      svg("circle", { cx: 50, cy: 23, r: 1.6, fill: gold }),
      pip(suit, 33, 60, 12),
    );
  }
  return svg("g", {}, parts);
}

function face(rank: string, suit: string): SVGElement {
  const color = ink(suit);
  const root = svg("svg", { viewBox: "0 0 100 140", class: "card-svg", "aria-hidden": "true" });
  root.appendChild(svg("rect", { width: 100, height: 140, rx: 7, fill: "#fdfbf5" }));
  const g = svg("g", {});
  root.appendChild(g);
  g.appendChild(corner(rank, suit));
  const bottom = corner(rank, suit);
  bottom.setAttribute("transform", "rotate(180 50 70)");
  g.appendChild(bottom);

  if (rank === "A") {
    // Daus: one large sign in an oval frame.
    g.appendChild(
      svg("ellipse", {
        cx: 50,
        cy: 70,
        rx: 30,
        ry: 40,
        fill: "#f6efdc",
        stroke: color,
        "stroke-width": 0.8,
      }),
    );
    g.appendChild(pip(suit, 50, 70, 44));
  } else if (rank === "10") {
    const spots: [number, number][] = [
      [36, 28],
      [64, 28],
      [50, 44],
      [36, 58],
      [64, 58],
      [36, 82],
      [64, 82],
      [50, 96],
      [36, 112],
      [64, 112],
    ];
    for (const [x, y] of spots) g.appendChild(pip(suit, x, y, 18, y > 70));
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
    art.appendChild(courtHalf(rank, suit));
    const lower = courtHalf(rank, suit);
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
  el.className = `card face suit-${card.suit}`;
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
    "aria-hidden": "true",
  });
  s.appendChild(svg("use", { href: `#suit-${suit}` }));
  return s;
}
