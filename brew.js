// The brewing guide: amounts, steps and a timer for each method. Chosen by ?m=
import { BREWS } from './data.js';
import { $, el, tr, pick, swap, chips, toast, ring, start } from './core.js';

const g = (v) => [`${Math.round(v)} جم`, `${Math.round(v)} g`];
const METHODS = {
  arabic: {
    title: ['القهوة السعودية في الدلّة', 'Saudi coffee in the dallah'],
    amount: { min: 0.5, max: 3, step: 0.5, value: 1, label: ['كم لتر ماء؟', 'How many litres of water?'] },
    results: (litres) => [[['الماء', 'Water'], [`${litres} لتر`, `${litres} l`]], [['البن', 'Coffee'], g(35 * litres)], [['الهيل', 'Cardamom'], ['بذوقك', 'To taste']]],
    grind: ['طحن خشن إلى متوسط.', 'Coarse to medium grind.'],
    seconds: 12 * 60,
    timer: ['على نار هادئة', 'Gentle simmer'],
    steps: [
      ['اغلِ الماء في الإبريق.', 'Bring the water to the boil in a pot.'],
      ['أضف البن وخفّض النار حتى لا يفور.', 'Add the coffee and lower the heat so it does not boil over.'],
      ['اتركه على نار هادئة 12 دقيقة تقريبًا، وشغّل المؤقّت.', 'Simmer for about 12 minutes and start the timer.'],
      ['ارفعه عن النار واتركه دقائق حتى تركد الرواسب.', 'Take it off the heat and let the grounds settle for a few minutes.'],
      ['ضع الهيل، والزعفران إن شئت، في دلّة التقديم وصبّ القهوة فوقه برفق.', 'Put cardamom, and saffron if you like, in the serving dallah and pour the coffee gently over it.'],
    ],
  },
  filter: {
    title: ['قهوة الترشيح', 'Filter coffee'],
    amount: { min: 250, max: 1000, step: 50, value: 250, label: ['كم مل ماء؟', 'How many millilitres of water?'] },
    results: (ml) => [[['الماء', 'Water'], [`${ml} مل`, `${ml} ml`]], [['البن', 'Coffee'], g(ml * 0.06)], [['الحرارة', 'Temperature'], ['93°', '93°C']]],
    grind: ['طحن متوسط كالرمل الخشن.', 'Medium grind, like coarse sand.'],
    seconds: 3 * 60,
    timer: ['مدة التقطير', 'Drip time'],
    steps: [
      ['اشطف الفلتر بماء ساخن وأفرغ الإبريق.', 'Rinse the filter with hot water and empty the jug.'],
      ['ضع البن وسوِّ سطحه.', 'Add the coffee and level the bed.'],
      ['شغّل المؤقّت وصبّ ضعف وزن البن ماءً، وانتظر 30 ثانية.', 'Start the timer, pour twice the coffee’s weight in water and wait 30 seconds.'],
      ['أكمل الصب بدوائر هادئة حتى تبلغ الكمية.', 'Pour the rest in slow circles until you reach the amount.'],
      ['ينتهي التقطير عند الدقيقة الثالثة تقريبًا.', 'The drip finishes at around three minutes.'],
    ],
  },
  espresso: {
    title: ['الإسبريسو', 'Espresso'],
    amount: { min: 16, max: 20, step: 1, value: 18, label: ['كم جرام بن في المقبض؟', 'How many grams in the basket?'] },
    results: (dose) => [[['البن', 'Dose'], g(dose)], [['في الفنجان', 'In the cup'], g(dose * 2)], [['الزمن', 'Time'], ['28 ثانية', '28 s']]],
    grind: ['طحن ناعم.', 'Fine grind.'],
    seconds: 28,
    timer: ['زمن الاستخلاص', 'Shot time'],
    steps: [
      ['سخّن الماكينة والمقبض.', 'Warm up the machine and the portafilter.'],
      ['وزّع البن في المقبض واكبسه مستويًا.', 'Spread the coffee in the basket and tamp it level.'],
      ['ابدأ الاستخلاص مع المؤقّت.', 'Start the shot together with the timer.'],
      ['أوقفه عندما يبلغ الوزن ضعف وزن البن.', 'Stop when the cup weighs twice the dose.'],
      ['خرج أسرع من ذلك؟ اطحن أنعم. أبطأ؟ اطحن أخشن.', 'Ran faster? Grind finer. Slower? Grind coarser.'],
    ],
  },
};

const asked = new URLSearchParams(location.search).get('m');
let key = METHODS[asked] ? asked : 'arabic';
const amounts = Object.fromEntries(Object.entries(METHODS).map(([k, m]) => [k, m.amount.value]));

/* ---------- timer ---------- */
let left = METHODS[key].seconds, endsAt = 0, tick = 0;
function face() {
  const total = METHODS[key].seconds, s = Math.ceil(left);
  $('#t-left').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const done = 1 - left / total;
  $('#t-run').style.strokeDashoffset = 100 - done * 100;
  $('#t-run').style.opacity = done > 0 ? 1 : 0;
  $('#t-start').textContent = tick ? tr('أوقف مؤقتًا', 'Pause') : left < total && left > 0 ? tr('تابع', 'Resume') : tr('ابدأ المؤقّت', 'Start timer');
}
function stop() {
  clearInterval(tick);
  tick = 0;
}
function reset() {
  stop();
  left = METHODS[key].seconds;
  face();
}
$('#t-start').addEventListener('click', () => {
  if (tick) { stop(); face(); return; }
  if (left <= 0) left = METHODS[key].seconds;
  ring([]); // wakes the sound while we still have the click
  endsAt = Date.now() + left * 1000;
  tick = setInterval(() => {
    left = Math.max(0, (endsAt - Date.now()) / 1000);
    if (!left) {
      stop();
      ring();
      toast(tr('انتهى الوقت', 'Time is up'));
    }
    face();
  }, 200);
  face();
});
$('#t-reset').addEventListener('click', reset);

/* ---------- amounts and steps ---------- */
function results() {
  $('#m-result').replaceChildren(...METHODS[key].results(amounts[key]).map(([label, value]) => el('p', {}, el('span', { textContent: pick(label) }), el('strong', { textContent: pick(value) }))));
}
function method() {
  const m = METHODS[key];
  $('#m-name').textContent = pick(m.title);
  $('#m-label').textContent = pick(m.amount.label);
  Object.assign($('#amount'), { min: m.amount.min, max: m.amount.max, step: m.amount.step });
  $('#amount').value = amounts[key];
  results();
  $('#m-grind').textContent = pick(m.grind);
  $('#m-steps').replaceChildren(...m.steps.map((s) => el('li', {}, el('span', { textContent: pick(s) }))));
  $('#t-title').textContent = pick(m.timer);
  face();
}
$('#amount').addEventListener('input', (e) => { amounts[key] = Number(e.target.value); results(); });

function build() {
  chips($('#methods'), Object.entries(BREWS).map(([k, b]) => [k, pick(b.name)]), key, (v) => {
    key = v;
    history.replaceState(null, '', `?m=${v}`);
    reset();
    swap(method);
  });
  method();
}
start(build);
