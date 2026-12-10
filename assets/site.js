// Visualizador de pranchas e imagens: tela cheia, zoom (roda/pinça/botões), arrastar, setas do teclado.
(function () {
  var V = document.getElementById('viewer'); if (!V) return;
  var stage = V.querySelector('.vstage'), im = stage.querySelector('img'),
      cnt = V.querySelector('.vcount'), ttl = V.querySelector('.vtitle');
  var list = [], idx = 0, s = 1, x = 0, y = 0, fit = 1;

  function apply() { im.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
  function doFit() {
    var W = stage.clientWidth, H = stage.clientHeight, w = im.naturalWidth || 1, h = im.naturalHeight || 1;
    fit = Math.min(W / w, H / h) * 0.96; s = fit; x = (W - w * s) / 2; y = (H - h * s) / 2; apply();
  }
  function zoomAt(f, cx, cy) {
    var ns = Math.max(fit * 0.8, Math.min(s * f, fit * 12));
    x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; apply();
  }
  function show(i) {
    idx = (i + list.length) % list.length; var el = list[idx];
    cnt.textContent = (idx + 1) + ' / ' + list.length; ttl.textContent = el.dataset.title || '';
    im.style.opacity = .2; im.onload = function () { im.style.opacity = 1; doFit(); };
    im.src = el.dataset.src;
    var multi = list.length > 1; V.querySelector('.vprev').hidden = !multi; V.querySelector('.vnext').hidden = !multi;
  }
  function open(el) {
    var g = el.dataset.group, scope = el.closest('section') || document;
    list = Array.prototype.slice.call(scope.querySelectorAll('[data-src][data-group="' + g + '"]'));
    V.hidden = false; document.body.style.overflow = 'hidden'; show(list.indexOf(el));
  }
  function close() { V.hidden = true; document.body.style.overflow = ''; im.src = ''; }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-src]'); if (el && !V.contains(el)) { e.preventDefault(); open(el); }
  });
  V.querySelector('.vclose').onclick = close;
  V.querySelector('.vprev').onclick = function () { show(idx - 1); };
  V.querySelector('.vnext').onclick = function () { show(idx + 1); };
  V.querySelectorAll('[data-z]').forEach(function (b) {
    b.onclick = function () {
      var z = +b.dataset.z; if (!z) return doFit();
      zoomAt(z > 0 ? 1.5 : 1 / 1.5, stage.clientWidth / 2, stage.clientHeight / 2);
    };
  });
  document.addEventListener('keydown', function (e) {
    if (V.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === '+' || e.key === '=') zoomAt(1.5, stage.clientWidth / 2, stage.clientHeight / 2);
    else if (e.key === '-') zoomAt(1 / 1.5, stage.clientWidth / 2, stage.clientHeight / 2);
    else if (e.key === '0') doFit();
  });
  stage.addEventListener('wheel', function (e) {
    e.preventDefault(); var r = stage.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener('dblclick', function (e) {
    var r = stage.getBoundingClientRect();
    if (s > fit * 1.5) doFit(); else zoomAt(3, e.clientX - r.left, e.clientY - r.top);
  });
  // arrastar e pinça (pointer events)
  var pts = {}, last = null, pinch = null;
  stage.addEventListener('pointerdown', function (e) { stage.setPointerCapture(e.pointerId); pts[e.pointerId] = e; stage.classList.add('drag'); last = { x: e.clientX, y: e.clientY }; });
  stage.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return; pts[e.pointerId] = e; var ids = Object.keys(pts);
    if (ids.length === 2) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), r = stage.getBoundingClientRect();
      if (pinch) zoomAt(d / pinch, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top);
      pinch = d; return;
    }
    if (last) { x += e.clientX - last.x; y += e.clientY - last.y; last = { x: e.clientX, y: e.clientY }; apply(); }
  });
  function up(e) { delete pts[e.pointerId]; pinch = null; last = null; stage.classList.remove('drag'); }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  window.addEventListener('resize', function () { if (!V.hidden) doFit(); });
})();
// Drawings are for viewing on the site: no right-click save or drag on images.
['contextmenu', 'dragstart'].forEach(function (ev) {
  document.addEventListener(ev, function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
});
