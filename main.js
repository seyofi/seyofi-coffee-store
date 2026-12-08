// Najr home page: the ringing mortar, the roast, the dallah and the first cup, then the shop.
import { COFFEES, BREWS, ROASTS, SIZES, GRINDS, EVERY } from './data.js';
import { $, $$, el, clamp, smooth, reduced, tr, pick, money, fullName, bagSrc, bagAlt, unitPrice, swap, chips, roastRings, productCard, toast, ring, tilt, addToCart, start } from './core.js';

const narrow = innerWidth < 760;
const ratio = Math.min(devicePixelRatio || 1, 1.6);
const fit = (canvas) => {
  const w = canvas.clientWidth, h = canvas.clientHeight, x = canvas.getContext('2d');
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
  x.setTransform(ratio, 0, 0, ratio, 0, 0);
  x.clearRect(0, 0, w, h);
  return [x, w, h];
};

/* ---------- the mortar: sound rings drawn from its mouth, and its ring in the ear ---------- */
const mortar = $('#mortar'), ringsCanvas = $('#rings');
const waves = [];
let nextIdle = 1200;
const wave = (delay, strength) => waves.push({ born: performance.now() + delay, strength });

// where the mouth of the mortar sits on screen (the photograph is 1376×768, cover-fitted)
function mouth() {
  const w = mortar.clientWidth, h = mortar.clientHeight;
  const scale = Math.max(w / 1376, h / 768);
  const [px, py] = getComputedStyle(mortar).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  return [mortar.offsetLeft + (w - 1376 * scale) * px + 1376 * scale * 0.498, mortar.offsetTop + (h - 768 * scale) * py + 768 * scale * 0.345, 150 * scale];
}
function drawRings(now) {
  const [rc, w, h] = fit(ringsCanvas);
  if (now > nextIdle && !reduced) { wave(0, 0.5); nextIdle = now + 2600; }
  const [x, y, r] = mouth();
  for (let i = waves.length - 1; i >= 0; i--) {
    const age = (now - waves[i].born) / 2600;
    if (age > 1) { waves.splice(i, 1); continue; }
    if (age < 0) continue;
    const radius = r + Math.sqrt(age) * Math.max(w, h) * 0.52;
    rc.strokeStyle = `rgba(225,191,122,${(1 - age) ** 2 * 0.8 * waves[i].strength})`;
    rc.lineWidth = 1 + (1 - age) * 2.5 * waves[i].strength;
    rc.beginPath();
    rc.ellipse(x, y, radius, radius * 0.34, 0, 0, Math.PI * 2);
    rc.stroke();
  }
}

// the pounding rhythm: two light beats, then a full one
$('#strike').addEventListener('click', () => {
  ring();
  [[0, 0.55], [0.24, 0.4], [0.52, 1]].forEach(([t, level]) => {
    wave(t * 1000, level * 1.3);
    setTimeout(() => { mortar.classList.remove('is-hit'); void mortar.offsetWidth; mortar.classList.add('is-hit'); }, t * 1000);
  });
});

/* ---------- the roast: photographed beans tumbling in depth, darkening as you scroll ---------- */
const CELL = 180; // the atlas is 6 shapes across, 4 roasts down
const beanCanvas = $('#beans'), drum = $('#drum');
const atlas = el('img', { src: 'img/beans.webp' });
let layers = null; // far, middle, near, passing the lens
atlas.decode().then(() => {
  const variant = (filter) => {
    const k = el('canvas', { width: atlas.width, height: atlas.height }), x = k.getContext('2d');
    x.filter = filter;
    x.drawImage(atlas, 0, 0);
    return k;
  };
  layers = [variant('blur(3px) brightness(.45)'), variant('blur(1px) brightness(.72)'), atlas, variant('blur(5px) brightness(.9)')];
}).catch(() => {});

let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const field = Array.from({ length: narrow ? 44 : 92 }, () => ({ x: rnd(-0.03, 1.03), y: rnd(), z: rnd(), shape: Math.floor(rnd(0, 6)), a: rnd(0, 6.3), turn: rnd(-0.45, 0.45), flip: rnd(0.4, 1.3) })).sort((a, b) => a.z - b.z);
field.push(...[[0.08, 0.2], [0.9, 0.86], [0.34, 0.95]].map(([x, y], i) => ({ x, y, z: 1.22, shape: i * 2 + 1, a: i * 2.1, turn: 0.12, flip: 0.35 })));

function drawBeans(now, roast) {
  const [x, w, h] = fit(beanCanvas);
  if (!layers || !w) return false;
  const row = Math.min(2, Math.floor(roast)), blend = smooth(0.25, 0.75, roast - row);
  const time = reduced ? 0 : now / 1000;
  for (const b of field) {
    const size = (42 + b.z ** 2.2 * 168) * (narrow ? 0.66 : 1);
    const layer = layers[b.z > 1 ? 3 : b.z < 0.4 ? 0 : b.z < 0.68 ? 1 : 2];
    const fall = (((b.y * 1.3 + time * (0.008 + b.z * 0.022) + roast * b.z * 0.2) % 1.3) - 0.15) * h;
    x.save();
    x.translate(b.x * w, fall);
    x.rotate(b.a + (time * 0.6 + roast) * b.turn);
    x.scale(1, 0.84 + 0.16 * Math.cos(time * b.flip + b.a));
    x.drawImage(layer, b.shape * CELL, row * CELL, CELL, CELL, -size / 2, -size / 2, size, size);
    if (blend > 0) {
      x.globalAlpha = blend;
      x.drawImage(layer, b.shape * CELL, (row + 1) * CELL, CELL, CELL, -size / 2, -size / 2, size, size);
    }
    x.restore();
  }
  return true;
}

/* ---------- one damped timeline drives the camera, the ring wipe, the roast and the dissolves ---------- */
const hero = $('#hero'), roastScene = $('#s-roast'), halo = $('#halo');
const dallahScene = $('#s-dallah'), pourScene = $('#s-pour');
const captions = $$('.stages li'), gauge = $$('.gauge circle');
let u = null, last = 0, lastRoast = -1, beansDrawn = false;

// the camera pushes into the mouth of the mortar while the roast opens out of it as a soft ring
function ringWipe(open) {
  const [x, y] = mouth();
  mortar.style.transformOrigin = `${x - mortar.offsetLeft}px ${y - mortar.offsetTop}px`;
  mortar.style.scale = (1 + smooth(0, 1, u) * 0.65).toFixed(4);
  const soft = 60 + open * 240;
  const radius = open ** 1.35 * (Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + soft);
  roastScene.style.maskImage = open > 0.999 ? 'none' : `radial-gradient(circle at ${x}px ${y}px, #000 ${radius - soft}px, transparent ${radius}px)`;
  roastScene.style.visibility = open > 0.001 ? 'visible' : 'hidden';
  roastScene.style.transformOrigin = `${x}px ${y}px`;
  roastScene.style.scale = (1.14 - 0.14 * open).toFixed(4);
  const r = Math.max(0, radius - soft / 3);
  halo.style.opacity = open > 0.001 && open < 0.999 ? Math.sin(Math.PI * open).toFixed(3) : 0;
  Object.assign(halo.style, { left: `${x - r}px`, top: `${y - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
}

// a photograph dissolves in while settling, then keeps drifting; its words follow
function dissolve(scene, start) {
  const amount = smooth(start, start + 0.7, u);
  scene.style.opacity = amount.toFixed(3);
  scene.style.visibility = amount > 0.002 ? 'visible' : 'hidden';
  scene.style.setProperty('--zoom', (1.18 - 0.14 * smooth(start, start + 1.8, u)).toFixed(4));
  scene.style.setProperty('--in', smooth(start + 0.35, start + 0.85, u).toFixed(3));
  return amount;
}

function roastWords(roast) {
  captions.forEach((li, i) => {
    const d = reduced ? 0 : roast - i;
    const seen = reduced ? 1 : clamp(1 - (Math.abs(d) - 0.36) / 0.13);
    li.style.opacity = seen;
    li.style.transform = reduced ? '' : `translateY(${(-d * 46).toFixed(1)}px)`;
    li.style.filter = seen > 0.99 || seen === 0 ? '' : `blur(${((1 - seen) * 7).toFixed(1)}px)`;
  });
  gauge.forEach((c, i) => { c.style.strokeOpacity = (0.2 + 0.8 * smooth(0, 1, roast - (2 - i))).toFixed(3); });
  drum.style.opacity = (0.12 + 0.62 * smooth(0.3, 2.8, roast)).toFixed(3);
  drum.style.scale = (1.2 - 0.05 * roast).toFixed(4);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!reduced && $('#shelf').getBoundingClientRect().top <= 0) return;
  // counted in screenfuls; the last one is where the shelf rises over the final scene
  const target = reduced ? 0 : clamp(-hero.getBoundingClientRect().top / innerHeight, 0, hero.offsetHeight / innerHeight - 2);
  u = u === null ? target : u + (target - u) * (1 - Math.exp(-dt * 6));
  const open = reduced ? 1 : smooth(0.2, 1.1, u);
  const roast = reduced ? 1 : clamp((u - 1.15) / 2.05) * 3;
  let covered = 0;
  if (!reduced) {
    hero.style.setProperty('--p', (u / 3.2).toFixed(4));
    ringWipe(open);
    covered = dissolve(dallahScene, 3.35);
    dissolve(pourScene, 4.55);
  }
  if (open < 1) drawRings(now);
  if (open > 0 && covered < 1 && !(reduced && beansDrawn)) beansDrawn = drawBeans(now, roast);
  if (Math.abs(roast - lastRoast) > 0.002) { lastRoast = roast; roastWords(roast); }
}

/* ---------- shelf, coffee detail, subscription ---------- */
let filter = 'all';
const showDetail = (c) => { select(c); $('#detail').scrollIntoView(); };
const shelf = () => $('#products').replaceChildren(...COFFEES.filter((c) => filter === 'all' || c.brew === filter).map((c) => productCard(c, showDetail)));

const bagFrame = $('#bag-frame'), bagPhoto = $('#bag-photo');
let current = COFFEES[0], size = SIZES[0], grind = GRINDS[0];
function select(c) {
  const changed = c !== current;
  current = c;
  bagPhoto.src = bagSrc(c);
  bagPhoto.alt = bagAlt(c);
  if (changed && !reduced) bagPhoto.animate([{ opacity: 0, transform: 'scale(1.1)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' });
  $('#detail-title').textContent = fullName(c);
  $('#d-link').href = `product.html?id=${c.id}`;
  $('#d-notes').replaceChildren(...c.notes.map((n) => el('span', { textContent: pick(n) })));
  $('#d-roast').replaceChildren(roastRings(c.roast), el('span', { textContent: pick(ROASTS[c.roast - 1]) }));
  $('#d-brew').replaceChildren(el('b', { textContent: `${pick(BREWS[c.brew].name)}: ` }), pick(BREWS[c.brew].ratio));
  price();
}
const price = () => { $('#d-price').textContent = money(unitPrice(current, SIZES.indexOf(size))); };
$('#d-add').addEventListener('click', () => addToCart(current.id, SIZES.indexOf(size), GRINDS.indexOf(grind)));
tilt(bagFrame);

let planBrew = 'arabic', planEvery = 0;
function plan() {
  chips($('#p-brew'), Object.entries(BREWS).map(([k, b]) => [k, pick(b.name)]), planBrew, (v) => { planBrew = v; summary(); });
  chips($('#p-every'), EVERY.map((e, i) => [i, pick(e)]), planEvery, (v) => { planEvery = v; summary(); });
  summary();
}
function summary() {
  const c = COFFEES.find((x) => x.brew === planBrew);
  $('#p-sum').textContent = tr(`${c.name[0]} ${EVERY[planEvery][0]}، بسعر توضيحي ${money(c.price)} للكيس.`, `${c.name[1]} ${EVERY[planEvery][1].toLowerCase()}, sample price ${money(c.price)} a bag.`);
}
$('#plan').addEventListener('submit', (e) => { e.preventDefault(); toast(tr('عرض تجريبي: لم يبدأ أي اشتراك', 'Demo: no subscription was started')); });

/* ---------- start ---------- */
function build() {
  chips($('#filters'), [['all', tr('الكل', 'All')], ...Object.entries(BREWS).map(([k, b]) => [k, pick(b.name)])], filter, (v) => { filter = v; swap(shelf); });
  chips($('#d-size'), SIZES.map((s) => [s, pick(s.name)]), size, (v) => { size = v; price(); });
  chips($('#d-grind'), GRINDS.map((g) => [g, pick(g)]), grind, (v) => { grind = v; });
  shelf();
  select(current);
  plan();
}
start(build);
const solid = () => $('.bar').classList.toggle('is-solid', $('#shelf').getBoundingClientRect().top < 80);
addEventListener('scroll', solid, { passive: true });
if (reduced) hero.classList.add('calm');
solid();
requestAnimationFrame(frame);
