/* تقييمات العملاء: بتتبعت لقاعدة البيانات ومابتظهرش غير بعد موافقة لوحة التحكم */
(function () {
  var S = window.STORE, $ = RQ.$, esc = RQ.esc, PID = document.body.dataset.pid;
  if (!PID || !$('reviews')) return;
  var F = S.firebase, API = 'https://firestore.googleapis.com/v1/' + RQ.BASE, sv = 0, busy = false;
  var stars = function (n) { return '<span class="st" role="img" aria-label="' + n + ' من 5">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>'; };
  var str = function (f, k) { return f[k] && f[k].stringValue || ''; };

  fetch(API + ':runQuery?key=' + F.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'reviews' }], where: { compositeFilter: { op: 'AND', filters: [
      { fieldFilter: { field: { fieldPath: 'slug' }, op: 'EQUAL', value: { stringValue: PID } } },
      { fieldFilter: { field: { fieldPath: 'approved' }, op: 'EQUAL', value: { booleanValue: true } } }] } }, limit: 60 } }) })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var list = (rows || []).filter(function (x) { return x.document; }).map(function (x) {
        var f = x.document.fields || {}, n = Number(f.stars && f.stars.integerValue) || 5;
        return { name: str(f, 'name'), gov: str(f, 'gov'), text: str(f, 'text'), stars: Math.max(1, Math.min(5, n)), t: Date.parse(x.document.createTime) || 0 };
      }).sort(function (a, b) { return b.t - a.t; });
      if (!list.length) return;
      var avg = list.reduce(function (s, r) { return s + r.stars; }, 0) / list.length;
      var sum = '<b>' + avg.toFixed(1) + '</b> ' + stars(Math.round(avg)) + ' <span>(' + list.length + ' تقييم)</span>';
      $('rvsum').innerHTML = sum; $('rvtop').innerHTML = sum; $('rvtop').hidden = false;
      $('rvlist').innerHTML = list.map(function (r) { return '<div class="rv1"><div class="rvh"><b>' + esc(r.name) + '</b>' + (r.gov ? '<small>' + esc(r.gov) + '</small>' : '') + stars(r.stars) + '</div><p>' + esc(r.text) + '</p></div>'; }).join('');
    }).catch(function () {});

  $('rvgov').innerHTML += S.governorates.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('');
  var btns = [].slice.call($('rvstars').children);
  $('rvstars').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; sv = Number(b.dataset.s);
    btns.forEach(function (x) { x.classList.toggle('on', Number(x.dataset.s) <= sv); x.setAttribute('aria-pressed', Number(x.dataset.s) === sv); });
  });
  if (location.hash === '#review') { $('review').open = true; setTimeout(function () { $('reviews').scrollIntoView(); }, 400); }

  $('rvf').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var m = $('rvmsg'), name = $('rvname').value.trim().replace(/\s+/g, ' '), text = $('rvtext').value.trim();
    var err = !sv ? 'اختار عدد النجوم' : name.length < 2 ? 'اكتب اسمك' : text.length < 5 ? 'اكتب رأيك في كلمتين على الأقل' : '';
    if (err) { m.textContent = err; m.style.display = 'block'; return; }
    busy = true; $('rvgo').disabled = true; m.style.display = 'none';
    var id = 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    fetch(API + ':commit?key=' + F.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: [{ update: { name: RQ.BASE + '/reviews/' + id, fields: { slug: RQ.enc(PID), name: RQ.enc(name.slice(0, 40)), gov: RQ.enc($('rvgov').value), stars: RQ.enc(sv), text: RQ.enc(text.slice(0, 500)), approved: RQ.enc(false) } },
        currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] }] }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); $('rvf').innerHTML = '<p class="rvok">شكرًا ليك. تقييمك وصلنا وهيظهر بعد المراجعة.</p>'; })
      .catch(function () { busy = false; $('rvgo').disabled = false; m.textContent = 'التقييم ماوصلش. جرّب تاني كمان شوية.'; m.style.display = 'block'; });
  });
})();
