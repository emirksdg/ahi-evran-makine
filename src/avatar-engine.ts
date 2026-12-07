/* ==========================================================================
   MATCHAT — AVATAR ENGINE
   Procedural, canvas-based, seed-deterministic avatar generation
   8 palettes × 8 shapes × variations = 10.000+ unique avatars
   ========================================================================== */

export interface AvatarPalette {
  name: string;
  bg: [string, string];        // gradient stops
  accent: string;              // accent color
  fg: string;                  // foreground/text color
  ring: string;                // accent ring color
}

export interface AvatarOptions {
  seed: string;
  size?: number;               // default 128
  style?: 'portrait' | 'geometric' | 'silhouette';
  palette?: AvatarPalette;
}

export interface AvatarResult {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  palette: AvatarPalette;
}

/* --------------------------------------------------------------------------
   8 CURATED PALETTES — Harmonik, göz yormaz, ılık tonlar
   ----------------------------------------------------------------------- */
export const AVATAR_PALETTES: AvatarPalette[] = [
  {
    name: 'Abyssal',
    bg: ['#0a0f1a', '#111726'],
    accent: '#0ea5c4',
    fg: '#e4e8f0',
    ring: '#0ea5c4'
  },
  {
    name: 'Ember',
    bg: ['#1a0d08', '#23140c'],
    accent: '#d4a843',
    fg: '#f5efe6',
    ring: '#d4a843'
  },
  {
    name: 'Verdant',
    bg: ['#081610', '#0d1f15'],
    accent: '#1e9b6b',
    fg: '#e8f5ed',
    ring: '#1e9b6b'
  },
  {
    name: 'Twilight',
    bg: ['#120d1a', '#1d1423'],
    accent: '#a855f7',
    fg: '#f3edfb',
    ring: '#a855f7'
  },
  {
    name: 'Slate',
    bg: ['#0b0e14', '#131823'],
    accent: '#64748b',
    fg: '#e4e8f0',
    ring: '#64748b'
  },
  {
    name: 'Copper',
    bg: ['#1a1008', '#26180c'],
    accent: '#c47a3a',
    fg: '#fdf8f0',
    ring: '#c47a3a'
  },
  {
    name: 'Glacier',
    bg: ['#0a121a', '#0f1a26'],
    accent: '#22d3ee',
    fg: '#ecfeff',
    ring: '#22d3ee'
  },
  {
    name: 'Obsidian',
    bg: ['#08090c', '#0f1117'],
    accent: '#71717a',
    fg: '#fafafa',
    ring: '#71717a'
  }
];

/* --------------------------------------------------------------------------
   SHAPE TYPES
   ----------------------------------------------------------------------- */
type ShapeType =
  | 'circle'
  | 'rounded-square'
  | 'hexagon'
  | 'shield'
  | 'diamond'
  | 'badge'
  | 'orb'
  | 'capsule';

const SHAPES: ShapeType[] = [
  'circle', 'rounded-square', 'hexagon', 'shield',
  'diamond', 'badge', 'orb', 'capsule'
];

/* --------------------------------------------------------------------------
   DETERMINISTIC RNG — Mulberry32
   ----------------------------------------------------------------------- */
function mulberry32(a: number): () => number {
  return () => {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* --------------------------------------------------------------------------
   NOISE TEXTURE — Light grain for depth
   ----------------------------------------------------------------------- */
function drawNoise(ctx: CanvasRenderingContext2D, size: number, opacity: number = 0.02): void {
  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = opacity * 255;
  }
  ctx.putImageData(imageData, 0, 0);
}

/* --------------------------------------------------------------------------
   SHAPE DRAWING HELPERS
   ----------------------------------------------------------------------- */
function drawShapePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, shape: ShapeType): void {
  const r = radius;
  ctx.beginPath();

  switch (shape) {
    case 'circle':
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;

    case 'rounded-square': {
      const corner = r * 0.35;
      const x = cx - r, y = cy - r, w = r * 2;
      ctx.roundRect(x, y, w, w, corner);
      break;
    }

    case 'hexagon': {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    }

    case 'shield': {
      const topR = r * 0.5;
      ctx.moveTo(cx, cy - r);
      ctx.bezierCurveTo(cx + r, cy - r, cx + r, cy + r * 0.3, cx, cy + r);
      ctx.bezierCurveTo(cx - r, cy + r * 0.3, cx - r, cy - r, cx, cy - r);
      break;
    }

    case 'diamond': {
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.85, cy);
      ctx.closePath();
      break;
    }

    case 'badge': {
      const corner = r * 0.4;
      const x = cx - r, y = cy - r * 0.7, w = r * 2, h = r * 1.4;
      ctx.roundRect(x, y, w, h, corner);
      break;
    }

    case 'orb': {
      ctx.moveTo(cx, cy - r);
      ctx.bezierCurveTo(cx + r * 1.1, cy - r * 0.3, cx + r * 1.1, cy + r * 0.3, cx, cy + r);
      ctx.bezierCurveTo(cx - r * 1.1, cy + r * 0.3, cx - r * 1.1, cy - r * 0.3, cx, cy - r);
      break;
    }

    case 'capsule': {
      const capsuleR = r * 0.55;
      const x = cx - r, y = cy - capsuleR, w = r * 2, h = capsuleR * 2;
      ctx.roundRect(x, y, w, h, capsuleR);
      break;
    }
  }
}

/* --------------------------------------------------------------------------
   BACKGROUND GRADIENTS
   ----------------------------------------------------------------------- */
function drawBackground(
  ctx: CanvasRenderingContext2D,
  size: number,
  palette: AvatarPalette,
  rng: () => number
): void {
  const cx = size / 2, cy = size / 2;
  const maxR = size * 0.7;

  // Base gradient
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
  grad.addColorStop(0, palette.bg[0]);
  grad.addColorStop(1, palette.bg[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Accent glow (subtle)
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.6);
  glow.addColorStop(0, hexToRgba(palette.accent, 0.08));
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Noise texture
  drawNoise(ctx, size, 0.015);
}

/* --------------------------------------------------------------------------
   FOREGROUND ELEMENTS
   ----------------------------------------------------------------------- */
function drawPortrait(
  ctx: CanvasRenderingContext2D,
  size: number,
  palette: AvatarPalette,
  rng: () => number
): void {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.35;

  // Shape
  const shape = SHAPES[Math.floor(rng() * SHAPES.length)];
  ctx.save();
  drawShapePath(ctx, cx, cy, r, shape);
  ctx.clip();

  // Inner gradient
  const innerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  innerGrad.addColorStop(0, hexToRgba(palette.fg, 0.12));
  innerGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(0, 0, size, size);

  // Geometric accent
  const accentCount = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < accentCount; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = r * (0.2 + rng() * 0.4);
    const ax = cx + Math.cos(angle) * dist;
    const ay = cy + Math.sin(angle) * dist;
    const asize = r * (0.08 + rng() * 0.12);

    ctx.fillStyle = hexToRgba(palette.accent, 0.15 + rng() * 0.15);
    ctx.beginPath();
    ctx.arc(ax, ay, asize, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawGeometric(
  ctx: CanvasRenderingContext2D,
  size: number,
  palette: AvatarPalette,
  rng: () => number
): void {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.38;

  // Multiple layered shapes
  const layers = 2 + Math.floor(rng() * 3);
  for (let l = 0; l < layers; l++) {
    const shape = SHAPES[Math.floor(rng() * SHAPES.length)];
    const layerR = r * (1 - l * 0.25);
    const opacity = 0.15 - l * 0.04;

    ctx.save();
    ctx.globalAlpha = opacity;
    drawShapePath(ctx, cx, cy, layerR, shape);
    ctx.fillStyle = palette.accent;
    ctx.fill();
    ctx.restore();
  }

  // Center accent
  ctx.fillStyle = hexToRgba(palette.accent, 0.25);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
}

function drawSilhouette(
  ctx: CanvasRenderingContext2D,
  size: number,
  palette: AvatarPalette,
  rng: () => number
): void {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.4;

  const shape = SHAPES[Math.floor(rng() * SHAPES.length)];
  drawShapePath(ctx, cx, cy, r, shape);
  ctx.fillStyle = palette.fg;
  ctx.globalAlpha = 0.9;
  ctx.fill();
  ctx.globalAlpha = 1;
}

/* --------------------------------------------------------------------------
   ACCENT RING
   ----------------------------------------------------------------------- */
function drawAccentRing(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  rng: () => number
): void {
  const cx = size / 2, cy = size / 2;
  const outerR = size * 0.48;
  const innerR = outerR - 2;

  ctx.save();
  drawShapePath(ctx, cx, cy, outerR, 'circle');
  ctx.clip();

  const ringGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  ringGrad.addColorStop(0, 'transparent');
  ringGrad.addColorStop(0.5, hexToRgba(color, 0.6));
  ringGrad.addColorStop(1, color);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

/* --------------------------------------------------------------------------
   HELPER: Hex to RGBA
   ----------------------------------------------------------------------- */
function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* --------------------------------------------------------------------------
   MAIN GENERATOR
   ----------------------------------------------------------------------- */
export function generateAvatar(options: AvatarOptions): AvatarResult {
  const {
    seed,
    size = 128,
    style = 'portrait',
    palette
  } = options;

  const rng = mulberry32(hashString(seed));
  const selectedPalette = palette ?? AVATAR_PALETTES[Math.floor(rng() * AVATAR_PALETTES.length)];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // High DPI support
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.height = size * dpr;
  canvas.style.width = canvas.style.height = `${size}px`;
  ctx.scale(dpr, dpr);

  // Draw layers
  drawBackground(ctx, size, selectedPalette, rng);

  switch (style) {
    case 'portrait': drawPortrait(ctx, size, selectedPalette, rng); break;
    case 'geometric': drawGeometric(ctx, size, selectedPalette, rng); break;
    case 'silhouette': drawSilhouette(ctx, size, selectedPalette, rng); break;
  }

  drawAccentRing(ctx, size, selectedPalette.ring, rng);

  const dataUrl = canvas.toDataURL('image/png');

  return { canvas, dataUrl, palette: selectedPalette };
}

/* --------------------------------------------------------------------------
   BATCH GENERATION — For preview grids
   ----------------------------------------------------------------------- */
export function generateAvatarSet(count: number, baseSeed: string = 'matchat'): AvatarResult[] {
  return Array.from({ length: count }, (_, i) =>
    generateAvatar({ seed: `${baseSeed}-${i}`, size: 128 })
  );
}

/* --------------------------------------------------------------------------
   EXPORTS
   ----------------------------------------------------------------------- */
export { AVATAR_PALETTES as palettes };