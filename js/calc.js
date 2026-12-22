/* Расчёт без привязки к странице: правила, скидка, срок, ссылка. Цены берутся только из data.js. */
(function (root) {
  'use strict';
  var S = root.SITE;
  var services = {}, order = [];
  S.groups.forEach(function (g) {
    g.services.forEach(function (s) { services[s.id] = s; order.push(s.id); });
  });
  var discussIds = S.discuss.map(function (d) { return d.id; });

  function carIndex(id) {
    for (var i = 0; i < S.cars.length; i++) if (S.cars[i].id === id) return i;
    return -1;
  }
  function rivals(id) {
    var out = [];
    S.exclusive.forEach(function (set) {
      if (set.indexOf(id) > -1) out = out.concat(set.filter(function (x) { return x !== id; }));
    });
    return out;
  }
  /* Какая из выбранных услуг уже включает эту */
  function includedBy(id, selected) {
    return selected.filter(function (x) { return (S.includes[x] || []).indexOf(id) > -1; })[0] || null;
  }
  /* Убирает неизвестное, повторы и конфликты. Из конфликтующих остаётся первая. */
  function normalize(ids) {
    var out = [];
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      if (!Object.prototype.hasOwnProperty.call(services, id) || out.indexOf(id) > -1) return;
      if (rivals(id).some(function (r) { return out.indexOf(r) > -1; })) return;
      out.push(id);
    });
    out = out.filter(function (id) { return !includedBy(id, out); });
    return order.filter(function (id) { return out.indexOf(id) > -1; });
  }
  function normalizeDiscuss(ids) {
    return discussIds.filter(function (id) { return Array.isArray(ids) && ids.indexOf(id) > -1; });
  }
  function toggle(selected, id, on) {
    var rest = selected.filter(function (x) { return x !== id; });
    if (!on) return normalize(rest);
    if (includedBy(id, rest)) return normalize(rest);
    var r = rivals(id);
    return normalize(rest.filter(function (x) { return r.indexOf(x) < 0; }).concat(id));
  }
  function price(id, carId) { return services[id].price[Math.max(0, carIndex(carId))]; }
  function percentFor(count) {
    return S.discounts.reduce(function (p, d) { return count >= d.from && d.percent > p ? d.percent : p; }, 0);
  }
  function days(hours) { return Math.ceil(hours / S.hoursPerDay); }

  function estimate(carId, selected) {
    var before = 0, hours = 0;
    var lines = selected.map(function (id) {
      var p = price(id, carId);
      before += p; hours += services[id].hours;
      return { id: id, name: services[id].full || services[id].name, price: p };
    });
    var percent = percentFor(lines.length);
    /* Считаем в целых числах, чтобы не ловить ошибки дробей */
    var total = percent ? Math.floor(before * (100 - percent) / (100 * S.roundTo)) * S.roundTo : before;
    var next = S.discounts.filter(function (d) { return d.from === lines.length + 1 && d.percent > percent; })[0];
    return {
      lines: lines, before: before, percent: percent, total: total, discount: before - total,
      rounded: before * percent !== (before - total) * 100,
      hours: hours, days: days(hours), nextPercent: next ? next.percent : 0
    };
  }
  function tips(sel) {
    var has = function (id) { return sel.indexOf(id) > -1; };
    var ceramic = has('ceramic_2') ? 'ceramic_2' : has('ceramic_1') ? 'ceramic_1' : null;
    var film = has('ppf_full') ? 'ppf_full' : has('ppf_front') ? 'ppf_front' : has('ppf_hood') ? 'ppf_hood' : null;
    var out = [];
    if (ceramic && !has('polish_light') && !has('polish_deep')) out.push({ after: ceramic, add: 'polish_light', button: 'Добавить лёгкую полировку',
      text: 'Керамика закрепит всё, что есть на лаке, вместе с царапинами. Обычно перед ней полируют.' });
    if ((ceramic || film) && !has('wash')) out.push({ after: film || ceramic, add: 'wash', button: 'Добавить мойку',
      text: 'Битум и частицы металла останутся под покрытием. Обычно сначала делают детейлинг-мойку.' });
    if (has('ppf_full') && ceramic) out.push({ after: 'ppf_full', text: 'Керамика ляжет поверх плёнки, её будет легче мыть.' });
    return out;
  }
  function plural(n, one, few, many) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽'; }
  function daysText(n) { return n + '\u00a0' + plural(n, 'рабочий день', 'рабочих дня', 'рабочих дней'); }
  function durationText(hours) {
    return hours < S.hoursPerDay ? hours + '\u00a0' + plural(hours, 'час', 'часа', 'часов') : daysText(days(hours));
  }

  /* Ссылка на расчёт: ?car=suv&s=wash,rain&d=dents */
  function toQuery(st) {
    var q = [];
    if (st.selected.length || st.discuss.length || st.car !== S.cars[0].id) q.push('car=' + st.car);
    if (st.selected.length) q.push('s=' + st.selected.join(','));
    if (st.discuss.length) q.push('d=' + st.discuss.join(','));
    return q.length ? '?' + q.join('&') : '';
  }
  function fromQuery(search) {
    var p = new URLSearchParams(search);
    if (!p.has('car') && !p.has('s') && !p.has('d')) return null;
    return sanitize({ car: p.get('car'), selected: (p.get('s') || '').split(','), discuss: (p.get('d') || '').split(',') });
  }
  function sanitize(o) {
    o = o && typeof o === 'object' ? o : {};
    return {
      car: carIndex(o.car) > -1 ? o.car : S.cars[0].id,
      selected: normalize(o.selected), discuss: normalizeDiscuss(o.discuss),
      model: typeof o.model === 'string' ? o.model.slice(0, 80) : ''
    };
  }
  root.Calc = { services: services, carIndex: carIndex, normalize: normalize, includedBy: includedBy, toggle: toggle, price: price, days: days,
    estimate: estimate, tips: tips, plural: plural, money: money, daysText: daysText, durationText: durationText,
    toQuery: toQuery, fromQuery: fromQuery, sanitize: sanitize };
})(window);
