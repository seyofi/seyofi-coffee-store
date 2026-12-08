// Shared by every Najr page: helpers, language, the cart, and the header, contact block and footer.
import { COFFEES, ROASTS, SIZES, GRINDS } from './data.js';

export const SEYOFI = 'https://seyofi.github.io/seyofi-intelligent-core/';
const WHATSAPP = '966508500819';
const EMAIL = 'seyofi85@gmail.com';

export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const read = (key) => { try { return JSON.parse(localStorage.getItem(`najr:${key}`)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(`najr:${key}`, JSON.stringify(value)); } catch { /* storage blocked */ } };

export let lang = read('lang') === 'en' ? 'en' : 'ar';
export const tr = (ar, en) => (lang === 'ar' ? ar : en);
export const pick = (pair) => pair[lang === 'ar' ? 0 : 1];
export const money = (v) => tr(`${v} ر.س`, `SAR ${v}`);
export const coffee = (id) => COFFEES.find((c) => c.id === id);
export const fullName = (c) => `${pick(c.name)}${tr('، ', ', ')}${pick(c.line)}`;
export const bagSrc = (c) => `img/bag-${c.id}-${lang}.webp`;
export const bagAlt = (c) => tr(`كيس ${c.name[0]}، ${c.line[0]}`, `A bag of ${c.name[1]}, ${c.line[1]}`);
export const unitPrice = (c, size) => Math.round(c.price * SIZES[size].factor);
export const swap = (change) => (document.startViewTransition && !reduced ? document.startViewTransition(change) : change());

export function chips(host, options, selected, onPick) {
  host.replaceChildren(...options.map(([value, text]) => {
    const b = el('button', { type: 'button', textContent: text });
    b.setAttribute('aria-pressed', String(value === selected));
    b.addEventListener('click', () => {
      [...host.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      onPick(value);
    });
    return b;
  }));
}

export const roastRings = (level) => {
  const i = el('i', { className: 'dial' });
  i.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${[7, 12.5, 18].map((r, n) => `<circle cx="20" cy="20" r="${r}" class="${n < level ? 'is-on' : ''}"/>`).join('')}</svg>`;
  return i;
};
export const notes = (c) => el('p', { className: 'notes' }, ...c.notes.map((n) => el('span', { textContent: pick(n) })));

/** A shelf card. With onDetails the picture selects it in place; without, it opens the coffee's page. */
export function productCard(c, onDetails) {
  const picture = el('img', { src: bagSrc(c), alt: bagAlt(c), width: 895, height: 1120, loading: 'lazy' });
  const href = `product.html?id=${c.id}`;
  const show = onDetails ? el('button', { type: 'button', className: 'pack' }, picture) : el('a', { className: 'pack', href }, picture);
  const more = onDetails ? el('button', { type: 'button', className: 'link', textContent: tr('التفاصيل', 'Details') }) : el('a', { className: 'link', href, textContent: tr('التفاصيل', 'Details') });
  if (onDetails) for (const b of [show, more]) b.addEventListener('click', () => onDetails(c));
  const add = el('button', { type: 'button', className: 'btn dark', textContent: tr('أضف للسلة', 'Add to cart') });
  add.addEventListener('click', () => addToCart(c.id));
  return el('li', { style: `view-transition-name: coffee-${c.id}` }, show,
    el('h3', { textContent: fullName(c) }), notes(c),
    el('p', { className: 'roast' }, roastRings(c.roast), el('span', { textContent: pick(ROASTS[c.roast - 1]) }), more),
    el('div', { className: 'buy' }, el('strong', { textContent: money(c.price) }), add));
}

let toastTimer;
export function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400);
}

/* the mortar's ring, also used by the brewing timer */
let audio;
export function ring(beats = [[0, 0.55], [0.24, 0.4], [0.52, 1]]) {
  audio ??= new AudioContext();
  audio.resume();
  for (const [delay, level] of beats) {
    const when = audio.currentTime + delay;
    for (const [mult, gain, decay] of [[1, 0.5, 2.4], [2.31, 0.28, 1.5], [3.87, 0.17, 0.9], [5.6, 0.1, 0.55], [8.2, 0.05, 0.3]]) {
      const osc = audio.createOscillator(), vol = audio.createGain();
      osc.frequency.value = 612 * mult;
      vol.gain.setValueAtTime(0.0001, when);
      vol.gain.exponentialRampToValueAtTime(gain * level * 0.35, when + 0.004);
      vol.gain.exponentialRampToValueAtTime(0.0001, when + decay * (0.5 + level / 2));
      osc.connect(vol).connect(audio.destination);
      osc.start(when);
      osc.stop(when + decay + 0.1);
    }
  }
}

/* a photograph in a frame leans toward the pointer and catches the light */
export function tilt(frame) {
  if (reduced) return;
  const lean = (x, y) => {
    frame.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
    frame.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    frame.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
  };
  frame.addEventListener('pointermove', (e) => { const r = frame.getBoundingClientRect(); lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
  frame.addEventListener('pointerleave', () => lean(0, 0));
}

/* ---------- the cart, kept in this browser only ---------- */
const valid = (i) => i && coffee(i.id) && SIZES[i.size] && GRINDS[i.grind] && i.qty > 0;
export let cart = (read('cart') || []).filter?.(valid) ?? [];
const listeners = [];
export const onCart = (fn) => listeners.push(fn);
export const cartTotal = () => cart.reduce((sum, i) => sum + unitPrice(coffee(i.id), i.size) * i.qty, 0);
function changed() {
  write('cart', cart);
  renderCart();
  listeners.forEach((fn) => fn());
}
export function addToCart(id, size = 0, grind = 0, qty = 1) {
  const same = cart.find((i) => i.id === id && i.size === size && i.grind === grind);
  if (same) same.qty = Math.min(20, same.qty + qty);
  else cart.push({ id, size, grind, qty });
  changed();
  toast(tr('أُضيفت إلى السلة', 'Added to your cart'));
}
export function setQty(index, qty) {
  if (qty < 1) cart.splice(index, 1);
  else cart[index].qty = Math.min(20, qty);
  changed();
}
export function emptyCart() {
  cart = [];
  changed();
}
export function cartLine(item, index) {
  const c = coffee(item.id);
  const step = (text, label, to) => { const b = el('button', { type: 'button', textContent: text }); b.setAttribute('aria-label', label); b.addEventListener('click', () => setQty(index, to)); return b; };
  const remove = el('button', { type: 'button', className: 'drop', textContent: tr('حذف', 'Remove') });
  remove.addEventListener('click', () => setQty(index, 0));
  return el('li', {},
    el('img', { src: bagSrc(c), alt: '', width: 895, height: 1120 }),
    el('div', {}, el('strong', { textContent: fullName(c) }), el('small', { textContent: `${pick(SIZES[item.size].name)}${tr('، ', ', ')}${pick(GRINDS[item.grind])}` }),
      el('div', { className: 'qty' }, step('−', tr('أنقص', 'Less'), item.qty - 1), el('output', { textContent: item.qty }), step('+', tr('زد', 'More'), item.qty + 1), remove)),
    el('span', { className: 'sum', textContent: money(unitPrice(c, item.size) * item.qty) }));
}
function renderCart() {
  $('#cart-count').textContent = cart.reduce((n, i) => n + i.qty, 0);
  $('#cart-items').replaceChildren(...(cart.length ? cart.map(cartLine) : [el('li', { textContent: tr('السلة فارغة. اختر قهوتك من الرف.', 'Your cart is empty. Pick a coffee from the shelf.') })]));
  $('#cart-total').textContent = money(cartTotal());
  $('#checkout').hidden = !cart.length;
}

/* ---------- header, contact and footer ---------- */
const HEADER = `
<header class="bar">
  <a class="brand" href="index.html"><img src="img/mark-light.svg" alt="" width="40" height="40"><span data-en="Najr">نَجْر</span></a>
  <nav aria-label="الأقسام" data-en-label="Sections">
    <a href="shop.html" data-en="Coffee">القهوة</a>
    <a href="subscribe.html" data-en="Subscribe">الاشتراك</a>
    <a href="brew.html" data-en="Brewing">التحضير</a>
    <a href="info.html" data-en="Shipping">الشحن</a>
    <a href="#contact" data-en="Contact">تواصل معنا</a>
  </nav>
  <div class="tools">
    <button type="button" id="lang">EN</button>
    <button type="button" id="cart-open"><span data-en="Cart">السلة</span> <b id="cart-count">0</b></button>
  </div>
</header>
<p class="ribbon" data-en="Concept store: nothing is sold and no payment is taken">متجر تجريبي: لا بيع ولا دفع حقيقي</p>`;

const FOOTER = `
<section class="contact" id="contact" aria-labelledby="contact-title">
  <h2 id="contact-title" data-en="Contact us">تواصل معنا</h2>
  <p data-en="Like this store? We can design one that carries your own brand.">أعجبكم هذا المتجر؟ نصمّم لكم متجرًا يحمل هوية علامتكم.</p>
  <div class="actions">
    <a class="btn" id="wa" target="_blank" rel="noopener" data-en="WhatsApp">واتساب</a>
    <a class="btn ghost" id="mail" data-en="Email">البريد الإلكتروني</a>
  </div>
  <p class="fine" data-en="These reach Seyofi Intelligent Core, who designed this concept, not a coffee shop.">التواصل مع Seyofi Intelligent Core التي صمّمت هذا النموذج، وليس مع محمصة.</p>
</section>
<footer>
  <p class="foot-brand" data-en="Najr">نَجْر</p>
  <p data-en="Najr is a concept roastery made to present a store design. The photographs were generated with AI (Google Gemini); the bag labels were typeset by us. Prices are samples.">«نَجْر» محمصة مفاهيمية لعرض تصميم متجر. الصور مولَّدة بالذكاء الاصطناعي (Google Gemini)، وملصقات الأكياس من تنضيدنا، والأسعار توضيحية.</p>
  <p lang="en" dir="ltr"><a class="credit" href="${SEYOFI}" target="_blank" rel="noopener">Concept design by Seyofi Intelligent Core</a></p>
</footer>
<dialog id="cart" aria-labelledby="cart-title">
  <form method="dialog" class="cart-head">
    <h2 id="cart-title" data-en="Your cart">سلتك</h2>
    <button aria-label="إغلاق" data-en-label="Close">✕</button>
  </form>
  <ul id="cart-items" class="lines"></ul>
  <p class="cart-total"><span data-en="Total">المجموع</span><output id="cart-total"></output></p>
  <a class="btn dark" id="checkout" href="checkout.html" data-en="Checkout (demo)">إتمام الطلب (تجريبي)</a>
</dialog>
<p class="toast" id="toast" role="status"></p>`;

function translate() {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-en]').forEach((n) => { n.dataset.ar ??= n.textContent; n.textContent = n.dataset[lang]; });
  for (const [attr, key, selector] of [['aria-label', 'enLabel', '[data-en-label]'], ['alt', 'enAlt', '[data-en-alt]']]) {
    $$(selector).forEach((n) => { n.dataset[`${key}Ar`] ??= n.getAttribute(attr); n.setAttribute(attr, lang === 'ar' ? n.dataset[`${key}Ar`] : n.dataset[key]); });
  }
  $('#lang').textContent = lang === 'ar' ? 'EN' : 'ع';
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar';
  const hello = tr('مرحبًا، اطلعت على متجر نَجْر التجريبي وأرغب في متجر مشابه.', 'Hello, I saw the Najr concept store and would like a store like it.');
  $('#wa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(hello)}`;
  $('#mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent(tr('متجر مثل نَجْر', 'A store like Najr'))}`;
}

/** Adds the frame around the page, then runs build() now and again on every language switch. */
export function start(build) {
  const skip = $('.skip');
  if (skip) skip.insertAdjacentHTML('afterend', HEADER);
  else document.body.insertAdjacentHTML('afterbegin', HEADER);
  $('main').insertAdjacentHTML('afterend', FOOTER);
  const here = location.pathname.split('/').pop() || 'index.html';
  $(`.bar nav a[href="${here}"]`)?.setAttribute('aria-current', 'page');
  // inner pages show the demo ribbon on arrival, then let it step aside from the content
  if (document.body.classList.contains('inner')) addEventListener('scroll', () => $('.ribbon').classList.toggle('is-away', scrollY > 160), { passive: true });
  $('#cart-open').addEventListener('click', () => $('#cart').showModal());
  $('#cart').addEventListener('click', (e) => { if (e.target === $('#cart')) $('#cart').close(); });
  const apply = () => { translate(); build?.(); renderCart(); };
  $('#lang').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    write('lang', lang);
    swap(apply);
  });
  apply();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}
