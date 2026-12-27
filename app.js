(function () {
  var SERVICES = [
    { id: 'digital-menu', name: 'Digital Menu', desc: 'A clean menu your customers can open on any phone.', price: 35, includes: 'One custom digital menu, your items and prices, brand-matched styling.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.' },
    { id: 'price-list', name: 'Business Price List', desc: 'Your services and prices on one tidy page.', price: 35, includes: 'One custom price list, organized services and prices, brand-matched styling.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.' },
    { id: 'catalog', name: 'Product Catalog (3 pages)', desc: 'Three pages that show off what you sell.', price: 65, includes: 'Three designed pages, product names and details, coordinated layout.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.' },
    { id: 'flyer', name: 'Promotional Flyer', desc: 'One eye-catching flyer for a sale or launch.', price: 20, includes: 'One custom promotional flyer with your offer and business details.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.' },
    { id: 'social', name: '3 Social Media Graphics', desc: 'Three matching posts for your feed.', price: 25, includes: 'Three matching graphics sized for social media, using your brand style.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.' },
    { id: 'bundle', name: 'Premium Design Bundle', desc: 'A full set of designs made to match your brand.', price: 110, includes: 'A coordinated mix of custom business designs, planned around your needs.', delivery: 'Timing confirmed with your quote.', revisions: 'Revision plan agreed before design begins.', featured: true }
  ];
  var MAX_QTY = 9;
  var cart = {};
  var form = { name: '', biz: '', notes: '' };

  try {
    var c = JSON.parse(localStorage.getItem('mm-cart') || '{}');
    SERVICES.forEach(function (s) {
      var q = Math.floor(Number(c[s.id]));
      if (q >= 1 && q <= MAX_QTY) cart[s.id] = q;
    });
  } catch (e) {}
  try {
    var f = JSON.parse(localStorage.getItem('mm-form') || '{}');
    ['name', 'biz', 'notes'].forEach(function (k) {
      if (typeof f[k] === 'string') form[k] = f[k].slice(0, 500);
    });
  } catch (e) {}

  // Carry the selected website package into the contact request.
  var selectedPackage = new URLSearchParams(window.location.search).get('package');
  var allowedPackages = ['Basic Website','Standard Website','Professional Website','Advanced Website','Website Maintenance'];
  if (selectedPackage && allowedPackages.indexOf(selectedPackage) !== -1) {
    var packageNote = 'Interested in: ' + selectedPackage;
    if (form.notes.indexOf(packageNote) === -1) {
      form.notes = form.notes.trim() ? packageNote + '\n' + form.notes : packageNote;
    }
  }

  function save() {
    try {
      localStorage.setItem('mm-cart', JSON.stringify(cart));
      localStorage.setItem('mm-form', JSON.stringify(form));
    } catch (e) {}
  }
  function byId(id) { return document.getElementById(id); }
  function money(n) { return '$' + n; }
  function count() { return SERVICES.reduce(function (t, s) { return t + (cart[s.id] || 0); }, 0); }
  function total() { return SERVICES.reduce(function (t, s) { return t + (cart[s.id] || 0) * s.price; }, 0); }
  function find(id) { return SERVICES.filter(function (s) { return s.id === id; })[0]; }

  function stepper(s, onMint) {
    var q = cart[s.id] || 0;
    return '<div class="step' + (onMint ? ' on-mint' : '') + '" role="group" aria-label="Quantity of ' + s.name + '">' +
      '<button type="button" data-act="dec" data-id="' + s.id + '" aria-label="Remove one ' + s.name + '">\u2212</button>' +
      '<span class="q" aria-live="polite">' + q + '</span>' +
      '<button type="button" data-act="inc" data-id="' + s.id + '" aria-label="Add one ' + s.name + '">+</button></div>';
  }
  function control(s) {
    var q = cart[s.id] || 0;
    if (!q) {
      return '<button type="button" class="btn ' + (s.featured ? 'btn-ink' : 'btn-mint') + '" data-act="add" data-id="' + s.id + '" aria-label="Add ' + s.name + ' to order">Add to order</button>';
    }
    return stepper(s, !!s.featured);
  }
  function card(s) {
    return '<article class="card' + (s.featured ? ' feature' : '') + '">' +
      '<div class="card-main">' + (s.featured ? '<span class="tag">Bundle</span>' : '') +
      '<h3>' + s.name + '</h3><p>' + s.desc + '</p>' +
      '<ul class="service-details">' +
      '<li><strong>Includes</strong><span>' + s.includes + '</span></li>' +
      '<li><strong>Delivery</strong><span>' + s.delivery + '</span></li>' +
      '<li><strong>Revisions</strong><span>' + s.revisions + '</span></li>' +
      '</ul></div>' +
      '<div class="card-foot"><div class="service-price"><small>Starting at</small><span class="price">' + money(s.price) + '</span></div>' + control(s) + '</div></article>';
  }
  function lines() {
    if (!count()) {
      var emptyCopy = selectedPackage
        ? 'You selected ' + selectedPackage + '. Your website inquiry is ready below — no digital services need to be added.'
        : 'Your order is empty. Add a digital service to get started, or ask about a website package.';
      return '<div class="empty"><p class="muted">' + emptyCopy + '</p>' +
        '<a class="btn btn-mint" href="' + (selectedPackage ? 'website-design.html' : 'index.html#services') + '">' +
        (selectedPackage ? 'View website packages' : 'Browse services') + '</a></div>';
    }
    var html = SERVICES.filter(function (s) { return cart[s.id]; }).map(function (s) {
      return '<div class="line"><div class="ln"><strong>' + s.name + '</strong><span class="muted">' + money(s.price) + ' each</span></div>' +
        stepper(s, false) +
        '<span class="lt">' + money(s.price * cart[s.id]) + '</span>' +
        '<button type="button" class="linkbtn" data-act="rm" data-id="' + s.id + '" aria-label="Remove ' + s.name + ' from order">Remove</button></div>';
    }).join('');
    return html + '<div class="totalrow"><span>Total</span><span class="price sm">' + money(total()) + '</span></div>';
  }
  function message() {
    var hasOrder = count() > 0;
    if (!hasOrder && !form.name.trim() && !form.biz.trim() && !form.notes.trim()) return '';
    var rows = SERVICES.filter(function (s) { return cart[s.id]; }).map(function (s) {
      return '- ' + s.name + ' x' + cart[s.id] + ' (' + money(s.price * cart[s.id]) + ')';
    });
    var t = hasOrder
      ? 'Hi MenuMint! I would like to order:\n' + rows.join('\n') + '\nTotal: ' + money(total())
      : 'Hi MenuMint! I would like to ask about your services.';
    if (form.name.trim()) t += '\nName: ' + form.name.trim();
    if (form.biz.trim()) t += '\nBusiness: ' + form.biz.trim();
    if (form.notes.trim()) t += '\nNotes: ' + form.notes.trim();
    return t;
  }
  function updateMessage() {
    var msg = byId('msg');
    if (!msg) return;
    msg.value = message();
    var empty = !msg.value;
    var copy = byId('copy');
    var clear = byId('clear');
    if (copy) copy.disabled = empty;
    if (clear) clear.hidden = count() === 0;
  }
  function render() {
    var a = document.activeElement;
    var key = null;
    if (a && a.dataset && a.dataset.act && a.dataset.id) {
      var holder = a.closest('#grid') ? 'grid' : (a.closest('#lines') ? 'lines' : null);
      if (holder) key = { holder: holder, act: a.dataset.act, id: a.dataset.id };
    }
    var grid = byId('grid');
    if (grid) grid.innerHTML = SERVICES.map(card).join('');
    var orderLines = byId('lines');
    if (orderLines) orderLines.innerHTML = lines();
    var badge = byId('count');
    if (badge) {
      badge.textContent = String(count());
      badge.hidden = count() === 0;
    }
    updateMessage();
    if (key) {
      var order = [key.act];
      if (key.act === 'add') order = ['inc'];
      if (key.act === 'dec' || key.act === 'inc' || key.act === 'rm') order = [key.act, 'add', 'inc'];
      var root = byId(key.holder);
      if (root) {
        for (var i = 0; i < order.length; i++) {
          var el = root.querySelector('[data-act="' + order[i] + '"][data-id="' + key.id + '"]');
          if (el) { el.focus(); break; }
        }
      }
    }
  }
  function setStatus(t) {
    var status = byId('status');
    if (status) status.textContent = t;
  }

  function copyMessage(doneMessage) {
    var el = byId('msg');
    if (!el || !el.value) return;
    var text = el.value;
    var done = function () {
      setStatus(doneMessage || 'Copied. Now open the Instagram DM and paste it in.');
    };
    var fallback = function () {
      var ok = false;
      try {
        el.focus();
        el.select();
        el.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
      } catch (e) { ok = false; }
      if (ok) done();
      else setStatus('Could not copy automatically. Press and hold the message above, choose Select All, then Copy.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  var dm = byId('dm');
  if (dm) {
    dm.addEventListener('click', function () {
      if (message()) copyMessage('Message copied. Paste it into the Instagram DM and tap Send.');
      else setStatus('Add your project details first so we can prepare your message.');
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    var id = b.dataset.id;
    if (act === 'copy') { copyMessage(); return; }
    if (act === 'clear') { cart = {}; setStatus('Order cleared.'); save(); render(); return; }
    if (!find(id)) return;
    if (act === 'add' || act === 'inc') cart[id] = Math.min(MAX_QTY, (cart[id] || 0) + 1);
    if (act === 'dec') { cart[id] = (cart[id] || 0) - 1; if (cart[id] <= 0) delete cart[id]; }
    if (act === 'rm') delete cart[id];
    setStatus('');
    save();
    render();
  });

  [['f-name', 'name'], ['f-biz', 'biz'], ['f-notes', 'notes']].forEach(function (p) {
    var el = byId(p[0]);
    if (!el) return;
    el.value = form[p[1]];
    el.addEventListener('input', function () {
      form[p[1]] = el.value;
      save();
      updateMessage();
    });
  });

  render();
})();
