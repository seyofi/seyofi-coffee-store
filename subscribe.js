// The subscription: coffee, size, grind and rhythm, with the summary beside them. Nothing is registered.
import { COFFEES, SIZES, GRINDS, EVERY } from './data.js';
import { $, el, lang, tr, pick, money, coffee, fullName, bagSrc, bagAlt, unitPrice, chips, toast, start } from './core.js';

let chosen = coffee(new URLSearchParams(location.search).get('id')) ?? COFFEES[0];
const grindFor = (c) => ({ arabic: 1, filter: 2, espresso: 3 }[c.brew]);
let size = 0, grind = grindFor(chosen), every = 1;

function summary() {
  Object.assign($('#s-bag'), { src: bagSrc(chosen), alt: bagAlt(chosen) });
  const row = (label, value, cls = '') => el('p', { className: cls }, el('span', { textContent: label }), el('span', { textContent: value }));
  $('#s-rows').replaceChildren(
    row(tr('القهوة', 'Coffee'), fullName(chosen)),
    row(tr('الحجم', 'Size'), pick(SIZES[size].name)),
    row(tr('الطحن', 'Grind'), pick(GRINDS[grind])),
    row(tr('الموعد', 'Rhythm'), pick(EVERY[every])),
    row(tr('سعر كل شحنة (توضيحي)', 'Each delivery (sample)'), money(unitPrice(chosen, size)), 'total'),
  );
  const day = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' });
  $('#s-dates').replaceChildren(...[0, 1, 2].map((n) => {
    const date = new Date();
    date.setDate(date.getDate() + 3 + n * EVERY[every][2]);
    return el('li', { textContent: day.format(date) });
  }));
}

function build() {
  $('#s-coffee').replaceChildren(...COFFEES.map((c) => {
    const b = el('button', { type: 'button' }, el('img', { src: bagSrc(c), alt: '', width: 895, height: 1120, loading: 'lazy' }), el('span', { textContent: fullName(c) }));
    b.setAttribute('aria-pressed', String(c === chosen));
    b.addEventListener('click', () => {
      chosen = c;
      grind = grindFor(c);
      [...$('#s-coffee').children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      grindChips();
      summary();
    });
    return b;
  }));
  chips($('#s-size'), SIZES.map((s, i) => [i, pick(s.name)]), size, (v) => { size = v; summary(); });
  grindChips();
  chips($('#s-every'), EVERY.map((e, i) => [i, pick(e)]), every, (v) => { every = v; summary(); });
  summary();
}
const grindChips = () => chips($('#s-grind'), GRINDS.map((g, i) => [i, pick(g)]), grind, (v) => { grind = v; summary(); });

$('#sub-form').addEventListener('submit', (e) => { e.preventDefault(); toast(tr('عرض تجريبي: لم يبدأ أي اشتراك', 'Demo: no subscription was started')); });
start(build);
