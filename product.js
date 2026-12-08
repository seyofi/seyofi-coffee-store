// One coffee: the bag, what is in it and how to brew it. Chosen by ?id=
import { COFFEES, BREWS, ROASTS, SIZES, GRINDS } from './data.js';
import { $, el, reduced, tr, pick, money, coffee, fullName, bagSrc, bagAlt, unitPrice, chips, roastRings, notes, productCard, tilt, addToCart, start } from './core.js';

const c = coffee(new URLSearchParams(location.search).get('id')) ?? COFFEES[0];
let size = 0, qty = 1, view = 0;
let grind = { arabic: 1, filter: 2, espresso: 3 }[c.brew];

const scene = c.brew === 'arabic'
  ? { src: 'img/pour.webp', alt: ['صب القهوة من الدلّة في الفنجال', 'Coffee poured from a dallah into a cup'] }
  : { src: 'img/roast.webp', alt: ['حبوب البن في المحمصة', 'Coffee beans in the roaster'] };
const VIEWS = [
  { src: () => bagSrc(c), alt: () => bagAlt(c) },
  { src: () => scene.src, alt: () => pick(scene.alt) },
];

function show(index) {
  const changed = index !== view;
  view = index;
  Object.assign($('#bag-photo'), { src: VIEWS[view].src(), alt: VIEWS[view].alt() });
  if (changed && !reduced) $('#bag-photo').animate([{ opacity: 0, transform: 'scale(1.1)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
  [...$('#views').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === view)));
}

const meter = (label, value) => el('p', {}, el('span', { textContent: label }),
  el('b', { role: 'img', ariaLabel: tr(`${label} ${value} من 5`, `${label} ${value} of 5`) }, ...[1, 2, 3, 4, 5].map((n) => el('i', { className: n <= value ? 'is-on' : '' }))));

const price = () => {
  $('#p-price').textContent = money(unitPrice(c, size) * qty);
  $('#p-qty').textContent = qty;
};

function build() {
  document.title = `${fullName(c)} | ${tr('نَجْر', 'Najr')}`;
  $('#views').replaceChildren(...VIEWS.map((v, i) => {
    const b = el('button', { type: 'button' }, el('img', { src: v.src(), alt: v.alt(), width: 76, height: 76 }));
    b.addEventListener('click', () => show(i));
    return b;
  }));
  show(view);
  $('#p-title').textContent = fullName(c);
  $('#p-notes').replaceChildren(notes(c));
  $('#p-roast').replaceChildren(roastRings(c.roast), el('span', { textContent: pick(ROASTS[c.roast - 1]) }));
  $('#p-about').textContent = pick(c.about);
  $('#p-meters').replaceChildren(meter(tr('القوام', 'Body'), c.body), meter(tr('الحموضة', 'Acidity'), c.acid));
  chips($('#p-size'), SIZES.map((s, i) => [i, pick(s.name)]), size, (v) => { size = v; price(); });
  chips($('#p-grind'), GRINDS.map((g, i) => [i, pick(g)]), grind, (v) => { grind = v; });
  price();
  $('#p-sub').href = `subscribe.html?id=${c.id}`;

  // beans from the photographed atlas: rows are green, blond, medium, dark
  $('#p-bean').textContent = [
    tr('أشقر فاتح، سطحه جاف، يحتفظ بحموضة الحبّة ورائحتها.', 'Blond and dry on the surface, keeping the bean’s acidity and aroma.'),
    tr('بنّي متوسط، تتوازن فيه الحلاوة مع القوام.', 'A medium brown where sweetness and body balance out.'),
    tr('بنّي غامق تلمع زيوته، قوامه ثقيل وحموضته قليلة.', 'Dark and glossy with oils: heavy body, little acidity.'),
  ][c.roast - 1];
  $('#p-beans').replaceChildren(...[0, 1, 2, 3, 4, 5].map((i) => el('i', { style: `background-position: ${i * 20}% ${(c.roast / 3) * 100}%` })));

  const brew = BREWS[c.brew];
  $('#p-brew-name').textContent = tr(`حضّرها: ${brew.name[0]}`, `Brew it: ${brew.name[1]}`);
  $('#p-ratio').textContent = pick(brew.ratio);
  $('#p-guide').href = `brew.html?m=${c.brew}`;

  const others = COFFEES.filter((x) => x !== c).sort((a, b) => (b.brew === c.brew) - (a.brew === c.brew));
  $('#related').replaceChildren(...others.slice(0, 3).map((x) => productCard(x)));
}

$('#less').addEventListener('click', () => { qty = Math.max(1, qty - 1); price(); });
$('#more').addEventListener('click', () => { qty = Math.min(20, qty + 1); price(); });
$('#p-add').addEventListener('click', () => addToCart(c.id, size, grind, qty));
tilt($('#bag-frame'));
start(build);
