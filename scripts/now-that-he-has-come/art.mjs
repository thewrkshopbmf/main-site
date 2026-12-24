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

const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${r('sun', [0, '#fff0cc', .95], [.3, '#ffe2a8', .5], [.65, '#ffdc9c', .14], [1, '#ffdc9c', 0])}${r('lamp', [0, '#ffd28a', .75], [.45, '#ffb75a', .28], [1, '#ffb75a', 0])}${defs}</defs>${body}</svg>`;
// a camel in profile, feet at x,y, facing right (d = 1) or left (d = -1), with a pack
const camel = (x, y, s, c, d = 1) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})">
  <path d="M-52 -78-58 0M-36 -78-32 0M34 -78 28 0M50 -78 58 0" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
  <path d="M-66 -92c0-24 22-32 38-34 6-26 34-26 42-1 20 1 38 6 46 16 14 4 20-16 24-44 3-20 12-28 26-28 14 0 26 7 28 14 1 6-10 9-24 9-8 26-12 62-32 78-12 10-22 13-38 14H-40c-18 0-26-9-26-24Z" fill="${c}"/>
  <path d="M-64 -96c-8 8-10 22-8 34" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-30 -128h48l8 42h-64Z" fill="#c98b4e"/><path d="M-36 -98h60" stroke="#8a4f2c" stroke-width="5"/><ellipse cx="-6" cy="-132" rx="26" ry="9" fill="#8a4f2c"/></g>`;

// Dec 27: two roads. The city is behind them and they take the other one.
const day27 = wrap(`${g('sky', [0, '#24465c'], [.24, '#5f8a92'], [.4, '#e0a56c'], [.54, '#f8d8a2'], [1, '#f8d8a2'])}${g('land', [0, '#c79461'], [1, '#7f5638'])}${g('road', [0, '#ffe3b0'], [1, '#e9bd84'])}`, `
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
<circle cx="1290" cy="420" r="430" fill="url(#sun)"/><circle cx="1290" cy="418" r="62" fill="#fff1d2"/>
<path d="M0 420c160-50 330-30 480 20s420 60 640 10 340-40 480-10V900H0Z" fill="#b98a66"/>
<g fill="#4b4a55"><rect x="150" y="330" width="330" height="96"/><rect x="130" y="290" width="54" height="136"/><rect x="290" y="262" width="62" height="164"/><rect x="450" y="300" width="50" height="126"/>
${[130, 146, 162, 178, 290, 308, 326, 344, 450, 468, 486].map(x => `<rect x="${x}" y="${x < 200 ? 280 : x < 400 ? 252 : 290}" width="9" height="12"/>`).join('')}</g>
<path d="M300 426v-34a21 21 0 0 1 42 0v34Z" fill="#2a2a33"/>
<path d="M0 470c260-50 520-40 800 10s520 30 800-20V900H0Z" fill="#a87850"/>
<path d="M0 560c300-60 640-60 980-10s460 10 620-20V900H0Z" fill="url(#land)"/>
<path d="M312 426c-20 60 60 90 130 150s110 170 130 324h190c-10-130-60-250-150-320S400 490 336 426Z" fill="#8f6644" opacity=".75"/>
<path d="M560 900c10-130 90-220 260-262s380-30 470-70 60-80 96-104l14 6c-20 34 20 90-70 140s-280 60-380 104-150 100-160 186Z" fill="url(#road)"/>
${shepherd(1235, 612, 104, '#6d3b2c', { staff: 1 })}
${camel(985, 668, .74, '#5c3b28')}${shepherd(1112, 664, 134, '#24443d', { staff: 0 })}
${camel(610, 806, 1.18, '#38241b')}${shepherd(808, 806, 206, '#1d3833', { staff: 1 })}
<path d="M0 900v-64c260-40 480 0 700 20s560-6 900-36v80Z" fill="#4b2f22"/>`);

// Dec 28: a home the morning after. The door is open and there is a second place at the table.
const plank = '#7a4c30';
const day28 = wrap(`${g('wall', [0, '#35524f'], [1, '#26403d'])}${g('floor', [0, '#a9754b'], [1, '#6a432b'])}${g('out', [0, '#456f80'], [.45, '#eab27a'], [.62, '#fbe0ae'], [1, '#fbe0ae'])}${g('spill', [0, '#ffe2a8'], [1, '#ffcf87'])}<clipPath id="door"><path d="M930 690V330a150 150 0 0 1 300 0v360Z"/></clipPath>`, `
<rect width="${W}" height="${H}" fill="url(#wall)"/>
<g fill="#3f605c" opacity=".7">${[[70, 90, 150], [250, 90, 110], [640, 70, 130], [120, 210, 110], [560, 190, 120], [720, 250, 130], [60, 360, 120], [1330, 90, 150], [1390, 240, 120], [1310, 380, 130], [780, 470, 110], [250, 480, 130], [1420, 520, 120], [470, 60, 110]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="12"/>`).join('')}</g>
<path d="M906 700V330a174 174 0 0 1 348 0v370Z" fill="#1d3330"/>
<g clip-path="url(#door)"><rect x="900" y="150" width="360" height="560" fill="url(#out)"/><circle cx="1110" cy="450" r="240" fill="url(#sun)"/><circle cx="1110" cy="448" r="40" fill="#fff1d2"/><path d="M900 500c100-50 230-40 360 6v220H900Z" fill="#7d9c8b"/><path d="M900 560c120-40 240-30 360 10v160H900Z" fill="#4f7a6b"/><path d="M1086 545c40 20-30 60-46 160h150c-10-80-70-120-90-160Z" fill="#f3cf97"/></g>
<path d="M1230 690V330c0-20 4-34 10-50l120 46v430Z" fill="${plank}"/><path d="M1270 300v424M1312 316v424" stroke="#5a3621" stroke-width="5"/><circle cx="1336" cy="530" r="8" fill="#2b1a11"/>
<path d="M0 690h1600v210H0Z" fill="url(#floor)"/><path d="M930 690h300l-150 210H560Z" fill="url(#spill)" opacity=".62"/>
<g stroke="#5a3621" stroke-width="3" opacity=".35"><path d="M0 760h1600M0 830h1600"/></g>
<circle cx="460" cy="470" r="330" fill="url(#lamp)"/>
<path d="M232 580h16l-14 240h-20ZM672 580h16l18 240h-20Z" fill="#4a2c1b"/><rect x="180" y="556" width="560" height="30" rx="6" fill="#8d5a38"/><rect x="180" y="580" width="560" height="10" fill="#5f3a24"/>
<g><path d="M412 556c-6-22 10-36 42-36 24 0 32 6 54 2 8-1 10 6 4 10-14 10-18 24-34 24Z" fill="#c98b4e"/><path d="M512 520c-12-18 4-26 2-46 16 14 18 34 6 46Z" fill="#fff1d2"/><path d="M513 519c-6-10 2-14 2-24 8 8 8 18 3 24Z" fill="#ffb54d"/></g>
<path d="M250 556c0-34 100-34 104 0Z" fill="#d8a468"/><path d="M276 540l10 14M300 534l8 18M324 538l6 16" stroke="#a9723f" stroke-width="4"/>
<path d="M596 556l-6-44h44l-6 44Z" fill="#a9643d"/><path d="M660 556l-6-44h44l-6 44Z" fill="#a9643d"/>
<g><rect x="60" y="668" width="130" height="18" rx="5" fill="#8d5a38"/><path d="M78 684l-12 140M172 684l12 140" stroke="#4a2c1b" stroke-width="13" stroke-linecap="round"/></g>
<g><rect x="770" y="668" width="130" height="18" rx="5" fill="#b57a4c"/><path d="M788 684l-12 140M882 684l12 140" stroke="#5f3a24" stroke-width="13" stroke-linecap="round"/></g>
<path d="M0 900v-34c500 14 1100 14 1600 0v34Z" fill="#3d2618"/>`);

// Dec 29: one lamp carried on a dark road, and who can see because of it.
const day29 = wrap(`${g('sky', [0, '#122a3d'], [.4, '#284b60'], [.6, '#54707a'], [1, '#54707a'])}${g('land', [0, '#2f574e'], [1, '#17332d'])}${g('road', [0, '#b98c5c'], [1, '#d9ab72'])}${r('glow', [0, '#ffe6b0', .95], [.25, '#ffcf87', .55], [.6, '#ffb75a', .18], [1, '#ffb75a', 0])}`, `
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}<g transform="translate(60 30)">${stars}</g>
<path d="M0 520c200-120 420-140 620-60s380 60 560-30 300-80 420-40V900H0Z" fill="#2b5058"/>
<g>${home(1150, 420, 52, 46, '#1b3640', 1)}${home(1208, 412, 44, 66, '#17303a', 1)}${home(1258, 406, 58, 44, '#1b3640', 1)}${home(1322, 400, 46, 60, '#17303a', 1)}${home(1374, 400, 54, 40, '#1b3640', 1)}</g>
<path d="M0 620c300-90 700-90 1040-30s420 10 560-20V900H0Z" fill="url(#land)"/>
<path d="M1230 420c-30 60-130 90-240 130s-330 60-420 130-120 130-130 220h480c0-110 60-190 190-240s170-130 160-240Z" fill="url(#road)" opacity=".55"/>
<circle cx="770" cy="560" r="400" fill="url(#glow)"/>
<ellipse cx="770" cy="800" rx="430" ry="70" fill="#ffd28a" opacity=".28"/>
${shepherd(500, 806, 236, '#4a6b5f', { staff: 0 })}${shepherd(600, 812, 150, '#8a5136', { staff: 0 })}
${shepherd(700, 806, 262, '#1d3833', { staff: 0 })}
<path d="M728 640l44-40" stroke="#1d3833" stroke-width="24" stroke-linecap="round"/><path d="M776 598v-16" stroke="#3a2a1d" stroke-width="5"/>
<g><path d="M758 584h36l6 52h-48Z" fill="#fff1d2"/><path d="M756 580h40v8h-40ZM750 634h52v9h-52Z" fill="#8a4f2c"/><path d="M776 592c10 12 12 28 0 38-12-10-10-26 0-38Z" fill="#ffb54d"/></g>
${shepherd(900, 806, 226, '#6d3b2c', { staff: 0, d: -1 })}${shepherd(1010, 812, 244, '#3b5f63', { staff: 1 })}
<path d="M0 900v-50c280-30 560 6 800 10s520-10 800-34v74Z" fill="#0f2621"/>`);

// Dec 30: twelve stones beside the Jordan (Joshua 4), first light.
const stone = (x, y, rx, ry, c, t = 0) => `<g transform="translate(${x} ${y}) rotate(${t})"><path d="M${-rx} ${ry * .25}C${-rx} ${-ry * .7} ${-rx * .5} ${-ry} ${rx * .05} ${-ry}S${rx} ${-ry * .6} ${rx} ${ry * .2} ${rx * .6} ${ry} 0 ${ry} ${-rx} ${ry * .9} ${-rx} ${ry * .25}Z" fill="${c}"/><path d="M${-rx * .1} ${-ry * .82}C${rx * .5} ${-ry * .86} ${rx * .84} ${-ry * .5} ${rx * .86} ${ry * .05} ${rx * .6} ${-ry * .4} ${rx * .3} ${-ry * .6} ${-rx * .1} ${-ry * .82}Z" fill="#ffe2a8" opacity=".6"/></g>`;
const reeds = (x, y, n, h) => Array.from({ length: n }, (_, i) => { const a = (i - n / 2) * 7, k = h * (.7 + rnd() * .4); return `<path d="M${x + i * 11} ${y}q${a * .3} ${-k * .6} ${a} ${-k}" stroke="#2b5146" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="${x + i * 11 + a}" cy="${y - k}" rx="5" ry="15" fill="#8a5a36"/>`; }).join('');
const day30 = wrap(`${g('sky', [0, '#2b4a5c'], [.24, '#74868a'], [.4, '#e2a26a'], [.5, '#f9d8a0'], [1, '#f9d8a0'])}${g('water', [0, '#f3c995'], [.3, '#8fb0a9'], [1, '#3f7079'])}${g('bank', [0, '#58806f'], [1, '#2b5146'])}`, `
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
<circle cx="1080" cy="410" r="430" fill="url(#sun)"/><circle cx="1080" cy="408" r="60" fill="#fff1d2"/>
<path d="M0 440c220-70 420-70 640-20s500 40 960-30V640H0Z" fill="#8fa594"/><path d="M0 480c260-40 520-30 800 0s520 10 800-20v180H0Z" fill="#5f8877"/>
<path d="M0 520c400-20 1100-20 1600-4V900H0Z" fill="url(#water)"/>
<g fill="#fff1d2" opacity=".75"><rect x="1030" y="532" width="100" height="7" rx="3"/><rect x="1006" y="556" width="146" height="7" rx="3"/><rect x="1040" y="582" width="86" height="7" rx="3"/><rect x="1000" y="612" width="160" height="8" rx="4"/><rect x="1046" y="644" width="80" height="8" rx="4"/></g>
<g stroke="#e8f0e6" stroke-width="5" stroke-linecap="round" opacity=".35"><path d="M820 590h110M1240 600h150M1340 660h170M900 680h90M1200 720h180"/></g>
<path d="M0 600c200-40 460-30 640 20s230 90 330 160 230 110 400 120H0Z" fill="url(#bank)"/>
${reeds(60, 640, 8, 170)}${reeds(1440, 800, 9, 190)}
<ellipse cx="470" cy="800" rx="300" ry="28" fill="#17332d" opacity=".5"/>
${stone(270, 760, 78, 46, '#6f6a62', -4)}${stone(410, 768, 80, 48, '#8c7a67')}${stone(556, 766, 82, 48, '#746f68', 3)}${stone(690, 762, 72, 44, '#95816b')}
${stone(338, 690, 74, 44, '#8f7c68', 4)}${stone(478, 690, 76, 46, '#6d6861', -3)}${stone(616, 690, 74, 44, '#887561', 2)}
${stone(408, 618, 68, 42, '#75706a', -4)}${stone(546, 616, 70, 42, '#94806a', 3)}
${stone(440, 548, 58, 36, '#8a7763', 5)}${stone(548, 550, 54, 36, '#6f6a63', -5)}${stone(496, 486, 56, 36, '#9a866f')}
<path d="M0 900v-60c240-34 500-6 740 18s420 30 640 42Z" fill="#17332d"/>`);

// Dec 31: the year ahead is a road we have not walked. A lamp is burning beside it.
const day31 = wrap(`${g('sky', [0, '#0f2538'], [.3, '#264a62'], [.46, '#7d8486'], [.56, '#efb67c'], [.62, '#fbe0ae'], [1, '#fbe0ae'])}${g('land', [0, '#3f6a5f'], [1, '#1c3c35'])}${g('road', [0, '#ffe3b0'], [.35, '#c79a6b'], [1, '#8d6a4c'])}`, `
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}<g transform="translate(-40 60)">${stars}</g>
<ellipse cx="860" cy="500" rx="620" ry="190" fill="url(#sun)"/>
<path d="M0 500c240-60 460-40 700-4s560 10 900-30V900H0Z" fill="#6f8f88"/><path d="M0 540c200-20 400 0 600 6s600-20 1000-30V640H0Z" fill="#dfe5d6" opacity=".35"/>
<path d="M0 600c260-70 560-100 840-96s520 40 760 80V900H0Z" fill="url(#land)"/>
<path d="M836 504c60 26 110 44 96 78s-190 60-250 120S560 820 540 900h560c-16-100-80-150-70-196s70-70 44-122-150-62-214-78Z" fill="url(#road)"/>
<g fill="#2a4f47"><circle cx="1290" cy="520" r="34"/><circle cx="1325" cy="505" r="40"/><circle cx="1362" cy="524" r="32"/><path d="M1318 530h12v60h-12Z"/></g>
<circle cx="330" cy="610" r="330" fill="url(#lamp)"/>
<g>${[[0, 812, 170], [180, 820, 150], [340, 826, 150], [60, 760, 150], [220, 766, 160], [390, 780, 120], [0, 706, 130], [140, 710, 150], [300, 716, 150]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="14" fill="${['#6f7a72', '#5d6a63', '#7d837a'][i % 3]}"/>`).join('')}</g>
<g><path d="M226 706c-10-32 14-52 60-52 36 0 48 8 80 2 12-2 16 9 6 15-22 14-28 35-52 35Z" fill="#c98b4e"/><ellipse cx="286" cy="656" rx="26" ry="7" fill="#7a4526"/><path d="M372 652c-20-28 6-40 2-72 26 22 30 54 10 72Z" fill="#fff1d2"/><path d="M374 650c-9-15 3-22 3-38 13 12 13 28 5 38Z" fill="#ffb54d"/></g>
<path d="M0 900v-40c300-10 560 10 800 14s520-8 800-30v56Z" fill="#102822"/>`);

const out = process.argv[2] || '.';
fs.mkdirSync(out, { recursive: true });
[day26, day27, day28, day29, day30, day31].forEach((s, i) => fs.writeFileSync(`${out}/day-${i + 1}.svg`, s));
