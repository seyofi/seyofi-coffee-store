// Sample shelf of a concept roastery. Pairs are [Arabic, English].
export const BREWS = {
  arabic: { name: ['دلّة', 'Dallah'], ratio: ['35 جم بن لكل لتر ماء، على نار هادئة نحو 12 دقيقة، ثم الهيل واتركها تركد.', '35 g per litre, simmer about 12 minutes, add cardamom and let it settle.'] },
  filter: { name: ['ترشيح', 'Filter'], ratio: ['15 جم بن لكل 250 مل ماء بحرارة 93°، ويستغرق نحو 3 دقائق.', '15 g per 250 ml water at 93°C, about 3 minutes.'] },
  espresso: { name: ['إسبريسو', 'Espresso'], ratio: ['18 جم بن تعطي 36 جم قهوة خلال 28 ثانية تقريبًا.', '18 g in, 36 g out, in about 28 seconds.'] },
};

export const ROASTS = [['تحميص فاتح', 'Light roast'], ['تحميص متوسط', 'Medium roast'], ['تحميص غامق', 'Dark roast']];

export const COFFEES = [
  { id: 'saudi', body: 1, acid: 3, about: ['بن أشقر للدلّة مع الهيل والزعفران: خفيف القوام فوّاح، يليق بالمجلس والضيف.', 'A blond roast for the dallah with cardamom and saffron: light, fragrant, made for guests.'], brew: 'arabic', roast: 1, bag: '#a97a2c', price: 48, name: ['قهوة سعودية', 'Saudi coffee'], line: ['بالهيل', 'with cardamom'], notes: [['هيل', 'cardamom'], ['زعفران', 'saffron']] },
  { id: 'ethiopia', body: 2, acid: 5, about: ['حبوب إثيوبية بمعالجة مغسولة: كوب نظيف وخفيف، رائحته زهرية وحموضته ليمونية.', 'Washed Ethiopian beans: a clean, light cup with a floral nose and lemony acidity.'], brew: 'filter', roast: 1, bag: '#667640', price: 72, name: ['إثيوبيا', 'Ethiopia'], line: ['معالجة مغسولة', 'washed'], notes: [['ياسمين', 'jasmine'], ['ليمون', 'lemon'], ['شاي أسود', 'black tea']] },
  { id: 'colombia', body: 3, acid: 4, about: ['حبوب كولومبية جُفّفت بقشرتها، فاكتسبت حلاوة الفاكهة ولمسة كاكاو في آخر الرشفة.', 'Colombian beans dried in the fruit: berry sweetness with cocoa at the finish.'], brew: 'filter', roast: 2, bag: '#94462a', price: 68, name: ['كولومبيا', 'Colombia'], line: ['معالجة مجففة', 'natural'], notes: [['فراولة', 'strawberry'], ['كاكاو', 'cocoa']] },
  { id: 'majlis', body: 5, acid: 1, about: ['خلطة غامقة للإسبريسو ومشروبات الحليب: قوام ثقيل بطعم التمر والشوكولاتة الداكنة.', 'A dark blend for espresso and milk drinks: heavy body, dates and dark chocolate.'], brew: 'espresso', roast: 3, bag: '#4a1812', price: 62, name: ['خلطة المجلس', 'Majlis blend'], line: ['إسبريسو', 'espresso'], notes: [['تمر', 'dates'], ['شوكولاتة داكنة', 'dark chocolate']] },
  { id: 'brazil', body: 4, acid: 2, about: ['حبوب برازيلية بتحميص متوسط: قليلة الحموضة بنكهة البندق والكراميل، سهلة كل يوم.', 'Medium-roast Brazilian beans: low acidity, hazelnut and caramel, easy every day.'], brew: 'espresso', roast: 2, bag: '#57432a', price: 58, name: ['البرازيل', 'Brazil'], line: ['إسبريسو', 'espresso'], notes: [['بندق', 'hazelnut'], ['كراميل', 'caramel']] },
  { id: 'najdi', body: 3, acid: 2, about: ['قهوة على الطريقة النجدية بتحميص متوسط مع القرنفل والهيل: أعمق لونًا وأدفأ طعمًا.', 'Najdi-style coffee, medium roast with clove and cardamom: deeper in colour and warmer.'], brew: 'arabic', roast: 2, bag: '#7d5320', price: 52, name: ['قهوة نجدية', 'Najdi coffee'], line: ['بالقرنفل', 'with clove'], notes: [['قرنفل', 'clove'], ['هيل', 'cardamom']] },
];

export const SIZES = [
  { key: 'small', name: ['250 جم', '250 g'], factor: 1 },
  { key: 'big', name: ['كيلو', '1 kg'], factor: 3.6 },
];
export const GRINDS = [['حبوب كاملة', 'Whole bean'], ['مطحون للدلّة', 'Ground for dallah'], ['للترشيح', 'For filter'], ['للإسبريسو', 'For espresso']];
// [Arabic, English, days between deliveries]
export const EVERY = [['كل أسبوعين', 'Every two weeks', 14], ['كل شهر', 'Monthly', 30], ['كل ستة أسابيع', 'Every six weeks', 42]];
