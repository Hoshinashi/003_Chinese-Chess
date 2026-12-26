// 產生主畫面圖示。執行：node tools/make-icons.js（需要 playwright 與網路字型）
const {chromium} = require('playwright'), path = require('path');
const hy = 610, cx = 512; // 地平線與消失點
let rays = '', lines = '';
for (let a = 0; a < 360; a += 20) {
  const p = d => `${cx + 1200*Math.cos(d*Math.PI/180)} ${hy-60 + 1200*Math.sin(d*Math.PI/180)}`;
  rays += `M${cx} ${hy-60}L${p(a+5)}L${p(a+15)}Z`;
}
for (let k = -9; k <= 9; k++) lines += `M${cx + k*34} ${hy}L${cx + k*250} 1024`;
for (const y of [628, 656, 698, 762, 860, 1000]) lines += `M0 ${y}H1024`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#4a0d1c"/><stop offset=".55" stop-color="#b3261e"/><stop offset="1" stop-color="#f59a3c"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#a3301f"/><stop offset="1" stop-color="#3a0916"/></linearGradient>
<linearGradient id="face" x2=".6" y2="1"><stop stop-color="#fff3d2"/><stop offset="1" stop-color="#f0c67e"/></linearGradient>
<linearGradient id="side" x2="0" y2="1"><stop stop-color="#e08a35"/><stop offset="1" stop-color="#7a2a14"/></linearGradient>
<linearGradient id="ray" x2="0" y2="1"><stop stop-color="#ffb65c" stop-opacity=".22"/><stop offset="1" stop-color="#ffd58a" stop-opacity=".5"/></linearGradient>
</defs>
<rect width="1024" height="${hy}" fill="url(#sky)"/><path d="${rays}" fill="url(#ray)"/>
<circle cx="${cx}" cy="${hy-60}" r="400" fill="#ffb347"/>
<rect y="${hy}" width="1024" height="${1024-hy}" fill="url(#floor)"/>
<path d="${lines}" stroke="#f2ae55" stroke-width="7" opacity=".75" fill="none"/>
<ellipse cx="560" cy="838" rx="330" ry="42" fill="#25050e" opacity=".75"/>
<path d="M480 220H556A310 310 0 0 1 556 840H480Z" fill="url(#side)"/>
<circle cx="480" cy="530" r="310" fill="url(#face)"/>
<circle cx="480" cy="530" r="258" fill="none" stroke="#a3161a" stroke-width="22"/>
<text x="480" y="530" text-anchor="middle" dominant-baseline="central" font-family="LXGW WenKai TC" font-weight="700" font-size="370" fill="#a3161a" stroke="#a3161a" stroke-width="13" stroke-linejoin="round">帥</text>
<path d="M850 80Q860 150 930 160Q860 170 850 240Q840 170 770 160Q840 150 850 80Z" fill="#fff3d2"/>
</svg>`;
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const n of [512, 192, 180, 32]) {
    await page.setViewportSize({width: n, height: n});
    await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@700&display=swap"><style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`, {waitUntil: 'networkidle'});
    const ok = await page.evaluate(async () => (await document.fonts.load('700 40px "LXGW WenKai TC"', '帥')).length);
    if (!ok) throw new Error('字型載入失敗');
    await page.screenshot({path: path.join(__dirname, '../icons', `icon-${n}.png`)});
  }
  await browser.close();
})();
