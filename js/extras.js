/* Дополнения: демо «придумай героя», калькулятор подарка, квиз, конфетти, «только что записались»,
   лица учеников, значок гарантии. Всё собирается само и прячется, если данных нет. */
(function () {
  'use strict';
  var C = window.SITE_CONFIG || {};
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function el(tag, cls, html) { var n = d.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function price() { return typeof window.mtPrice === 'function' ? window.mtPrice() : 60; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 7. Квиз ---------- */
  function initQuiz() {
    var anchor = $('#price'); if (!anchor) return;
    var sec = el('section', 'section quiz', ''); sec.id = 'quiz'; sec.setAttribute('data-section', 'quiz');
    anchor.parentNode.insertBefore(sec, anchor);
    var Q = [
      { q: 'Сколько лет ребёнку?', a: ['9-10', '11-12', '13-14', 'Младше или старше'], k: 'age' },
      { q: 'Чем ребёнок любит заниматься?', a: ['Рисует и придумывает истории', 'Играет и смотрит видео', 'Мастерит и разбирается в технике'], k: 'type' },
      { q: 'Чего вы хотите от курса больше всего?', a: ['Чтобы меньше времени проводил зря в экране', 'Чтобы научился ясно говорить и придумывать', 'Чтобы получил готовое, чем можно гордиться'], k: 'goal' }
    ];
    var ans = [], step = 0;
    var RES = {
      0: ['Рассказчик', 'Ребёнок, который придумывает истории, на курсе сразу получает инструмент: опишет героя словами, и нейросеть его нарисует.'],
      1: ['Исследователь', 'Тем, кто любит игры и видео, курс даёт роль не зрителя, а автора: они сами снимают то, что обычно смотрят.'],
      2: ['Изобретатель', 'Ребёнку с техническим складом интересно разобраться, как из описания получается кадр, и поправить результат.']
    };
    function render() {
      if (step < Q.length) {
        var q = Q[step];
        sec.innerHTML = '<div class="container container--narrow"><div class="quiz__box"><p class="eyebrow"><b></b> Вопрос ' + (step + 1) + ' из ' + Q.length + '</p>' +
          '<div class="quiz__prog"><i style="width:' + (step / Q.length * 100) + '%"></i></div><h2>' + esc(q.q) + '</h2><div class="quiz__opts"></div></div></div>';
        var opts = $('.quiz__opts', sec);
        q.a.forEach(function (t, i) {
          var b = el('button', 'quiz__opt', esc(t)); b.type = 'button'; b.setAttribute('data-goal', 'quiz_q' + (step + 1));
          b.addEventListener('click', function () { ans[step] = i; step++; render(); });
          opts.appendChild(b);
        });
      } else {
        var out = ans[0] === 3
          ? ['Курс для 9-14 лет', 'Курс рассчитан на возраст 9-14 лет. Если ребёнку чуть меньше или больше, напишите нам: честно скажем, подойдёт ли, и подскажем формат. Бесплатный урок поможет это понять.']
          : RES[ans[1]];
        var goalLine = ['Курс занимает творческим делом вместо пассивного просмотра.', 'На занятиях ребёнок учится придумывать, объяснять и защищать свою идею.', 'В конце у него будет свой готовый мультфильм и премьера для семьи.'][ans[2]];
        sec.innerHTML = '<div class="container container--narrow"><div class="quiz__box quiz__box--res"><p class="eyebrow"><b></b> Результат</p>' +
          '<h2>' + (ans[0] === 3 ? esc(out[0]) : 'Ваш ребёнок: ' + esc(out[0])) + '</h2><p class="lead">' + esc(out[1]) + '</p><p class="lead">' + esc(goalLine) + '</p>' +
          '<div class="quiz__cta"><a class="btn btn--primary btn--big" href="#signup" data-goal="quiz_cta">Записаться на бесплатный урок</a>' +
          '<button class="btn btn--ghost" type="button" id="quizAgain">Пройти ещё раз</button></div></div></div>';
        $('#quizAgain', sec).addEventListener('click', function () { ans = []; step = 0; render(); });
        if (window.ym && C.metrikaId) try { window.ym(+String(C.metrikaId).replace(/\D/g, ''), 'reachGoal', 'quiz_done'); } catch (e) {}
      }
    }
    render();
  }

  /* ---------- 8. Конфетти и «Место за вами» ---------- */
  function confetti() {
    if (reduce) return;
    var c = el('canvas', 'confetti'); c.setAttribute('aria-hidden', 'true'); d.body.appendChild(c);
    var ctx = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    var colors = ['#ff5a1f', '#ffd23f', '#35c9ff', '#1c8a63', '#ff3fc0', '#8b5cff'];
    var ps = [];
    for (var i = 0; i < 160; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 200, y: H * .6, vx: (Math.random() - .5) * 16, vy: -Math.random() * 18 - 6, s: 6 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: colors[i % colors.length] });
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += .45; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }
  function initDone() {
    var done = $('#leadDone'); if (!done || !window.MutationObserver) return;
    var fired = false;
    new MutationObserver(function () {
      if (done.hidden || fired) return;
      var h = $('h3', done);
      if (!h || h.textContent.indexOf('Заявка у нас') !== 0) return;
      fired = true;
      done.insertBefore(el('p', 'done__seat', '🎉 Место за вами!'), done.firstChild);
      confetti();
    }).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  /* ---------- 10. Значок гарантии ---------- */
  function initGuarantee() {
    var html = '<div class="seal"><svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#ffd23f" stroke="#17130e" stroke-width="2.5"/><path d="M14 25l7 7 13-15" fill="none" stroke="#17130e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<p><b>Гарантия возврата</b><span>Не понравится первое занятие, вернём всю сумму.</span></p></div>';
    [$('#priceCta'), $('.hero__cta')].forEach(function (a) { if (a && a.parentNode) a.insertAdjacentHTML(a.id === 'priceCta' ? 'afterend' : 'afterend', html); });
  }

  /* ---------- 2. Лица учеников (только настоящие фото из config) ---------- */
  function initFaces() {
    var faces = (Array.isArray(C.studentFaces) ? C.studentFaces : []).filter(function (s) { return typeof s === 'string' && s.trim(); }).slice(0, 7);
    var note = C.studentsNote && String(C.studentsNote).trim();
    var anchor = $('.hero__price'); if (!faces.length || !note || !anchor) return;
    var box = el('div', 'faces');
    var row = el('div', 'faces__row');
    faces.forEach(function (src) { var i = el('img'); i.src = src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; row.appendChild(i); });
    box.appendChild(row); box.appendChild(el('p', 'faces__txt', esc(note)));
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
  }

  /* ---------- 1. «Только что записались» (только настоящие заявки из config) ---------- */
  function initTicker() {
    var list = (Array.isArray(C.recentSignups) ? C.recentSignups : []).filter(function (s) { return s && s.text; });
    if (!list.length) return;
    var box = el('div', 'ticker'); box.setAttribute('role', 'status'); box.hidden = true; d.body.appendChild(box);
    var i = 0;
    function ago(m) { m = +m || 0; return m < 1 ? 'только что' : m < 60 ? m + ' мин назад' : Math.round(m / 60) + ' ч назад'; }
    function show() {
      var s = list[i++ % list.length];
      box.innerHTML = '<span class="ticker__dot" aria-hidden="true"></span><p><b>' + esc(s.text) + '</b><em>' + esc(ago(s.minutesAgo)) + '</em></p>';
      box.hidden = false; box.classList.add('is-in');
      setTimeout(function () { box.classList.remove('is-in'); setTimeout(function () { box.hidden = true; }, 400); }, 5500);
    }
    setTimeout(function () { show(); setInterval(show, 18000); }, 8000);
  }

  function init() { initQuiz(); initDone(); initGuarantee(); initFaces(); initTicker(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
