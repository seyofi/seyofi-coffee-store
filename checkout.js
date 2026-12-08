// The last step of the walkthrough. It asks for no details and creates no order.
import { $, el, tr, money, chips, cart, cartTotal, cartLine, onCart, emptyCart, start } from './core.js';

const FEE = 25, FREE_FROM = 200;
let way = 'delivery', pay = 'mada', done = false;

function render() {
  const empty = !cart.length;
  $('#c-empty').hidden = !empty;
  $('#c-full').hidden = empty;
  if (empty) {
    $('#c-message').textContent = done
      ? tr('هنا ينتهي النموذج: لم يُنشأ أي طلب ولم يُخصم أي مبلغ.', 'This is where the demo ends: no order was created and nothing was charged.')
      : tr('سلتك فارغة. اختر قهوتك أولًا.', 'Your cart is empty. Pick a coffee first.');
    return;
  }
  done = false;
  $('#c-lines').replaceChildren(...cart.map(cartLine));
  const goods = cartTotal();
  const fee = way === 'pickup' || goods >= FREE_FROM ? 0 : FEE;
  const row = (label, value, cls = '') => el('p', { className: cls }, el('span', { textContent: label }), el('span', { textContent: value }));
  $('#c-rows').replaceChildren(
    row(tr('القهوة', 'Coffee'), money(goods)),
    row(way === 'pickup' ? tr('الاستلام', 'Pick-up') : tr('التوصيل', 'Delivery'), fee ? money(fee) : tr('مجانًا', 'Free')),
    row(tr('الإجمالي', 'Total'), money(goods + fee), 'total'),
  );
  $('#c-free').textContent = way === 'delivery' && fee
    ? tr(`أضف بـ${money(FREE_FROM - goods)} ليصبح التوصيل مجانيًا. الرسوم توضيحية.`, `Add ${money(FREE_FROM - goods)} for free delivery. Sample fees.`)
    : tr('الأسعار والرسوم توضيحية.', 'Prices and fees are samples.');
}

function build() {
  chips($('#c-way'), [['delivery', tr('توصيل إلى بابك', 'To your door')], ['pickup', tr('استلام من المحمصة', 'Collect at the roastery')]], way, (v) => { way = v; render(); });
  chips($('#c-pay'), [['mada', tr('مدى', 'mada')], ['apple', 'Apple Pay'], ['cash', tr('عند الاستلام', 'On delivery')]], pay, (v) => { pay = v; });
  render();
}

$('#c-confirm').addEventListener('click', () => {
  done = true;
  emptyCart();
  scrollTo({ top: 0 });
});
onCart(render);
start(build);
