(function () {
  var d = document, $ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var hd = d.querySelector('.hd'), T = BM.text, wide = function () { return matchMedia('(min-width:901px)').matches; };

  // header + menus
  addEventListener('scroll', function () { hd.classList.toggle('s', scrollY > 30); }, { passive: true });
  var items = $('.has'), set = function (li, on) { li.classList.toggle('open', on); li.querySelector('.nl').setAttribute('aria-expanded', on); };
  var closeAll = function (but) { items.forEach(function (l) { if (l !== but) set(l, false); }); };
  items.forEach(function (li) {
    var timer, b = li.querySelector('.nl'), hovered = 0;
    b.addEventListener('click', function () { if (wide() && hovered) { hovered = 0; return; } closeAll(li); set(li, !li.classList.contains('open')); });
    li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !wide()) return; clearTimeout(timer); if (!li.classList.contains('open')) { hovered = 1; closeAll(li); set(li, true); } });
    li.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse' || !wide()) return; timer = setTimeout(function () { hovered = 0; set(li, false); }, 220); });
    li.addEventListener('focusout', function (e) { if (wide() && e.relatedTarget && !li.contains(e.relatedTarget)) set(li, false); });
  });
  d.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; items.forEach(function (l) { if (l.classList.contains('open')) { set(l, false); l.querySelector('.nl').focus(); } }); });
  d.addEventListener('click', function (e) { if (wide() && !e.target.closest('.has')) closeAll(); });
  var bg = d.querySelector('.burger');
  bg.addEventListener('click', function () { var on = d.body.classList.toggle('menu'); bg.setAttribute('aria-expanded', on); });

  // language: remember the choice, keep the section the reader is on
  var lang = d.querySelector('.lang');
  try { localStorage.setItem('bm-lang', d.documentElement.lang.slice(0, 2)); } catch (e) {}
  lang.addEventListener('click', function () { try { localStorage.setItem('bm-lang', lang.dataset.lang); } catch (e) {} lang.href = lang.href.split(/[?#]/)[0] + location.search + location.hash; });

  // home: image follows the service being pointed at
  $('.what a[data-img]').forEach(function (a) { ['pointerenter', 'focus'].forEach(function (ev) { a.addEventListener(ev, function () { $('.stage img').forEach(function (i) { i.classList.toggle('on', i.dataset.n === a.dataset.img); }); }); }); });

  // insurance: filter by concern, open details
  $('[data-goal]').forEach(function (b) { b.addEventListener('click', function () {
    $('[data-goal]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    $('.card').forEach(function (c) { c.hidden = b.dataset.goal !== 'all' && c.dataset.goals.split(' ').indexOf(b.dataset.goal) < 0; });
    $('.cards-s').forEach(function (s) { s.hidden = !s.querySelector('.card:not([hidden])'); });
  }); });
  var fly = d.getElementById('fly');
  if (fly) {
    var ids = $('.pane').map(function (p) { return p.dataset.id; }), now, opener;
    var show = function (id) { now = id; $('.pane').forEach(function (p) { p.hidden = p.dataset.id !== id; }); if (!fly.open) fly.showModal(); fly.scrollTop = 0; fly.querySelector('.pane:not([hidden]) h2').focus(); history.replaceState(null, '', '#' + id); };
    $('[data-open]').forEach(function (b) { b.addEventListener('click', function () { opener = b; show(b.dataset.open); }); });
    $('[data-step]').forEach(function (b) { b.addEventListener('click', function () { show(ids[(ids.indexOf(now) + +b.dataset.step + ids.length) % ids.length]); }); });
    fly.querySelector('.x').addEventListener('click', function () { fly.close(); });
    fly.addEventListener('click', function (e) { if (e.target === fly && e.clientX < fly.getBoundingClientRect().left) fly.close(); });
    fly.addEventListener('close', function () { history.replaceState(null, '', location.pathname + location.search); if (opener) opener.focus(); });
    if (ids.indexOf(location.hash.slice(1)) > -1) show(location.hash.slice(1));
  }

  // long lists: show the rest
  $('[data-lm]').forEach(function (b) { b.addEventListener('click', function () {
    var on = b.getAttribute('aria-expanded') !== 'true', x = $('[data-extra]', b.previousElementSibling);
    x.forEach(function (l) { l.hidden = !on; }); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Less' : 'More...';
  }); });

  // tabs
  var tabs = $('[role=tab]'), pick = function (t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); };
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(t); }); t.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; pick(n); n.focus(); } }); });

  // forms
  var topic = new URLSearchParams(location.search).get('topic'); if (topic) $('option[data-k]').forEach(function (o) { if (o.dataset.k === topic) o.selected = true; });
  $('form[data-form]').forEach(function (f) {
    var msg = f.querySelector('.msg'), sub = f.classList.contains('sub');
    var check = function (c) {
      var m = c.required && !c.value.trim() ? T.required : c.type === 'email' && c.value && !/^\S+@\S+\.\S{2,}$/.test(c.value) ? T.email : '';
      c.setAttribute('aria-invalid', !!m); if (sub) { msg.textContent = m; return !m; }
      var box = c.closest('.fld'), er = box.querySelector('.err'); if (!er) { er = d.createElement('p'); er.className = 'err'; er.id = c.id + '-e'; box.appendChild(er); c.setAttribute('aria-describedby', er.id); } er.textContent = m; return !m;
    };
    var cs = $('input:not(.hp),select,textarea', f); cs.forEach(function (c) { c.addEventListener('blur', function () { if (c.value || c.getAttribute('aria-invalid') === 'true') check(c); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var bad = cs.filter(function (c) { return !check(c); }); if (bad.length) return bad[0].focus();
      if (!BM.endpoint) { msg.textContent = T.off; return; }
      var data = new FormData(f), btn = f.querySelector('[type=submit]'); data.append('form', f.dataset.form); data.append('lang', d.documentElement.lang); btn.disabled = true; msg.textContent = T.sending;
      fetch(BM.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; f.reset(); msg.textContent = sub ? T.okSub : T.ok; }).catch(function () { msg.textContent = T.fail; }).then(function () { btn.disabled = false; });
    });
  });
})();
