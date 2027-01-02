// 產生圖示與分享圖。執行：node tools/make-icons.js（需要 playwright 與網路字型）
const {chromium} = require('playwright'), path = require('path'), fs = require('fs');
const hy = 610, cx = 512; // 地平線與消失點
let rays = '', lines = '';
for (let a = 0; a < 360; a += 20) {
  const p = d => `${cx + 1200*Math.cos(d*Math.PI/180)} ${hy-60 + 1200*Math.sin(d*Math.PI/180)}`;
  rays += `M${cx} ${hy-60}L${p(a+5)}L${p(a+15)}Z`;
}
for (let k = -9; k <= 9; k++) lines += `M${cx + k*34} ${hy}L${cx + k*250} 1024`;
for (const y of [628, 656, 698, 762, 860, 1000]) lines += `M0 ${y}H1024`;
const defs = `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#4a0d1c"/><stop offset=".55" stop-color="#b3261e"/><stop offset="1" stop-color="#f59a3c"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#a3301f"/><stop offset="1" stop-color="#3a0916"/></linearGradient>
<linearGradient id="face" x2=".6" y2="1"><stop stop-color="#fff3d2"/><stop offset="1" stop-color="#f0c67e"/></linearGradient>
<linearGradient id="side" x2="0" y2="1"><stop stop-color="#e08a35"/><stop offset="1" stop-color="#7a2a14"/></linearGradient>
<linearGradient id="ray" x2="0" y2="1"><stop stop-color="#ffb65c" stop-opacity=".22"/><stop offset="1" stop-color="#ffd58a" stop-opacity=".5"/></linearGradient>
`;
const icon = star => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>
${defs}</defs>
<rect width="1024" height="${hy}" fill="url(#sky)"/><path d="${rays}" fill="url(#ray)"/>
<circle cx="${cx}" cy="${hy-60}" r="400" fill="#ffb347"/>
<rect y="${hy}" width="1024" height="${1024-hy}" fill="url(#floor)"/>
<path d="${lines}" stroke="#f2ae55" stroke-width="7" opacity=".75" fill="none"/>
<ellipse cx="560" cy="838" rx="330" ry="42" fill="#25050e" opacity=".75"/>
<path d="M480 220H556A310 310 0 0 1 556 840H480Z" fill="url(#side)"/>
<circle cx="480" cy="530" r="310" fill="url(#face)"/>
<circle cx="480" cy="530" r="258" fill="none" stroke="#a3161a" stroke-width="22"/>
<text x="480" y="530" text-anchor="middle" dominant-baseline="central" font-family="LXGW WenKai TC" font-weight="700" font-size="370" fill="#a3161a" stroke="#a3161a" stroke-width="13" stroke-linejoin="round">帥</text>
${star ? `<path d="M850 80Q860 150 930 160Q860 170 850 240Q840 170 770 160Q840 150 850 80Z" fill="#fff3d2"/>` : ''}
</svg>`;

// 48 以下的小圖：拿掉棋盤、光芒和星芒，只留棋子
const small = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#a3161a"/>
<circle cx="50" cy="50" r="${n > 16 ? 45 : 48}" fill="#ffe9bd"/>
<text x="50" y="${n > 16 ? 51 : 50}" text-anchor="middle" dominant-baseline="central" font-family="${n > 16 ? 'LXGW WenKai TC' : 'Noto Sans TC'}" font-weight="700" font-size="${n > 16 ? 72 : 84}" fill="#a3161a" stroke="#a3161a" stroke-width="${n > 16 ? 3 : 0}">帥</text></svg>`;

// 分享圖 1200×630：重點都在正中間 630×630，兩側只放可以被裁掉的棋子
const disc = (x, y, r, turn, ch, color) => {
  const dark = !ch;
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${r*.13}" rx="${r}" ry="${r}" fill="${dark ? '#5a2f0d' : '#a06a28'}"/><g transform="rotate(${turn})">
<circle r="${r}" fill="${dark ? '#b87535' : 'url(#face)'}"/><circle r="${r*.84}" fill="none" stroke="${dark ? '#6d3c17' : color}" stroke-width="${r*.07}"/>` +
    (dark ? `<circle r="${r*.34}" fill="none" stroke="#6d3c17" stroke-width="${r*.05}"/>`
      : `<text text-anchor="middle" dominant-baseline="central" font-family="LXGW WenKai TC" font-weight="700" font-size="${r*1.2}" fill="${color}" stroke="${color}" stroke-width="${r*.04}">${ch}</text>`) + '</g></g>';
};
const RED = '#a3161a', INK = '#17171a';
let beams = '', floor = '', spark = '';
for (let a = 0; a < 360; a += 15) {
  const q = (d, l) => `${600 + l*Math.cos(d*Math.PI/180)} ${350 + l*Math.sin(d*Math.PI/180)}`;
  beams += `M600 350L${q(a+3.5, 900)}L${q(a+11, 900)}Z`;
}
for (let k = 0; k < 24; k++) {
  const l = k % 2 ? 62 : k % 4 ? 120 : 165, a = (k*15 - 90)*Math.PI/180;
  spark += `${k ? 'L' : 'M'}${600 + l*Math.cos(a)} ${338 + l*Math.sin(a)}`;
}
for (let k = -16; k <= 16; k++) floor += `M${600 + k*38} 420L${600 + k*170} 630`;
for (const y of [434, 458, 494, 548, 618]) floor += `M0 ${y}H1200`;
const share = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs>${defs}</defs>
<rect width="1200" height="420" fill="url(#sky)"/><path d="${beams}" fill="url(#ray)"/>
<circle cx="600" cy="420" r="285" fill="#ffb347"/>
<rect y="420" width="1200" height="210" fill="url(#floor)"/><path d="${floor}" stroke="#f2ae55" stroke-width="4" opacity=".55" fill="none"/>
${disc(110, 150, 74, -24, '俥', RED)}${disc(232, 318, 62, 18, '', '')}${disc(86, 470, 88, 12, '兵', RED)}
${disc(1092, 158, 74, 22, '馬', INK)}${disc(972, 312, 62, -16, '', '')}${disc(1116, 474, 88, -14, '卒', INK)}
<ellipse cx="600" cy="478" rx="270" ry="20" fill="#25050e" opacity=".55"/>
<path d="${spark}Z" fill="#fff6dc"/>
${disc(474, 342, 122, -12, '帥', RED)}${disc(726, 342, 122, 12, '將', INK)}
<text x="600" y="112" text-anchor="middle" dominant-baseline="central" font-family="LXGW WenKai TC" font-weight="700" font-size="164" letter-spacing="18" fill="#fff3d2" stroke="#4a0d1c" stroke-width="22" stroke-linejoin="round" paint-order="stroke">象棋</text>
<text x="600" y="560" text-anchor="middle" dominant-baseline="central" font-family="Noto Sans TC" font-weight="900" font-size="48" fill="#fff" stroke="#3a0916" stroke-width="12" stroke-linejoin="round" paint-order="stroke">兩個人，一支手機就開戰</text>
</svg>`;
const ROOT = path.join(__dirname, '..');
const FONTS = 'https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@700&family=Noto+Sans+TC:wght@700;900&display=swap';
// ICO：把數張 PNG 包成一個檔案
function ico(pngs) {
  const head = Buffer.alloc(6 + 16*pngs.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let at = head.length;
  pngs.forEach(([n, b], i) => {
    const o = 6 + 16*i;
    head[o] = n; head[o+1] = n;
    head.writeUInt16LE(1, o+4); head.writeUInt16LE(24, o+6);
    head.writeUInt32LE(b.length, o+8); head.writeUInt32LE(at, o+12);
    at += b.length;
  });
  return Buffer.concat([head, ...pngs.map(p => p[1])]);
}
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  async function shot(svg, w, h, opt = {}) {
    await page.setViewportSize({width: w, height: h});
    await page.setContent(`<link rel="stylesheet" href="${FONTS}"><style>body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${svg}`, {waitUntil: 'networkidle'});
    const ok = await page.evaluate(async () => (await document.fonts.load('700 40px "LXGW WenKai TC"', '帥')).length && (await document.fonts.load('900 40px "Noto Sans TC"', '帥')).length);
    if (!ok) throw new Error('字型載入失敗');
    return page.screenshot(opt);
  }
  const save = (f, b) => fs.writeFileSync(path.join(ROOT, f), b);
  for (const n of [512, 192]) save(`icons/icon-${n}.png`, await shot(icon(true), n, n));
  save('apple-touch-icon.png', await shot(icon(true), 180, 180));
  save('icons/icon-maskable-512.png', await shot(icon(false), 512, 512)); // 星芒在安全範圍外，拿掉
  const tiny = [];
  for (const n of [16, 32, 48]) tiny.push([n, await shot(small(n), n, n)]);
  save('icons/icon-32.png', tiny[1][1]);
  save('favicon.ico', ico(tiny));
  save('icons/share.jpg', await shot(share, 1200, 630, {type: 'jpeg', quality: 88}));
  await browser.close();
})();
