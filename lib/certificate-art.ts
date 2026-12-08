/**
 * Fashion illustration for the "Institute" certificate: three faceless fashion figures in gowns,
 * drawn as flat vector shapes (original artwork). Shared by the PDF generator and the web preview.
 * Coordinates use SVG conventions (y grows downwards) inside an ART_WIDTH × ART_HEIGHT box.
 */

export const ART_WIDTH = 210;
export const ART_HEIGHT = 470;

export type ArtShape = {
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: [number, number];
  opacity?: number;
};

const SKIN = "#e7c2a3";
const SKIN_SHADE = "#d4a888";
const HAIR = "#2b1b16";
const GOLD = "#c9a66a";
const GOLD_LIGHT = "#ecd6a4";

type Figure = {
  x: number; // centre line
  y: number; // vertical offset
  s: number; // scale
  gown: string;
  gownShade: string;
  hem: number; // half-width of the hem (ball gown vs mermaid)
  flip?: boolean; // mirror the pose
  embroidered?: boolean;
};

/** Transforms a path written around (0,0) for one figure. Only absolute M/L/C/Q/Z commands are used. */
function place(d: string, f: Figure) {
  const nums = d.split(/([MLCQZ])/).filter(Boolean);
  let out = "";
  for (const part of nums) {
    if (/^[MLCQZ]$/.test(part)) {
      out += part + " ";
      continue;
    }
    const v = part.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    for (let i = 0; i < v.length; i += 2) {
      const px = (f.flip ? -v[i]! : v[i]!) * f.s + f.x;
      const py = v[i + 1]! * f.s + f.y;
      out += `${px.toFixed(1)} ${py.toFixed(1)} `;
    }
  }
  return out.trim();
}

function figure(f: Figure): ArtShape[] {
  const h = f.hem;
  const shapes: ArtShape[] = [
    // Hair (sleek, falling behind the shoulders)
    { d: place("M -14 30 C -16 6 -2 -2 6 2 C 18 6 20 22 16 40 C 15 52 18 66 12 74 C 8 64 9 52 8 44 C 4 30 -6 30 -9 42 C -11 52 -14 46 -14 30 Z", f), fill: HAIR },
    // Neck and shoulders
    { d: place("M -5 40 L -5 58 C -12 60 -18 62 -22 66 L 22 66 C 18 62 12 60 5 58 L 5 40 Z", f), fill: SKIN },
    // Face (faceless fashion-sketch style) with a hint of shading
    { d: place("M -11 26 C -11 12 -5 6 1 6 C 8 6 12 14 11 27 C 10 38 5 45 0 45 C -6 45 -11 38 -11 26 Z", f), fill: SKIN },
    { d: place("M 4 8 C 10 12 12 20 11 27 C 10 36 6 42 2 44 C 7 36 8 22 4 8 Z", f), fill: SKIN_SHADE, opacity: 0.6 },
    // Arms: one relaxed, one on the hip
    { d: place("M -21 66 C -28 92 -30 122 -27 150 C -26 160 -23 166 -20 168 C -19 160 -21 150 -21 140 C -20 112 -16 90 -15 76 Z", f), fill: SKIN },
    { d: place("M 21 66 C 30 86 34 106 30 124 C 28 134 20 140 13 142 L 12 135 C 18 131 22 124 23 116 C 24 100 19 88 15 76 Z", f), fill: SKIN },
    // Gown: fitted bodice, waist, flared skirt
    {
      d: place(`M -18 70 C -8 76 8 76 18 70 C 20 92 16 112 13 132 C 30 200 ${h * 0.75} 320 ${h} 420 C ${h * 0.5} 430 ${-h * 0.5} 430 ${-h} 420 C ${-h * 0.75} 320 -30 200 -13 132 C -16 112 -20 92 -18 70 Z`, f),
      fill: f.gown,
    },
    // Skirt shading on one side
    { d: place(`M 6 134 C 24 210 ${h * 0.55} 320 ${h * 0.7} 424 C ${h * 0.85} 422 ${h} 420 ${h} 420 C ${h * 0.75} 320 30 200 13 132 Z`, f), fill: f.gownShade, opacity: 0.8 },
    // Folds
    { d: place(`M -2 136 C -6 240 ${-h * 0.3} 340 ${-h * 0.42} 424`, f), stroke: f.gownShade, width: 0.8 * f.s },
    { d: place(`M -8 134 C -20 230 ${-h * 0.6} 330 ${-h * 0.8} 422`, f), stroke: f.gownShade, width: 0.6 * f.s },
    // Neckline and waist (gold stitching)
    { d: place("M -18 70 C -8 80 8 80 18 70", f), stroke: GOLD, width: 1 * f.s },
    { d: place("M -13 132 C -4 137 4 137 13 132", f), stroke: GOLD_LIGHT, width: 1.4 * f.s, dash: [2.4, 1.8] },
  ];
  if (f.embroidered) {
    // Gold embroidery scattered over the skirt
    const motifs: string[] = [];
    // Small gold leaves in a loose, hand-sewn scatter that grows denser towards the hem
    let seed = 7;
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let row = 0; row < 11; row++) {
      const y = 150 + row * 25;
      const half = 13 + ((h - 13) * (y - 132)) / 288;
      const count = 3 + Math.floor(row / 2);
      for (let i = 0; i < count; i++) {
        const x = (-0.85 + (1.7 * (i + 0.5)) / count) * half + (rand() - 0.5) * 6;
        const yy = y + (rand() - 0.5) * 8;
        const t = rand() > 0.5 ? 1 : -1;
        motifs.push(`M ${x} ${yy - 3} C ${x + 2.4 * t} ${yy - 1} ${x + 2.4 * t} ${yy + 1} ${x} ${yy + 3} C ${x - 2.4 * t} ${yy + 1} ${x - 2.4 * t} ${yy - 1} ${x} ${yy - 3} Z`);
      }
    }
    shapes.push({ d: place(motifs.join(" "), f), fill: GOLD, opacity: 0.85 });
    // Embroidered border along the hem
    shapes.push({ d: place(`M ${-h * 0.98} 414 C ${-h * 0.5} 424 ${h * 0.5} 424 ${h * 0.98} 414`, f), stroke: GOLD_LIGHT, width: 1.6 * f.s, dash: [1.2, 1.6] });
  }
  return shapes;
}

export const FASHION_ART: ArtShape[] = [
  // Soft backdrop
  { d: `M 105 22 C 178 22 206 140 206 250 C 206 380 170 462 105 462 C 40 462 4 380 4 250 C 4 140 32 22 105 22 Z`, fill: GOLD, opacity: 0.1 },
  ...figure({ x: 62, y: 2, s: 0.9, gown: "#3d1424", gownShade: "#2a0c18", hem: 78 }),
  ...figure({ x: 150, y: -6, s: 0.86, gown: "#a3263a", gownShade: "#7d1a2b", hem: 46, flip: true }),
  ...figure({ x: 106, y: 34, s: 0.98, gown: "#1f1b22", gownShade: "#121015", hem: 62, embroidered: true }),
];
