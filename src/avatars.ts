/* ==========================================================================
   MATCHAT — AVATAR SYSTEM
   20 unique geometric avatars with game icons
   Style: Geometric shapes (circle, hexagon, square, triangle, rounded-square)
   Colors: Navy + Amber brand palette
   Icons: Brain, Target, Trophy, Dice, Lightning, Bulb, Rocket, Book, Football, Controller,
          Shield, Star, Crown, Gem, Key, Puzzle, Sparkles, Zap, Globe, Medal
   ========================================================================== */

export interface Avatar {
  id: string;
  name: string;
  svg: string;
  shape: 'circle' | 'hexagon' | 'square' | 'triangle' | 'rounded-square';
  bgColor: string;
  iconColor: string;
  accentColor: string;
}

/* --------------------------------------------------------------------------
   SVG ICON LIBRARY (24x24 viewBox, stroke-based for flexibility)
   ----------------------------------------------------------------------- */
const icons = {
  brain: `<path d="M12 2C7 2 3 5 3 9c0 2.5 1.5 4.5 4 5.5C8 16.5 9 18 9 20h6c0-2 1-3.5 2-5.5 2.5-1 4-3 4-5.5 0-4-4-7-9-7z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12h6M9 16h6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`,
  target: `<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="12" r="2" stroke="currentColor" stroke-width="1.5" fill="currentColor"/>`,
  trophy: `<path d="M6 9H18M6 9V5c0-1.1.9-2 2-2h8c1.1 0 2 .9 2 2v4M10 22V14M14 22V14" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  dice: `<rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="15" r="1.5" fill="currentColor"/><circle cx="15" cy="9" r="1.5" fill="currentColor"/>`,
  lightning: `<path d="M13 2L3 14h10l-1 8 10-12h-10l1-8z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bulb: `<path d="M15 14c0 2.7-2.3 5-5 5s-5-2.3-5-5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 14h6M10 19h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="12" cy="19" rx="2" ry="1" stroke="currentColor" stroke-width="1.5" fill="none"/>`,
  rocket: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c1.26-1.5.5-3.74-2-5z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 15v-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9 18h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M10 14c-1.5 0-2.5-.5-3-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M14 14c1.5 0 2.5-.5 3-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  book: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 17H20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M4 19.5V5A2.5 2.5 0 0 1 6.5 2.5H20" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  football: `<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M12 2a10 10 0 0 1 7.28 16.68M12 2a10 10 0 0 0-7.28 16.68M12 2a10 10 0 0 1-7.28 16.68M12 2a10 10 0 0 0 7.28 16.68" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
  controller: `<path d="M12 2a10 10 0 0 0-10 10c0 2.5 1.5 4.5 3.5 5.5L12 22l4.5-4.5C20.5 16.5 22 14.5 22 12a10 10 0 0 0-10-10z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="11" r="1.5" fill="currentColor"/><circle cx="16" cy="11" r="1.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M12 8v4M12 12v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 11v4M12 16h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  star: `<polygon points="12 2 15 8.5 22 9.5 17 14 18 21 12 17.5 6 21 7 14 2 9.5 9 8.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  crown: `<path d="M19 14V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v9" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 14h10M7 14v6M17 14v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="9" r="1.5" fill="currentColor"/>`,
  gem: `<path d="M12 2L3 7v10l9 5 9-5V7z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 2v20M3 7l9 5 9-5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`,
  key: `<circle cx="8" cy="16" r="5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M13 11l-1-1 5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/>`,
  puzzle: `<path d="M18.5 3.5A2.5 2.5 0 0 1 21 6v3a2.5 2.5 0 0 1-5 0v-3a2.5 2.5 0 0 1 2.5-2.5z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 18.5A2.5 2.5 0 0 1 6 21h3a2.5 2.5 0 0 1 0-5h-3a2.5 2.5 0 0 1-2.5 2.5z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 18.5A2.5 2.5 0 0 0 16 21h3a2.5 2.5 0 0 0 0-5h-3a2.5 2.5 0 0 0-2.5 2.5z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 3.5A2.5 2.5 0 0 0 1 6v3a2.5 2.5 0 0 0 5 0V6a2.5 2.5 0 0 0-2.5-2.5z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  sparkles: `<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>`,
  zap: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  globe: `<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
  medal: `<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M12 7v5M12 14h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M7 17h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M10 17v3M14 17v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`
} as const;

type IconName = keyof typeof icons;

/* --------------------------------------------------------------------------
   SHAPE TEMPLATES (100x100 viewBox)
   ----------------------------------------------------------------------- */
const shapes = {
  circle: (bg: string, accent: string) => `
    <circle cx="50" cy="50" r="46" fill="${bg}" stroke="${accent}" stroke-width="3"/>
  `,
  hexagon: (bg: string, accent: string) => `
    <polygon points="50,8 92,26 92,74 50,92 8,74 8,26" fill="${bg}" stroke="${accent}" stroke-width="3"/>
  `,
  square: (bg: string, accent: string) => `
    <rect x="6" y="6" width="88" height="88" rx="8" fill="${bg}" stroke="${accent}" stroke-width="3"/>
  `,
  triangle: (bg: string, accent: string) => `
    <polygon points="50,6 94,90 6,90" fill="${bg}" stroke="${accent}" stroke-width="3"/>
  `,
  'rounded-square': (bg: string, accent: string) => `
    <rect x="6" y="6" width="88" height="88" rx="20" fill="${bg}" stroke="${accent}" stroke-width="3"/>
  `
};

/* --------------------------------------------------------------------------
   COLOR PALETTES FOR 20 AVATARS
   Navy base + Amber accent + Icon color variations
   ----------------------------------------------------------------------- */
const palette = [
  { bg: '#0f172a', accent: '#f59e0b', icon: '#fbbf24' },   // Navy 900 + Amber 500/400
  { bg: '#1e293b', accent: '#f59e0b', icon: '#fbbf24' },   // Navy 800
  { bg: '#0f172a', accent: '#d97706', icon: '#fcd34d' },   // Navy 900 + Amber 600/300
  { bg: '#1e293b', accent: '#b45309', icon: '#fde68a' },   // Navy 800 + Amber 700/100
  { bg: '#334155', accent: '#f59e0b', icon: '#fbbf24' },   // Navy 700
  { bg: '#0f172a', accent: '#fbbf24', icon: '#fef3c7' },   // Navy 900 + Amber 400/50
  { bg: '#1e293b', accent: '#fcd34d', icon: '#fffbeb' },   // Navy 800 + Amber 300/50
  { bg: '#334155', accent: '#fde68a', icon: '#fef3c7' },   // Navy 700 + Amber 200/50
  { bg: '#475569', accent: '#f59e0b', icon: '#fbbf24' },   // Navy 600
  { bg: '#0f172a', accent: '#fef3c7', icon: '#92400e' },   // Navy 900 + Amber 100/800 (inverted)
  { bg: '#1e293b', accent: '#fffbeb', icon: '#78350f' },   // Navy 800 + Amber 50/900
  { bg: '#334155', accent: '#fbbf24', icon: '#b45309' },   // Navy 700 + Amber 400/700
  { bg: '#475569', accent: '#fcd34d', icon: '#d97706' },   // Navy 600 + Amber 300/600
  { bg: '#64748b', accent: '#f59e0b', icon: '#fbbf24' },   // Navy 500
  { bg: '#0f172a', accent: '#fef08a', icon: '#854d0e' },   // Navy 900 + Lime-Amber
  { bg: '#1e293b', accent: '#fde047', icon: '#713f12' },   // Navy 800 + Yellow-Amber
  { bg: '#334155', accent: '#facc15', icon: '#854d0e' },   // Navy 700 + Yellow
  { bg: '#475569', accent: '#eab308', icon: '#713f12' },   // Navy 600 + Yellow 600
  { bg: '#64748b', accent: '#f59e0b', icon: '#fef3c7' },   // Navy 500 + Amber 500/50
  { bg: '#0f172a', accent: '#fbbf24', icon: '#fef3c7' }    // Navy 900 + Amber 400/50
];

/* --------------------------------------------------------------------------
   ICON ASSIGNMENTS (20 unique icons)
   ----------------------------------------------------------------------- */
const iconNames: IconName[] = [
  'brain', 'target', 'trophy', 'dice', 'lightning',
  'bulb', 'rocket', 'book', 'football', 'controller',
  'shield', 'star', 'crown', 'gem', 'key',
  'puzzle', 'sparkles', 'zap', 'globe', 'medal'
];

/* --------------------------------------------------------------------------
   SHAPE CYCLE (4 shapes × 5 = 20)
   ----------------------------------------------------------------------- */
const shapeCycle = ['circle', 'hexagon', 'square', 'triangle', 'rounded-square'] as const;

/* --------------------------------------------------------------------------
   BUILD AVATAR SVG
   ----------------------------------------------------------------------- */
function buildAvatarSvg(shape: Avatar['shape'], iconName: IconName, colors: typeof palette[0]): string {
  const shapeSvg = shapes[shape](colors.bg, colors.accent);
  const iconSvg = icons[iconName];
  const iconColor = colors.icon;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" role="img" aria-label="${iconName} avatar">
      ${shapeSvg}
      <g transform="translate(50, 50) scale(1.4) translate(-12, -12)">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          ${iconSvg}
        </svg>
      </g>
    </svg>
  `.trim();
}

/* --------------------------------------------------------------------------
   GENERATE ALL 20 AVATARS
   ----------------------------------------------------------------------- */
export const AVATARS: Avatar[] = iconNames.map((iconName, index) => {
  const shape = shapeCycle[index % shapeCycle.length];
  const colors = palette[index];
  const svg = buildAvatarSvg(shape, iconName, colors);

  return {
    id: `avatar-${index + 1}`,
    name: `${iconName.charAt(0).toUpperCase() + iconName.slice(1)} ${shape}`,
    svg,
    shape,
    bgColor: colors.bg,
    iconColor: colors.icon,
    accentColor: colors.accent
  };
});

/* --------------------------------------------------------------------------
   HELPER FUNCTIONS
   ----------------------------------------------------------------------- */
export function getAvatarById(id: string): Avatar | undefined {
  return AVATARS.find(a => a.id === id);
}

export function getRandomAvatar(): Avatar {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}

export function getAvatarInitials(nickname: string): string {
  return nickname
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/* --------------------------------------------------------------------------
   AVATAR CSS (for inline usage)
   ----------------------------------------------------------------------- */
export const avatarStyles = `
  .avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background: var(--color-navy-200);
  }
  .avatar img, .avatar svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .avatar-xs { width: var(--avatar-size-xs); height: var(--avatar-size-xs); }
  .avatar-sm { width: var(--avatar-size-sm); height: var(--avatar-size-sm); }
  .avatar-md { width: var(--avatar-size-md); height: var(--avatar-size-md); }
  .avatar-lg { width: var(--avatar-size-lg); height: var(--avatar-size-lg); }
  .avatar-xl { width: var(--avatar-size-xl); height: var(--avatar-size-xl); }
  .avatar-2xl { width: var(--avatar-size-2xl); height: var(--avatar-size-2xl); }
  .avatar-fallback {
    font-family: var(--font-heading);
    font-weight: var(--font-bold);
    color: var(--color-text-inverse);
    background: var(--color-navy-700);
  }
`;