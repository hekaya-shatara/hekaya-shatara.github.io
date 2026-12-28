/* حكاية وشطارة — تقييمات الكتب (نجوم + تعليق)
   =================================================
   التقييم بيتبعت على نفس فورم الموقع (Formspree) وبيوصل على إيميل المتجر.
   مش بيظهر على الصفحة لوحده: التقييمات المعتمدة بتتكتب في reviews.json
   في نفس المجلد، والصفحة بتقراها من هناك. عشان تعتمد تقييم:
   ضيفه في reviews.json تحت مفتاح الكتاب، وارفع الملف. */

export default function initReviews() {
  'use strict';

  var ENDPOINT = 'https://formspree.io/f/maejagvo';
  var DATA_URL = 'reviews.json';
  var data = null;
  var loading = null;

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function fmtDate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ''));
    if (!m) return String(d || '');
    return Number(m[3]) + ' ' + (MONTHS[Number(m[2]) - 1] || '') + ' ' + m[1];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    loading = fetch(DATA_URL + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { books: {} }; })
      .then(function (j) { data = (j && j.books) ? j : { books: {} }; return data; })
      .catch(function () { data = { books: {} }; return data; });
    return loading;
  }
  function listFor(key) {
    var arr = (data && data.books && data.books[key]) || [];
    return arr.filter(function (r) { return r && r.s > 0; });
  }

  function starsHtml(n, cls) {
    var h = '';
    for (var i = 1; i <= 5; i++) {
      h += '<span class="rv-star' + (i <= n ? ' is-on' : '') + '">★</span>';
    }
    return '<span class="rv-stars-view ' + (cls || '') + '" aria-label="' + n + ' من 5">' + h + '</span>';
  }

  function render(key) {
    var host = document.getElementById('bookReviews');
    if (!host) return;
    host.setAttribute('data-book', key);
    host.innerHTML = '<p class="rv-loading">بيحمّل التقييمات…</p>';
    load().then(function () {
      if (!host.isConnected) return;
      if (host.getAttribute('data-book') !== key) return;
      var revs = listFor(key);
      var sum = 0;
      revs.forEach(function (r) { sum += Number(r.s) || 0; });
      var avg = revs.length ? Math.round((sum / revs.length) * 10) / 10 : 0;

      var html = '<h3 class="rv-title">تقييمات القرّاء</h3>';

      if (revs.length) {
        html += '<div class="rv-sum">' + starsHtml(Math.round(avg)) +
          '<span class="rv-sum-t"><strong>' + avg + '</strong> من 5 · ' + revs.length + ' تقييم' + '</span></div>';
        html += '<ul class="rv-list">';
        revs.forEach(function (r) {
          html += '<li class="rv-item">' +
            '<div class="rv-item-top">' + starsHtml(Number(r.s) || 0) +
            '<span class="rv-who">' + esc(r.n || 'عميل') + '</span>' +
            (r.d ? '<span class="rv-date">' + esc(fmtDate(r.d)) + '</span>' : '') +
            '</div>' +
            (r.t ? '<p class="rv-txt">' + esc(r.t) + '</p>' : '') +
            '</li>';
        });
        html += '</ul>';
      } else {
        html += '<p class="rv-empty">لسه مفيش تقييمات للكتاب ده — لو جربته قيّمه تحت، وهيساعد أمهات تانية تختار.</p>';
      }

      html += '<form class="rv-form" novalidate>' +
        '<p class="rv-form-t">قيّم الكتاب</p>' +
        '<div class="rv-pick" role="radiogroup" aria-label="تقييم بالنجوم من ١ لـ٥">';
      for (var i = 1; i <= 5; i++) {
        html += '<button class="rv-pick-b" type="button" role="radio" aria-checked="false" aria-label="' + i + ' من 5" data-v="' + i + '">★</button>';
      }
      html += '</div>' +
        '<input class="rv-name" type="text" maxlength="40" placeholder="اسمك (اختياري)" autocomplete="name">' +
        '<textarea class="rv-text" rows="3" maxlength="500" placeholder="اكتب تعليقك (اختياري)"></textarea>' +
        '<input class="rv-gotcha" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="btn btn-gold rv-send" type="submit">ابعت التقييم</button>' +
        '<p class="rv-msg" role="status" aria-live="polite"></p>' +
        '</form>';

      host.innerHTML = html;
      wire(host, key);
    });
  }

  function wire(host, key) {
    var pick = host.querySelector('.rv-pick');
    var chosen = 0;
    var btns = host.querySelectorAll('.rv-pick-b');
    var msg = host.querySelector('.rv-msg');

    function paint(v) {
      for (var i = 0; i < btns.length; i++) {
        var on = i < v;
        btns[i].classList.toggle('is-on', on);
        btns[i].setAttribute('aria-checked', String(i + 1 === v));
      }
    }
    pick.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.rv-pick-b') : null;
      if (!b) return;
      chosen = Number(b.getAttribute('data-v')) || 0;
      paint(chosen);
      if (msg && msg.classList.contains('is-err')) { msg.textContent = ''; msg.className = 'rv-msg'; }
    });
    pick.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      chosen = Math.min(5, Math.max(1, chosen + (e.key === 'ArrowRight' ? -1 : 1)));
      paint(chosen);
      var nb = btns[chosen - 1];
      if (nb) nb.focus();
    });

    var form = host.querySelector('.rv-form');
    var send = host.querySelector('.rv-send');

    var LAST = 'hekaya-rv-' + key;
    try {
      var last = Number(localStorage.getItem(LAST) || 0);
      if (last && Date.now() - last < 864e5) {
        msg.textContent = 'انت بعتت تقييم للكتاب ده قبل كده — شكرًا ليك.';
        msg.className = 'rv-msg is-ok';
      }
    } catch (err) {}

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!chosen) {
        msg.textContent = 'اختار كام نجمة الأول.';
        msg.className = 'rv-msg is-err';
        return;
      }
      var nameEl = host.querySelector('.rv-name');
      var textEl = host.querySelector('.rv-text');
      var card = document.querySelector('.book[data-book="' + key + '"] h3');
      var payload = {
        _subject: 'تقييم كتاب — ' + (card ? card.textContent.trim() : key),
        type: 'review',
        book: key,
        book_title: card ? card.textContent.trim() : key,
        stars: chosen,
        name: (nameEl.value || '').trim(),
        comment: (textEl.value || '').trim(),
        page: location.href
      };
      send.disabled = true;
      send.textContent = 'بيبعت…';
      msg.textContent = '';
      msg.className = 'rv-msg';

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('bad');
        try { localStorage.setItem(LAST, String(Date.now())); } catch (err) {}
        form.reset();
        chosen = 0;
        paint(0);
        msg.textContent = 'وصلنا تقييمك، شكرًا! ☺ هيظهر هنا بعد ما نراجعه.';
        msg.className = 'rv-msg is-ok';
        send.disabled = false;
        send.textContent = 'ابعت تقييم تاني';
      }).catch(function () {
        msg.textContent = 'مقدرناش نبعت التقييم دلوقتي. جرب تاني بعد شوية.';
        msg.className = 'rv-msg is-err';
        send.disabled = false;
        send.textContent = 'ابعت التقييم';
      });
    });
  }

  window.hekayaReviews = { render: render, reload: function () { data = null; loading = null; } };
}
