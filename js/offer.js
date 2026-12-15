/* Акция: 30 минут на покупку. Внутри окна $60, потом $84.
   Таймер у каждого посетителя свой: стартует при первом заходе и запоминается в браузере.
   Для проверки: добавьте к адресу ?offer=reset, и таймер начнётся заново. */
(function () {
  'use strict';
  var KEY = 'mt_offer_start_v1';
  var DURATION = 30 * 60 * 1000;
  var PRICE_NOW = 60;     // $ внутри 30 минут (5000 ₽ по курсу ЦБ ~83,4)
  var PRICE_FULL = 84;    // $ после окончания (7000 ₽)
  var LESSONS = 8;

  var mem = null;
  function read() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return mem || 0; } }
  function write(v) { mem = v; try { localStorage.setItem(KEY, String(v)); } catch (e) { /* приватный режим */ } }
  if (/[?&]offer=reset\b/.test(location.search)) { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; }

  var start = read();
  if (!start || start > Date.now()) { start = Date.now(); write(start); }

  window.mtPrice = function () { return start + DURATION > Date.now() ? PRICE_NOW : PRICE_FULL; };   // для калькулятора

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function money(n) { return '$' + (n % 1 ? n.toFixed(2) : n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // Полоса сверху
  var bar = document.createElement('div');
  bar.className = 'offerbar';
  bar.setAttribute('role', 'timer');
  bar.innerHTML = '<span class="live-dot" aria-hidden="true"></span><span class="offerbar__txt"></span><span class="offerbar__time">30:00</span><a class="offerbar__btn" href="#price" data-goal="cta_offerbar">Забрать цену</a>';
  var brand = $('.brandbar');
  if (brand && brand.nextSibling) brand.parentNode.insertBefore(bar, brand.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);

  // Карточка в блоке цены
  var card = document.createElement('div');
  card.className = 'offer-card';
  card.innerHTML = '<p class="offer-card__label"><span class="live-dot" aria-hidden="true"></span><span class="offer-card__lbl"></span></p><p class="offer-card__time">30:00</p><div class="offer-card__bar"><i></i></div><p class="offer-card__note"></p>';
  var priceTop = $('.price-card__price');
  if (priceTop) priceTop.parentNode.insertBefore(card, priceTop);

  function render() {
    var left = start + DURATION - Date.now();
    var active = left > 0;
    var price = active ? PRICE_NOW : PRICE_FULL;
    var sec = Math.max(0, Math.ceil(left / 1000));
    var t = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);

    bar.classList.toggle('is-expired', !active);
    bar.classList.toggle('is-urgent', active && sec <= 300);
    $('.offerbar__txt', bar).innerHTML = active
      ? 'Оформите обучение в течение 30 минут: <b>' + money(PRICE_NOW) + '</b> вместо <s>' + money(PRICE_FULL) + '</s>'
      : 'Акция закончилась. Цена курса сейчас <b>' + money(PRICE_FULL) + '</b>';
    $('.offerbar__time', bar).textContent = t;
    $('.offerbar__btn', bar).textContent = active ? 'Забрать цену' : 'Записаться';

    card.classList.toggle('is-expired', !active);
    $('.offer-card__lbl', card).textContent = active ? 'Цена ' + money(PRICE_NOW) + ' действует ещё:' : 'Время акции вышло';
    $('.offer-card__time', card).textContent = t;
    $('.offer-card__bar i', card).style.width = Math.max(0, Math.min(100, left / DURATION * 100)) + '%';
    $('.offer-card__note', card).textContent = active
      ? 'Оформите покупку курса для ребёнка до конца таймера, и цена остаётся ' + money(PRICE_NOW) + '. Потом цена будет ' + money(PRICE_FULL) + '.'
      : 'Теперь цена курса ' + money(PRICE_FULL) + ' за 8 занятий. Бесплатный урок по-прежнему можно пройти без оплаты.';

    $$('[data-price-first]').forEach(function (n) {
      n.innerHTML = (active ? '<span class="price-old"><s>' + money(PRICE_FULL) + '</s></span>' : '') + money(price);
    });
    $$('[data-per-lesson]').forEach(function (n) {
      n.textContent = 'Это ' + money(price / LESSONS) + ' за живое занятие в группе до 6 детей.';
      n.hidden = false;
    });
    $$('.price-card__next').forEach(function (n) {
      n.textContent = active
        ? 'Через 30 минут цена вырастет до ' + money(PRICE_FULL) + '. Взамен просим об одном: после курса честно рассказать, что понравилось и что нет.'
        : 'Цена курса ' + money(PRICE_FULL) + '. Взамен просим об одном: после курса честно рассказать, что понравилось и что нет.';
    });
  }

  function init() { render(); setInterval(render, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
