// 2026-12-10: ordering from the per-product pages (/p/<id>/) — same cart as the catalog (localStorage "ansiyab_cart").
(function () {
  var box = document.querySelector('.sp-order');
  if (!box) return;
  var digits = function (v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/\D/g, ''); };
  var unit = box.dataset.unit || 'حبة', boxQty = Number(box.dataset.box) || 0;
  var units = [];
  if (box.dataset.units) box.dataset.units.split(',').forEach(function (u) { if (u) units.push(u); });   // per-product allowed units
  else if (unit === 'لفة') units.push('لفة');   // 2026-12-11: rolls are ordered by roll only
  else ['حبة', unit, 'كرتون'].forEach(function (u) { if (u && units.indexOf(u) < 0) units.push(u); });
  var wrap = box.querySelector('.sp-order-units');
  units.forEach(function (u) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sp-unit' + (u === unit ? ' is-on' : ''); b.dataset.unit = u;
    b.setAttribute('aria-pressed', String(u === unit));
    b.textContent = (u === 'كرتون' && boxQty > 1) ? 'كرتون (' + boxQty + ')' : u;
    b.onclick = function () { unit = u; wrap.querySelectorAll('.sp-unit').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); }); };
    wrap.appendChild(b);
  });
  var input = box.querySelector('input');
  input.addEventListener('focus', function () { input.select(); });
  box.querySelectorAll('.sp-step').forEach(function (b) {
    b.onclick = function () { input.value = String(Math.max(1, (Number(digits(input.value)) || 0) + Number(b.dataset.step))); };
  });
  var note = box.querySelector('.sp-order-note');
  box.querySelector('.sp-btn-add').onclick = function () {
    var qty = Number(digits(input.value));
    if (!qty || qty < 1) { note.textContent = 'اكتب الكمية أولاً'; input.focus(); return; }
    var cart = [];
    try { cart = JSON.parse(localStorage.getItem('ansiyab_cart') || '[]') || []; } catch (e) { cart = []; }
    var id = isNaN(Number(box.dataset.id)) ? box.dataset.id : Number(box.dataset.id);
    var found = cart.find(function (x) { return String(x.id) === String(id) && (x.unitType || x.unit) === unit; });
    if (found) { found.qty = (Number(found.qty) || 0) + qty; found.quantity = found.qty; }
    else cart.push({ id: id, name: box.dataset.name, mainCat: box.dataset.cat, qty: qty, quantity: qty, unitType: unit, unit: unit });
    try { localStorage.setItem('ansiyab_cart', JSON.stringify(cart)); } catch (e) {}
    input.value = '1';
    note.innerHTML = '✓ انضاف ' + qty + ' ' + unit + ' — في القائمة ' + cart.length + ' صنف · <a href="../../products.html#cart">عرض الطلب وإرساله</a> · <a href="../../products.html">أكمل التسوق</a>';
  };
})();
