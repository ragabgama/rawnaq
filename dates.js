/* صفحة التمر: العروض والحساب وتسجيل الطلب */
(function () {
  var S = window.STORE, $ = RQ.$, fmt = RQ.fmt, esc = RQ.esc;
  var prods = S.products, ship = Object.assign({}, S.shipping);
  var PID = document.body.dataset.pid || '', EST = 'القاهرة';
  var sel = { pid: PID || 'tamr-3k', v: '' }, busy = false, started = false;

  var prod = function (id) { return prods.filter(function (p) { return p.id === id; })[0]; };
  var pick = function () { var p = prod(sel.pid) || prods[0]; var v = p.variants.filter(function (x) { return x.name === sel.v; })[0] || p.variants[0]; return { p: p, v: v }; };
  var qtyOf = function (v) { if (v.qty) return v.qty; if (/^علبتين/.test(v.name)) return 2; var m = String(v.name).match(/\d+/); return m ? Number(m[0]) : 1; };
  var single = function (id) { var p = prod(id); return p && p.variants.filter(function (v) { return qtyOf(v) === 1; })[0]; };

  function bumpItem() {
    if (!$('bumpC') || !$('bumpC').checked || pick().p.id !== 'tamr-3k') return null;
    var p = prod('tamr-700'), v = single('tamr-700'); return p && v ? { p: p, v: v } : null;
  }
  function items() {
    return [pick(), bumpItem()].filter(Boolean).map(function (x) {
      return { pid: x.p.id, name: x.p.name, variant: x.v.name, choice: '', qty: 1, price: x.v.price, custom: '', uploads: [] };
    });
  }
  // الشحن: مجاني لو العرض مكتوب عليه كده، وغير كده سعر المحافظة
  function calc() {
    var its = items(), sub = its.reduce(function (a, i) { return a + i.price * i.qty; }, 0), g = $('gov').value;
    var sh = pick().v.free ? 0 : ship[g || EST];
    return { items: its, sub: sub, ship: sh, est: !g && sh > 0, total: sub + sh };
  }
  RQ.datesCalc = calc;

  function pic(p) { return '<picture><source srcset="' + esc(p.image) + '.webp" type="image/webp"><img src="' + esc(p.image) + '.jpg" alt="' + esc(p.name) + '" width="1200" height="750"></picture>'; }
  // كروت المنتجات: كل كارت بيفتح صفحة المنتج
  function paintCards() {
    var only = $('cards').dataset.only, keep = location.search;
    $('cards').innerHTML = prods.filter(function (p) { return !p.addon && (!only || p.id === only); }).map(function (p) {
      var v = single(p.id) || p.variants[0];
      return '<a class="prod card" href="' + esc(p.id) + '.html' + esc(keep) + '"><div class="ph">' + pic(p) + '</div><div class="bd"><h3>' + esc(p.name) + '</h3><p class="sh">' + esc(p.short || '') + '</p><div class="fr">' + (v.was > v.price ? '<del>' + fmt(v.was) + '</del> ' : '') + '<strong>' + fmt(v.price) + '</strong> ج ' + (p.unit ? 'لل' + esc(p.unit) : 'للعلبة') + (v.free ? ' <span class="free">والشحن مجاني</span>' : '') + '</div><span class="cta sm">شوف العروض</span></div></a>';
    }).join('');
  }
  function paintOffers() {
    var p = pick().p;
    $('pT').textContent = p.name;
    $('offersBox').innerHTML = p.variants.map(function (v) {
      var q = qtyOf(v), on = v.name === pick().v.name, sub = [];
      if (p.boxes) sub.push(p.boxes * q + ' علبة · العلبة بـ' + fmt(v.price / q / p.boxes) + ' ج');
      else if (q > 1) sub.push('العلبة بـ' + fmt(v.price / q) + ' ج');
      sub.push(v.free ? '<span class="free">شحن مجاني</span>' : 'غير الشحن');
      return '<button type="button" class="of' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-v="' + esc(v.name) + '"><b>' + esc(v.name) + '</b><small>' + sub.join(' · ') + '</small><span class="p">' + (v.was > v.price ? '<del>' + fmt(v.was) + ' ج</del>' : '') + '<strong>' + fmt(v.price) + '</strong> ج</span></button>';
    }).join('');
    var b = single('tamr-700'); if (b) $('bumpP').textContent = fmt(b.price);
  }
  function paintSum() {
    var c = calc(), x = pick(), g = $('gov').value;
    $('bump').hidden = x.p.id !== 'tamr-3k' || !single('tamr-700');
    var ln = function (a, b, k) { return '<div class="ln' + (k || '') + '"><span>' + a + '</span><b>' + b + '</b></div>'; };
    var shT = c.ship === 0 ? '<span class="free">مجاني</span>' : fmt(c.ship) + ' ج', where = c.ship === 0 ? 'الشحن' : 'الشحن ل' + (g || EST).replace(/^ال/, 'ل');
    var hint = 'ده سعر الشحن للقاهرة. اختار محافظتك عشان مصاريف الشحن تتحسب مظبوط.';
    $('shL').textContent = where; $('shP').innerHTML = shT; $('tot0').textContent = fmt(c.total) + ' ج';
    $('shN').textContent = c.ship === 0 ? 'الشحن علينا في العرض ده لأي محافظة.' : g ? 'لو هتستلم في محافظة تانية، غيّرها من هنا.' : hint;
    var py = document.querySelector('[name=pay]:checked').value;
    $('sum').innerHTML = c.items.map(function (i) { return ln(esc(i.name) + '<br><small>' + esc(i.variant) + '</small>', fmt(i.price) + ' ج'); }).join('') +
      (x.v.was > x.v.price ? ln('وفّرت', '<span class="free">' + fmt(x.v.was - x.v.price) + ' ج</span>') : '') + ln(esc(where), shT) +
      (c.est ? '<div class="hintline">' + hint + '</div>' : '') + ln('الإجمالي', fmt(c.total) + ' ج', ' t') +
      '<div class="cod">' + (py === 'cod' ? 'الدفع كاش لما تستلم.' : 'هتحوّل المبلغ ' + (py === 'vodafone' ? 'على فودافون كاش' : 'بإنستاباي') + ' بعد ما تأكّد الطلب، وبيانات التحويل هتظهرلك.') + '</div>';
    $('stN').textContent = x.v.name + (c.ship ? ' + شحن ' + fmt(c.ship) + ' ج' : ' والشحن علينا'); $('stP').textContent = fmt(c.total) + ' ج';
  }
  function paintGov() {
    var g = $('gov').value;
    ['gov', 'gov0'].forEach(function (id) {
      $(id).innerHTML = '<option value="">اختار محافظتك</option>' + S.governorates.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + ' (شحن ' + fmt(ship[x]) + ' ج)</option>'; }).join('');
      $(id).value = g;
    });
  }
  function paint() {
    if ($('ship')) $('ship').innerHTML = S.governorates.map(function (g) { return '<div><span>' + esc(g) + '</span><b>' + fmt(ship[g]) + ' ج</b></div>'; }).join('');
    [].forEach.call(document.querySelectorAll('[data-p]'), function (e) { var v = single(e.dataset.p); if (v) e.textContent = fmt(e.classList.contains('prw') ? v.was || v.price : v.price); });
    if ($('cards')) paintCards();
    if (PID) { paintOffers(); paintGov(); paintSum(); }
  }

  // تعديلات لوحة التحكم (بتتنسخ لوحدها في dates.json)
  fetch('dates.json?t=' + Math.floor(Date.now() / 300000)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d) return;
    (d.products || []).forEach(function (n) {
      var p = prod(n.id), v = (n.variants || []).filter(function (x) { return Number(x.price) > 0; });
      if (!p || !v.length) return;
      p.name = n.name || p.name; p.short = n.short || p.short; p.off = n.active === false;
      p.variants = v.map(function (x) { return { name: x.name || 'علبة واحدة', price: Math.round(x.price), was: Math.round(x.was || 0), free: !!x.free }; });
    });
    var on = prods.filter(function (p) { return !p.off; }); if (on.length) prods = on;
    if (d.shipping) S.governorates.forEach(function (g) { var n = Number(d.shipping[g]); if (n > 0) ship[g] = n; });
    paint();
  }).catch(function () {});
  paint();
  window.addEventListener('load', function () { setTimeout(function () { if (!RQ.local) RQ.loadPixels(); if (PID) track('ViewContent', { value: pick().v.price, currency: 'EGP', content_ids: [PID], content_type: 'product' }); }, 600); });
  if (!PID) return;

  document.querySelector('.th').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    $('gMain').src = 'img/' + b.dataset.g + '.jpg'; $('gMain').alt = b.getAttribute('aria-label');
  });
  $('offersBox').addEventListener('click', function (e) {
    var b = e.target.closest('.of'); if (!b) return;
    sel.v = b.dataset.v; paintOffers(); paintSum();
    track('AddToCart', { value: pick().v.price, currency: 'EGP', content_ids: [PID], content_type: 'product' });
    var again = $('offersBox').querySelector('.of.on'); if (again) again.focus({ preventScroll: true });
  });
  ['gov', 'gov0'].forEach(function (id) { $(id).addEventListener('change', function () {
    $('gov').value = $('gov0').value = this.value; if (this.value) document.querySelector('[data-f=gov]').classList.remove('bad'); paintSum();
  }); });
  $('bumpC').addEventListener('change', paintSum);
  document.querySelector('.pay').addEventListener('change', paintSum);
  $('form').addEventListener('focusin', function () { if (!started) { started = true; track('InitiateCheckout', { value: calc().sub, currency: 'EGP' }); } });
  $('form').addEventListener('input', function (e) { var f = e.target.closest('.fld.bad'); if (f) f.classList.remove('bad'); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { $('stick').classList.toggle('off', en[0].isIntersecting); }).observe($('order'));

  // أرقام عربي أو +20 → 01xxxxxxxxx
  function cleanPhone(s) {
    s = String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '');
    return s.replace(/^(0020|20)(?=1)/, '0').replace(/^1(?=\d{9}$)/, '01');
  }
  RQ.cleanPhone = cleanPhone;
  function cairoDay() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }).replace(/-/g, ''); }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var d = { name: $('name').value.trim(), phone: cleanPhone($('phone').value), gov: $('gov').value, address: $('address').value.trim() };
    var ok = { name: d.name.length >= 2, phone: /^01[0125]\d{8}$/.test(d.phone), gov: !!d.gov, address: d.address.length >= 8 }, first = null;
    for (var k in ok) { var el = document.querySelector('[data-f=' + k + ']'); el.classList.toggle('bad', !ok[k]); if (!ok[k] && !first) first = $(k); }
    if (first) { first.focus(); return; }
    var c = calc(), pay = document.querySelector('[name=pay]:checked').value, btn = $('go'), msg = $('msg'); msg.style.display = 'none';
    var id = 'RQ' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
    var order = { id: id, items: c.items, subtotal: c.sub, discount: 0, shipping: c.ship, total: c.total, name: d.name, phone: d.phone, gov: d.gov, address: d.address, pay: pay };
    function done(state) { order.state = state; RQ.store.set('rq_order', order); location.href = 'thanks.html'; }
    if (this.website.value) return done('ok');
    busy = true; btn.disabled = true; btn.textContent = 'بنسجّل طلبك…';
    // رقم رفض الاستلام قبل كده: الطلب بيتسجل بس بتظهر ملاحظة في لوحة التحكم
    Promise.all([RQ.blockedHashes(), RQ.phoneHash(d.phone)]).then(function (x) { return !!x[1] && x[0].indexOf(x[1]) >= 0; }).catch(function () { return false; }).then(function (blocked) {
      var F = S.firebase, base = RQ.BASE, day = cairoDay();
      var fields = { id: id, items: c.items, subtotal: c.sub, discount: 0, shipping: c.ship, total: c.total, name: d.name.slice(0, 80), phone: d.phone, gov: d.gov, address: d.address.slice(0, 250),
        custNote: [blocked ? '⚠️ رقم رفض الاستلام قبل كده' : '', $('note').value.trim()].filter(Boolean).join(' | ').slice(0, 200), pay: pay, src: String(RQ.src).slice(0, 60), status: pay === 'cod' ? 'جديد' : 'مستني الدفع', notes: '', taagerNo: '' };
      var enc = {}; for (var k in fields) enc[k] = RQ.enc(fields[k]);
      (function attempt(n) {
        var ctl = 'AbortController' in window ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
        fetch('https://firestore.googleapis.com/v1/' + base + ':commit?key=' + F.apiKey, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
          body: JSON.stringify({ writes: [{ update: { name: base + '/orders/' + d.phone + '_' + day + '_' + n, fields: enc }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] }] })
        }).then(function (r) {
          clearTimeout(timer);
          if (r.ok) return done('ok');
          if (r.status === 409 && n < 5) return attempt(n + 1);
          if (r.status === 409) { msg.textContent = 'وصلنا طلبات كتير من الرقم ده النهارده. كلّمنا على واتساب نكمّل معاك.'; msg.style.display = 'block'; busy = false; btn.disabled = false; btn.textContent = 'أكّد الطلب'; return; }
          done('offline');
        }).catch(function () { clearTimeout(timer); done('offline'); });
      })(1);
    });
  });
})();
