/* حكاية وشطارة — قائمة الأقسام (drawer من الشمال) وصفحات الأقسام
   ================================================================
   إزاي تضيف قسم جديد:
   1) ضيف سطر في SECTIONS تحت بالـ id والعنوان اللي العميل يشوفه.
   2) حط على كارت الكتاب data-sec="id".
      (أي كتاب من غير data-sec بيتحسب في «كتب تعليمية».)
   القسم بيظهر في القائمة لوحده أول ما يبقى فيه كتاب واحد على الأقل،
   وبيختفي تاني لو فضل فاضي — من غير أي شغل تاني. */

export default function initMenu() {
  'use strict';

  var SECTIONS = [
    { id: 'edu', title: 'كتب تعليمية', children: [
      { id: 'edu-ar', title: 'كتب عربية' },
      { id: 'edu-en', title: 'كتب إنجليزية' }
    ] },
    { id: 'ramadan', title: 'كتاب رمضان' },
    { id: 'stories', title: 'قصص' }
  ];
  var DEFAULT_SEC = 'edu-ar';

  var btn = document.getElementById('menuBtn');
  var root = document.getElementById('menuRoot');
  var panel = document.getElementById('menuPanel');
  var list = document.getElementById('menuList');
  var shade = document.getElementById('menuBack');
  var closeBtn = document.getElementById('menuClose');
  var secBar = document.getElementById('secBar');
  var secTitle = document.getElementById('secTitle');
  var secSub = document.getElementById('secSub');
  var secBack = document.getElementById('secBack');
  if (!btn || !root || !panel || !list) return;

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function cards() {
    return Array.prototype.slice.call(document.querySelectorAll('#books .book[data-book]'));
  }
  function secOf(card) {
    var s = card.getAttribute('data-sec');
    if (s) return s;
    var ed = card.closest ? card.closest('.edition') : null;
    if (ed) {
      if (ed.id === 'books-en') return 'edu-en';
      if (ed.id === 'books-ramadan') return 'ramadan';
    }
    return DEFAULT_SEC;
  }
  function allSections() {
    var out = [];
    for (var i = 0; i < SECTIONS.length; i++) {
      out.push(SECTIONS[i]);
      var ch = SECTIONS[i].children || [];
      for (var j = 0; j < ch.length; j++) out.push(ch[j]);
    }
    return out;
  }
  function sectionById(id) {
    var all = allSections();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  /* كتاب القسم الفرعي بيتبع القسم الأب كمان */
  function inSection(secId, id) {
    if (secId === id) return true;
    var sec = sectionById(id);
    if (sec && sec.children) {
      for (var i = 0; i < sec.children.length; i++) if (sec.children[i].id === secId) return true;
    }
    return false;
  }
  function countIn(id) {
    var n = 0, all = cards();
    for (var i = 0; i < all.length; i++) if (inSection(secOf(all[i]), id)) n++;
    return n;
  }

  /* ---------- القائمة ---------- */
  function renderList() {
    var total = cards().length;
    var html = '<li><button class="menu-item" type="button" data-all="1">' +
      '<span class="menu-item-t">كل الكتب</span>' +
      '<span class="menu-item-n">' + ar(total) + ' كتاب</span>' +
      '<span class="menu-item-arrow" aria-hidden="true">←</span>' +
      '</button></li>';
    for (var i = 0; i < SECTIONS.length; i++) {
      var sec = SECTIONS[i];
      var n = countIn(sec.id);
      if (!n) continue;   /* قسم لسه فاضي مبيظهرش خالص */
      if (sec.children && sec.children.length) {
        var openSub = !!secOpen && secOpen !== sec.id && inSection(secOpen, sec.id);
        html += '<li>' +
          '<button class="menu-item menu-item--parent" type="button" data-toggle="' + sec.id + '"' +
          ' aria-expanded="' + (openSub ? 'true' : 'false') + '" aria-controls="menuSub-' + sec.id + '">' +
          '<span class="menu-item-t">' + sec.title + '</span>' +
          '<span class="menu-item-n">' + ar(n) + ' كتاب</span>' +
          '<span class="menu-caret" aria-hidden="true">▾</span>' +
          '</button>' +
          '<ul class="menu-sub" id="menuSub-' + sec.id + '"' + (openSub ? '' : ' hidden') + '>';
        for (var j = 0; j < sec.children.length; j++) {
          var ch = sec.children[j], cn = countIn(ch.id);
          if (!cn) continue;
          html += '<li><button class="menu-item menu-item--sub" type="button" data-sec="' + ch.id + '">' +
            '<span class="menu-item-t">' + ch.title + '</span>' +
            '<span class="menu-item-n">' + ar(cn) + ' كتاب</span>' +
            '<span class="menu-item-arrow" aria-hidden="true">←</span>' +
            '</button></li>';
        }
        html += '</ul></li>';
      } else {
        html += '<li><button class="menu-item" type="button" data-sec="' + sec.id + '">' +
          '<span class="menu-item-t">' + sec.title + '</span>' +
          '<span class="menu-item-n">' + ar(n) + ' كتاب</span>' +
          '<span class="menu-item-arrow" aria-hidden="true">←</span>' +
          '</button></li>';
      }
    }
    list.innerHTML = html;
  }
  renderList();

  var lastFocus = null;
  var hideTimer = 0;

  function openMenu() {
    lastFocus = document.activeElement;
    clearTimeout(hideTimer);
    renderList();
    root.hidden = false;
    void root.offsetWidth;
    root.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    var first = panel.querySelector('.menu-item') || closeBtn || panel;
    if (first && first.focus) first.focus();
  }

  function closeMenu() {
    if (!root.classList.contains('is-open')) return;
    root.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    hideTimer = setTimeout(function () {
      if (!root.classList.contains('is-open')) root.hidden = true;
    }, 320);
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) lastFocus.focus();
    else if (btn.focus) btn.focus();
  }

  btn.addEventListener('click', function () {
    if (root.classList.contains('is-open')) closeMenu(); else openMenu();
  });
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (shade) shade.addEventListener('click', closeMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (root.classList.contains('is-open')) {
      e.preventDefault();
      closeMenu();
      return;
    }
    if (secOpen) closeSection();
  });

  /* الفوكس يفضل جوه الدرج وهو مفتوح */
  panel.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  list.addEventListener('click', function (e) {
    var it = e.target && e.target.closest ? e.target.closest('.menu-item') : null;
    if (!it) return;
    var tog = it.getAttribute('data-toggle');
    if (tog) {
      var sub = document.getElementById('menuSub-' + tog);
      var isOpen = it.getAttribute('aria-expanded') === 'true';
      it.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      if (sub) sub.hidden = isOpen;
      if (!isOpen) openSection(tog);
      return;   /* القائمة تفضل مفتوحة لحد ما يختار قسم فرعي */
    }
    closeMenu();
    if (it.getAttribute('data-all')) openAll();
    else openSection(it.getAttribute('data-sec'));
  });

  /* ---------- صفحة القسم ---------- */
  var secOpen = '';

  function openSection(id) {
    var sec = sectionById(id);
    if (!sec || !countIn(id)) return;
    if (window.hekayaSetTab) window.hekayaSetTab('books');
    secOpen = id;
    document.body.classList.add('sec-mode');
    if (secBar) {
      secBar.hidden = false;
      secTitle.textContent = sec.title;
      secSub.textContent = ar(countIn(id)) + ' كتاب';
    }
    var all = cards();
    for (var i = 0; i < all.length; i++) {
      all[i].classList.toggle('is-off', !inSection(secOf(all[i]), id));
    }
    var eds = document.querySelectorAll('#books .edition');
    for (var d = 0; d < eds.length; d++) {
      var inside = eds[d].querySelectorAll('.book[data-book]');
      var any = false;
      for (var b = 0; b < inside.length; b++) if (!inside[b].classList.contains('is-off')) any = true;
      eds[d].classList.toggle('is-off', !any);
    }
    try { history.pushState({ sec: id }, '', '#/s/' + id); } catch (err) {}
    window.scrollTo(0, 0);
  }

  function closeSection() {
    if (!secOpen) return;
    secOpen = '';
    document.body.classList.remove('sec-mode');
    if (secBar) secBar.hidden = true;
    var offs = document.querySelectorAll('#books .is-off');
    for (var i = 0; i < offs.length; i++) offs[i].classList.remove('is-off');
    window.scrollTo(0, 0);
  }

  /* «كل الكتب» = الكتالوج كامل زي الصفحة العادية */
  function openAll() {
    if (window.hekayaSetTab) window.hekayaSetTab('books');
    if (history.state && history.state.sec) history.back();
    else closeSection();
    window.scrollTo(0, 0);
  }

  function backToCatalogue() {
    if (history.state && history.state.sec) history.back();
    else closeSection();
  }
  if (secBack) secBack.addEventListener('click', backToCatalogue);

  window.addEventListener('popstate', function () {
    if (history.state && history.state.sec) {
      if (secOpen !== history.state.sec) openSection(history.state.sec);
    } else {
      closeSection();
    }
  });

  window.addEventListener('hashchange', function () {
    var m = /^#\/s\/([\w-]+)$/.exec(location.hash || '');
    if (m) { if (secOpen !== m[1]) openSection(m[1]); }
    else closeSection();
  });

  /* أي تنقّل تاني (تبويب / كمّل الطلب / ساعدني أختار) يقفل صفحة القسم */
  document.addEventListener('click', function (e) {
    if (!secOpen) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-tab], #cartBarGo, .js-go-finder')) closeSection();
  }, true);

  /* لينك مباشر لصفحة قسم */
  var m0 = /^#\/s\/([\w-]+)$/.exec(location.hash || '');
  if (m0) {
    try { history.replaceState({ sec: m0[1] }, '', location.hash); } catch (err) {}
    openSection(m0[1]);
  }

  window.hekayaSections = { open: openSection, close: closeSection, list: SECTIONS };
}
