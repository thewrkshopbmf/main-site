// Draws the picture(s) made for Now That He Has Come, in the style of scripts/today/art.mjs.
//   node scripts/now-that-he-has-come/art.mjs <folder>
// 1600x900 SVG: exported as the wide cover, and cropped to 1200x630 for the text's picture card.
import fs from 'fs';
const W = 1600, H = 900;
const g = (id, ...s) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const r = (id, ...s) => `<radialGradient id="${id}">${s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
// robed shepherd from behind, feet at x,y. arm: 1 = raised in praise
const shepherd = (x, y, h, c, { arm = 0, staff = 1, d = 1 } = {}) => `<g transform="translate(${x} ${y}) scale(${h / 100 * d} ${h / 100})">
  ${staff ? '<path d="M21 2V-88c0-12 15-12 15-1" fill="none" stroke="#3a2a1d" stroke-width="3" stroke-linecap="round"/>' : ''}
  <g fill="${c}"><path d="M-9 -99c4-5 14-5 18 0 4 5 4 15 5 24H-14c1-9 1-19 5-24Z"/><path d="M-8 -80H8c8 2 12 8 13 17l5 55c.4 4-3 5-6 5H-19c-4 0-6-2-5.500-6l6-54c1-9 4-15 10.500-17Z"/>
  <path d="M-7 -5h7v7h-9ZM4 -5h7l2 7H4Z"/>
  ${arm ? '<path d="M-14 -66 -31 -102c-1.500-4 4-7 6.500-3L-6 -76Z"/>' : '<path d="M-12 -72c-7 5-9 20-9 33 0 4 6 5 7 1l5-24Z"/>'}
  ${staff ? '<path d="M10 -74c8 4 12 14 14 26 .6 4-5 6-7 2L7 -62Z"/>' : ''}</g>
  <path d="M-18 -40c12 4 25 4 37 0l.6 5c-12 4-26 4-38.400 0Z" fill="#c98b4e" opacity=".85"/></g>`;
const sheep = (x, y, s, d = 1, graze = 0) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})">
  <path d="M-20 -14v16M-12 -12v14M12 -12v14M19 -14v16" stroke="#2b2a26" stroke-width="4.500" stroke-linecap="round"/>
  <g fill="#f4e8d0"><ellipse cx="0" cy="-24" rx="29" ry="17"/><circle cx="-20" cy="-30" r="11"/><circle cx="-6" cy="-37" r="12"/><circle cx="9" cy="-36" r="12"/><circle cx="21" cy="-29" r="11"/><circle cx="-14" cy="-17" r="10"/><circle cx="12" cy="-16" r="10"/></g>
  <g transform="translate(${graze ? '33 -12' : '34 -36'}) rotate(${graze ? 55 : 18})"><ellipse rx="11" ry="7.500" fill="#2b2a26"/><ellipse cx="-8" cy="-6" rx="6" ry="3" transform="rotate(-35 -8 -6)" fill="#2b2a26"/></g></g>`;
const home = (x, y, w, h, c, lit) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - 3}" y="${y - h - 5}" width="${w + 6}" height="7" fill="${c}"/>${lit ? `<circle cx="${x + w / 2}" cy="${y - h / 2}" r="${w}" fill="url(#lamp)"/><path d="M${x + w / 2 - 6} ${y - 6}v-${h * .45}a6 6 0 0 1 12 0v${h * .45}Z" fill="#ffdf9b"/>` : ''}`;
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 46 }, () => `<circle cx="${rnd() * W}" cy="${rnd() * 230}" r="${1 + rnd() * 1.7}" fill="#fff" opacity="${.2 + rnd() * .45}"/>`).join('');

const day26 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>
${g('sky', [0, '#2b4a5c'], [.22, '#6f8184'], [.38, '#dc9c66'], [.52, '#f8d39a'], [1, '#f8d79c'])}${g('field', [0, '#58806f'], [1, '#2b5146'])}${g('road', [0, '#f3cf97'], [1, '#c79a63'])}
${r('sun', [0, '#fff0cc', .95], [.3, '#ffe2a8', .5], [.65, '#ffdc9c', .14], [1, '#ffdc9c', 0])}${r('lamp', [0, '#ffd28a', .6], [1, '#ffb75a', 0])}</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
<circle cx="1090" cy="430" r="430" fill="url(#sun)"/><circle cx="1090" cy="428" r="62" fill="#fff1d2"/>
<path d="M0 470C200 380 380 372 560 420s330 70 520 26 360-60 520-4V900H0Z" fill="#7d9c8b"/>
<path d="M0 520c180-66 420-80 640-22s520 52 960-26V900H0Z" fill="#5f8877"/>
<g>${home(170, 500, 46, 40, '#34524c')}${home(222, 497, 38, 56, '#2d4a45')}${home(268, 496, 54, 36, '#34524c', 1)}${home(330, 496, 40, 48, '#2d4a45')}${home(378, 497, 48, 34, '#34524c')}</g>
<path d="M0 600c320-90 700-104 1020-46s420 40 580 10V900H0Z" fill="url(#field)"/>
<path d="M300 528c70 22 180 26 250 58s-10 62 30 100 260 70 330 214H560C500 780 470 720 500 676s60-60-10-88-160-26-205-54Z" fill="url(#road)" opacity=".92"/>
${sheep(1010, 640, .82, -1)}${sheep(1120, 668, 1, 1, 1)}${sheep(1255, 634, .8, -1, 1)}${sheep(1330, 700, 1.15, -1)}${sheep(1190, 748, 1.3, -1)}${sheep(1455, 672, .95, 1, 1)}
${shepherd(600, 738, 200, '#1d3833', { staff: 1 })}${shepherd(470, 776, 214, '#24443d', { staff: 0, arm: 1 })}${shepherd(735, 776, 226, '#142a26', { staff: 1, d: 1 })}
<path d="M0 900v-58c260-44 520-10 760 14s560 0 840-44v88Z" fill="#17332d"/>
</svg>`;
const out = process.argv[2] || '.';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/day-1.svg`, day26);
