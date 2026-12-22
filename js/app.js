/* Блик: корзина, услуги, заявка и анимации. Цены и тексты лежат в data.js, расчёт в calc.js. */
(function () {
  'use strict';
  var S = window.SITE, C = window.Calc, K = S.contacts, KEY = 'blik-cart';
  var $ = function (id) { var e = document.getElementById(id); return e && e.closest('.leaving') ? null : e; };
  /* Страница, которая уезжает при переходе, в выборку не попадает */
  var all = function (sel, box) { return Array.prototype.filter.call((box || document).querySelectorAll(sel), function (e) { return !e.closest('.leaving'); }); };
  var phoneView = window.matchMedia('(max-width: 899.98px)');
  /* На телефоне прокручивается блок страницы, на компьютере весь документ */
  function scroller() { return phoneView.matches ? $('page') : document.scrollingElement; }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.2,.8,.2,1)';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function move(node, frames, opt) { return !calm.matches && node.animate ? node.animate(frames, opt) : null; }

  /* ---------- Контакты ---------- */
  var login = K.telegram.replace(/^@/, ''), TG = 'https://t.me/' + encodeURIComponent(login);
  var TEL = 'tel:+' + K.phone.replace(/\D/g, '');

  /* ---------- Адреса страниц ---------- */
  var BASE = new URL('./', document.baseURI).href, WEB = /^https?:$/.test(location.protocol);
  var CLEAN = S.CLEAN_URLS && WEB && !/^(localhost$|127\.|\[)/.test(location.hostname);
  var ORDER = ['index', 'services', 'cart', 'contacts'], PAGES = ORDER.concat('about', 'care', 'faq', 'privacy');
  function pageOf(url) {
    var u = new URL(url, BASE); if (u.href.indexOf(BASE)) return null;
    var n = u.href.slice(BASE.length).replace(/[?#].*$/, '').replace(/\.html$/, '') || 'index';
    return PAGES.indexOf(n) > -1 ? n : null;
  }
  function addr(n, tail) { return BASE + (CLEAN ? (n === 'index' ? '' : n) : n + '.html') + (tail || ''); }
  function links() { if (CLEAN) all('a[href]').forEach(function (l) { var n = pageOf(l.href); if (n && /\.html/.test(l.getAttribute('href'))) l.href = addr(n, new URL(l.href).hash); }); }
  var here = pageOf(location.href);
  if (CLEAN && here && /\.html$/.test(location.pathname)) history.replaceState(history.state, '', addr(here, location.search + location.hash));

  function contacts() {
    all('[data-phone]').forEach(function (a) { a.textContent = K.phone; a.href = TEL; });
    all('[data-phone-link]').forEach(function (a) { a.href = TEL; a.setAttribute('aria-label', 'Позвонить: ' + K.phone); a.querySelector('[data-phone-text]').textContent = K.phone; });
    all('[data-telegram]').forEach(function (a) { a.textContent = a.dataset.telegram === 'login' ? '@' + login : 'Telegram'; a.href = TG; a.target = '_blank'; a.rel = 'noopener'; });
    all('[data-hours]').forEach(function (e) { e.textContent = K.hours; });
  }

  /* ---------- Город и куки ----------
     Город живёт в куки только после согласия, без него помним до закрытия вкладки. */
  var CK = 'blik-cookie', cityId;
  function box(store, key, val) { try { if (val === undefined) return store().getItem(key); if (val === null) store().removeItem(key); else store().setItem(key, val); } catch (e) {} return null; }
  var LS = function () { return localStorage; }, SS = function () { return sessionStorage; };
  function cookie(val) {
    if (val === undefined) { var m = document.cookie.match(/(?:^|; )blik_city=([a-z]+)/); return m && m[1]; }
    document.cookie = 'blik_city=' + (val || '') + '; path=/; SameSite=Lax; max-age=' + (val ? 15552000 : 0);
  }
  function cityBy(id) { return S.cities.filter(function (c) { return c.id === id; })[0]; }
  function guess() { var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} return (S.cities.filter(function (c) { return c.zone && c.zone === z; })[0] || S.cities[0]).id; }
  function city() { return cityBy(cityId) || S.cities[0]; }
  function setCity(id, quiet) {
    if (!cityBy(id)) return; cityId = id; box(SS, 'blik-city', id); if (box(LS, CK) === 'yes') cookie(id);
    var c = city();
    all('[data-city]').forEach(function (e) { e.textContent = c.name; });
    all('.city-btn').forEach(function (e) { e.setAttribute('aria-label', 'Город: ' + c.name + '. Изменить'); });
    all('[data-where]').forEach(function (e) { e.textContent = c.where.replace(' ', '\u00a0'); });
    all('[data-address]').forEach(function (e) { e.textContent = c.name + ', ' + c.address; });
    all('[data-city-id]').forEach(function (b) { var on = b.dataset.cityId === id; b.setAttribute('aria-pressed', on); var li = b.closest('li'); if (li) { li.classList.toggle('mine', on); b.querySelector('span').textContent = on ? 'Ваша студия' : 'Выбрать'; } });
    if ($('f-city')) $('f-city').value = id;
    if (!quiet) toast('Ваш город: ' + c.name);
  }
  function cityButtons(where) {
    S.cities.forEach(function (c) { var b = el('button', '', c.name); b.type = 'button'; b.dataset.cityId = c.id; b.addEventListener('click', function () { setCity(c.id); var p = b.closest('[popover]'); if (p && p.hidePopover) p.hidePopover(); }); where.append(b); });
  }
  all('[data-city-list]').forEach(cityButtons);

  function metrika() {
    var id = +S.METRIKA_ID; if (!id || window.ym) return;
    window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments); }; window.ym.l = Date.now();
    var s = el('script'); s.async = true; s.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.append(s);
    window.ym(id, 'init', { trackLinks: true, accurateTrackBounce: true });
  }
  function askCookie() {
    var c = $('cookie'), p = el('p'), a = el('a', '', 'Подробнее'); a.href = addr('privacy', '#cookie-info');
    p.append('Используем куки, чтобы запомнить ваш город и показать адрес нужной студии.' + (+S.METRIKA_ID ? ' Ещё они помогают понять, из каких городов к нам заходят.' : '') + ' ', a);
    var list = el('div', 'cookie-city'); list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Ваш город'); cityButtons(list);
    var row = el('div', 'cookie-act'), yes = el('button', 'btn'), no = el('button', 'link', 'Без куки'); yes.type = no.type = 'button'; yes.append(el('span', '', 'Согласен')); row.append(yes, no);
    var done = function (ok) { var was = box(LS, CK); box(LS, CK, ok ? 'yes' : 'no'); cookie(ok ? cityId : ''); c.hidden = true; c.textContent = ''; if (ok) metrika(); else if (was === 'yes' && window.ym) location.reload(); };
    yes.addEventListener('click', function () { done(true); }); no.addEventListener('click', function () { done(false); });
    c.textContent = ''; c.append(p, list, row); c.hidden = false; setCity(cityId, true);
    move(c, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
  }
  setCity(cityBy(cookie()) ? cookie() : cityBy(box(SS, 'blik-city')) ? box(SS, 'blik-city') : guess(), true);
  if (box(LS, CK) === 'yes') metrika(); else if (!box(LS, CK) && here) askCookie(); /* на странице 404 не спрашиваем */

  document.querySelector('.skip').addEventListener('click', function (e) { e.preventDefault(); var m = $('main'); m.tabIndex = -1; m.focus(); });

  /* Пропавшее фото заменяем тёмной плашкой с логотипом */
  function placeholder(i) {
    if (i.dataset.ph) return; i.dataset.ph = '1';
    var w = +i.getAttribute('width') || 1200, h = +i.getAttribute('height') || 800, k = Math.min(w, h) / 160;
    i.removeAttribute('srcset');
    i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><path fill="#1e1e24" d="M0 0h' + w + 'v' + h + 'H0z"/><path fill="#d5101f" transform="translate(' + w / 2 + ' ' + h / 2 + ') scale(' + k + ')" d="M-18 27H-6L18-27H6z"/></svg>');
  }
  window.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') placeholder(e.target); }, true);

  /* ---------- Корзины: у каждого типа машины своя, общие для всех страниц ----------
     carts хранит все корзины, state: та, что открыта сейчас. */
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function parts(o) { return { selected: o.selected, discuss: o.discuss, model: o.model }; }
  function load() { /* старый формат, где корзина была одна, тоже читаем */
    var o = read() || {}, src = o.carts && typeof o.carts === 'object' ? o.carts : null, id = C.sanitize(o).car, out = { car: id, carts: {} };
    S.cars.forEach(function (c) { out.carts[c.id] = parts(C.sanitize(src ? src[c.id] : c.id === id ? o : null)); });
    return out;
  }
  function openCart(id) { var x = carts[id]; return { car: id, selected: x.selected, discuss: x.discuss, model: x.model }; }
  function save() {
    carts[state.car] = parts(state); stale();
    try { localStorage.setItem(KEY, JSON.stringify({ car: state.car, carts: carts })); } catch (e) {}
  }
  /* Готовый текст заявки устаревает, как только корзина изменилась */
  function stale() { var r = $('result'); if (r && !r.hidden) { r.hidden = true; r.textContent = ''; } }
  function others() { return S.cars.filter(function (c) { return c.id !== state.car && carts[c.id].selected.length; }); }
  function names(list) { return list.map(function (c) { return c.forWhom; }).join(' и '); }
  var draw = function () {}, onCar = function () {}, first = load(), carts = first.carts, state = openCart(first.car), shared = C.fromQuery(location.search);
  if (shared) { /* открыли чужую ссылку: берём набор из неё и убираем его из адреса */
    shared.model = carts[shared.car].model; state = shared; save();
    try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}
  }
  function car() { return S.cars[C.carIndex(state.car)]; }
  function count() { return state.selected.length; }
  function shareUrl() { return addr('cart') + C.toQuery(state); }
  function setCar(id) { if (id === state.car) return; carts[state.car] = parts(state); state = openCart(id); save(); onCar(); draw(true); }
  function put(id, on, from) {
    var was = state.selected; state.selected = C.toggle(was, id, on); save();
    var gone = was.filter(function (x) { return x !== id && state.selected.indexOf(x) < 0; }).map(function (x) { return fullName(x); });
    draw(true);
    if (on) { fly(from); toast(gone.length ? 'Заменили: ' + gone.join(', ') : 'В корзине: ' + fullName(id)); } else toast('Убрали: ' + fullName(id));
  }
  function fullName(id) { return C.services[id].full || C.services[id].name; }

  var toastTimer;
  function toast(text) { var t = $('toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400); }
  function cartIcon() { return all('[data-cart]').filter(function (a) { return a.offsetParent || a.getClientRects().length; })[0]; }
  function fly(from) {
    var to = cartIcon(); if (!to) return;
    var bump = function () { to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump'); };
    if (!from || calm.matches || !from.animate) return bump();
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), d = el('span', 'fly');
    var x = a.left + a.width / 2, y = a.top + a.height / 2, X = b.left + b.width / 2, Y = b.top + b.height / 2;
    document.body.append(d);
    d.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) skewX(-10deg) scale(1.6)' },
      { transform: 'translate(' + (x + X) / 2 + 'px,' + (Math.min(y, Y) - (Y < y ? 10 : 70)) + 'px) skewX(-10deg) scale(1.2)', offset: .5 },
      { transform: 'translate(' + X + 'px,' + Y + 'px) skewX(-10deg) scale(.5)' }], { duration: 520, easing: 'cubic-bezier(.4,0,.3,1)' });
    setTimeout(function () { d.remove(); bump(); }, 510);
  }

  /* Сумма пересчитывается за 300 мс. Таймер страхует, если вкладка в фоне. */
  function roll(node, to, live) {
    var from = +node.dataset.v || 0, id = node.dataset.run = String(Math.random()); node.dataset.v = to;
    var set = function (n) { node.textContent = C.money(n); };
    if (!live || calm.matches || from === to) return set(to);
    var t0 = performance.now();
    (function step(t) { if (node.dataset.run !== id) return; var k = Math.min(1, Math.max(0, (t - t0) / 300)); set(Math.round((from + (to - from) * (1 - Math.pow(1 - k, 3))) / 100) * 100); if (k < 1) requestAnimationFrame(step); })(t0);
    setTimeout(function () { if (node.dataset.run === id) { node.dataset.run = ''; set(to); } }, 340);
  }

  /* ==========================================================
     Всё, что относится к содержимому страницы. Запускается при открытии сайта
     и после каждого перехода; moved = страница приехала без перезагрузки.
     ========================================================== */
  var life;
  function mount(moved) {
  if (life) life.abort();
  life = new AbortController(); var till = { signal: life.signal };
  draw = render; onCar = function () {};
  contacts(); links();
  all('[data-city-cards]').forEach(function (ul) {
    S.cities.forEach(function (c) {
      var li = el('li'), b = el('button', 'btn btn-ghost'), a = el('a', '', K.phone); a.href = TEL; li.setAttribute('data-r', '');
      b.type = 'button'; b.dataset.cityId = c.id; b.append(el('span')); b.addEventListener('click', function () { setCity(c.id); });
      var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.width = 1536; im.height = 1024; im.alt = 'Вход в студию «Блик», ' + c.name; im.sizes = '(min-width:900px) 32vw, 100vw'; im.srcset = c.image + '-800.webp 800w, ' + c.image + '.webp 1536w'; im.src = c.image + '-800.webp';
      li.append(im, el('h3', '', c.name), el('p', '', c.address), el('p', 'mut', K.hours), a, b); ul.append(li);
    });
  });
  if ($('f-city')) { S.cities.forEach(function (c) { var o = el('option', '', c.name + ', ' + c.address); o.value = c.id; $('f-city').append(o); }); $('f-city').addEventListener('change', function () { setCity(this.value, true); }); }
  setCity(cityId, true);
  $('cookie-open').addEventListener('click', function () { askCookie(); $('cookie').querySelector('button').focus(); });
  all('img').forEach(function (i) { if (i.complete && !i.naturalWidth && i.getAttribute('src')) placeholder(i); });

  /* ---------- Машина: въезжает, колёса крутятся, по кузову идёт блик ---------- */
  var views = all('[data-car-view]').map(function (box) { return { box: box, img: box.querySelector('img'), id: null }; });
  var NS = 'http://www.w3.org/2000/svg';
  function shine(v) { var s = v.box.querySelector('.shine'); if (!s || calm.matches) return; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); }
  function dress(v, c) {
    v.id = c.id; var hero = v.box.closest('.hero'); if (hero) hero.style.setProperty('--roof', c.roof / 1536);
    all('.wh, .shine, svg', v.box).forEach(function (x) { x.remove(); });
    c.wheels.forEach(function (w) {
      var i = el('img', 'wh'); i.src = c.wheel; i.alt = ''; i.width = i.height = 220;
      i.style.cssText = 'left:' + (w[0] - w[2]) / 15.36 + '%;top:' + (w[1] - w[2]) / 6.1 + '%;width:' + w[2] / 7.68 + '%;height:auto'; v.box.append(i);
    });
    var s = el('span', 'shine'); s.style.setProperty('--m', 'url("' + new URL(c.image + '-800.webp', document.baseURI).href + '")'); v.box.append(s);
    var g = document.createElementNS(NS, 'svg'); g.setAttribute('viewBox', '0 200 1536 610'); g.setAttribute('class', 'zones'); g.setAttribute('aria-hidden', 'true'); v.box.append(g);
  }
  function drive(v, first) {
    if (first && (moved || !v.box.closest('.hero') && location.host && document.referrer.indexOf(location.host) > -1)) return shine(v);
    var w = v.box.offsetWidth, dist = Math.min(w * .9, 900), turn = dist / (w * .073) * 57.3, o = { duration: first ? 1250 : 700, easing: 'cubic-bezier(.12,.75,.2,1)', fill: 'backwards' };
    move(v.box, [{ transform: 'translateX(' + dist + 'px)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none' }], o);
    all('.wh', v.box).forEach(function (x) { move(x, [{ transform: 'rotate(' + turn + 'deg)' }, { transform: 'rotate(0deg)' }], o); });
    setTimeout(function () { shine(v); }, o.duration * .75);
  }
  function drawCar(live) {
    var c = car();
    views.forEach(function (v) {
      if (v.id !== c.id) {
        var swap = function () {
          if (car().id !== c.id) return;
          v.img.srcset = c.image + '-800.webp 800w, ' + c.image + '.webp 1536w'; v.img.src = c.image + '-800.webp';
          v.img.alt = 'Красная машина, вид сбоку: ' + c.short.toLowerCase();
          dress(v, c); zones(v); drive(v, !live);
        };
        if (!live || calm.matches) swap();
        else {
          var w = v.box.offsetWidth, o = { duration: 260, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' };
          var a = move(v.box, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + -w * .7 + 'px)', opacity: 0 }], o);
          all('.wh', v.box).forEach(function (x) { move(x, [{ transform: 'rotate(0)' }, { transform: 'rotate(-540deg)' }], o); });
          v.id = c.id; setTimeout(function () { swap(); if (a) a.cancel(); }, 250);
        }
      } else zones(v);
    });
  }
  /* Подсветка того, над чем будем работать */
  function zones(v) {
    var g = v.box.querySelector('.zones'); if (!g || !window.ZONES || !$('tabs')) return;
    var on = []; state.selected.forEach(function (id) { (C.services[id].zone || []).forEach(function (z) { if (on.indexOf(z) < 0) on.push(z); }); });
    all('path', g).forEach(function (p) { if (on.indexOf(p.dataset.z) < 0) p.remove(); else on.splice(on.indexOf(p.dataset.z), 1); });
    on.forEach(function (z) { var d = window.ZONES[v.id][z]; if (!d) return; var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.dataset.z = z; g.append(p); });
  }

  /* ---------- Выбор машины ---------- */
  var seg = $('cars');
  if (seg) S.cars.forEach(function (c) {
    var l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'car'; i.value = c.id; i.setAttribute('aria-label', c.name);
    i.addEventListener('change', function () { setCar(c.id); }); var t = el('span', '', c.short); t.append(el('b', 'num')); l.append(i, t); seg.append(l);
  });

  /* ---------- Страница услуг: один раздел на экране ---------- */
  var tabs = $('tabs'), panel = $('panel'), open = 0;
  function groupAt(hash) { for (var i = 0; i < S.groups.length; i++) if ('#' + S.groups[i].id === hash) return i; return -1; }
  function go(i, focus) {
    i = (i + S.groups.length) % S.groups.length; if (i === open && panel.firstChild) return;
    var dir = i > open ? 1 : -1, first = !panel.firstChild; open = i;
    try { history.replaceState(history.state, '', '#' + S.groups[i].id); } catch (e) {}
    drawPanel(); render(false);
    var t = tabs.children[i]; if (focus) t.focus({ preventScroll: true });
    tabs.scrollTo({ left: t.offsetLeft - (tabs.clientWidth - t.offsetWidth) / 2, behavior: first || calm.matches ? 'auto' : 'smooth' });
    if (first) return;
    var s = scroller(), y = panel.getBoundingClientRect().top + s.scrollTop - tabs.offsetHeight - document.querySelector('.header').offsetHeight;
    if (s.scrollTop > y) s.scrollTop = Math.max(0, y);
    all('.p-head, .svc, .shots, .more, .next', panel).forEach(function (n, k) { move(n, [{ opacity: 0, transform: 'translateX(' + 46 * dir + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: k * 35, easing: EASE, fill: 'backwards' }); });
  }
  function drawPanel() {
    var g = S.groups[open], next = S.groups[(open + 1) % S.groups.length];
    panel.textContent = ''; panel.setAttribute('aria-labelledby', 'tab-' + g.id);
    var h = el('div', 'p-head'), i = el('img');
    i.sizes = '(min-width:1000px) 50vw, 100vw'; i.srcset = g.image + '-800.webp 800w, ' + g.image + '.webp 1536w'; i.src = g.image + '.webp'; i.alt = g.alt; i.width = 1536; i.height = 1024;
    h.append(i, el('h2', '', g.name), el('p', '', g.what)); panel.append(h);
    g.services.forEach(function (s) {
      var a = el('article', 'svc'), r = el('div', 'svc-row'), p = el('p', 'svc-price'), b = el('button', 'add'); a.dataset.id = s.id;
      b.type = 'button'; b.append(el('i'), el('span')); b.addEventListener('click', function () { put(s.id, state.selected.indexOf(s.id) < 0, b); });
      p.append(el('span'), el('small', '', C.durationText(s.hours)));
      r.append(el('h3', '', s.name), el('p', '', s.note), p, b); a.append(r); panel.append(a);
    });
    if (g.photos) {
      var ph = el('div', 'shots');
      g.photos.forEach(function (p) { var f = el('figure'), i = el('img'); i.loading = 'lazy'; i.decoding = 'async'; i.width = 1536; i.height = 1024; i.alt = p.alt; i.sizes = '(min-width:1000px) 26vw, 50vw'; i.srcset = p.image + '-800.webp 800w, ' + p.image + '.webp 1536w'; i.src = p.image + '-800.webp'; f.append(i, el('figcaption', '', p.text)); ph.append(f); });
      panel.append(ph);
    }
    var more = el('div', 'more'), ol = el('ol'); g.steps.forEach(function (s) { ol.append(el('li', '', s)); });
    var fit = el('p', 'skipit'); fit.append(el('b', '', 'Кому подойдёт. '), g.fit); more.append(fit);
    var k = el('p', 'skipit'); k.append(el('b', '', 'Кому не нужно. '), g.skip); more.append(k, el('h3', '', 'Как делаем'), ol, el('p', 'fact', g.fact)); panel.append(more);
    var n = el('button', 'btn btn-ghost next'); n.type = 'button'; n.append(el('span', '', 'Дальше: ' + next.name)); n.addEventListener('click', function () { go(open + 1); panel.focus({ preventScroll: true }); }); panel.append(n);
  }
  function tipBox(t) {
    var d = el('div', 'tip'); d.append(el('p', '', t.text));
    if (t.add) { var b = el('button', 'link', t.button); b.type = 'button'; b.addEventListener('click', function () { put(t.add, true, b); }); d.append(b); }
    return d;
  }
  function renderPanel() {
    all('.svc', panel).forEach(function (a) {
      var id = a.dataset.id, on = state.selected.indexOf(id) > -1, off = !!C.includedBy(id, state.selected), b = a.querySelector('.add');
      a.classList.toggle('on', on); a.classList.toggle('off', off);
      a.querySelector('.svc-price span').textContent = 'от ' + C.money(C.price(id, state.car));
      b.disabled = off; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', off ? C.services[id].name + ': уже входит' : (on ? 'Убрать из корзины: ' : 'В корзину: ') + fullName(id));
      b.querySelector('span').textContent = off ? 'уже входит' : on ? 'В корзине' : 'В корзину';
      all('.tip', a).forEach(function (x) { x.remove(); });
    });
    C.tips(state.selected).forEach(function (t) { var a = panel.querySelector('[data-id="' + t.after + '"]'); if (a) a.append(tipBox(t)); });
    all('button', tabs).forEach(function (b, i) {
      var n = S.groups[i].services.filter(function (s) { return state.selected.indexOf(s.id) > -1; }).length, d = b.querySelector('.dot');
      b.setAttribute('aria-selected', i === open); b.tabIndex = i === open ? 0 : -1;
      if (n && !d) { d = el('span', 'dot'); b.append(d); } if (d) { if (n) d.textContent = n; else d.remove(); }
    });
  }
  if (tabs) {
    S.groups.forEach(function (g, i) {
      var b = el('button', '', g.name); b.type = 'button'; b.id = 'tab-' + g.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
      b.addEventListener('click', function () { go(i); }); tabs.append(b);
    });
    tabs.addEventListener('keydown', function (e) {
      var n = { ArrowRight: open + 1, ArrowLeft: open - 1, Home: 0, End: S.groups.length - 1 }[e.key];
      if (n != null) { e.preventDefault(); go(n, true); }
    });
    window.addEventListener('hashchange', function () { var i = groupAt(location.hash); if (i > -1) go(i); }, till);
    /* Смахивание влево и вправо листает разделы */
    var sx, sy;
    panel.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchend', function (e) {
      if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(open + (dx < 0 ? 1 : -1));
    }, { passive: true });
    var start = groupAt(location.hash); go(start > -1 ? start : 0);
  }

  /* ---------- Главная: карусель и наборы ---------- */
  var rail = $('rail');
  if (rail) {
    var slide = function (d) { rail.scrollBy({ left: d * (rail.children[1].offsetLeft - rail.children[0].offsetLeft) * (window.innerWidth > 900 ? 2 : 1), behavior: calm.matches ? 'auto' : 'smooth' }); };
    var arrows = all('[data-rail]'); arrows.forEach(function (b) { b.addEventListener('click', function () { slide(+b.dataset.rail); }); });
    var ends = function () { arrows[0].disabled = rail.scrollLeft < 8; arrows[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
    rail.addEventListener('scroll', ends, { passive: true }); window.addEventListener('resize', ends, till); ends();
    var px = null, left, drag;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; px = e.clientX; left = rail.scrollLeft; drag = false; });
    window.addEventListener('pointermove', function (e) { if (px == null) return; if (Math.abs(e.clientX - px) > 5) { drag = true; rail.classList.add('drag'); } if (drag) rail.scrollLeft = left - (e.clientX - px); }, till);
    window.addEventListener('pointerup', function () { if (px == null) return; px = null; setTimeout(function () { rail.classList.remove('drag'); drag = false; }, 0); }, till);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
    rail.addEventListener('click', function (e) {
      if (drag) e.preventDefault();
    });
  }
  all('[data-preset]').forEach(function (li) {
    var ids = S.presets[li.dataset.preset], b = li.querySelector('button');
    li.querySelector('.set-list').textContent = ids.map(function (id, i) { var n = fullName(id); return i ? n.charAt(0).toLowerCase() + n.slice(1) : n; }).join(', ');
    b.addEventListener('click', function () {
      if (li.classList.contains('in-cart')) { visit(addr('cart')); return; }
      ids.forEach(function (id) { state.selected = C.toggle(state.selected, id, true); }); save(); render(true); fly(b); toast('Набор в корзине');
    });
  });
  function renderHome() {
    all('.card').forEach(function (a) {
      var g = S.groups[groupAt('#' + a.dataset.from)];
      a.querySelector('.card-price').textContent = 'от ' + C.money(Math.min.apply(null, g.services.map(function (s) { return C.price(s.id, state.car); })));
    });
    all('[data-preset]').forEach(function (li) {
      var ids = S.presets[li.dataset.preset], e = C.estimate(state.car, C.normalize(ids)), box = li.querySelector('.set-sum');
      box.textContent = 'от ' + C.money(e.total); box.append(el('small', '', 'примерно ' + C.daysText(e.days)));
      var inside = ids.every(function (id) { return state.selected.indexOf(id) > -1; });
      li.classList.toggle('in-cart', inside); li.querySelector('button span').textContent = inside ? 'Открыть корзину' : 'В корзину';
    });
    all('[data-car-name]').forEach(function (x) { x.textContent = car().forWhom; });
  }

  /* ---------- Корзина ---------- */
  function renderCart(e, live) {
    var has = count() > 0; $('empty').hidden = has; $('full').hidden = !has; $('empty-car').textContent = car().forWhom;
    var ul = $('lines'), focused = ul.contains(document.activeElement); ul.textContent = '';
    e.lines.forEach(function (l) {
      var li = el('li'), b = el('button', 'del'); b.type = 'button'; b.setAttribute('aria-label', 'Убрать: ' + l.name);
      b.addEventListener('click', function () {
        var a = move(li, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-50px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' });
        if (a) setTimeout(function () { put(l.id, false); }, 170); else put(l.id, false);
      });
      li.append(el('span', '', l.name), el('b', '', 'от ' + C.money(l.price)), b); ul.append(li);
    });
    if (focused) { var f = ul.querySelector('.del'); if (f) f.focus(); }
    $('tips').textContent = ''; C.tips(state.selected).forEach(function (t) { $('tips').append(tipBox(t)); });
    $('before').hidden = $('disc').hidden = !e.percent;
    $('before').textContent = ''; $('before').append(el('span', '', 'Без скидки'), el('span', '', C.money(e.before)));
    $('disc').textContent = ''; $('disc').append(el('span', '', 'Скидка за набор ' + e.percent + '%'), el('span', '', '−' + C.money(e.discount)));
    $('hint').hidden = !e.nextPercent; $('hint').textContent = 'Ещё одна услуга, и скидка станет ' + e.nextPercent + '%.';
    $('form-note').textContent = has ? 'Приложим к заявке: ' + count() + '\u00a0' + C.plural(count(), 'услуга', 'услуги', 'услуг') + ' для ' + car().forWhom + ', от ' + C.money(e.total) + '.' + (!others().length ? '' : others().length > 1 ? ' Корзины для ' + names(others()) + ' в эту заявку не войдут, их можно отправить отдельно.' : ' Корзина для ' + names(others()) + ' в эту заявку не войдёт, её можно отправить отдельно.')
      : state.discuss.length ? 'Приложим к заявке то, что вы отметили для обсуждения.' : 'Не знаете, что выбрать? Отправьте заявку без услуг, поможем.';
    all('input', $('discuss')).forEach(function (i) { i.checked = state.discuss.indexOf(i.value) > -1; });
  }

  /* ---------- Общая перерисовка ---------- */
  function render(live) {
    var e = C.estimate(state.car, state.selected), n = count();
    all('[data-cart]').forEach(function (a) { var b = a.querySelector('.badge'); b.hidden = !n; b.textContent = n; a.classList.toggle('full', !!n);
      a.setAttribute('aria-label', n ? 'Корзина: ' + n + ' ' + C.plural(n, 'услуга', 'услуги', 'услуг') + ', от ' + C.money(e.total) : 'Корзина пуста'); });
    all('.cart-txt, [data-dock-sum]').forEach(function (x) { x.textContent = n ? C.money(e.total) : 'Корзина'; });
    all('[data-total]').forEach(function (x) { roll(x, e.total, live); });
    all('[data-days]').forEach(function (x) { x.textContent = 'примерно ' + C.daysText(e.days); });
    if ($('total-bar')) { $('total-bar').hidden = !n; $('examples').textContent = 'Например: ' + car().examples + '. У каждого типа машины своя корзина.'; }
    all('input[name=car]').forEach(function (i) { i.checked = i.value === state.car;
      var c = S.cars[C.carIndex(i.value)], k = i.value === state.car ? n : carts[i.value].selected.length, b = i.parentNode.querySelector('.num'); b.textContent = k || ''; b.hidden = !k;
      i.setAttribute('aria-label', c.name + (k ? ', в корзине ' + k + ' ' + C.plural(k, 'услуга', 'услуги', 'услуг') : ', корзина пуста')); });
    if (panel) renderPanel();
    if (rail) renderHome();
    if ($('lines')) renderCart(e, live);
    drawCar(live);
  }
  function refresh() { var o = load(); if (JSON.stringify(o) !== JSON.stringify({ car: state.car, carts: carts })) { carts = o.carts; state = openCart(o.car); stale(); onCar(); render(false); } }
  window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); }, till);
  window.addEventListener('storage', function (e) { if (e.key === KEY) refresh(); }, till);

  /* ---------- Заявка ---------- */
  var form = $('form');
  function copyBtn(b, text) {
    var box = b.querySelector('span') || b, old = b.dataset.t || (b.dataset.t = box.textContent);
    var done = function (ok) { box.textContent = ok ? 'Скопировано' : 'Не получилось'; setTimeout(function () { box.textContent = old; }, 2000); };
    var plain = function () { var t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); b.focus(); done(ok); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, plain); else plain();
  }
  if (form) {
    var F = form.elements, busy = false;
    S.discuss.forEach(function (d) {
      var l = el('label', 'check'), i = el('input'); i.type = 'checkbox'; i.value = d.id;
      i.addEventListener('change', function () { state.discuss = S.discuss.map(function (x) { return x.id; }).filter(function (x) { return x === d.id ? i.checked : state.discuss.indexOf(x) > -1; }); save(); render(false); });
      l.append(i, el('span', '', d.name)); $('discuss').append(l);
    });
    $('share').addEventListener('click', function () { copyBtn(this, shareUrl()); });
    $('clear').addEventListener('click', function () { state.selected = []; state.discuss = []; save(); render(true); toast('Корзина для ' + car().forWhom + ' пуста'); });
    F.model.value = state.model;
    onCar = function () { /* другая машина: своя модель и снова открытая форма */
      F.model.value = state.model;
      var d = $('done'); if (d) { d.remove(); form.hidden = false; $('form-note').hidden = false; }
    };

    var digits = function (v) {
      var d = v.replace(/\D/g, '');
      if (d[0] === '7' || d[0] === '8') d = d.slice(1);
      if (d.length > 10 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
      return d.slice(0, 10);
    };
    var mask = function (d) { return !d ? '' : '+7 (' + d.slice(0, 3) + (d.length > 3 ? ') ' + d.slice(3, 6) : '') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8) : ''); };
    var phone = F.phone, prev = '';
    phone.addEventListener('input', function (e) {
      var raw = phone.value, pos = phone.selectionStart, d = digits(raw);
      var before = raw.slice(0, pos).replace(/\D/g, '').length - (raw.replace(/\D/g, '').length - d.length);
      if (e.inputType === 'deleteContentBackward' && d === prev && before > 0) { d = d.slice(0, before - 1) + d.slice(before); before--; }
      if (/^\+?[78]?$/.test(raw.trim()) && e.inputType !== 'deleteContentBackward') { prev = ''; return; }
      prev = d; phone.value = mask(d);
      var i = 0, seen = 0, v = phone.value;
      if (before >= d.length) i = v.length; else { i = v.length ? 4 : 0; while (i < v.length && seen < before) { if (/\d/.test(v[i])) seen++; i++; } }
      phone.setSelectionRange(i, i);
    });
    var fail = function (name, text) {
      var f = form.querySelector('[data-field="' + name + '"]'), i = F[name];
      f.classList.toggle('bad', !!text); f.querySelector('.err').textContent = text || '';
      if (text) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
      return !text;
    };
    var LACK = ['', 'одной цифры', 'двух цифр', 'трёх цифр', 'четырёх цифр', 'пяти цифр', 'шести цифр', 'семи цифр', 'восьми цифр', 'девяти цифр'];
    var today = function () { var n = new Date(); return new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
    F.day.min = today();
    var checks = {
      name: function () { return fail('name', F.name.value.trim() ? '' : 'Напишите, как к вам обращаться'); },
      phone: function () { var n = digits(phone.value).length; return fail('phone', !n ? 'Укажите телефон, чтобы мы могли с вами связаться' : n < 10 ? 'Проверьте номер: не хватает ' + LACK[10 - n] : ''); },
      day: function () { return fail('day', F.day.validity.badInput ? 'Укажите дату полностью или оставьте поле пустым' : F.day.value && F.day.value < today() ? 'Этот день уже прошёл, выберите другой' : ''); },
      consent: function () { return fail('consent', F.consent.checked ? '' : 'Отметьте согласие: без него мы не можем принять заявку'); }
    };
    var result = $('result'), submit = $('f-submit'), label = submit.querySelector('span'), LABEL = S.LEAD_ENDPOINT ? 'Отправить заявку' : 'Подготовить заявку';
    label.textContent = LABEL;
    var hide = function () { result.hidden = true; result.textContent = ''; };
    form.addEventListener('input', function (e) {
      var n = e.target.name;
      if (n === 'model') { state.model = F.model.value; save(); }
      if (checks[n] && e.target.getAttribute('aria-invalid')) checks[n]();
      if (!result.contains(e.target)) hide();
    });
    var lead = function () {
      var e = C.estimate(state.car, state.selected), c = car(), has = count() > 0;
      var o = { type: has ? 'cart' : 'help', name: F.name.value.trim(), phone: phone.value, city: city().name + ', ' + city().address, model: F.model.value.trim(), day: F.day.value, comment: F.comment.value.trim(), consent: true,
        discuss: S.discuss.filter(function (d) { return state.discuss.indexOf(d.id) > -1; }).map(function (d) { return d.name; }) };
      if (has) { o.car = { id: c.id, name: c.name }; o.services = e.lines; o.before = e.before; o.discountPercent = e.percent; o.discount = e.discount; o.total = e.total; o.days = e.days; o.link = shareUrl(); }
      return o;
    };
    var leadText = function (o) {
      var t = [o.services ? 'Заявка с сайта «Блик»' : 'Заявка с сайта «Блик»: помогите выбрать услуги', '', 'Имя: ' + o.name, 'Телефон: ' + o.phone];
      t.push('Студия: ' + o.city);
      if (o.car) t.push('Машина: ' + o.car.name + (o.model ? ', ' + o.model : '')); else if (o.model) t.push('Машина: ' + o.model);
      if (o.day) t.push('Удобный день: ' + o.day.split('-').reverse().join('.'));
      if (o.services) {
        t.push('', 'Услуги:'); o.services.forEach(function (s) { t.push('• ' + s.name + ': от ' + C.money(s.price)); });
        if (o.discountPercent) t.push('Скидка ' + o.discountPercent + '%: −' + C.money(o.discount));
        t.push('Итог: от ' + C.money(o.total), 'Срок: примерно ' + C.daysText(o.days));
      }
      if (o.discuss.length) t.push('', 'Обсудить на осмотре: ' + o.discuss.join(', '));
      if (o.comment) t.push('', 'Комментарий: ' + o.comment);
      if (o.link && /^https?:/.test(o.link)) t.push('', 'Корзина: ' + o.link);
      return t.join('\n').replace(/\u00a0/g, ' ');
    };
    var btn = function (text, cls, fn) { var b = el('button', 'btn ' + cls); b.type = 'button'; b.append(el('span', '', text)); b.addEventListener('click', fn); return b; };
    var tg = function () { var a = el('a', 'btn btn-ghost'); a.href = TG; a.target = '_blank'; a.rel = 'noopener'; a.append(el('span', '', 'Открыть Telegram')); return a; };
    var btns = function (list) { var p = el('div', 'btns'); p.append.apply(p, list); return p; };
    var show = function (nodes) {
      result.textContent = ''; result.append.apply(result, nodes); result.hidden = false;
      result.focus({ preventScroll: true }); result.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' });
      move(result, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
    };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (busy) return;
      var bad = Object.keys(checks).filter(function (k) { return !checks[k](); });
      if (bad.length) { F[bad[0]].focus(); return; }
      var o = lead(), text = leadText(o), sent = state.car;
      if (!S.LEAD_ENDPOINT) {
        var box = el('textarea', 'ready'); box.readOnly = true; box.value = text; box.rows = Math.min(16, text.split('\n').length + 1); box.setAttribute('aria-label', 'Текст заявки');
        show([el('h3', '', 'Текст заявки готов'), el('p', '', 'Сама она не отправится: скопируйте текст и пришлите его нам в Telegram.'), box, btns([btn('Скопировать', '', function () { copyBtn(this, text); }), tg()])]);
        return;
      }
      var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 15000);
      busy = true; submit.disabled = true; label.textContent = 'Отправляем…'; hide();
      fetch(S.LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(o), signal: ctl.signal })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); })
        .then(function () {
          var d = el('div', 'result'); d.id = 'done'; d.tabIndex = -1;
          d.append(el('h3', '', 'Заявка отправлена'), el('p', '', 'Свяжемся с вами по номеру ' + o.phone + ' и договоримся об осмотре.'));
          if (sent === state.car) { state.selected = []; state.discuss = []; } else carts[sent] = { selected: [], discuss: [], model: carts[sent].model };
          save();
          var here = sent === state.car;
          if (here && others().length) d.append(el('p', '', 'На сайте остались услуги для ' + names(others()) + '. Чтобы отправить и их, выберите другой тип машины в корзине.'));
          if ($('done')) $('done').remove();
          form.before(d); form.hidden = $('form-note').hidden = here; render(false);
          d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center' });
        }, function () {
          show([el('h3', '', 'Заявка не отправилась'), el('p', '', 'Проверьте интернет и попробуйте ещё раз. Всё, что вы ввели, осталось на месте. Или скопируйте текст и напишите в Telegram.'),
            btns([btn('Отправить ещё раз', '', function () { form.requestSubmit(); }), btn('Скопировать', 'btn-ghost', function () { copyBtn(this, text); }), tg()])]);
        })
        .then(function () { clearTimeout(timer); busy = false; submit.disabled = false; label.textContent = LABEL; });
    });
  }

  /* ---------- Схема слоёв ---------- */
  var LAYERS = {
    none: ['Песок, щётки и реагенты царапают сам лак. Восстановить его можно только полировкой, а запас лака не бесконечный.', 'Цены на полировку', 'polish'],
    ceramic: ['Тонкий твёрдый слой. Грязь держится слабее, цвет кажется глубже. Удар камня керамика не остановит.', 'Цены на керамику', 'ceramic'],
    film: ['Толстый мягкий слой. Гасит удар мелкого камня, а лёгкие царапины на нём затягиваются от тепла.', 'Цены на плёнку', 'film'],
    both: ['Плёнка принимает удары, керамика сверху помогает смывать грязь. Самый дорогой вариант, нужен не всем.', 'Собрать в корзину', 'film']
  };
  if ($('stack')) all('[data-l]', $('layer-seg')).forEach(function (b) {
    b.setAttribute('aria-pressed', b.classList.contains('on'));
    b.addEventListener('click', function () {
      var x = LAYERS[b.dataset.l]; $('stack').dataset.l = b.dataset.l; $('layer-text').textContent = x[0]; $('layer-link').textContent = x[1]; $('layer-link').href = addr('services', '#' + x[2]);
      all('[data-l]', $('layer-seg')).forEach(function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
    });
  });

  /* ---------- Вопросы открываются мягко ---------- */
  all('details').forEach(function (d) {
    var box = d.querySelector('div'), run;
    d.querySelector('summary').addEventListener('click', function (e) {
      if (calm.matches || !box.animate) return;
      e.preventDefault();
      var closing = d.open && !d.classList.contains('closing'), from = d.open ? box.offsetHeight : 0;
      if (run) run.cancel(); d.open = true; d.classList.toggle('closing', closing); box.style.height = '';
      var end = closing ? 0 : box.scrollHeight;
      run = box.animate([{ height: from + 'px', opacity: from ? 1 : 0 }, { height: end + 'px', opacity: closing ? 0 : 1 }], { duration: 280, easing: EASE });
      clearTimeout(d._t); d._t = setTimeout(function () { if (closing) { d.open = false; d.classList.remove('closing'); } run.cancel(); }, 275);
    });
  });

  /* ---------- Появление при прокрутке ---------- */
  var hidden = all('[data-r]');
  if ('IntersectionObserver' in window && !calm.matches) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    hidden.forEach(function (x) { io.observe(x); });
  } else hidden.forEach(function (x) { x.classList.add('in'); });

  render(false);
  /* Остальные машины подгружаем заранее, чтобы переключались сразу */
  if (views.length && seg) { var warm = function () { setTimeout(function () { S.cars.forEach(function (c) { new Image().src = c.image + '-800.webp'; new Image().src = c.wheel; }); }, 600); }; if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm, till); }
  }

  /* ---------- Разметка для поисковиков: заглушки в неё не попадают ---------- */
  if (!document.querySelector('meta[name=robots]')) {
    var ld = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Блик', description: document.querySelector('meta[name=description]').content, areaServed: S.cities.map(function (c) { return c.name; }) };
    if (/^https?:/.test(location.protocol)) { ld.url = new URL('./', document.baseURI).href; ld.image = new URL('images/og-blik.jpg', document.baseURI).href; var cn = el('link'); cn.rel = 'canonical'; cn.href = here ? addr(here) : location.origin + location.pathname; document.head.append(cn); }
    if (!K.demo) { ld.telephone = K.phone; ld.location = S.cities.map(function (c) { return { '@type': 'Place', name: 'Блик, ' + c.name, address: { '@type': 'PostalAddress', addressLocality: c.name, streetAddress: c.address, addressCountry: 'RU' } }; }); }
    var sc = el('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.append(sc);
  }

  /* ---------- Переходы без перезагрузки: старая страница уезжает, новая приезжает ---------- */
  var store = {}, texts = {}, turn = 0, key;
  try { store = JSON.parse(sessionStorage.getItem('blik-y')) || {}; } catch (e) {}
  function tabOf(n) { var i = ORDER.indexOf(n); return i < 0 ? ORDER.length : i; }
  function mark(n) {
    all('.nav a, .dock a, .pop-more a, .cart-btn').forEach(function (l) { if (pageOf(l.href) === n) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    var dock = document.querySelector('.dock'), at = tabOf(n); dock.style.setProperty('--at', at); dock.querySelector('button').classList.toggle('cur', at === ORDER.length);
  }
  function page(n) {
    return texts[n] || (texts[n] = fetch(BASE + n + '.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })).catch(function (e) { delete texts[n]; throw e; });
  }
  function keep() { if (key) store[key] = Math.round(scroller().scrollTop); }
  function visit(url, back) {
    var n = pageOf(url), u = new URL(url, BASE);
    if (!WEB || !here || !n) { location.href = url; return; }
    if (n === here && !back) {
      if (u.hash && u.hash !== location.hash) location.hash = u.hash;
      else scroller().scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
      mark(n); turn++; return;
    }
    var my = ++turn; mark(n);
    page(n).then(function (text) { if (my === turn) swap(n, u, text, back); }, function () { if (my === turn) location.href = url; });
  }
  function swap(n, u, text, back) {
    var doc = new DOMParser().parseFromString(text, 'text/html'), old = $('page'), next = document.adoptNode(doc.querySelector('.page'));
    var phone = phoneView.matches, y = old.scrollTop, r = old.getBoundingClientRect();
    var dir = tabOf(n) === tabOf(here) ? (PAGES.indexOf(n) > PAGES.indexOf(here) ? 1 : -1) : tabOf(n) > tabOf(here) ? 1 : -1;
    keep();
    document.querySelectorAll('.leaving').forEach(function (x) { x.remove(); });
    if (back) key = history.state && history.state.k;
    else { key = 'k' + Date.now() + Math.random().toString(36).slice(2, 6); history.pushState({ k: key }, '', addr(n, u.search + u.hash)); }
    all('input[type=radio]', old).forEach(function (i) { i.removeAttribute('name'); });
    old.classList.add('leaving'); old.inert = true;
    old.style.cssText = 'position:fixed;left:0;width:100%;top:' + r.top + 'px;height:' + r.height + 'px';
    document.body.insertBefore(next, old); if (phone) old.scrollTop = y;
    document.title = doc.title; here = n;
    var ds = doc.querySelector('meta[name=description]'); if (ds) document.querySelector('meta[name=description]').content = ds.content;
    var cn = document.querySelector('link[rel=canonical]'); if (cn) cn.href = addr(n);
    if (window.ym && +S.METRIKA_ID) window.ym(+S.METRIKA_ID, 'hit', location.href);
    mount(true); mark(n);
    var to = u.hash && n !== 'services' && $(decodeURIComponent(u.hash.slice(1)));
    scroller().scrollTop = back ? store[key] || 0 : 0; if (to && !back) to.scrollIntoView();
    var m = $('main'); m.tabIndex = -1; m.focus({ preventScroll: true });
    var far = phone ? '100%' : '70px', o = { duration: phone ? 340 : 300, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'both' };
    var run = move(next, [{ transform: 'translateX(' + (dir < 0 ? '-' : '') + far + ')', opacity: phone ? 1 : 0 }, { transform: 'none', opacity: 1 }], o);
    move(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + (dir < 0 ? '' : '-') + far + ')', opacity: phone ? 1 : 0 }], o);
    if (run) setTimeout(function () { old.remove(); run.cancel(); }, o.duration + 30); else old.remove();
  }
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href]');
    if (!l || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || l.target || !WEB || !here || !pageOf(l.href)) return;
    if (l.getAttribute('href').charAt(0) === '#') return;
    e.preventDefault(); var p = l.closest('[popover]'); if (p && p.hidePopover) p.hidePopover();
    visit(l.href);
  });
  if (WEB && here) {
    history.scrollRestoration = 'manual';
    key = history.state && history.state.k; if (!key) { key = 'k' + Date.now(); history.replaceState({ k: key }, ''); }
    window.addEventListener('popstate', function () {
      var n = pageOf(location.href);
      if (n && n === here) { turn++; mark(n); key = history.state && history.state.k; if (!key) { key = 'k' + Date.now(); history.replaceState({ k: key }, ''); } }
      else visit(location.href, true);
    });
    window.addEventListener('pagehide', function () { keep(); try { sessionStorage.setItem('blik-y', JSON.stringify(store)); } catch (e) {} });
    /* Тексты остальных страниц берём заранее, чтобы переход был мгновенным */
    window.addEventListener('load', function () { if (navigator.connection && navigator.connection.saveData) return; PAGES.forEach(function (n, i) { if (n !== here) setTimeout(function () { page(n).catch(function () {}); }, 400 + i * 120); }); });
  }

  mount(false);
  if (here) mark(here);
  if (store[key]) scroller().scrollTop = store[key];
  else if (location.hash && here !== 'services') { var aim = $(decodeURIComponent(location.hash.slice(1))); if (aim) aim.scrollIntoView(); }
})();
