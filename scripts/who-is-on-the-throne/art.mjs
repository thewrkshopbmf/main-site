// Draws the pictures for Who Is on the Throne? (morning-text cards), in the style of
// scripts/now-that-he-has-come/art.mjs.   node scripts/who-is-on-the-throne/art.mjs <folder>
// 1600x900 SVG: usable as the wide cover, and cropped to 1200x630 for assets/today/day-<date>-card.jpg.
import fs from 'fs';
const W = 1600, H = 900;
const g = (id, ...s) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const r = (id, ...s) => `<radialGradient id="${id}">${s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 60 }, () => `<circle cx="${rnd() * W}" cy="${rnd() * 260}" r="${1 + rnd() * 1.7}" fill="#fff" opacity="${.2 + rnd() * .45}"/>`).join('');
const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${r('sun', [0, '#fff0cc', .95], [.3, '#ffe2a8', .5], [.65, '#ffdc9c', .14], [1, '#ffdc9c', 0])}${r('lamp', [0, '#ffd28a', .75], [.45, '#ffb75a', .28], [1, '#ffb75a', 0])}${defs}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>${body}</svg>`;
const dawn = g('sky', [0, '#2b4a5c'], [.24, '#6f8184'], [.4, '#dc9c66'], [.54, '#f8d39a'], [1, '#f8d79c']);
const green = g('land', [0, '#58806f'], [1, '#23463d']);
const road = g('road', [0, '#ffe3b0'], [1, '#b98a5c']);
const sheep = (x, y, s, d = 1, graze = 0) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})"><path d="M-20 -14v16M-12 -12v14M12 -12v14M19 -14v16" stroke="#2b2a26" stroke-width="4.5" stroke-linecap="round"/><g fill="#f4e8d0"><ellipse cx="0" cy="-24" rx="29" ry="17"/><circle cx="-20" cy="-30" r="11"/><circle cx="-6" cy="-37" r="12"/><circle cx="9" cy="-36" r="12"/><circle cx="21" cy="-29" r="11"/><circle cx="-14" cy="-17" r="10"/><circle cx="12" cy="-16" r="10"/></g><g transform="translate(${graze ? '33 -12' : '34 -36'}) rotate(${graze ? 55 : 18})"><ellipse rx="11" ry="7.5" fill="#2b2a26"/><ellipse cx="-8" cy="-6" rx="6" ry="3" transform="rotate(-35 -8 -6)" fill="#2b2a26"/></g></g>`;

// Jan 1: the year is a road, and the throne at the end of it is not empty of light.
const d1 = wrap(dawn + green + road + g('gold', [0, '#e9bd72'], [1, '#a9743a']), `${stars}
<circle cx="800" cy="360" r="560" fill="url(#sun)"/>
${[-60, -42, -25, -9, 9, 25, 42, 60].map(a => `<path d="M800 330L${800 + 1100 * Math.sin((a - 3) * Math.PI / 180)} ${330 - 1100 * Math.cos((a - 3) * Math.PI / 180)}L${800 + 1100 * Math.sin((a + 3) * Math.PI / 180)} ${330 - 1100 * Math.cos((a + 3) * Math.PI / 180)}Z" fill="#fff0cf" opacity=".14"/>`).join('')}
<path d="M0 520c240-70 460-60 700-20s560 30 900-40V900H0Z" fill="#7d9c8b"/>
<path d="M0 640c260-40 480-170 800-172s560 130 800 172V900H0Z" fill="url(#land)"/>
<path d="M764 470h72c30 60-60 90-40 150s170 120 220 280H560c10-140 130-190 130-270s60-90 74-160Z" fill="url(#road)"/>
<circle cx="800" cy="330" r="190" fill="url(#sun)"/>
<g><path d="M712 474V270c0-46 34-78 88-98 54 20 88 52 88 98v204Z" fill="url(#gold)"/><path d="M736 380V276c0-32 24-54 64-70 40 16 64 38 64 70v104Z" fill="#fff1d2"/><path d="M694 380h212v28H694z" fill="#e9bd72"/><path d="M720 408h160v66H720z" fill="#a9743a"/><path d="M684 346h30v128h-30zM886 346h30v128h-30z" fill="#c8934a"/><circle cx="699" cy="340" r="17" fill="#f3d08d"/><circle cx="901" cy="340" r="17" fill="#f3d08d"/><path d="M660 474h280v16H660zM636 490h328v16H636z" fill="#dfe5d6"/></g>
<path d="M0 900v-50c280-30 560 4 800 8s520-8 800-32v74Z" fill="#17332d"/>`);

// Jan 2: crucified, risen, enthroned.
const d2 = wrap(dawn + green + g('rock', [0, '#8d8a7c'], [1, '#56594f']) + road, `${stars}
<circle cx="980" cy="430" r="520" fill="url(#sun)"/>
<path d="M0 520c300-60 700-50 1000-20s420 10 600-20V900H0Z" fill="#7d9c8b"/>
<path d="M1330 520v-200M1290 360h80M1440 520v-148M1412 400h56M1226 520v-144M1198 404h56" stroke="#34524c" stroke-width="11"/>
<path d="M0 900V420c60-120 190-210 360-214 210-4 370 120 430 300 30 90 50 170 60 230v164Z" fill="url(#rock)"/>
<path d="M120 330c90-70 180-80 270-60M480 300c80 40 130 100 160 170" stroke="#a9a796" stroke-width="8" fill="none" stroke-linecap="round" opacity=".6"/>
<path d="M0 730c300-40 700-30 1000 0s420 10 600-14v184H0Z" fill="url(#land)"/>
<circle cx="440" cy="560" r="330" fill="url(#lamp)"/>
<path d="M300 744V560a140 140 0 0 1 280 0v184Z" fill="#fff1d2"/><path d="M344 744V570a96 96 0 0 1 192 0v174Z" fill="#ffe2a8"/>
<circle cx="716" cy="640" r="122" fill="#74756a"/><circle cx="716" cy="640" r="122" fill="none" stroke="#a9a796" stroke-width="7"/><path d="M660 590c30-30 70-36 104-20" stroke="#a9a796" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M920 770h500v36H920zM880 806h580v44H880z" fill="#c9c3ae"/><path d="M920 770h500v9H920zM880 806h580v9H880z" fill="#f4e8d0"/>
<g transform="translate(1170 738)" fill="none" stroke="#4a2f1d" stroke-linecap="round"><ellipse rx="126" ry="34" stroke-width="13"/><path d="M-124 -6C-70 -52 60 -48 124 6M-120 10C-40 50 70 44 122 -8" stroke-width="10"/><path d="M-110 -22l-24-26M-66 -36l-8-34M-14 -42l14-32M42 -40l26-28M94 -28l30-22M-90 24l-28 20M-30 36l-8 26M34 36l16 24M92 24l30 16" stroke-width="7"/></g>
<path d="M0 900v-40c300-20 900-20 1600 0v40Z" fill="#17332d"/>`);

// Jan 3: the same storm finds both houses. This one was built on rock.
const rain = Array.from({ length: 110 }, () => { const x = rnd() * 1700, y = rnd() * 640; return `<path d="M${x} ${y}l-14 ${34 + rnd() * 26}"/>`; }).join('');
const d3 = wrap(g('sky', [0, '#1b2f3d'], [.5, '#4b6672'], [.75, '#9aa79c'], [1, '#9aa79c']) + g('rock', [0, '#7d837a'], [1, '#3f4a45']) + g('water', [0, '#5f8791'], [1, '#1f4350']), `
<g fill="#2b4250"><ellipse cx="300" cy="120" rx="360" ry="90"/><ellipse cx="820" cy="80" rx="420" ry="100"/><ellipse cx="1360" cy="130" rx="380" ry="96"/></g><g fill="#38525f"><ellipse cx="540" cy="170" rx="260" ry="56"/><ellipse cx="1100" cy="180" rx="280" ry="56"/></g>
<path d="M1330 180l-66 130h52l-46 120 130-164h-56l54-86Z" fill="#ffe6b5" opacity=".9"/>
<path d="M0 600c200-40 420-50 640-20s600 30 960-20v340H0Z" fill="#48636a"/>
<path d="M360 900c10-120 60-230 170-270 60-22 130-16 200-22 110-8 220-14 310 20 110 42 170 140 190 272Z" fill="url(#rock)"/>
<path d="M430 760l110-80 90 40M700 660l80 90 130-30M980 690l70 90 90 20" stroke="#a3a99d" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
<circle cx="800" cy="500" r="300" fill="url(#lamp)"/>
<path d="M600 616V420h400v196Z" fill="#e3d3b2"/><path d="M560 430L800 270l240 160Z" fill="#7a4631"/><path d="M900 290h46v70l-46-30Z" fill="#5a3626"/>
<path d="M764 616V510a36 36 0 0 1 72 0v106Z" fill="#5a3a26"/><g fill="#ffdc94"><rect x="640" y="470" width="78" height="72" rx="4"/><rect x="882" y="470" width="78" height="72" rx="4"/></g><path d="M679 470v72M640 506h78M921 470v72M882 506h78" stroke="#7a4631" stroke-width="7"/>
<g stroke="#dfe9ea" stroke-width="3" opacity=".38" stroke-linecap="round">${rain}</g>
<path d="M0 760c80-36 150-36 230 0s150 36 230 0 150-36 230 0 150 36 230 0 150-36 230 0 150 36 230 0 150-36 220 0v140H0Z" fill="url(#water)"/>
<path d="M0 820c80-30 150-30 230 0s150 30 230 0 150-30 230 0 150 30 230 0 150-30 230 0 150 30 230 0 150-30 220 0v80H0Z" fill="#183742"/>
<path d="M60 770q60-26 120 0M520 776q60-26 120 0M980 772q60-26 120 0M1330 776q60-26 120 0" stroke="#dfe9ea" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`);

// Jan 4: the road Peter expected and the road Jesus named.
const man = (x, y, h, c) => { const s = h / 100; return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="0" cy="-90" r="9"/><path d="M-8 -80H8c8 2 12 8 13 17l5 55c.4 4-3 5-6 5H-19c-4 0-6-2-5.5-6l6-54c1-9 4-15 10.5-17Z"/><path d="M-7 -5h7v7h-9ZM4 -5h7l2 7H4Z"/><path d="M-18 -40c12 4 25 4 37 0l.6 5c-12 4-26 4-38.4 0Z" fill="#c98b4e"/></g>`; };
const d4 = wrap(dawn + green + road, `${stars}
<circle cx="1130" cy="360" r="520" fill="url(#sun)"/><circle cx="1130" cy="358" r="54" fill="#fff1d2"/>
<path d="M0 500c200-50 460-40 700 0s500-10 900-40V900H0Z" fill="#7d9c8b"/>
<g fill="#4b6a62"><path d="M120 470V340h54v-40h40v40h60v-70h50v70h64v130Z"/><path d="M130 326h12v14h-12zM154 326h12v14h-12zM280 256h12v14h-12zM306 256h12v14h-12z"/></g>
<path d="M740 620c120-120 230-232 390-236s290 110 470 176V900H740Z" fill="#5f8877"/>
<path d="M1130 392V214M1072 270h116" stroke="#3a2a1d" stroke-width="18" stroke-linecap="square"/>
<path d="M0 640c300-60 560-50 800-20s520 10 800-30V900H0Z" fill="url(#land)"/>
<path d="M660 900c0-90 20-140 60-190C660 640 480 620 380 560s-90-60-130-90h70c40 40 130 60 210 90s190 60 250 100c60-60 200-90 250-140s40-80 80-120h50c-20 60 20 90-50 160s-230 100-260 170 20 120 40 170Z" fill="url(#road)"/>
${man(770, 800, 230, '#1d3833')}
<path d="M0 900v-44c300-24 560 0 800 6s520-6 800-26v64Z" fill="#17332d"/>`);

// Jan 5: "What then is this bleating of sheep in my ears?"
const d5 = wrap(g('sky', [0, '#223650'], [.3, '#6d5f74'], [.48, '#cf8a62'], [.6, '#f4c48a'], [1, '#f4c48a']) + green, `${stars}
<circle cx="420" cy="500" r="430" fill="url(#sun)"/><path d="M350 520a70 70 0 0 1 140 0Z" fill="#fff1d2"/>
<path d="M0 520c260-50 520-40 800-10s520 10 800-30V900H0Z" fill="#71806f"/>
<g><path d="M1120 610l110-180 110 180Z" fill="#e3d3b2"/><path d="M1230 430l110 180h-60Z" fill="#c4ae86"/><path d="M1206 610l24-90 24 90Z" fill="#4a2f1d"/><path d="M1360 620l84-136 84 136Z" fill="#d3bf98"/><path d="M1444 484l84 136h-46Z" fill="#b29a73"/></g>
<path d="M0 640c300-70 640-60 940-24s460 10 660-20V900H0Z" fill="url(#land)"/>
<path d="M1040 760V250" stroke="#3a2a1d" stroke-width="15" stroke-linecap="round"/><circle cx="1040" cy="242" r="16" fill="#e9bd72"/>
<path d="M1036 276H830c22 40 22 70 0 104 22 34 22 66 0 104h206Z" fill="#8a3f33"/><path d="M892 414l-14-66 34 28 24-42 24 42 34-28-14 66Z" fill="#f0c987"/><rect x="876" y="424" width="108" height="14" fill="#f0c987"/>
${sheep(260, 690, 1.25, 1, 1)}${sheep(430, 720, 1.5)}${sheep(620, 690, 1.25, -1, 1)}${sheep(800, 740, 1.6, -1)}${sheep(330, 800, 1.95)}${sheep(570, 812, 2, 1, 1)}${sheep(1240, 720, 1.4, -1, 1)}${sheep(1400, 780, 1.8, -1)}
<path d="M0 900v-50c300-30 560 4 800 10s520-8 800-30v70Z" fill="#142c27"/>`);

// Jan 6: bread by the lake.
const loaf = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0c-22-60 30-104 110-104S132 -60 110 0Z" fill="${c}"/><path d="M-62 -82l26 44M-14 -100l22 52M38 -96l18 46" stroke="#f8dfae" stroke-width="12" stroke-linecap="round"/><path d="M-92 -30c8-34 34-54 70-62" stroke="#ffe9c0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/></g>`;
const d6 = wrap(dawn + g('water', [0, '#f0c08a'], [.4, '#8fb0a9'], [1, '#3f7079']) + g('table', [0, '#a9754b'], [1, '#6a432b']), `${stars}
<circle cx="1060" cy="410" r="460" fill="url(#sun)"/><circle cx="1060" cy="408" r="62" fill="#fff1d2"/>
<path d="M0 470c200-90 420-90 660-30s520 30 940-20v120H0Z" fill="#7d9c8b"/>
<path d="M0 510h1600v240H0Z" fill="url(#water)"/><g fill="#fff1d2" opacity=".75"><rect x="1000" y="522" width="120" height="8" rx="4"/><rect x="980" y="550" width="160" height="8" rx="4"/><rect x="1016" y="580" width="96" height="8" rx="4"/><rect x="970" y="612" width="180" height="9" rx="4"/></g>
<path d="M250 560h190c-14 34-40 46-90 46s-86-12-100-46Z" fill="#4a2f1d"/><path d="M344 556V430l84 110h-84Z" fill="#f4e8d0"/><path d="M336 560V424" stroke="#3a2a1d" stroke-width="7"/>
<path d="M0 690h1600v210H0Z" fill="url(#table)"/><path d="M0 690h1600v14H0Z" fill="#d7a25c"/><path d="M0 770h1600M0 840h1600" stroke="#5a3621" stroke-width="4" opacity=".4"/>
<circle cx="760" cy="700" r="360" fill="url(#lamp)" opacity=".6"/>
<path d="M430 800h560l-30 34H470Z" fill="#f4e8d0"/>${loaf(620, 806, 1.35, '#b9743a')}${loaf(836, 810, 1.05, '#c98b4e')}
<g transform="translate(1210 800)"><path d="M-150 -130h300l-34 140h-232Z" fill="#a8763f"/>${[0, 1, 2, 3].map(i => `<path d="M${-146 + i * 8} ${-104 + i * 32}H${146 - i * 8}" stroke="#7a4f28" stroke-width="7"/>`).join('')}${[-100, -50, 0, 50, 100].map(x => `<path d="M${x} -130L${x * .8} 10" stroke="#c9995c" stroke-width="7"/>`).join('')}<ellipse cx="0" cy="-130" rx="154" ry="24" fill="#c9995c"/><ellipse cx="0" cy="-132" rx="132" ry="15" fill="#5a3621"/><path d="M-90 -134c0-40 70-48 84-6M0 -136c4-46 84-46 92 0" fill="#c98b4e"/></g>`);

// Jan 7: the light reaches what we stopped noticing.
const d7 = wrap(g('sky', [0, '#152a2f'], [1, '#1e3a3b']) + g('floor', [0, '#5f4330'], [1, '#2d2019']) + `<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffd28a" stop-opacity="0"/></linearGradient>`, `
<g fill="#26474a" opacity=".65">${[[60, 110, 170], [270, 90, 130], [720, 110, 150], [1010, 80, 170], [1330, 130, 160], [150, 250, 130], [620, 260, 140], [900, 240, 160], [1240, 280, 140], [1420, 420, 140], [560, 430, 120], [1090, 430, 130]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="12"/>`).join('')}</g>
<path d="M0 680h1600v220H0Z" fill="url(#floor)"/><path d="M0 760h1600M0 836h1600" stroke="#1d1510" stroke-width="4" opacity=".5"/>
<path d="M430 440L1500 520V850H980Z" fill="url(#beam)" opacity=".6"/>
<circle cx="400" cy="440" r="380" fill="url(#lamp)"/>
<path d="M210 700l24-190h330l24 190h-34l-20-150H264l-20 150Z" fill="#5a3621"/><rect x="180" y="486" width="440" height="32" rx="6" fill="#8d5a38"/>
<g transform="translate(400 486)"><path d="M-78 0c-12-38 16-62 72-62 44 0 60 10 98 2 14-3 20 11 8 18-28 17-34 42-64 42Z" fill="#c98b4e"/><ellipse cx="-6" cy="-60" rx="32" ry="8" fill="#7a4526"/><path d="M100 -64c-24-34 8-48 2-88 32 28 38 66 14 88Z" fill="#fff1d2"/><path d="M103 -66c-11-18 4-27 4-46 16 15 16 34 6 46Z" fill="#ffb54d"/></g>
<g transform="translate(1210 800)"><ellipse cx="0" cy="6" rx="230" ry="20" fill="#120d0a" opacity=".6"/><path d="M-190 -140h380V0h-380Z" fill="#7a4c30"/><path d="M-196 -140c0-70 50-100 100-100H96c50 0 100 30 100 100Z" fill="#94603c"/><path d="M-190 -140h380v12h-380Z" fill="#3a2417"/><path d="M-120 -238V0M120 -238V0" stroke="#c9995c" stroke-width="18"/><rect x="-30" y="-160" width="60" height="66" rx="8" fill="#e9bd72"/><circle cx="0" cy="-134" r="9" fill="#3a2417"/><path d="M-4 -130h8l5 22h-18Z" fill="#3a2417"/><path d="M-190 -138V0" stroke="#ffe2a8" stroke-width="8" opacity=".7"/></g>`);

const out = process.argv[2] || '.';
fs.mkdirSync(out, { recursive: true });
[d1, d2, d3, d4, d5, d6, d7].forEach((s, i) => fs.writeFileSync(`${out}/day-${i + 1}.svg`, s));
