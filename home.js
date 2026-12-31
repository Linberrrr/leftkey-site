// LeftKey home page: the paint picker, the key and the language switch. No libraries, no cookies, no requests to other sites.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const page = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---- Paints: English name, Chinese name (as on Porsche Taiwan), German name, codes, color, years (0 = still offered), metallic
const PAINT = [
  ['Guards Red', '御林軍紅', 'Indischrot', '027, 80K, 84A', '#C3161C', [[1974, 0]], 0],
  ['Carmine Red', '胭脂紅', 'Karminrot', 'M3C, 80F', '#A5172B', [[1987, 1988], [2012, 0]], 0],
  ['Ruby Star Neo', '霓光星璃桃', 'Rubinsternrot Neo', 'M4B', '#B4144F', [[2022, 0]], 0],
  ['Lava Orange', '熔岩橘', 'Lavaorange', 'M2A', '#F25C06', [[2014, 2023]], 0],
  ['Racing Yellow', '競速黃', 'Racinggelb', '1S1', '#F3C20E', [[2012, 0]], 0],
  ['Lizard Green', '鬣蜥綠', 'Lizardgrün', 'M6B', '#9BD12B', [[2018, 0]], 0],
  ['Oak Green Metallic Neo', '霓光金屬橡木綠', 'Eichengrünmetallic Neo', '', '#3F4A3A', [[2022, 0]], 1],
  ['Aventurine Green Metallic', '金屬砂金綠', 'Aventuringrünmetallic', 'M6T, 39S', '#2F594C', [[1993, 1996], [2019, 0]], 1],
  ['Miami Blue', '邁阿密藍', 'Miamiblau', 'M5C', '#00A6C8', [[2017, 2023]], 0],
  ['Riviera Blue', '海濱藍', 'Rivierablau', '39E, 3AG', '#1D9AD0', [[1993, 1998]], 0],
  ['Shark Blue', '青鯊藍', 'Haifischblau', 'D5C', '#0F6FC2', [[2021, 0]], 0],
  ['Gentian Blue Metallic', '金屬龍膽藍', 'Enzianblaumetallic', 'M5D', '#1B2F6E', [[2017, 0]], 1],
  ['Night Blue Metallic', '金屬夜藍', 'Nachtblaumetallic', 'N5', '#1E2441', [[2016, 2023]], 1],
  ['Black', '黑色', 'Schwarz', '700, 041, 741', '#0E0E10', [[1951, 0]], 0],
  ['Slate Grey Neo', '霓光板岩灰', 'Schiefergrau Neo', 'M7J', '#6F7579', [[2022, 0]], 0],
  ['Agate Grey Metallic', '金屬瑪瑙灰', 'Achatgraumetallic', 'M7S', '#5F6266', [[2011, 0]], 1],
  ['GT Silver Metallic', '金屬GT銀', 'GT-Silbermetallic', 'M7Z', '#A8ACAF', [[2002, 0]], 1],
  ['Arctic Silver Metallic', '金屬北極銀', 'Arktissilbermetallic', '92U, 92T', '#C6C8CA', [[1997, 2012]], 1],
  ['Chalk', '蠟灰', 'Kreide', 'M9A', '#C9C7BF', [[2017, 0]], 0],
  ['Carrara White', '卡拉拉白', 'Carraraweiß', 'B9A', '#F4F4F0', [[2000, 2015]], 0],
];
const slug = (c) => c[0].toLowerCase().replace(/ /g, '-');

// The same contrast rules as in the app: text color on a paint, and black buttons on white, silver, grey and black cars.
const INK = '#0E0E10', PAPER = '#F5F5F2', RED = '#C3161C', WHITE = '#FFFFFF';
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const light = (h) => rgb(h).map((x) => { const v = x / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((t, v, k) => t + v * [.2126, .7152, .0722][k], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const neutral = (h) => { const c = rgb(h), m = Math.max(...c); return (m - Math.min(...c)) / m < .25; };

// ---- What is chosen now. The address keeps it: ?paint=riviera-blue&lang=zh
const asked = new URLSearchParams(location.search);
let zh = page.lang === 'zh-Hant';
let now = Math.max(0, PAINT.findIndex((c) => slug(c) === asked.get('paint')));
const keep = (key, value) => { const u = new URL(location); u.searchParams.set(key, value); if (key === 'lang') u.hash = ''; try { history.replaceState(null, '', u); } catch { /* a preview frame may not allow it */ } };

function showPaint() {
  const [full, cn, de, codes, p, years, metallic] = PAINT[now];
  const dark = contrast(p, WHITE) >= contrast(p, INK), grey = neutral(p), near = contrast(p, INK) < 2;
  const cut = dark ? (near ? RED : INK) : grey ? RED : WHITE;
  const vars = {
    p, on: dark ? WHITE : INK, oo: dark ? INK : WHITE, b: grey ? INK : p,
    fon: dark ? 'none' : 'invert(1)', fbon: grey || dark ? 'none' : 'invert(1)',
    key: dark ? WHITE : INK, cut, cuton: cut === WHITE ? INK : WHITE,
    g: dark ? PAPER : INK, t: dark ? INK : PAPER, pg: p === INK ? RED : dark ? INK : PAPER,
    ring: dark ? 'transparent' : '#55555C', ring0: near ? '#55555C' : 'transparent',
  };
  for (const k in vars) page.style.setProperty('--' + k, vars[k]);
  $('meta[name=theme-color]').content = p;
  $('.flake').style.opacity = metallic ? 1 : 0;

  const name = zh ? cn : full.replace(' Metallic', ''), words = zh ? [cn] : name.split(' ');
  const span = years.map(([a, b]) => (zh ? (b ? `${a} 至 ${b} 年` : `${a} 年起`) : b ? `${a} to ${b}` : `since ${a}`)).join(zh ? '、' : ', ');
  $('.name').style.setProperty('--n1', zh ? cn.length * 1.95 : name.length);
  $('.name').style.setProperty('--n2', zh ? cn.length * 1.78 : Math.max(...words.map((w) => w.length)));
  $('.name b').replaceChildren(...words.map((w, i) => Object.assign(document.createElement('span'), { textContent: w + (i < words.length - 1 ? ' ' : '') })));
  $('.name p').textContent = [zh ? full : '', de, codes, span].filter(Boolean).join('  ·  ');
  $('#go').textContent = zh ? `往下看${cn}的鑰匙` : `See the key in ${name}`;
  $$('.strip button').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === now);
    b.title = zh ? `${PAINT[i][1]} ${PAINT[i][0]}` : PAINT[i][0];
    b.setAttribute('aria-label', b.title);
  });
}

function change(i) {
  if (i === now) return;
  $('.pick').style.background = PAINT[now][4]; // the old paint stays under the new coat
  now = i;
  cancelAnimationFrame(frame);
  cutOnce = false;
  showPaint();
  if (calm.matches) return;
  const coat = { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)' };
  $('.sweep').animate([{ transform: 'translateX(-102%)' }, { transform: 'none' }], coat);
  $('.shine').animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], coat);
  $('.name').animate([{ transform: 'translateX(-36px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 160, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
  if (keyInView) { cutOnce = true; clearTimeout(wait); wait = setTimeout(play, 700); }
}

// ---- The key: one notch per service, at its mileage
const MILES = [12400, 24900, 36700, 48100, 58400], DEPTH = [46, 28, 56, 36, 46], AT = [600, 750, 900, 1050, 1200], REACH = 1800;
const WORK = { en: ['Oil', 'Brakes', 'Plugs', 'Tires', 'Today'], zh: ['機油', '煞車', '火星塞', '輪胎', '今天'] };
const lerp = (pts, v) => { for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * Math.max(0, (v - a) / (c - a || 1)); } return pts[pts.length - 1][1]; };
const SLIDE = [[0, 320]], DROP = [[0, 184]];
MILES.forEach((m, i) => { SLIDE.push([m - REACH, AT[i]], [m, AT[i]]); DROP.push([m - REACH - 500, 184], [m - REACH, 200], [m, 200 + DEPTH[i]]); if (i < 4) DROP.push([m + 700, 184]); });
const LAST = MILES[4];
let miles = LAST, frame = 0, wait = 0, cutOnce = false, keyInView = false;
const distance = (m) => Math.round(zh ? m * 1.609344 : m).toLocaleString('en-US');

function drawKey(m) {
  miles = m;
  const w = $('.mach').clientWidth, x = w < 1100 ? w / 2 : Math.min(700, w * .54) + Math.max(0, (w - 1240) / 2), slid = lerp(SLIDE, m);
  const cut = MILES.map((v, i) => DEPTH[i] * Math.min(1, Math.max(0, (m - (v - REACH)) / REACH)));
  $('#key-body').setAttribute('transform', `translate(${(x - slid).toFixed(1)} 0)`);
  $('#blade').setAttribute('d', 'M-1600 200' + AT.map((c, i) => `H${c - 13 - cut[i]}L${c - 13} ${200 + cut[i]}H${c + 13}L${c + 13 + cut[i]} 200`).join('') + 'H1275L1347 272V318L1325 340H-1600Z');
  $('#cutter').setAttribute('transform', `translate(${x} ${lerp(DROP, m).toFixed(1)})`);
  $('#odo').textContent = distance(m);
  const range = $('#miles');
  range.value = m;
  range.setAttribute('aria-valuetext', distance(m) + (zh ? ' 公里' : ' miles'));
  $('.mach').dataset.cut = MILES.some((v) => m > v - REACH && m < v) ? '1' : '0';
  $$('#labels>g').forEach((g, i) => { const past = slid - AT[i]; g.style.opacity = Math.min(1, Math.max(0, Math.min((past - 122) / 22, (x - past - 40) / 16))); });
  const step = MILES.filter((v) => m >= v - REACH * .4).length;
  $$('.stack .sc').forEach((s, i) => { s.classList.toggle('now', i === step); s.classList.toggle('past', i < step); });
}

function play() {
  cancelAnimationFrame(frame);
  const each = 1500, start = performance.now(), ease = (x) => (x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x));
  const tick = (t) => {
    const k = Math.min(Math.max(0, t - start) / each, 5), i = Math.min(4, Math.floor(k)), f = k - i, from = i ? MILES[i - 1] : 0, to = MILES[i];
    drawKey(k >= 5 ? LAST : f < .5 ? from + (to - REACH - from) * ease(f / .5) : f < .85 ? to - REACH + REACH * ((f - .5) / .35) : to);
    if (k < 5) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

// ---- Language
function showLanguage() {
  page.lang = zh ? 'zh-Hant' : 'en';
  document.title = zh ? 'LeftKey：保時捷車主的保養紀錄 App' : 'LeftKey: a maintenance log for Porsche owners';
  const code = zh ? 'zh' : 'en';
  $$('img[data-s]').forEach((i) => { const src = `img/${code}-${i.dataset.s}.webp`; if (i.getAttribute('src') !== src) i.src = src; if (i.dataset.en) i.alt = i.dataset[code]; });
  $('#unit').textContent = zh ? '公里' : 'miles';
  $('#replay').setAttribute('aria-label', zh ? '重播' : 'Play again');
  $('#labels').innerHTML = MILES.map((m, i) => `<g transform="translate(${AT[i]} 0)"><path d="M0 150V${188 + DEPTH[i]}" stroke="var(--on)" stroke-width="2"/><text y="112" font-size="30">${distance(m)}</text><text y="138" font-size="19">${WORK[code][i]}</text></g>`).join('');
  showPaint();
  drawKey(miles);
}

// ---- Metallic flake
function flakes() {
  const c = $('.flake'), w = c.width = c.clientWidth, h = c.height = c.clientHeight, g = c.getContext('2d');
  for (let k = 0, n = Math.min(14000, w * h / 60); k < n; k++) { g.fillStyle = k % 3 ? `rgba(255,255,255,${.08 + Math.random() * .3})` : 'rgba(14,14,16,.2)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
}

// ---- Start
$('.strip').append(...PAINT.map((c, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.style.background = c[4];
  b.onclick = () => { stopTour(); $('.name').setAttribute('aria-live', 'polite'); change(i); keep('paint', slug(c)); };
  return b;
}));
showLanguage();
new ResizeObserver(() => drawKey(miles)).observe($('.mach'));
new ResizeObserver(flakes).observe($('.pick'));

$('#lang').onclick = () => { zh = !zh; keep('lang', zh ? 'zh' : 'en'); showLanguage(); };
$('#replay').onclick = play;
$('#miles').oninput = (e) => { cancelAnimationFrame(frame); clearTimeout(wait); drawKey(Number(e.target.value)); };
$('#go').parentElement.addEventListener('click', () => stopTour());
$('.pick').addEventListener('pointermove', (e) => { if (!calm.matches) $('#glint').style.transform = `translateX(${(e.clientX / innerWidth * 900 - 350).toFixed(0)}px)`; });
calm.addEventListener('change', () => { if (calm.matches) { cancelAnimationFrame(frame); drawKey(LAST); } });

// The key is cut when it scrolls into view, and again after another paint is picked.
new IntersectionObserver(([e]) => {
  keyInView = e.intersectionRatio >= .55;
  if (calm.matches || cutOnce) return;
  if (keyInView) { cutOnce = true; wait = setTimeout(play, 250); } else if (!e.isIntersecting) drawKey(0);
}, { threshold: [0, .55] }).observe($('.mach'));

const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); reveal.unobserve(e.target); } }), { threshold: .25 });
$$('[data-in]').forEach((e) => reveal.observe(e));

// A short tour of five paints, until someone picks one or scrolls on. A link with ?paint= skips it.
let tour = 0;
function stopTour() { clearInterval(tour); }
if (!calm.matches && !asked.has('paint')) {
  const stops = [4, 8, 6, 17, 0];
  tour = setInterval(() => {
    if (!stops.length || calm.matches || scrollY > innerHeight * .5) return stopTour();
    if (!document.hidden) change(stops.shift());
  }, 1900);
}
