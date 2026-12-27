/* =========================================================
   إعدادات متجر رونق (تمور الواحي)
   الأسعار والشحن بتتعدّل من لوحة التحكم admin.html
   (اللي هنا بيشتغل لو مفيش حاجة متسجلة في اللوحة)
   ========================================================= */
window.STORE = {
  brand: 'رونق',
  tagline: 'تمور الواحي السيوي',
  whatsapp: '201029516690',
  whatsappDisplay: '01029516690',

  // الدفع بالتحويل
  vodafoneCash: '01029516690',
  instapay: 'rgsaber@instapay',
  instapayLink: 'https://ipn.eg/S/rgsaber/instapay/1HtAmp',

  firebase: {
    apiKey: 'AIzaSyCYSkZoNkCvrcHaxUHaj4Rb-WnCyLRF0Ss',
    authDomain: 'rawnaq-store-8e40c.firebaseapp.com',
    projectId: 'rawnaq-store-8e40c',
    appId: '1:37288630145:web:6d763018244c8ee81eba80'
  },
  facebookPixel: '1662127815292074',
  tiktokPixel: '',

  datesCat: 'تمور الواحي',
  categories: ['تمور الواحي'],

  // المنتجات والعروض. free: true = الشحن مجاني على العرض ده
  products: [
    { id: 'tamr-carton', name: 'كرتونة الواحي 15 علبة', short: 'حوالي 10 كيلو ونص تمر سيوي · والشحن علينا', image: 'img/box-carton', unitKg: 10.5, boxes: 15, unit: 'كرتونة',
      variants: [
        { name: 'كرتونة واحدة', qty: 1, price: 1249, was: 1500, free: true }
      ] },
    { id: 'tamr-3k', name: 'علبة الواحي 3 كيلو', short: 'تمر سيوي · حجم البيت والعزومات', image: 'img/box-3k', unitKg: 3,
      variants: [
        { name: 'علبة واحدة', qty: 1, price: 450, was: 0 },
        { name: 'علبتين', qty: 2, price: 699, was: 900 },
        { name: '3 علب', qty: 3, price: 999, was: 1350 },
        { name: '4 علب', qty: 4, price: 1299, was: 1800, free: true }
      ] },
    // إضافة خفيفة على طلب الـ3 كيلو بس (مش بتظهر كمنتج لوحدها)
    { id: 'tamr-700', name: 'علبة الواحي 700 جرام', short: 'تتزوّد على طلب الـ3 كيلو', image: 'img/box-700', unitKg: 0.7, addon: true,
      variants: [ { name: 'علبة واحدة', qty: 1, price: 99, was: 0 } ] }
  ],

  // الشحن على العميل: أسعار بوسطة المعلنة على موقعها (26 ديسمبر 2026، من غير ضريبة القيمة المضافة)
  // مطروح وسيناء والوادي الجديد مش مذكورين عند بوسطة: محطوط لهم أعلى سعر مؤقتًا
  shipping: {
    'القاهرة': 102, 'الجيزة': 102, 'الإسكندرية': 108,
    'القليوبية': 116, 'الشرقية': 116, 'الدقهلية': 116, 'الغربية': 116, 'المنوفية': 116, 'البحيرة': 116, 'كفر الشيخ': 116, 'دمياط': 116,
    'بورسعيد': 116, 'الإسماعيلية': 116, 'السويس': 116,
    'الفيوم': 147, 'بني سويف': 147, 'المنيا': 147, 'أسيوط': 147, 'سوهاج': 147, 'قنا': 147, 'الأقصر': 147, 'أسوان': 147, 'البحر الأحمر': 147,
    'مطروح': 147, 'شمال سيناء': 147, 'جنوب سيناء': 147, 'الوادي الجديد': 147
  },
  codFee: 0
};
window.STORE.governorates = Object.keys(window.STORE.shipping);
