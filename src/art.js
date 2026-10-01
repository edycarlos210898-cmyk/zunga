// Arte de A Zunga: tudo desenhado em SVG, num só estilo.
// Contorno castanho-escuro, cores quentes, padrões de pano (samakaka).
// Os símbolos fixos (produtos, dinheiro, ícones, padrões) vivem num sprite instalado uma vez;
// personagens, bacias, banca e cenários são gerados como texto SVG.

export const INK = '#3b2416';

const st = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Paleta das personagens ----------

const SKINS = ['#4a2e1f', '#5a3825', '#6b4430', '#7a4e33', '#8d5a3b', '#9c6644'];
const SHIRTS = ['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#ffc233', '#8e5bd0', '#06a77d', '#ef476f', '#f1faee', '#1d3557', '#ff7b00', '#3a86ff'];
const PANTS = ['#1d3557', '#3d405b', '#264653', '#6c584c', '#2b2d42', '#5c677d'];
const SHOES = ['#2b2d42', '#6b4a35', '#e9ecef', '#c1121f', '#1b1311'];
const WRAPS = ['wax-red', 'wax-teal', 'wax-gold', 'wax-purple', 'wax-pink'];
const BAGS = ['#6b4a35', '#c2491d', '#1d3557', '#2a9d6f'];

export const BOWL_COLORS = [
  ['#2f80ed', '#1c5bb3', '#8fbcff'],
  ['#e63946', '#a4161a', '#ff98a0'],
  ['#2a9d6f', '#1b6e4c', '#86dcb6'],
  ['#ff9f1c', '#c76b00', '#ffd08a'],
  ['#8e5bd0', '#5e3a96', '#c9adf2'],
];

export function makeLook(rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  const female = rng() < 0.55;
  const hair = female ? pick(['wrap', 'braids', 'afro', 'bun', 'wrap']) : pick(['short', 'bald', 'cap', 'short', 'afro']);
  return {
    skin: pick(SKINS),
    shirt: pick(SHIRTS),
    pants: pick(PANTS),
    shoes: pick(SHOES),
    hair,
    hairColor: rng() < 0.12 ? '#8d8d8d' : '#1b1311',
    wrap: pick(WRAPS),
    cap: pick(SHIRTS),
    skirt: female && rng() < 0.6 ? pick(WRAPS) : null,
    bag: rng() < 0.35 ? pick(['bag', 'backpack']) : null,
    bagColor: pick(BAGS),
    glasses: rng() < 0.12,
    earrings: female && rng() < 0.6,
  };
}

export const SELLER_LOOK = {
  skin: '#5a3825', shirt: '#ffc233', pants: '#1d3557', shoes: '#c1121f', hair: 'wrap', hairColor: '#1b1311',
  wrap: 'wax-red', cap: '#e63946', skirt: 'wax-red', bag: null, bagColor: '#6b4a35', glasses: false, earrings: true,
};

export const STAFF_LOOKS = {
  rosa: {
    skin: '#7a4e33', shirt: '#ef476f', pants: '#1d3557', shoes: '#f1faee', hair: 'wrap', hairColor: '#1b1311',
    wrap: 'wax-teal', cap: '#ef476f', skirt: 'wax-teal', bag: null, bagColor: '#6b4a35', glasses: false, earrings: true,
  },
  teresa: {
    skin: '#4a2e1f', shirt: '#8e5bd0', pants: '#1d3557', shoes: '#6b4a35', hair: 'wrap', hairColor: '#8d8d8d',
    wrap: 'wax-gold', cap: '#8e5bd0', skirt: 'wax-purple', bag: null, bagColor: '#6b4a35', glasses: true, earrings: true,
  },
};

// ---------- Sprite: padrões, produtos, dinheiro e ícones ----------

const PATTERNS = `
<pattern id="wax-red" width="12" height="12" patternUnits="userSpaceOnUse">
  <rect width="12" height="12" fill="#c8102e"/>
  <path d="M0 9.5 L3 6.5 L6 9.5 L9 6.5 L12 9.5" fill="none" stroke="#1b1311" stroke-width="1.7"/>
  <path d="M6 0.6 L8.4 3 L6 5.4 L3.6 3 Z" fill="#ffc233"/>
</pattern>
<pattern id="wax-teal" width="12" height="12" patternUnits="userSpaceOnUse">
  <rect width="12" height="12" fill="#13897f"/>
  <circle cx="6" cy="6" r="3.2" fill="none" stroke="#fff3d6" stroke-width="1.4"/>
  <circle cx="6" cy="6" r="1.1" fill="#ff9f1c"/>
  <circle cx="0" cy="0" r="1.3" fill="#ff9f1c"/><circle cx="12" cy="0" r="1.3" fill="#ff9f1c"/>
  <circle cx="0" cy="12" r="1.3" fill="#ff9f1c"/><circle cx="12" cy="12" r="1.3" fill="#ff9f1c"/>
</pattern>
<pattern id="wax-gold" width="14" height="14" patternUnits="userSpaceOnUse">
  <rect width="14" height="14" fill="#f2a900"/>
  <path d="M0 7 Q3.5 2 7 7 T14 7" fill="none" stroke="#7a2e12" stroke-width="1.7"/>
  <circle cx="3.5" cy="11.5" r="1.4" fill="#1d3557"/><circle cx="10.5" cy="2.5" r="1.4" fill="#1d3557"/>
</pattern>
<pattern id="wax-purple" width="12" height="12" patternUnits="userSpaceOnUse">
  <rect width="12" height="12" fill="#6a3fa0"/>
  <path d="M0 3 L3 0.5 L6 3 L9 0.5 L12 3 M0 9 L3 6.5 L6 9 L9 6.5 L12 9" fill="none" stroke="#ffc233" stroke-width="1.4"/>
</pattern>
<pattern id="wax-pink" width="14" height="14" patternUnits="userSpaceOnUse">
  <rect width="14" height="14" fill="#ef476f"/>
  <path d="M7 2 Q11 7 7 12 Q3 7 7 2 Z" fill="#fff3d6"/>
  <circle cx="0" cy="7" r="1.5" fill="#ffc233"/><circle cx="14" cy="7" r="1.5" fill="#ffc233"/>
</pattern>
<pattern id="zinc" width="7" height="10" patternUnits="userSpaceOnUse">
  <rect width="7" height="10" fill="#aab5bd"/><rect width="2.4" height="10" fill="#8794a0"/><rect x="4" width="1.2" height="10" fill="#d4dde3"/>
</pattern>
<pattern id="zinc-rust" width="7" height="10" patternUnits="userSpaceOnUse">
  <rect width="7" height="10" fill="#bf8152"/><rect width="2.4" height="10" fill="#9a5f35"/><rect x="4" width="1.2" height="10" fill="#dca97a"/>
</pattern>
<pattern id="awning" width="24" height="10" patternUnits="userSpaceOnUse">
  <rect width="12" height="10" fill="#e63946"/><rect x="12" width="12" height="10" fill="#fff8ea"/>
</pattern>
<pattern id="umbrella" width="40" height="10" patternUnits="userSpaceOnUse">
  <rect width="10" height="10" fill="#e63946"/><rect x="10" width="10" height="10" fill="#ffc233"/>
  <rect x="20" width="10" height="10" fill="#2a9d6f"/><rect x="30" width="10" height="10" fill="#2f80ed"/>
</pattern>
<pattern id="wood" width="60" height="9" patternUnits="userSpaceOnUse">
  <rect width="60" height="9" fill="#b9773f"/>
  <path d="M0 3 Q15 1 30 3 T60 3" fill="none" stroke="#9a5f2f" stroke-width="1"/>
  <rect y="8" width="60" height="1" fill="#7d4a25"/>
</pattern>
<pattern id="grille" width="6" height="6" patternUnits="userSpaceOnUse">
  <rect width="6" height="6" fill="#33506e"/><rect width="1.4" height="6" fill="#1f3349"/>
</pattern>
<radialGradient id="glow">
  <stop offset="0" stop-color="#ffe7a0" stop-opacity=".95"/>
  <stop offset=".45" stop-color="#ffcf5c" stop-opacity=".45"/>
  <stop offset="1" stop-color="#ffb000" stop-opacity="0"/>
</radialGradient>
<radialGradient id="sunglow">
  <stop offset=".35" stop-color="#fff3c4" stop-opacity=".9"/>
  <stop offset="1" stop-color="#fff3c4" stop-opacity="0"/>
</radialGradient>`;

const PRODUCTS_SVG = `
<symbol id="p-banana" viewBox="0 0 64 64">
  <g ${st(2.6)}>
    <path d="M27 13 C 15 22, 12 41, 21 53 C 24 57, 29 56, 28 52 C 22 42, 24 27, 32 16 Z" fill="#f2c12e"/>
    <path d="M29 13 C 25 29, 31 46, 47 54 C 51 56, 54 52, 50 49 C 37 42, 33 29, 34 15 Z" fill="#ffd84d"/>
    <path d="M31 12 C 35 26, 45 35, 58 37 C 62 37, 62 32, 58 31 C 47 29, 41 21, 36 12 Z" fill="#ffe36b"/>
    <path d="M26 14 L 28 5 L 35 5.5 L 35 14 Z" fill="#7d9a3a"/>
  </g>
  <g fill="none" stroke="#fff6c2" stroke-width="2.4" stroke-linecap="round">
    <path d="M19 31 C 18 39, 19 45, 22 49"/><path d="M33 31 C 35 39, 40 45, 46 49"/><path d="M40 22 C 44 27, 49 30, 55 32"/>
  </g>
  <g fill="#5a3b1a"><circle cx="23.5" cy="54.5" r="2"/><circle cx="51" cy="51.5" r="2"/><circle cx="60" cy="34.5" r="2"/></g>
</symbol>
<symbol id="p-laranja" viewBox="0 0 64 64">
  <clipPath id="cl-laranja"><circle cx="32" cy="37" r="21"/></clipPath>
  <circle cx="32" cy="37" r="21" fill="#e8730a"/>
  <circle cx="29" cy="34" r="20" fill="#ff9f1c" clip-path="url(#cl-laranja)"/>
  <g fill="#f08a12"><circle cx="38" cy="30" r="1.1"/><circle cx="27" cy="43" r="1.1"/><circle cx="40" cy="44" r="1.1"/><circle cx="22" cy="34" r="1.1"/><circle cx="33" cy="49" r="1.1"/></g>
  <ellipse cx="23" cy="29" rx="6.5" ry="3.6" transform="rotate(-35 23 29)" fill="#ffd08a"/>
  <circle cx="32" cy="37" r="21" fill="none" ${st(2.6)}/>
  <path d="M32 17 C 35 8, 46 5, 51 9 C 47 16, 39 18, 32 17 Z" fill="#3bb273" ${st(2.2)}/>
  <path d="M34 15.5 L 46 10" stroke="#25804f" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M31 17 L 30 11" ${st(2.6)}/>
</symbol>
<symbol id="p-tomate" viewBox="0 0 64 64">
  <clipPath id="cl-tomate"><path d="M32 20 C 45 18, 57 25, 57 38 C 57 51, 46 58, 32 58 C 18 58, 7 51, 7 38 C 7 25, 19 18, 32 20 Z"/></clipPath>
  <path d="M32 20 C 45 18, 57 25, 57 38 C 57 51, 46 58, 32 58 C 18 58, 7 51, 7 38 C 7 25, 19 18, 32 20 Z" fill="#b5121f"/>
  <ellipse cx="29" cy="35" rx="25" ry="19" fill="#e63946" clip-path="url(#cl-tomate)"/>
  <ellipse cx="19" cy="31" rx="6" ry="3.5" transform="rotate(-30 19 31)" fill="#ff99a1"/>
  <path d="M32 20 C 45 18, 57 25, 57 38 C 57 51, 46 58, 32 58 C 18 58, 7 51, 7 38 C 7 25, 19 18, 32 20 Z" fill="none" ${st(2.6)}/>
  <path d="M32 23 L 36 14 L 38 22 L 47 20 L 40 27 L 32 25.5 L 24 27 L 17 20 L 26 22 L 28 14 Z" fill="#2a9d6f" ${st(2)}/>
  <path d="M32 21 L 33 13" ${st(2.6)}/>
</symbol>
<symbol id="p-ginguba" viewBox="0 0 64 64">
  <defs><g id="peanut-shell">
    <path d="M0 -17 C 8 -17, 10 -9, 6 -3 C 4 0, 4 2, 6 6 C 10 12, 7 19, 0 19 C -7 19, -10 12, -6 6 C -4 2, -4 0, -6 -3 C -10 -9, -8 -17, 0 -17 Z" fill="#e8bd7d" ${st(2.4)}/>
    <g stroke="#c9945a" stroke-width="1.4" stroke-linecap="round" fill="none">
      <path d="M-3 -11 L 3 -7 M-4 -5 L 2 -11 M-3 9 L 3 13 M-4 14 L 3 8 M-1 -14 L 1 -13"/>
    </g>
  </g></defs>
  <use href="#peanut-shell" transform="translate(23 33) rotate(-28)"/>
  <use href="#peanut-shell" transform="translate(42 31) rotate(22)"/>
  <g ${st(1.8)}>
    <ellipse cx="22" cy="54" rx="5" ry="3.6" fill="#b5523b"/>
    <ellipse cx="33" cy="56" rx="5" ry="3.6" fill="#a4442f"/>
    <ellipse cx="44" cy="54" rx="5" ry="3.6" fill="#b5523b"/>
  </g>
  <g fill="#e07a5f" opacity=".7"><circle cx="20.5" cy="53" r="1.2"/><circle cx="31.5" cy="55" r="1.2"/><circle cx="42.5" cy="53" r="1.2"/></g>
</symbol>
<symbol id="p-abacate" viewBox="0 0 64 64">
  <path d="M32 5 C 41 5, 45 15, 47 23 C 53 31, 56 42, 51 50 C 46 59, 18 59, 13 50 C 8 42, 11 31, 17 23 C 19 15, 23 5, 32 5 Z" fill="#2f6b2f" ${st(2.6)}/>
  <path d="M32 10 C 38.5 10, 41.5 18, 42.5 25 C 47.5 32, 49.5 41, 46 47.5 C 42 54, 22 54, 18 47.5 C 14.5 41, 16.5 32, 21.5 25 C 22.5 18, 25.5 10, 32 10 Z" fill="#dcec92" stroke="#a7c957" stroke-width="3"/>
  <circle cx="32" cy="39" r="8.5" fill="#8b5a2b" ${st(2.2)}/>
  <ellipse cx="29" cy="36" rx="2.6" ry="1.8" fill="#b98250"/>
</symbol>`;

const MONEY_SVG = `
<symbol id="kz-coin" viewBox="0 0 40 40">
  <circle cx="20" cy="20" r="17" fill="#e09b00" ${st(2.4)}/>
  <circle cx="19" cy="19" r="14.5" fill="#ffc233"/>
  <circle cx="19" cy="19" r="11" fill="none" stroke="#e09b00" stroke-width="1.8"/>
  <text x="19" y="23.6" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="12.5" fill="#a86400">Kz</text>
  <path d="M9 14 A12 12 0 0 1 16 8" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/>
</symbol>
<symbol id="kz-note" viewBox="0 0 64 36">
  <rect x="2" y="2" width="60" height="32" rx="4" fill="#3f9d6b" ${st(2.4)}/>
  <rect x="6" y="6" width="52" height="24" rx="2" fill="#57b886" stroke="#2c7a51" stroke-width="1.4"/>
  <circle cx="20" cy="18" r="8" fill="#e8f5e4" stroke="#2c7a51" stroke-width="1.4"/>
  <text x="20" y="21.6" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="9.5" fill="#2c7a51">Kz</text>
  <path d="M33 12 H52 M33 17 H48 M33 22 H52" stroke="#e8f5e4" stroke-width="2" stroke-linecap="round"/>
</symbol>
<symbol id="kz-note-2" viewBox="0 0 64 36">
  <rect x="2" y="2" width="60" height="32" rx="4" fill="#7a4fc0" ${st(2.4)}/>
  <rect x="6" y="6" width="52" height="24" rx="2" fill="#9670d6" stroke="#5a3896" stroke-width="1.4"/>
  <circle cx="44" cy="18" r="8" fill="#f1e9ff" stroke="#5a3896" stroke-width="1.4"/>
  <text x="44" y="21.6" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="9.5" fill="#5a3896">Kz</text>
  <path d="M12 12 H31 M12 17 H27 M12 22 H31" stroke="#f1e9ff" stroke-width="2" stroke-linecap="round"/>
</symbol>`;

const ICONS_SVG = `
<symbol id="i-money" viewBox="0 0 40 32">
  <g transform="rotate(-10 20 16)"><use href="#kz-note-2" x="4" y="2" width="32" height="18"/></g>
  <use href="#kz-note" x="2" y="8" width="32" height="18"/>
  <use href="#kz-coin" x="22" y="12" width="18" height="18"/>
</symbol>
<symbol id="i-star" viewBox="0 0 32 32">
  <path d="M16 3 L20 11.5 L29 12.6 L22.4 18.8 L24.2 27.8 L16 23.3 L7.8 27.8 L9.6 18.8 L3 12.6 L12 11.5 Z" fill="#ffc233" ${st(2.2)}/>
  <path d="M11.5 14 L14 13.6" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/>
</symbol>
<symbol id="i-sun" viewBox="0 0 32 32">
  <g stroke="#ffb000" stroke-width="3" stroke-linecap="round">
    <path d="M16 2.5 V6 M16 26 V29.5 M2.5 16 H6 M26 16 H29.5 M6.5 6.5 L9 9 M23 23 L25.5 25.5 M6.5 25.5 L9 23 M23 9 L25.5 6.5"/>
  </g>
  <circle cx="16" cy="16" r="7.5" fill="#ffc233" ${st(2.2)}/>
</symbol>
<symbol id="i-moon" viewBox="0 0 32 32">
  <path d="M19 4 A12 12 0 1 0 28 21 A9.5 9.5 0 1 1 19 4 Z" fill="#ffe8a3" ${st(2.2)}/>
  <circle cx="12" cy="17" r="1.6" fill="#e9cf7a"/><circle cx="15" cy="23" r="1.1" fill="#e9cf7a"/>
</symbol>
<symbol id="i-rain" viewBox="0 0 32 32">
  <path d="M9 19 A5 5 0 0 1 8.5 9.2 A7 7 0 0 1 22 8 A5.5 5.5 0 0 1 24 19 Z" fill="#dfe8f2" ${st(2.2)}/>
  <g stroke="#2f80ed" stroke-width="2.4" stroke-linecap="round"><path d="M11 23 L9.5 27 M17 23 L15.5 27 M23 23 L21.5 27"/></g>
</symbol>
<symbol id="i-hot" viewBox="0 0 32 32">
  <g stroke="#ff7b00" stroke-width="3" stroke-linecap="round">
    <path d="M16 2.5 V6 M2.5 16 H6 M26 16 H29.5 M6.5 6.5 L9 9 M23 9 L25.5 6.5"/>
  </g>
  <circle cx="16" cy="17" r="8.5" fill="#ff9f1c" ${st(2.2)}/>
  <path d="M10 28 Q13 25 16 28 T22 28" fill="none" stroke="#e63946" stroke-width="2.4" stroke-linecap="round"/>
</symbol>
<symbol id="i-bag" viewBox="0 0 32 32">
  <path d="M11 9 L9 5 L14 6.5 L16 4 L18 6.5 L23 5 L21 9 Z" fill="#c9965a" ${st(2)}/>
  <path d="M11 9 H21 C 28 13, 29 27, 22 28.5 H10 C 3 27, 4 13, 11 9 Z" fill="#e3b778" ${st(2.2)}/>
  <text x="16" y="23" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="9" fill="#7a4b1c">Kz</text>
</symbol>
<symbol id="i-basket" viewBox="0 0 32 32">
  <circle cx="12" cy="11" r="5" fill="#ff9f1c" ${st(2)}/>
  <path d="M15 12 C 17 6, 22 4, 27 6 C 25 7, 21 9, 19 13 Z" fill="#ffd84d" ${st(2)}/>
  <path d="M3 15 Q 5 27 11 28 H21 Q 27 27 29 15 Z" fill="#2f80ed" ${st(2.2)}/>
  <ellipse cx="16" cy="15" rx="13" ry="3.4" fill="#8fbcff" ${st(2.2)}/>
</symbol>
<symbol id="i-people" viewBox="0 0 32 32">
  <circle cx="21" cy="10" r="4.6" fill="#7a4e33" ${st(2)}/>
  <path d="M13 26 C 13 19, 16 16, 21 16 C 26 16, 29 19, 29 26 Z" fill="#2a9d6f" ${st(2)}/>
  <circle cx="11.5" cy="12" r="5.2" fill="#5a3825" ${st(2)}/>
  <path d="M8 9 C 8 5, 15 5, 15 9 C 13 7.5, 10 7.5, 8 9 Z" fill="url(#wax-red)" ${st(1.6)}/>
  <path d="M2.5 28.5 C 2.5 21, 6 18.5, 11.5 18.5 C 17 18.5, 20.5 21, 20.5 28.5 Z" fill="#ffc233" ${st(2)}/>
</symbol>
<symbol id="i-hammer" viewBox="0 0 32 32">
  <path d="M14 13 L 25 27 Q 26.5 29 28.5 27.5 Q 30 26 28 24.5 L 17 10.5 Z" fill="#b9773f" ${st(2.2)}/>
  <path d="M5 11 L 13 3.5 Q 16 3 18 5 L 21 8 L 17.5 11.5 L 15.5 10 L 10.5 15.5 Q 8 16 6 14 Z" fill="#8a9aa6" ${st(2.2)}/>
  <path d="M8 11.5 L 13.5 6" stroke="#d4dde3" stroke-width="1.8" stroke-linecap="round"/>
</symbol>
<symbol id="i-clipboard" viewBox="0 0 32 32">
  <rect x="5" y="5" width="22" height="25" rx="3" fill="#b9773f" ${st(2.2)}/>
  <rect x="8.5" y="9" width="15" height="18" rx="1.5" fill="#fff8ea" stroke="#7d4a25" stroke-width="1.4"/>
  <rect x="11" y="2.5" width="10" height="6" rx="2" fill="#8a9aa6" ${st(2)}/>
  <path d="M11 15 L13 17 L16.5 13 M11 22 L13 24 L16.5 20" fill="none" stroke="#2a9d6f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18.5 15.5 H21.5 M18.5 22.5 H21.5" stroke="#c9b48d" stroke-width="2" stroke-linecap="round"/>
</symbol>
<symbol id="i-megaphone" viewBox="0 0 32 32">
  <path d="M6 13 L 20 6 V 26 L 6 19 Z" fill="#ffc233" ${st(2.2)}/>
  <rect x="2.5" y="12" width="5" height="8" rx="1.5" fill="#e63946" ${st(2.2)}/>
  <path d="M8 19.5 L 10 26.5 H 14 L 12.5 21" fill="#e63946" ${st(2)}/>
  <path d="M20 6 Q 24 16 20 26" fill="#fff8ea" ${st(2.2)}/>
  <g stroke="#fff8ea" stroke-width="2.4" stroke-linecap="round"><path d="M25 10 L 28 8 M26 16 H 29.5 M25 22 L 28 24"/></g>
</symbol>
<symbol id="i-lock" viewBox="0 0 32 32">
  <path d="M10 14 V10 A6 6 0 0 1 22 10 V14" fill="none" ${st(3)}/>
  <rect x="6.5" y="13.5" width="19" height="15" rx="3" fill="#ffc233" ${st(2.2)}/>
  <circle cx="16" cy="20" r="2.2" fill="${INK}"/><path d="M16 21 V24.5" ${st(2.2)}/>
</symbol>
<symbol id="i-check" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="12.5" fill="#2a9d6f" ${st(2.2)}/>
  <path d="M10 16.5 L14 20.5 L22 11.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>
<symbol id="i-truck" viewBox="0 0 40 32">
  <path d="M3 22 V10 Q3 6 7 6 H28 Q31 6 33 9 L37 15 V22 Z" fill="#f1f5f9" ${st(2.2)}/>
  <path d="M3 16 H37 V22 H3 Z" fill="#2b6cb0" ${st(2.2)}/>
  <path d="M27 9 H31 L34.5 14 H27 Z" fill="#2d3748"/>
  <rect x="7" y="9" width="6" height="5" rx="1" fill="#2d3748"/><rect x="16" y="9" width="7" height="5" rx="1" fill="#2d3748"/>
  <circle cx="11" cy="23" r="4" fill="#2b2d42" ${st(2)}/><circle cx="30" cy="23" r="4" fill="#2b2d42" ${st(2)}/>
  <circle cx="11" cy="23" r="1.4" fill="#cbd5e1"/><circle cx="30" cy="23" r="1.4" fill="#cbd5e1"/>
</symbol>
<symbol id="i-trash" viewBox="0 0 32 32">
  <path d="M8 10 L10 28 H22 L24 10 Z" fill="#8a9aa6" ${st(2.2)}/>
  <rect x="5.5" y="7" width="21" height="4" rx="2" fill="#aab5bd" ${st(2.2)}/>
  <path d="M13 4 H19" ${st(2.6)}/>
  <path d="M13 14 L13.5 24 M19 14 L18.5 24" stroke="#5f6b75" stroke-width="2" stroke-linecap="round"/>
</symbol>
<symbol id="i-up" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="12.5" fill="#2a9d6f" ${st(2.2)}/>
  <path d="M16 23 V10 M10.5 15 L16 9.5 L21.5 15" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>
<symbol id="i-gear" viewBox="0 0 32 32">
  <path d="M14 3 H18 L18.8 7 L22 8.4 L25.4 6 L28 8.6 L25.6 12 L27 15.2 L31 16 V18 L27 18.8 L25.6 22 L28 25.4 L25.4 28 L22 25.6 L18.8 27 L18 31 H14 L13.2 27 L10 25.6 L6.6 28 L4 25.4 L6.4 22 L5 18.8 L1 18 V16 L5 15.2 L6.4 12 L4 8.6 L6.6 6 L10 8.4 L13.2 7 Z" transform="translate(0 -1)" fill="#fff8ea" ${st(2)}/>
  <circle cx="16" cy="16" r="4.5" fill="#c2491d" ${st(2)}/>
</symbol>
<symbol id="i-close" viewBox="0 0 32 32">
  <path d="M9 9 L23 23 M23 9 L9 23" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
</symbol>
<symbol id="i-warn" viewBox="0 0 32 32">
  <path d="M16 4 L29 27 H3 Z" fill="#ffc233" ${st(2.2)}/>
  <path d="M16 12 V19" ${st(3)}/><circle cx="16" cy="23" r="1.8" fill="${INK}"/>
</symbol>
<symbol id="i-clock" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="12.5" fill="#fff8ea" ${st(2.2)}/>
  <path d="M16 9 V16 L21 19" fill="none" ${st(2.6)}/>
</symbol>
<symbol id="i-hourglass" viewBox="0 0 32 32">
  <path d="M8 4 H24 M8 28 H24" ${st(2.8)}/>
  <path d="M10 4 C 10 12, 15 13, 15 16 C 15 19, 10 20, 10 28 H22 C 22 20, 17 19, 17 16 C 17 13, 22 12, 22 4 Z" fill="#dff1fb" ${st(2.2)}/>
  <path d="M12 26 Q16 20 20 26 Z M13.5 8 H18.5 Q16 12 13.5 8 Z" fill="#f2a900"/>
</symbol>
<symbol id="i-fire" viewBox="0 0 32 32">
  <path d="M16 2.5 C 18 9, 26 11, 25 20 C 24.5 26, 20.5 29.5, 16 29.5 C 11.5 29.5, 7 26, 7 20 C 7 15, 10 13, 11 9 C 13 12, 14 13, 15.5 13.5 C 15.5 9, 15 6, 16 2.5 Z" fill="#ff7b00" ${st(2.2)}/>
  <path d="M16 15 C 17.5 19, 21 20, 20.5 24 C 20 27, 18 28, 16 28 C 13.5 28, 11.5 26, 11.8 23.5 C 12 21, 14 20, 16 15 Z" fill="#ffc233"/>
</symbol>
<symbol id="i-swap" viewBox="0 0 32 32">
  <path d="M7 13 A9.5 9.5 0 0 1 24.5 10 M25 19 A9.5 9.5 0 0 1 7.5 22" fill="none" ${st(2.8)}/>
  <path d="M24.5 4.5 V10.5 H18.5 M7.5 27.5 V21.5 H13.5" fill="none" ${st(2.8)}/>
</symbol>
<symbol id="i-tag" viewBox="0 0 32 32">
  <path d="M4 15 V5.5 Q4 4 5.5 4 H15 L28 17 L17 28 Z" fill="#ffc233" ${st(2.2)}/>
  <circle cx="10" cy="10" r="2.4" fill="#fff8ea" ${st(1.8)}/>
</symbol>
<symbol id="i-sleep" viewBox="0 0 32 32">
  <path d="M5 8 H13 L5 17 H13 M17 15 H24 L17 23 H24" fill="none" ${st(2.6)}/>
</symbol>
<symbol id="i-home" viewBox="0 0 32 32">
  <path d="M5 15 L16 6 L27 15 V27 H5 Z" fill="#f2c14e" ${st(2.2)}/>
  <path d="M2.5 16 L16 4.5 L29.5 16" fill="none" stroke="#8794a0" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M2.5 16 L16 4.5 L29.5 16" fill="none" ${st(1.2)}/>
  <rect x="13" y="18" width="6" height="9" fill="#2a9d6f" ${st(2)}/>
</symbol>
<symbol id="i-bread" viewBox="0 0 32 32">
  <path d="M5 21 C 2 15, 10 6, 20 6 C 28 6, 31 12, 27 19 C 24 25, 9 28, 5 21 Z" fill="#e3a35a" ${st(2.2)}/>
  <path d="M11 12 L14 17 M16 9.5 L19 14.5 M21 8.5 L24 13" stroke="#fff1d6" stroke-width="2.4" stroke-linecap="round"/>
</symbol>
<symbol id="i-pin" viewBox="0 0 32 32">
  <path d="M16 29 C 16 29, 6 18.5, 6 12 A10 10 0 0 1 26 12 C 26 18.5, 16 29, 16 29 Z" fill="#e63946" ${st(2.2)}/>
  <circle cx="16" cy="12" r="3.8" fill="#fff8ea" ${st(1.8)}/>
</symbol>
<symbol id="i-store" viewBox="0 0 32 32">
  <rect x="5" y="13" width="22" height="15" fill="#fff8ea" ${st(2.2)}/>
  <path d="M3 8 L6 4 H26 L29 8 V12 Q26 15 23 12 Q19.5 15 16 12 Q12.5 15 9 12 Q6 15 3 12 Z" fill="url(#awning)" ${st(2.2)}/>
  <rect x="13" y="19" width="6" height="9" fill="#2f80ed" ${st(2)}/>
</symbol>`;

export function installSprite(doc = document) {
  if (doc.getElementById('zunga-sprite')) return;
  const holder = doc.createElement('div');
  holder.innerHTML = `<svg id="zunga-sprite" xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>${PATTERNS}</defs>${PRODUCTS_SVG}${MONEY_SVG}${ICONS_SVG}</svg>`;
  doc.body.prepend(holder.firstElementChild);
}

export function icon(name, cls = '') {
  const wide = name === 'money' || name === 'truck';
  return `<svg class="ico ${wide ? 'wide ' : ''}${cls}" viewBox="0 0 ${name === 'money' || name === 'truck' ? '40 32' : '32 32'}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

export function productIcon(pid, cls = '') {
  return `<svg class="pico ${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#p-${pid}"/></svg>`;
}

export function coin(cls = '') {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true"><use href="#kz-coin"/></svg>`;
}

export function note(cls = '', purple = false) {
  return `<svg class="${cls}" viewBox="0 0 64 36" aria-hidden="true"><use href="#kz-note${purple ? '-2' : ''}"/></svg>`;
}

// ---------- Personagens ----------

function hairBack(L, view) {
  const wrap = `url(#${L.wrap})`;
  switch (L.hair) {
    case 'afro':
      return `<circle cx="32" cy="27" r="19.5" fill="${L.hairColor}" ${st()}/>`;
    case 'wrap':
      return `<path d="M27 17 C 18 2, 31 0, 33 15 Z" fill="${wrap}" ${st(2.2)}/><path d="M31 15 C 35 0, 49 5, 38 17 Z" fill="${wrap}" ${st(2.2)}/>`;
    case 'bun':
      return `<circle cx="${view === 'front' ? 32 : 24}" cy="14" r="7.5" fill="${L.hairColor}" ${st()}/>`;
    case 'braids': {
      const x = view === 'front' ? 17 : 18;
      return `<path d="M${x} 30 Q ${x - 3} 44 ${x - 2} 60" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M${x} 30 Q ${x - 3} 44 ${x - 2} 60" fill="none" stroke="${L.hairColor}" stroke-width="4" stroke-linecap="round"/>
        ${view === 'front' ? `<path d="M47 30 Q 50 44 49 60" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M47 30 Q 50 44 49 60" fill="none" stroke="${L.hairColor}" stroke-width="4" stroke-linecap="round"/>` : ''}`;
    }
    default:
      return '';
  }
}

function hairFront(L, view) {
  const wrap = `url(#${L.wrap})`;
  switch (L.hair) {
    case 'short':
    case 'bun':
    case 'braids':
      return view === 'front'
        ? `<path d="M16.5 31 C 15 14, 49 14, 47.5 31 C 44 24, 37 22, 32 22.5 C 27 22, 20 24, 16.5 31 Z" fill="${L.hairColor}" ${st(2.2)}/>`
        : `<path d="M17 32 C 15 15, 48 13, 47.5 28 C 44 22.5, 36 21, 30 22 C 24 23, 20 26, 17 32 Z" fill="${L.hairColor}" ${st(2.2)}/>`;
    case 'afro':
      return `<path d="M16 28 C 18 15, 46 13, 48 26 C 42 21, 23 21, 16 28 Z" fill="${L.hairColor}"/>`;
    case 'wrap':
      return `<path d="M15 33 C 11 9, 53 7, 49 31 C 45 24.5, 38 22, 32 22 C 25 22, 19 25, 15 33 Z" fill="${wrap}" ${st(2.2)}/>
        <path d="M17 28 C 24 23, 40 22, 47 27" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="2"/>`;
    case 'cap':
      return view === 'front'
        ? `<path d="M15.5 29 C 15 13, 49 13, 48.5 29 Z" fill="${L.cap}" ${st(2.2)}/><path d="M17 29 Q 32 33 47 29 Q 48 33 32 35 Q 16 33 17 29 Z" fill="${L.cap}" ${st(2)}/><circle cx="32" cy="15" r="1.8" fill="${INK}"/>`
        : `<path d="M16 29 C 15 13, 49 13, 48 29 Z" fill="${L.cap}" ${st(2.2)}/><path d="M42 27 Q 54 26 58 30.5 Q 51 32 41 31 Z" fill="${L.cap}" ${st(2)}/><circle cx="31" cy="15" r="1.8" fill="${INK}"/>`;
    case 'bald':
      return '<ellipse cx="27" cy="22" rx="5" ry="2.6" fill="#fff" opacity=".22"/>';
    default:
      return '';
  }
}

function faceFeatures(L, view, mood) {
  const ex = view === 'front' ? [27, 37] : [33, 41.5];
  const mx = view === 'front' ? 32 : 38.5;
  const eye = (x) => `<ellipse cx="${x}" cy="33.5" rx="1.9" ry="2.6" fill="${INK}"/><circle cx="${x + 0.6}" cy="32.6" r=".75" fill="#fff"/>`;
  const out = [eye(ex[0]), eye(ex[1])];
  if (mood === 'shout') {
    out.push(`<ellipse cx="${mx}" cy="41.5" rx="3.2" ry="3.8" fill="#6d1a1a" ${st(1.6)}/><ellipse cx="${mx}" cy="43.3" rx="1.8" ry="1.1" fill="#e5636b"/>`);
  } else if (mood === 'sad') {
    out.push(`<path d="M${mx - 3} 43 q3 -2.6 6 0" fill="none" ${st(1.8)}/>`);
  } else {
    out.push(`<path d="M${mx - 3.5} 40.5 q3.5 3.2 7 0" fill="none" ${st(1.8)}/>`);
  }
  if (view === 'front') {
    out.push(`<ellipse cx="22.5" cy="38.5" rx="2.8" ry="1.8" fill="#ff7f6e" opacity=".32"/><ellipse cx="41.5" cy="38.5" rx="2.8" ry="1.8" fill="#ff7f6e" opacity=".32"/>`);
  } else {
    out.push(`<ellipse cx="44" cy="38.5" rx="2.8" ry="1.8" fill="#ff7f6e" opacity=".32"/><path d="M46.5 34.5 q2.2 1.8 .2 3.8" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>`);
  }
  if (L.glasses) {
    out.push(`<g fill="#ffffff" fill-opacity=".25" ${st(1.6)}><circle cx="${ex[0]}" cy="33.5" r="4.3"/><circle cx="${ex[1]}" cy="33.5" r="4.3"/></g><path d="M${ex[0] + 4.3} 33 H${ex[1] - 4.3}" ${st(1.6)}/>`);
  }
  return out.join('');
}

function head(L, view, mood) {
  const ears = view === 'front' ? [17, 47] : [18.5];
  const earSvg = ears.map((x) => `<circle cx="${x}" cy="35" r="4.2" fill="${L.skin}" ${st(2.2)}/>${L.earrings ? `<circle cx="${x}" cy="40.5" r="2" fill="#ffc233" ${st(1.2)}/>` : ''}`).join('');
  return `${hairBack(L, view)}${earSvg}<circle cx="32" cy="32" r="16" fill="${L.skin}" ${st()}/>${faceFeatures(L, view, mood)}${hairFront(L, view)}`;
}

function arm(L, side, raised) {
  const x = side === 'l' ? 13 : 42;
  return `<g class="arm arm-${side}${raised ? ' raised' : ''}">
    <rect x="${x + 1}" y="52" width="8" height="30" rx="4" fill="${L.skin}" ${st(2.2)}/>
    <rect x="${x}" y="49.5" width="10" height="13" rx="5" fill="${L.shirt}" ${st(2.2)}/>
    <circle cx="${x + 5}" cy="82.5" r="4.6" fill="${L.skin}" ${st(2.2)}/>
  </g>`;
}

function leg(L, side) {
  const x = side === 'l' ? 21 : 33;
  const color = L.skirt ? L.skin : L.pants;
  return `<g class="leg leg-${side}">
    <rect x="${x}" y="82" width="10" height="38" rx="5" fill="${color}" ${st(2.2)}/>
    <rect x="${x - 1.5}" y="116.5" width="14.5" height="8" rx="4" fill="${L.shoes}" ${st(2.2)}/>
  </g>`;
}

// Personagem inteira, de pé. Coordenadas locais 64 × 128, pés em y≈125.
export function person(L, { view = 'side', mood = 'happy', raised = false } = {}) {
  const parts = ['<ellipse cx="32" cy="125" rx="17" ry="3.6" fill="#000" opacity=".18"/>', '<g class="bob">'];
  if (L.bag === 'backpack') parts.push(`<rect x="9" y="54" width="14" height="27" rx="5" fill="${L.bagColor}" ${st(2.2)}/>`);
  parts.push(arm(L, 'l', false));
  parts.push(leg(L, 'l'), leg(L, 'r'));
  parts.push(`<rect x="28" y="43" width="8" height="10" fill="${L.skin}" ${st(2.2)}/>`);
  if (L.skirt) {
    parts.push(`<path d="M19.5 60 Q19.5 50 27 49 L37 49 Q44.5 50 44.5 60 L44 82 Q32 84 20 82 Z" fill="${L.shirt}" ${st()}/>`);
    parts.push(`<path d="M19 77 L45 77 L48.5 110 Q32 114.5 15.5 110 Z" fill="url(#${L.skirt})" ${st()}/>`);
    parts.push(`<path d="M19.5 80 Q32 83 44.5 80" fill="none" ${st(1.6)}/>`);
  } else {
    parts.push(`<path d="M19.5 60 Q19.5 50 27 49 L37 49 Q44.5 50 44.5 60 L44.5 88 Q32 91 19.5 88 Z" fill="${L.shirt}" ${st()}/>`);
    parts.push(`<path d="M20 84.5 Q32 87 44 84.5" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1.6"/>`);
  }
  parts.push(`<path d="M28.5 49.5 L32 55 L35.5 49.5" fill="none" ${st(1.6)}/>`);
  if (L.bag === 'bag') parts.push(`<path d="M26 50 L44 77" ${st(4.4)}/><path d="M26 50 L44 77" stroke="${L.bagColor}" stroke-width="2" stroke-linecap="round"/><rect x="38" y="72" width="14" height="13" rx="3" fill="${L.bagColor}" ${st(2.2)}/>`);
  if (L.bag === 'backpack') parts.push(`<path d="M24 50 L23 70 M40 50 L41 70" stroke="${L.bagColor}" stroke-width="3" stroke-linecap="round"/>`);
  parts.push(head(L, view, mood));
  parts.push(arm(L, 'r', raised));
  parts.push('</g>');
  return parts.join('');
}

// Cliente de costas, em primeiro plano (só cabeça e ombros). Coordenadas 140 × 150.
export function personBack(L) {
  const wrap = `url(#${L.wrap})`;
  const hc = L.hairColor;
  const parts = [];
  parts.push(`<path d="M8 152 L13 118 Q18 96 46 92 L94 92 Q122 96 127 118 L132 152 Z" fill="${L.shirt}" ${st(3)}/>`);
  parts.push(`<path d="M28 104 Q22 124 22 152 M112 104 Q118 124 118 152" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2.4"/>`);
  parts.push(`<path d="M96 93 Q122 96 127 118 L132 152 L112 152 Q114 120 96 93 Z" fill="#000" opacity=".1"/>`);
  if (L.bag === 'backpack') {
    parts.push(`<path d="M50 94 L48 108 M90 94 L92 108" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M50 94 L48 108 M90 94 L92 108" stroke="${L.bagColor}" stroke-width="4" stroke-linecap="round"/>`);
    parts.push(`<rect x="44" y="104" width="52" height="54" rx="12" fill="${L.bagColor}" ${st(3)}/><rect x="54" y="118" width="32" height="18" rx="6" fill="#000" opacity=".15"/><path d="M54 118 H86" ${st(2)}/>`);
  }
  if (L.bag === 'bag') parts.push(`<path d="M40 94 L100 152" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M40 94 L100 152" stroke="${L.bagColor}" stroke-width="4.5" stroke-linecap="round"/>`);
  parts.push(`<rect x="57" y="72" width="26" height="24" rx="5" fill="${L.skin}" ${st(3)}/>`);
  if (L.hair === 'afro') parts.push(`<circle cx="70" cy="46" r="39" fill="${hc}" ${st(3)}/>`);
  if (L.hair === 'wrap') parts.push(`<path d="M52 22 C 36 0, 60 -6, 68 18 Z" fill="${wrap}" ${st(3)}/><path d="M72 18 C 80 -6, 104 0, 88 22 Z" fill="${wrap}" ${st(3)}/>`);
  parts.push(`<circle cx="37" cy="58" r="8" fill="${L.skin}" ${st(3)}/><circle cx="103" cy="58" r="8" fill="${L.skin}" ${st(3)}/>`);
  if (L.earrings) parts.push(`<circle cx="37" cy="67.5" r="3.4" fill="#ffc233" ${st(1.8)}/><circle cx="103" cy="67.5" r="3.4" fill="#ffc233" ${st(1.8)}/>`);
  parts.push(`<circle cx="70" cy="54" r="33" fill="${L.skin}" ${st(3)}/>`);
  const tex = `<g fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="2" stroke-linecap="round"><path d="M52 34 q4 -3 8 0 M70 28 q4 -3 8 0 M84 40 q4 -3 8 0 M60 50 q4 -3 8 0 M78 56 q4 -3 8 0 M48 58 q4 -3 8 0"/></g>`;
  switch (L.hair) {
    case 'short':
    case 'braids':
    case 'bun':
      parts.push(`<path d="M37.5 56 C 35 18, 105 18, 102.5 56 C 101.5 64, 99 68, 94 71 C 84 66, 56 66, 46 71 C 41 68, 38.5 64, 37.5 56 Z" fill="${hc}" ${st(3)}/>`, tex);
      if (L.hair === 'bun') parts.push(`<circle cx="70" cy="22" r="13" fill="${hc}" ${st(3)}/>`);
      if (L.hair === 'braids') parts.push(`<g stroke="${INK}" stroke-width="12" stroke-linecap="round" fill="none"><path d="M60 68 Q57 96 61 120 M80 68 Q83 96 79 120"/></g><g stroke="${hc}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M60 68 Q57 96 61 120 M80 68 Q83 96 79 120"/></g><g fill="#ffc233" ${st(1.6)}><circle cx="61" cy="121" r="3.4"/><circle cx="79" cy="121" r="3.4"/></g>`);
      break;
    case 'afro':
      parts.push(`<path d="M38 60 C 28 6, 112 6, 102 60 C 96 70, 44 70, 38 60 Z" fill="${hc}"/>`, tex);
      break;
    case 'wrap':
      parts.push(`<path d="M35 60 C 28 12, 112 12, 105 60 C 94 70, 46 70, 35 60 Z" fill="${wrap}" ${st(3)}/><path d="M42 58 C 60 64, 80 64, 98 58" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3"/>`);
      break;
    case 'cap':
      parts.push(`<path d="M36 54 C 34 12, 106 12, 104 54 Z" fill="${L.cap}" ${st(3)}/><path d="M58 54 Q70 46 82 54" fill="#fff" fill-opacity=".25" ${st(2.4)}/><circle cx="70" cy="22" r="3" fill="${INK}"/>`);
      parts.push(`<path d="M40 56 C 46 66, 94 66, 100 56" fill="none" stroke="${hc}" stroke-width="5"/>`);
      break;
    default:
      parts.push('<ellipse cx="58" cy="34" rx="12" ry="6" fill="#fff" opacity=".2"/>');
  }
  return parts.join('');
}

// Cara para os balões de pedido e retratos.
export function avatar(L, { mood = 'happy', cls = '' } = {}) {
  return `<svg class="avatar ${cls}" viewBox="6 2 52 56" aria-hidden="true">
    <path d="M14 60 Q14 49 27 47 L37 47 Q50 49 50 60 Z" fill="${L.shirt}" ${st()}/>
    <rect x="28" y="42" width="8" height="8" fill="${L.skin}" ${st(2.2)}/>
    ${head(L, 'front', mood)}
  </svg>`;
}

// Retrato de meio corpo (equipa).
export function portrait(L, cls = '') {
  return `<svg class="portrait ${cls}" viewBox="0 0 64 92" aria-hidden="true">${person(L, { view: 'front' })}</svg>`;
}

// ---------- Bacias ----------

const PILE = [
  [30, 45, 30], [50, 47, 30], [70, 47, 30], [90, 45, 30],
  [40, 34, 30], [60, 36, 30], [80, 34, 30],
  [50, 24, 29], [70, 24, 29],
  [60, 14, 28],
];

// Bacia com mercadoria. viewBox 0 0 120 100. fill 0..1.
// Cachos de banana e ginguba são maiores: menos peças, mais legíveis.
const BIG_PILE = [[33, 45, 44], [60, 47, 46], [87, 45, 44], [46, 31, 42], [74, 31, 42]];
const PILE_SCALE = { abacate: 1.05 };
const PILES = { banana: BIG_PILE, ginguba: BIG_PILE };

export function bowlInner(pid, fill, ci = 0) {
  const [c, d, l] = BOWL_COLORS[ci % BOWL_COLORS.length];
  const pile = PILES[pid] ?? PILE;
  const n = pid && fill > 0 ? Math.max(1, Math.ceil(fill * pile.length)) : 0;
  const k = PILE_SCALE[pid] ?? 1;
  const goods = [];
  for (let i = 0; i < n; i++) {
    const [x, y, s0] = pile[i];
    const s = s0 * k;
    const r = pile === BIG_PILE ? ((i * 29) % 20) - 10 : ((i * 47) % 36) - 18;
    goods.push(`<use href="#p-${pid}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" transform="rotate(${r} ${x} ${y})"/>`);
  }
  return `
    <ellipse cx="60" cy="94" rx="48" ry="5.5" fill="#000" opacity=".2"/>
    <path d="M10 52 Q 16 88 34 92 L 86 92 Q 104 88 110 52 Z" fill="${c}" ${st(3)}/>
    <path d="M110 52 Q 104 88 86 92 L 80 92 Q 96 82 99 52 Z" fill="${d}" opacity=".55"/>
    <path d="M21 62 Q 25 79 36 85" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="52" rx="50" ry="12" fill="${d}" ${st(3)}/>
    ${goods.join('')}
    <path d="M10 52 A50 12 0 0 0 110 52 L104 52.5 A44 7.5 0 0 1 16 52.5 Z" fill="${c}" ${st(2.6)}/>
    <path d="M24 60.5 Q 40 64 56 64.4" fill="none" stroke="${l}" stroke-width="2.4" stroke-linecap="round"/>`;
}

export function bowl(pid, fill, ci = 0, cls = '') {
  return `<svg class="bowl ${cls}" viewBox="0 0 120 100" aria-hidden="true">${bowlInner(pid, fill, ci)}</svg>`;
}

// ---------- Banca (cena) ----------

const STALL_LAYOUT = [
  { bowls: [[200, 0.8]], y: 318 },
  { bowls: [[158, 0.72], [242, 0.72]], y: 318 },
  { bowls: [[138, 0.56], [200, 0.56], [262, 0.56]], y: 284, table: [104, 296] },
  { bowls: [[122, 0.5], [174, 0.5], [226, 0.5], [278, 0.5]], y: 284, table: [96, 304], umbrella: true },
  { bowls: [[112, 0.44], [156, 0.44], [200, 0.44], [244, 0.44], [288, 0.44]], y: 282, counter: true },
];

function placeBowl(cx, baseY, scale, inner) {
  const w = 120 * scale;
  const h = 100 * scale;
  return `<svg x="${cx - w / 2}" y="${baseY - h + 7 * scale}" width="${w}" height="${h}" viewBox="0 0 120 100" overflow="visible">${inner}</svg>`;
}

function placePerson(cx, feetY, scale, inner, cls = '') {
  return `<g class="${cls}" transform="translate(${cx - 32 * scale} ${feetY - 125 * scale}) scale(${scale})">${inner}</g>`;
}

// Bainha ondulada do pano, da direita para a esquerda.
function reverseHem(x0, x1, n = 8) {
  const step = (x1 - x0) / n;
  const parts = [];
  for (let i = n; i > 0; i--) {
    const xa = x0 + step * i;
    const xb = x0 + step * (i - 1);
    parts.push(`Q ${(xa + xb) / 2} 321 ${xb} 314`);
  }
  return parts.join(' ');
}

function crate(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#c98a4b" ${st(2.4)}/>
    <path d="M${x + 3} ${y + h / 3} H${x + w - 3} M${x + 3} ${y + (2 * h) / 3} H${x + w - 3}" stroke="#8a5428" stroke-width="2"/>
    <rect x="${x + w / 2 - 6}" y="${y + 3}" width="12" height="5" rx="2.5" fill="#6b3d1c"/>`;
}

export function stall(stage, goods, { shout = false, helpers = [] } = {}) {
  const lay = STALL_LAYOUT[Math.min(stage, STALL_LAYOUT.length - 1)];
  const out = [];
  if (lay.umbrella) {
    out.push(`<path d="M201 314 L 201 150" ${st(4.5)}/><path d="M201 314 L 201 150" stroke="#e9ecef" stroke-width="2"/>`);
    out.push(`<path d="M104 182 Q 120 128 201 124 Q 282 128 298 182 Z" fill="url(#umbrella)" ${st(3)}/>`);
    out.push(`<path d="M104 182 Q 114 191 124 182 Q 134 191 144 182 Q 154 191 164 182 Q 174 191 184 182 Q 194 191 204 182 Q 214 191 224 182 Q 234 191 244 182 Q 254 191 264 182 Q 274 191 284 182 Q 291 189 298 182" fill="#fff8ea" ${st(2.4)}/>`);
    out.push(`<path d="M150 130 Q 136 152 128 182 M201 124 V 182 M252 130 Q 266 152 274 182" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/>`);
    out.push(`<circle cx="201" cy="121" r="4" fill="#ffc233" ${st(2)}/>`);
  }
  if (lay.counter) {
    out.push(`<rect x="98" y="168" width="9" height="150" fill="#9a5f2f" ${st(2.6)}/><rect x="293" y="168" width="9" height="150" fill="#9a5f2f" ${st(2.6)}/>`);
    out.push(`<path d="M80 176 L 320 160 L 324 146 L 84 160 Z" fill="url(#zinc)" ${st(2.8)}/>`);
    out.push(`<path d="M80 176 L 320 160" stroke="#6b7884" stroke-width="2.4"/>`);
  }
  // pessoas atrás da banca
  const people = [];
  const helperX = lay.table || lay.counter ? [138, 262] : [100, 300];
  helpers.slice(0, 2).forEach((look, i) => {
    people.push(placePerson(helperX[i], lay.table || lay.counter ? 300 : 318, 0.92, person(look, { view: 'front' }), 'helper'));
  });
  people.push(placePerson(200, lay.table || lay.counter ? 302 : 312, 1.02, person(SELLER_LOOK, { view: 'front', mood: shout ? 'shout' : 'happy', raised: shout }), 'seller'));
  out.push(people.join(''));

  if (lay.table) {
    const [a, b] = lay.table;
    out.push(crate(a + 6, 288, 44, 30), crate(b - 50, 288, 44, 30));
    out.push(`<path d="M${a + 44} ${lay.y + 4} H${b - 44} V314 ${reverseHem(a + 44, b - 44)} Z" fill="url(#wax-gold)" ${st(2.4)}/>`);
    out.push(`<rect x="${a}" y="${lay.y - 4}" width="${b - a}" height="10" rx="3" fill="url(#wood)" ${st(2.6)}/>`);
  }
  if (lay.counter) {
    out.push(`<rect x="94" y="${lay.y - 2}" width="212" height="38" rx="3" fill="url(#wood)" ${st(2.8)}/>`);
    out.push(`<path d="M130 ${lay.y + 4} H270 L266 ${lay.y + 30} H134 Z" fill="url(#wax-red)" ${st(2.4)}/>`);
    out.push(`<rect x="152" y="${lay.y + 8}" width="96" height="18" rx="4" fill="#fff8ea" ${st(2)}/>`);
    out.push(`<text x="200" y="${lay.y + 22}" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="14" fill="#c2491d">A ZUNGA</text>`);
  }
  lay.bowls.forEach(([cx, sc], i) => {
    const g = goods[i] ?? { pid: null, fill: 0 };
    out.push(placeBowl(cx, lay.y, sc, bowlInner(g.pid, g.fill, i)));
  });
  // candeeiro
  const lx = lay.counter ? 300 : lay.table ? (lay.umbrella ? 290 : 282) : stage === 0 ? 262 : 300;
  const ly = lay.counter ? 278 : lay.table ? 278 : 318;
  out.push(`<g transform="translate(${lx} ${ly})"><rect x="-6" y="-4" width="12" height="4" rx="1.5" fill="#6b7884" ${st(1.8)}/><path d="M-5 -4 Q -7 -14 0 -18 Q 7 -14 5 -4 Z" fill="#fff3c4" fill-opacity=".85" ${st(1.8)}/><path d="M-4 -18 H4 M0 -18 V-23" ${st(1.8)}/></g>`);
  return out.join('');
}

export function stallLightPos(stage) {
  const lay = STALL_LAYOUT[Math.min(stage, STALL_LAYOUT.length - 1)];
  const lx = lay.counter ? 300 : lay.table ? (lay.umbrella ? 290 : 282) : stage === 0 ? 262 : 300;
  const ly = lay.counter ? 278 : lay.table ? 278 : 318;
  return [lx, ly - 10];
}

// Miniatura de uma fase da banca (para as melhorias).
export function stageThumb(stage) {
  const goods = [0, 1, 2, 3, 4].map((i) => ({ pid: ['banana', 'laranja', 'tomate', 'ginguba', 'abacate'][i], fill: 0.8 }));
  const vb = stage >= 4 ? '70 120 260 210' : stage >= 2 ? '80 110 240 220' : '80 170 240 160';
  return `<svg class="thumb" viewBox="${vb}" aria-hidden="true">${stall(stage, goods)}</svg>`;
}

// ---------- Cenários ----------

const GROUND_Y = 252;

function blob(circles, fill, outline = INK, w = 5) {
  return `<g>${circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${outline}" stroke="${outline}" stroke-width="${w}"/>`).join('')}${circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')}</g>`;
}

function mangoTree(x, base = GROUND_Y) {
  return `<g>
    <path d="M${x - 7} ${base} Q ${x - 4} ${base - 40} ${x - 12} ${base - 62} L ${x + 2} ${base - 60} Q ${x + 6} ${base - 40} ${x + 9} ${base} Z" fill="#7a4b2a" ${st(2.6)}/>
    ${blob([[x - 34, base - 78, 24], [x - 6, base - 98, 30], [x + 26, base - 82, 26], [x + 2, base - 66, 24], [x - 22, base - 60, 18]], '#2f7d3a')}
    ${blob([[x - 14, base - 104, 14], [x + 14, base - 92, 13], [x - 34, base - 86, 11]], '#3f9a4a', '#3f9a4a', 0)}
    <g fill="#ffb000" ${st(1.6)}><ellipse cx="${x - 20}" cy="${base - 70}" rx="4" ry="5"/><ellipse cx="${x + 18}" cy="${base - 74}" rx="4" ry="5"/><ellipse cx="${x + 2}" cy="${base - 58}" rx="4" ry="5"/></g>
  </g>`;
}

function palm(x, base = GROUND_Y, h = 150, lean = 18) {
  const tx = x + lean;
  const ty = base - h;
  const frond = (dx, dy, c) => `<path d="M${tx} ${ty} Q ${tx + dx * 0.5} ${ty + dy * 0.2 - 16} ${tx + dx} ${ty + dy} Q ${tx + dx * 0.5} ${ty + dy * 0.4} ${tx} ${ty + 4} Z" fill="${c}" ${st(2.2)}/>`;
  return `<g>
    <path d="M${x - 5} ${base} Q ${x + lean * 0.2} ${base - h * 0.6} ${tx - 3} ${ty} L ${tx + 4} ${ty + 2} Q ${x + lean * 0.3 + 8} ${base - h * 0.6} ${x + 6} ${base} Z" fill="#b48a5a" ${st(2.4)}/>
    <g stroke="#8a6640" stroke-width="1.6">${[0.15, 0.3, 0.45, 0.6, 0.75, 0.88].map((t) => {
      const yy = base - h * t;
      const xx = x + (lean * t * t) + 0.5;
      return `<path d="M${xx - 5} ${yy} L ${xx + 6} ${yy - 2}"/>`;
    }).join('')}</g>
    ${frond(-58, 26, '#2f8f4a')}${frond(58, 22, '#2f8f4a')}${frond(-44, -18, '#3fa85a')}${frond(46, -14, '#3fa85a')}${frond(-8, -34, '#46b864')}${frond(-30, 44, '#277a3e')}${frond(32, 42, '#277a3e')}
    <g fill="#7a4b2a" ${st(1.6)}><circle cx="${tx - 4}" cy="${ty + 7}" r="4.5"/><circle cx="${tx + 4}" cy="${ty + 8}" r="4.5"/></g>
  </g>`;
}

function lampPost(x, lights, base = GROUND_Y + 6) {
  lights.push(`<circle cx="${x + 20}" cy="${base - 118}" r="46" fill="url(#glow)"/>`);
  return `<g>
    <rect x="${x - 3}" y="${base - 126}" width="6" height="126" fill="#5f6b75" ${st(2.2)}/>
    <path d="M${x} ${base - 124} Q ${x + 4} ${base - 132} ${x + 20} ${base - 128}" fill="none" ${st(4)}/><path d="M${x} ${base - 124} Q ${x + 4} ${base - 132} ${x + 20} ${base - 128}" fill="none" stroke="#5f6b75" stroke-width="2"/>
    <path d="M${x + 12} ${base - 128} H${x + 28} L ${x + 24} ${base - 120} H${x + 16} Z" fill="#fff3c4" ${st(2)}/>
  </g>`;
}

function windowBox(x, y, w, h, lights, { frame = '#2f80ed', bars = true, shutters = null } = {}) {
  lights.push(`<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="#ffd86b" opacity=".9"/>`);
  return `<g>
    ${shutters ? `<rect x="${x - 7}" y="${y}" width="7" height="${h}" fill="${shutters}" ${st(2)}/><rect x="${x + w}" y="${y}" width="7" height="${h}" fill="${shutters}" ${st(2)}/>` : ''}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#33506e" stroke="${frame}" stroke-width="3"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${st(1.6)}/>
    ${bars ? `<path d="${Array.from({ length: Math.floor(w / 7) }, (_, i) => `M${x + 7 * (i + 1)} ${y} V${y + h}`).join(' ')}" stroke="#1f3349" stroke-width="1.8"/>` : ''}
    <path d="M${x + 3} ${y + h - 4} L ${x + w * 0.45} ${y + 3}" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
  </g>`;
}

function house(o, lights) {
  const { x, w, h, wall, trim, roof = 'zinc', door = '#2a9d6f' } = o;
  const top = GROUND_Y - h;
  const out = [];
  if (o.tank) {
    const tx = x + w - 28;
    out.push(`<g><rect x="${tx}" y="${top - 38}" width="22" height="26" rx="3" fill="#2f80ed" ${st(2.4)}/><ellipse cx="${tx + 11}" cy="${top - 38}" rx="11" ry="3.5" fill="#5aa0ff" ${st(2.2)}/><path d="M${tx + 2} ${top - 28} H${tx + 20} M${tx + 2} ${top - 20} H${tx + 20}" stroke="#1c5bb3" stroke-width="1.8"/><path d="M${tx + 3} ${top - 12} V${top - 4} M${tx + 19} ${top - 12} V${top - 4}" ${st(2.4)}/></g>`);
  }
  if (o.dish) {
    const dx = x + 22;
    out.push(`<g><path d="M${dx} ${top - 8} V${top - 22}" ${st(2.4)}/><ellipse cx="${dx - 3}" cy="${top - 28}" rx="11" ry="8" transform="rotate(-25 ${dx - 3} ${top - 28})" fill="#f1f5f9" ${st(2.2)}/><path d="M${dx - 3} ${top - 28} L ${dx + 6} ${top - 34}" ${st(1.8)}/></g>`);
  }
  out.push(`<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}" ${st(2.6)}/>`);
  out.push(`<rect x="${x + 1.3}" y="${GROUND_Y - 14}" width="${w - 2.6}" height="12.7" fill="${trim}"/>`);
  out.push(`<path d="M${x} ${GROUND_Y - 14} H${x + w}" ${st(2)}/>`);
  out.push(`<rect x="${x + w - 10}" y="${top + 2}" width="8" height="${h - 16}" fill="#000" opacity=".06"/>`);
  out.push(`<path d="M${x - 8} ${top + 3} L ${x + w + 8} ${top + 3} L ${x + w + 3} ${top - 13} L ${x - 3} ${top - 9} Z" fill="url(#${roof})" ${st(2.6)}/>`);
  out.push(`<path d="M${x - 8} ${top + 3} L ${x + w + 8} ${top + 3}" stroke="#5f6b75" stroke-width="2"/>`);
  for (const [wx, wy, ww, wh] of o.windows ?? []) out.push(windowBox(x + wx, top + wy, ww, wh, lights, { frame: o.frame ?? '#2f80ed' }));
  if (o.doorX !== undefined) {
    const dx = x + o.doorX;
    out.push(`<rect x="${dx}" y="${GROUND_Y - 44}" width="20" height="42" fill="${door}" ${st(2.4)}/><path d="M${dx + 4} ${GROUND_Y - 38} H${dx + 16} V${GROUND_Y - 26} H${dx + 4} Z" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/><circle cx="${dx + 15.5}" cy="${GROUND_Y - 22}" r="1.8" fill="#ffc233"/>`);
  }
  if (o.sign) {
    const [sx, sy, sw, text, color] = o.sign;
    out.push(`<rect x="${x + sx}" y="${top + sy}" width="${sw}" height="16" rx="3" fill="#fff8ea" ${st(2.2)}/><text x="${x + sx + sw / 2}" y="${top + sy + 12.5}" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="11" fill="${color}">${text}</text>`);
  }
  return out.join('');
}

function skyline(color, heights) {
  let x = -4;
  const parts = [];
  heights.forEach(([w, h, crane]) => {
    parts.push(`<rect x="${x}" y="${242 - h}" width="${w}" height="${h + 4}" />`);
    if (h > 50) {
      for (let wy = 242 - h + 8; wy < 236; wy += 9) parts.push(`<rect x="${x + 4}" y="${wy}" width="${w - 8}" height="2.4" fill="#fff" opacity=".18"/>`);
    }
    if (crane) parts.push(`<path d="M${x + w / 2} ${242 - h} V${242 - h - 34} M${x + w / 2 - 34} ${242 - h - 30} H${x + w / 2 + 22} M${x + w / 2 - 30} ${242 - h - 30} V${242 - h - 16}" stroke-width="2.4" stroke-linecap="round" stroke="var(--far)"/>`);
    x += w + 2;
  });
  return `<g style="fill: var(--far)">${parts.join('')}</g>`;
}

function sidewalkAndRoad() {
  return `
    <rect x="0" y="${GROUND_Y - 2}" width="400" height="70" fill="#e9cfa3"/>
    <path d="M0 ${GROUND_Y - 2} H400" ${st(2)}/>
    <g fill="#d9b884">
      <ellipse cx="40" cy="270" rx="16" ry="3"/><ellipse cx="128" cy="296" rx="22" ry="3.5"/><ellipse cx="250" cy="266" rx="14" ry="2.6"/>
      <ellipse cx="330" cy="300" rx="20" ry="3"/><ellipse cx="370" cy="268" rx="10" ry="2.2"/><ellipse cx="200" cy="306" rx="12" ry="2"/>
    </g>
    <g fill="#c9a26e"><circle cx="92" cy="282" r="1.6"/><circle cx="300" cy="284" r="1.6"/><circle cx="176" cy="262" r="1.4"/><circle cx="356" cy="312" r="1.4"/></g>
    <rect x="0" y="318" width="400" height="8" fill="#cfc6b8"/>
    <path d="M0 318 H400 M0 326 H400" ${st(2)}/>
    <g stroke="${INK}" stroke-opacity=".35" stroke-width="1.6">${Array.from({ length: 10 }, (_, i) => `<path d="M${20 + i * 42} 318 V326"/>`).join('')}</g>
    <rect x="0" y="326" width="400" height="80" fill="#5f5b66"/>
    <g fill="#f1ead8">${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 56 + 6}" y="368" width="30" height="5" rx="2.5"/>`).join('')}</g>
    <g fill="#6b6773"><ellipse cx="80" cy="346" rx="26" ry="5"/><ellipse cx="300" cy="392" rx="34" ry="5"/><ellipse cx="220" cy="340" rx="14" ry="3"/></g>
    <ellipse cx="350" cy="350" rx="14" ry="4" fill="#45414b"/><ellipse cx="350" cy="349" rx="10" ry="2.4" fill="#8aa7c0" opacity=".5"/>`;
}

function wires(y1, y2) {
  return `<path d="M-10 ${y1} Q 60 ${y1 + 16} 120 ${y2}" fill="none" stroke="#2b2d42" stroke-width="1.4"/><path d="M120 ${y2} Q 260 ${y2 + 22} 410 ${y1 + 6}" fill="none" stroke="#2b2d42" stroke-width="1.4"/><path d="M-10 ${y1 + 6} Q 60 ${y1 + 22} 120 ${y2 + 6}" fill="none" stroke="#2b2d42" stroke-width="1.2"/><path d="M120 ${y2 + 6} Q 260 ${y2 + 28} 410 ${y1 + 12}" fill="none" stroke="#2b2d42" stroke-width="1.2"/>`;
}

function pole(x) {
  return `<g><rect x="${x - 3.5}" y="${GROUND_Y - 150}" width="7" height="150" fill="#8a5a33" ${st(2.2)}/><rect x="${x - 16}" y="${GROUND_Y - 142}" width="32" height="5" rx="2" fill="#8a5a33" ${st(2)}/><g fill="#e9ecef" ${st(1.4)}><circle cx="${x - 12}" cy="${GROUND_Y - 144}" r="2.2"/><circle cx="${x + 12}" cy="${GROUND_Y - 144}" r="2.2"/></g></g>`;
}

export function van(x, base, { flip = false, scale = 1, cls = '' } = {}) {
  const inner = `
    <ellipse cx="70" cy="76" rx="70" ry="5" fill="#000" opacity=".2"/>
    <rect x="18" y="-2" width="92" height="8" rx="2" fill="#5f6b75" ${st(2)}/>
    <rect x="26" y="-12" width="22" height="11" rx="2" fill="#e63946" ${st(2)}/><rect x="52" y="-9" width="18" height="8" rx="2" fill="#ffc233" ${st(2)}/><rect x="74" y="-14" width="26" height="13" rx="3" fill="#2a9d6f" ${st(2)}/>
    <path d="M6 66 V18 Q6 6 18 6 H104 Q114 6 120 14 L134 36 Q138 42 138 50 V66 Z" fill="#f1f5f9" ${st(2.8)}/>
    <path d="M6 44 H138 V66 H6 Z" fill="#2b6cb0" ${st(2.8)}/>
    <path d="M6 44 H138" stroke="#1c4f86" stroke-width="3"/>
    <path d="M106 12 H116 L130 36 H106 Z" fill="#2d3748" ${st(2)}/>
    <rect x="14" y="14" width="22" height="20" rx="3" fill="#2d3748" ${st(2)}/><rect x="42" y="14" width="26" height="20" rx="3" fill="#2d3748" ${st(2)}/><rect x="74" y="14" width="26" height="20" rx="3" fill="#2d3748" ${st(2)}/>
    <path d="M18 30 L 30 16 M46 30 L 58 16 M78 30 L 90 16" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
    <rect x="128" y="50" width="10" height="7" rx="2" fill="#ffd86b" ${st(1.8)}/>
    <rect x="6" y="50" width="6" height="7" rx="1" fill="#e63946" ${st(1.6)}/>
    <g><circle cx="34" cy="66" r="12" fill="#2b2d42" ${st(2.6)}/><circle cx="34" cy="66" r="5" fill="#cbd5e1" ${st(1.6)}/></g>
    <g><circle cx="110" cy="66" r="12" fill="#2b2d42" ${st(2.6)}/><circle cx="110" cy="66" r="5" fill="#cbd5e1" ${st(1.6)}/></g>`;
  const w = 140 * scale;
  const t = flip ? `translate(${x + w} ${base - 78 * scale}) scale(${-scale} ${scale})` : `translate(${x} ${base - 78 * scale}) scale(${scale})`;
  return `<g class="${cls}" transform="${t}">${inner}</g>`;
}

const BACKGROUNDS = {
  rua(lights) {
    return [
      skyline('far', [[30, 26], [22, 48], [40, 34], [26, 70, true], [34, 42], [20, 30], [44, 58], [30, 36], [24, 80], [36, 40], [30, 30], [40, 52], [26, 34]]),
      `<rect x="0" y="234" width="400" height="20" fill="#d98a5b"/>`,
      palm(352, GROUND_Y, 160, -14),
      house({ x: -6, w: 96, h: 72, wall: '#f2c14e', trim: '#c2491d', windows: [[12, 18, 26, 22]], doorX: 54, door: '#2a9d6f', tank: true, dish: true }, lights),
      house({ x: 96, w: 90, h: 64, wall: '#e07a5f', trim: '#7a2e12', roof: 'zinc-rust', windows: [[60, 22, 20, 18]], doorX: 16, door: '#264653', sign: [6, -26, 52, 'CANTINA', '#c2491d'] }, lights),
      house({ x: 268, w: 84, h: 70, wall: '#81b29a', trim: '#3d405b', windows: [[10, 18, 24, 20], [48, 18, 24, 20]], frame: '#f1faee' }, lights),
      house({ x: 352, w: 60, h: 60, wall: '#f4f1de', trim: '#2f80ed', roof: 'zinc-rust', doorX: 14, door: '#c2491d', tank: true }, lights),
      mangoTree(228),
      pole(112),
      wires(118, 108),
      sidewalkAndRoad(),
      lampPost(30, lights),
    ].join('');
  },
  padaria(lights) {
    const out = [];
    out.push(skyline('far', [[34, 40], [26, 64, true], [30, 34], [44, 50], [22, 30], [38, 72], [30, 44], [28, 36], [40, 60], [34, 30], [30, 48]]));
    out.push(`<rect x="0" y="234" width="400" height="20" fill="#d98a5b"/>`);
    out.push(house({ x: -8, w: 76, h: 70, wall: '#457b9d', trim: '#1d3557', windows: [[10, 20, 22, 18]], doorX: 44, door: '#ffc233', sign: [6, -24, 56, 'CANTINA', '#1d3557'], dish: true }, lights));
    // padaria de dois andares
    const x = 72;
    const w = 252;
    out.push(`<rect x="${x}" y="102" width="${w}" height="150" fill="#f3e3c3" ${st(2.8)}/>`);
    out.push(`<rect x="${x - 6}" y="94" width="${w + 12}" height="10" fill="#c2491d" ${st(2.6)}/>`);
    out.push(`<rect x="${x + 1.4}" y="168" width="${w - 2.8}" height="6" fill="#c2491d"/>`);
    out.push(`<rect x="${x + 1.4}" y="238" width="${w - 2.8}" height="12.6" fill="#7a2e12"/><path d="M${x} 238 H${x + w}" ${st(2)}/>`);
    [[96, 116], [168, 116], [240, 116]].forEach(([wx, wy]) => out.push(windowBox(wx, wy, 34, 34, lights, { frame: '#f1faee', bars: false, shutters: '#2a9d6f' })));
    out.push(`<path d="M150 156 H262" ${st(3)}/><path d="M154 156 V146 M168 156 V146 M182 156 V146 M196 156 V146 M210 156 V146 M224 156 V146 M238 156 V146 M252 156 V146 M150 146 H262" ${st(2)}/>`);
    out.push(`<g ${st(2)}><path d="M108 156 h16 l-3 10 h-10 Z" fill="#c2491d"/><path d="M276 156 h16 l-3 10 h-10 Z" fill="#c2491d"/></g>`);
    out.push(blob([[112, 150, 8], [120, 147, 7]], '#2f8f4a', INK, 4), blob([[280, 150, 8], [288, 147, 7]], '#2f8f4a', INK, 4));
    out.push(`<g fill="#ef476f"><circle cx="114" cy="146" r="2.4"/><circle cx="284" cy="145" r="2.4"/></g>`);
    // letreiro
    out.push(`<rect x="134" y="174" width="128" height="24" rx="4" fill="#7d4a25" ${st(2.6)}/>`);
    out.push(`<text x="198" y="192" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="17" fill="#fff3d6" letter-spacing="1.5">PADARIA</text>`);
    out.push(`<use href="#i-bread" x="138" y="177" width="18" height="18"/><use href="#i-bread" x="240" y="177" width="18" height="18"/>`);
    // toldo
    out.push(`<path d="M${x - 4} 200 H${x + w + 4} L ${x + w + 10} 214 H${x - 10} Z" fill="url(#awning)" ${st(2.6)}/>`);
    out.push(`<path d="M${x - 10} 214 ${Array.from({ length: 13 }, (_, i) => `Q ${x - 10 + i * 21.7 + 10.8} 223 ${x - 10 + (i + 1) * 21.7} 214`).join(' ')}" fill="#e63946" ${st(2.2)}/>`);
    // montra com pão
    out.push(`<rect x="88" y="222" width="104" height="16" fill="#cfe7f2" ${st(2.4)}/>`);
    lights.push('<rect x="90" y="224" width="100" height="12" fill="#ffd86b" opacity=".85"/>');
    out.push(`<g ${st(1.8)} fill="#e3a35a">${[96, 116, 136, 156, 176].map((bx) => `<ellipse cx="${bx}" cy="231" rx="8" ry="4.2"/>`).join('')}</g>`);
    out.push(`<g stroke="#fff1d6" stroke-width="1.6" stroke-linecap="round">${[96, 116, 136, 156, 176].map((bx) => `<path d="M${bx - 3} 229 l2 3 M${bx + 1} 229 l2 3"/>`).join('')}</g>`);
    out.push(`<rect x="204" y="214" width="34" height="38" fill="#cfe7f2" ${st(2.4)}/><path d="M221 214 V252" ${st(2)}/>`);
    lights.push('<rect x="206" y="216" width="30" height="34" fill="#ffd86b" opacity=".8"/>');
    out.push(`<rect x="250" y="222" width="62" height="16" fill="#cfe7f2" ${st(2.4)}/>`);
    out.push(`<g ${st(1.8)}><circle cx="262" cy="231" r="5" fill="#e3a35a"/><circle cx="276" cy="231" r="5" fill="#d9944a"/><circle cx="290" cy="231" r="5" fill="#e3a35a"/><circle cx="302" cy="231" r="4" fill="#c97f38"/></g>`);
    out.push(mangoTree(362));
    out.push(sidewalkAndRoad());
    out.push(lampPost(52, lights));
    return out.join('');
  },
  paragem(lights) {
    const out = [];
    out.push(skyline('far', [[30, 70], [24, 110, true], [36, 86], [28, 130], [40, 76], [30, 96, true], [26, 60], [44, 120], [30, 84], [34, 100], [40, 70]]));
    out.push(`<rect x="0" y="234" width="400" height="20" fill="#d98a5b"/>`);
    out.push(house({ x: -6, w: 110, h: 76, wall: '#ffc233', trim: '#7a2e12', windows: [[14, 18, 30, 20], [60, 18, 30, 20]], sign: [26, -26, 58, 'LOJA', '#2f80ed'] }, lights));
    out.push(house({ x: 300, w: 110, h: 68, wall: '#ef476f', trim: '#3d405b', roof: 'zinc-rust', windows: [[16, 20, 26, 18]], doorX: 64, door: '#1d3557', tank: true }, lights));
    // outdoor d'O Lotador
    out.push(`<path d="M150 252 V150 M250 252 V150" ${st(5)}/><path d="M150 252 V150 M250 252 V150" stroke="#8a9aa6" stroke-width="2.4"/>`);
    out.push(`<rect x="118" y="102" width="164" height="62" rx="4" fill="#ffc233" ${st(3)}/>`);
    out.push(`<rect x="124" y="108" width="152" height="50" rx="2" fill="none" stroke="#e09b00" stroke-width="2"/>`);
    out.push(`<text x="226" y="134" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="19" fill="#1d3557">O LOTADOR</text>`);
    out.push(`<text x="226" y="150" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="700" font-size="9.5" fill="#c2491d">JÁ NA TUA PARAGEM</text>`);
    out.push(van(128, 150, { scale: 0.3 }));
    // paragem coberta
    out.push(`<rect x="16" y="196" width="6" height="58" fill="#5f6b75" ${st(2)}/><rect x="104" y="196" width="6" height="58" fill="#5f6b75" ${st(2)}/>`);
    out.push(`<rect x="22" y="200" width="82" height="34" fill="#cfe7f2" fill-opacity=".7" ${st(2)}/>`);
    out.push(`<path d="M6 198 L 120 192 L 120 184 L 6 190 Z" fill="#1d3557" ${st(2.6)}/>`);
    out.push(`<rect x="30" y="236" width="66" height="6" rx="2" fill="#b9773f" ${st(2)}/><path d="M36 242 V252 M90 242 V252" ${st(2.4)}/>`);
    out.push(`<path d="M128 252 V182" ${st(4.4)}/><path d="M128 252 V182" stroke="#8a9aa6" stroke-width="2"/>`);
    out.push(`<rect x="112" y="166" width="34" height="20" rx="4" fill="#2f80ed" ${st(2.4)}/><text x="129" y="180.5" text-anchor="middle" font-family="'Baloo 2', system-ui, sans-serif" font-weight="800" font-size="9" fill="#fff">PARAGEM</text>`);
    out.push(van(258, 262, { scale: 0.86, flip: true }));
    out.push(sidewalkAndRoad());
    out.push(lampPost(370, lights));
    return out.join('');
  },
};

export function background(locId) {
  const lights = [];
  const base = (BACKGROUNDS[locId] ?? BACKGROUNDS.rua)(lights);
  return { base, lights: lights.join('') };
}

export function locationThumb(locId) {
  const { base } = background(locId);
  return `<svg class="thumb loc" viewBox="0 120 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="--far:#b8cde0"><rect width="400" height="400" fill="#bfe6fb"/>${base}</svg>`;
}

// Nuvens e estrelas.
export function clouds() {
  const cloud = (y, s, dur, delay) => `<g transform="translate(0 ${y}) scale(${s})"><g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s">${blob([[0, 0, 14], [16, -6, 18], [34, 0, 13], [17, 6, 12]], '#ffffff', '#ffffff', 0)}<path d="M-12 8 Q17 16 46 8" fill="none" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round"/></g></g>`;
  return cloud(150, 1, 95, -20) + cloud(118, 0.7, 120, -70) + cloud(176, 0.85, 80, -50);
}

export function stars() {
  const pts = [[20, 30], [60, 70], [110, 20], [150, 60], [190, 30], [240, 80], [280, 25], [320, 55], [360, 35], [385, 90], [35, 110], [130, 100], [215, 120], [300, 115], [90, 140], [350, 150]];
  return pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.8 : 1.1}" fill="#fff"/>`).join('');
}

// Céu ao longo do dia (cor de cima, cor de baixo, cor da cidade ao longe, escuridão).
const SKY_KEYS = [
  [0, '#0e1838', '#2b3a6e', '#2a3560', 0.5],
  [4.5, '#14204a', '#3a4580', '#34406e', 0.45],
  [5.5, '#3b3f7a', '#f49d6e', '#7a6d8f', 0.25],
  [6.5, '#6fb3e8', '#ffd6a0', '#a9b9cc', 0.06],
  [8, '#4fa8e8', '#cfefff', '#a8c4dc', 0],
  [16, '#4fa8e8', '#d6f1ff', '#a8c4dc', 0],
  [17.5, '#6a9fd8', '#ffe0a8', '#b3b5c4', 0.04],
  [18.5, '#e2725b', '#ffc985', '#a87f86', 0.14],
  [19.5, '#5b3f7a', '#f08a5d', '#6a5778', 0.3],
  [20.5, '#1f2350', '#5a4a8a', '#3a3c66', 0.45],
  [24, '#0e1838', '#2b3a6e', '#2a3560', 0.5],
];

function lerpColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, sh) => (p >> sh) & 255;
  const mix = (sh) => Math.round(ch(pa, sh) + (ch(pb, sh) - ch(pa, sh)) * t);
  return `#${((mix(16) << 16) | (mix(8) << 8) | mix(0)).toString(16).padStart(6, '0')}`;
}

export function skyAt(minute) {
  const h = minute / 60;
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    const [h0, t0, b0, f0, n0] = SKY_KEYS[i];
    const [h1, t1, b1, f1, n1] = SKY_KEYS[i + 1];
    if (h >= h0 && h <= h1) {
      const t = (h - h0) / (h1 - h0 || 1);
      return { top: lerpColor(t0, t1, t), bottom: lerpColor(b0, b1, t), far: lerpColor(f0, f1, t), dark: n0 + (n1 - n0) * t };
    }
  }
  return { top: SKY_KEYS[0][1], bottom: SKY_KEYS[0][2], far: SKY_KEYS[0][3], dark: SKY_KEYS[0][4] };
}

// Explosão de fundo para "ESGOTOU!".
export function burst() {
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 62 : 100;
    pts.push(`${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r * 0.7).toFixed(1)}`);
  }
  return `<svg class="burst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="#ffc233" ${st(4)}/></svg>`;
}
