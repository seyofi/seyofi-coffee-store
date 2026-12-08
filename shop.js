// The whole shelf, filtered and sorted.
import { COFFEES, BREWS, ROASTS } from './data.js';
import { $, tr, pick, swap, chips, productCard, start } from './core.js';

let brew = 'all', roast = 0, sort = 'featured';

function shelf() {
  const list = COFFEES.filter((c) => (brew === 'all' || c.brew === brew) && (!roast || c.roast === roast));
  if (sort !== 'featured') list.sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));
  $('#products').replaceChildren(...list.map((c) => productCard(c)));
  const n = list.length;
  $('#count').textContent = n ? tr(n === 1 ? 'قهوة واحدة' : n === 2 ? 'قهوتان' : `${n} أنواع`, n === 1 ? '1 coffee' : `${n} coffees`) : '';
  $('#empty').hidden = n > 0;
}

function build() {
  chips($('#f-brew'), [['all', tr('الكل', 'All')], ...Object.entries(BREWS).map(([k, b]) => [k, pick(b.name)])], brew, (v) => { brew = v; swap(shelf); });
  chips($('#f-roast'), [[0, tr('الكل', 'All')], ...ROASTS.map((r, i) => [i + 1, tr(['فاتح', 'متوسط', 'غامق'][i], ['Light', 'Medium', 'Dark'][i])])], roast, (v) => { roast = v; swap(shelf); });
  $('#sort').replaceChildren(...[['featured', tr('اختيار المحمصة', "Roaster's order")], ['low', tr('السعر: الأقل أولًا', 'Price: low to high')], ['high', tr('السعر: الأعلى أولًا', 'Price: high to low')]]
    .map(([value, text]) => new Option(text, value, false, value === sort)));
  shelf();
}

$('#sort').addEventListener('change', (e) => { sort = e.target.value; swap(shelf); });
$('#reset').addEventListener('click', () => { brew = 'all'; roast = 0; swap(build); });
start(build);
