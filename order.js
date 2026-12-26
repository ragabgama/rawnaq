/* =========================================================
   الحاجات المشتركة بين كل صفحات المتجر
   (البكسلات، الواتساب، السلة، قراية المنتجات والصور من قاعدة البيانات)
   ========================================================= */
(function () {
  var S = window.STORE;
  var $ = function (id) { return document.getElementById(id); };
  var RQ = window.RQ = {};

  RQ.$ = $;
  RQ.fmt = function (n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); };
  RQ.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  RQ.store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) {
      var s; try { s = JSON.stringify(v); } catch (e) { return false; }
      try { localStorage.setItem(k, s); return true; } catch (e) {}
      /* المساحة اتملت: نمسح الصور المتخزنة مؤقتًا (ممكن نجيبها تاني) ونجرّب */
      try {
        var del = [];
        for (var i = 0; i < localStorage.length; i++) { var x = localStorage.key(i); if (x && x !== k && (x.indexOf('rq_m_') === 0 || x === 'rq_products2')) del.push(x); }
        del.forEach(function (x) { localStorage.removeItem(x); });
        localStorage.setItem(k, s); return true;
      } catch (e2) { return false; }
    }
  };

  /* ---------- البكسلات ---------- */
  var pixelsLoaded = false;
  RQ.loadPixels = function () {
    if (pixelsLoaded) return; pixelsLoaded = true;
    if (S.facebookPixel) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', S.facebookPixel); fbq('track', 'PageView');
    }
    if (S.tiktokPixel) {
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.load = function (e, n) { var i = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = i; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {}; var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = i + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a) }; ttq.load(S.tiktokPixel); ttq.page(); }(window, document, 'ttq');
    }
  };
  window.loadPixels = RQ.loadPixels;
  RQ.local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  window.track = RQ.track = function (ev, data, eventId) {
    try { if (window.fbq) fbq('track', ev, data || {}, eventId ? { eventID: eventId } : undefined); } catch (e) {}
    try {
      if (window.ttq) {
        var map = { ViewContent: 'ViewContent', AddToCart: 'AddToCart', InitiateCheckout: 'InitiateCheckout', Purchase: 'CompletePayment' };
        var d = Object.assign({}, data || {}); if (eventId) d.event_id = eventId;
        ttq.track(map[ev] || ev, d);
      }
    } catch (e) {}
  };

  /* ---------- واتساب ---------- */
  var waLink = function (text) { return 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(text); };
  window.waLink = RQ.waLink = waLink;
  var wa = $('waBtn');
  if (wa) wa.href = waLink('أهلًا، عندي سؤال عن التمر');
  var yr = $('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- مصدر الزيارة (فيسبوك / تيك توك) ---------- */
  RQ.src = (function () {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return 'direct'; }
    var s = q.get('utm_source') || (q.get('fbclid') ? 'facebook' : q.get('ttclid') ? 'tiktok' : '');
    var c = q.get('utm_campaign') || '';
    if (s) RQ.store.set('rq_src', s + (c ? '/' + c : ''));
    return RQ.store.get('rq_src') || 'direct';
  })();

  /* ---------- قراية قاعدة البيانات (من غير تسجيل دخول) ---------- */
  var F = S.firebase;
  var BASE = 'projects/' + F.projectId + '/databases/(default)/documents';
  RQ.BASE = BASE;
  /* القايمة السودا: أرقام رفضت الاستلام قبل كده (محفوظة كبصمة مختصرة مش الرقم نفسه) */
  var blkP = null;
  RQ.blockedHashes = function () {
    if (!blkP) blkP = fetch('https://firestore.googleapis.com/v1/' + BASE + '/settings/blocked?key=' + F.apiKey, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { var v = d && d.fields && d.fields.h && d.fields.h.arrayValue && d.fields.h.arrayValue.values || []; return v.map(function (x) { return x.stringValue; }).filter(Boolean); })
      .catch(function () { return []; });
    return blkP;
  };
  RQ.phoneHash = function (phone) {
    try {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('rawnaq:' + phone)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b).slice(0, 3), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      }).catch(function () { return ''; });
    } catch (e) { return Promise.resolve(''); }
  };
  function dec(v) {
    if (!v) return null;
    if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return Number(v.doubleValue);
    if ('booleanValue' in v) return v.booleanValue;
    if ('timestampValue' in v) return v.timestampValue;
    if ('nullValue' in v) return null;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
    if ('mapValue' in v) return decFields(v.mapValue.fields || {});
    return null;
  }
  function decFields(f) { var o = {}; for (var k in f) o[k] = dec(f[k]); return o; }
  function getJSON(url) {
    return fetch(url).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    });
  }
  RQ.fsGet = function (path) {
    return getJSON('https://firestore.googleapis.com/v1/' + BASE + '/' + path + '?key=' + F.apiKey).then(function (j) {
      if (!j || !j.fields) return null;
      var o = decFields(j.fields); o.id = j.name.split('/').pop(); return o;
    });
  };
  RQ.fsList = function (col) {
    return getJSON('https://firestore.googleapis.com/v1/' + BASE + '/' + col + '?pageSize=300&key=' + F.apiKey).then(function (j) {
      return ((j && j.documents) || []).map(function (d) { var o = decFields(d.fields || {}); o.id = d.name.split('/').pop(); o.created = d.createTime || ''; return o; });
    });
  };
  // تحويل قيمة JS لصيغة Firestore (للكتابة)
  RQ.enc = function enc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
    if (typeof v === 'object') { var f = {}; for (var k in v) f[k] = enc(v[k]); return { mapValue: { fields: f } }; }
    return { stringValue: String(v) };
  };
})();
