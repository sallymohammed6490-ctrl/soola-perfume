/* ============ SOOLA extras (add to home.html, after your own script) ============ */
(function () {
  'use strict';

  /* ---------- SETTINGS: edit these ---------- */
  var WA_NUMBER = '201000000000';   // your WhatsApp number: country code + number, no 0, no +
  var STORE_NAME = 'SOOLA';
  var WA_CHECKOUT = false;          // false = keep your own checkout page. true = CONTINUE sends the order to WhatsApp

  /* ---------- PERFUME DATA: replace the notes with the real ones ---------- */
  var PERFUMES = {
    ruby: {
      match: 'ruby essence', name: 'Ruby Essence', badge: 'Signature',
      tag: 'Bold. Warm. Unforgettable.',
      desc: 'A deep red fragrance for evenings you never forget.',
      top: 'Red berries, Pink pepper', heart: 'Damask rose, Jasmine', base: 'Amber, Vanilla, Musk',
      longevity: 90, sillage: 80, moods: ['Evening', 'Confident', 'Bold'],
      world: 'rgba(190,24,52,.9)'
    },
    velvet: {
      match: 'velvet rose', name: 'Velvet Rose', badge: 'Luxury',
      tag: 'Soft. Romantic. Timeless.',
      desc: 'Petals of silk and a whisper of white musk.',
      top: 'Bergamot, Lychee', heart: 'Velvet rose, Peony', base: 'Sandalwood, White musk',
      longevity: 75, sillage: 65, moods: ['Daytime', 'Romantic', 'Gentle'],
      world: 'rgba(222,120,150,.9)'
    },
    golden: {
      match: 'golden aura', name: 'Golden Aura', badge: 'Exclusive Edition',
      tag: 'Rich. Radiant. Powerful.',
      desc: 'Liquid gold with a trail people remember.',
      top: 'Saffron, Citrus', heart: 'Oud, Amber', base: 'Golden amber, Patchouli',
      longevity: 95, sillage: 90, moods: ['Special occasion', 'Powerful', 'Luxurious'],
      world: 'rgba(212,175,55,.9)'
    }
  };

  var QUIZ = [
    { q: 'Where will you wear it?', a: [
      ['An unforgettable evening', 'ruby'], ['A bright, soft morning', 'velvet'], ['A very special occasion', 'golden']] },
    { q: 'Choose a feeling', a: [
      ['Bold and magnetic', 'ruby'], ['Romantic and gentle', 'velvet'], ['Powerful and radiant', 'golden']] },
    { q: 'Pick a texture', a: [
      ['Deep red velvet', 'ruby'], ['Silk petals', 'velvet'], ['Liquid gold', 'golden']] }
  ];

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var order = {};       // name -> { price, qty }, tracked from ADD TO BAG clicks
  var cards = {};       // key -> { el, add }

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function isAddBtn(n) { return /add to bag/i.test((n.textContent || '').trim()); }

  /* ---------- find the 3 product cards ---------- */
  function findCards() {
    Object.keys(PERFUMES).forEach(function (key) {
      var p = PERFUMES[key];
      var node = document.querySelector('[data-perfume="' + key + '"]');
      if (!node) {
        var heads = $$('h1,h2,h3,h4,h5');
        var h = heads.filter(function (x) { return x.textContent.trim().toLowerCase() === p.match; })[0];
        if (!h) return;
        node = h.parentElement;
        while (node && node !== document.body) {
          var hasImg = node.querySelector('img');
          var hasAdd = $$('button,a', node).some(isAddBtn);
          if (hasImg && hasAdd) break;
          node = node.parentElement;
        }
        if (!node || node === document.body) return;
        node.setAttribute('data-perfume', key);
      }
      var add = $$('button,a', node).filter(isAddBtn)[0];
      cards[key] = { el: node, add: add, head: $$('h1,h2,h3,h4,h5', node)[0] };
    });
  }

  /* ---------- color world overlay ---------- */
  var world = el('div', 'sx-world');
  document.body.appendChild(world);
  function worldOn(key) { world.style.setProperty('--sx-world', PERFUMES[key].world); world.classList.add('on'); }
  function worldOff() { world.classList.remove('on'); }

  /* ---------- enhance cards ---------- */
  function enhanceCards() {
    Object.keys(cards).forEach(function (key) {
      var c = cards[key], p = PERFUMES[key];
      c.el.classList.add('sx-card', 'sx-reveal');

      if (c.head && !c.el.querySelector('.sx-desc')) {
        var d = el('div', 'sx-desc', p.desc);
        var more = el('span', 'sx-details', 'Discover the notes');
        more.setAttribute('role', 'button'); more.tabIndex = 0;
        more.addEventListener('click', function (e) { e.stopPropagation(); openModal(key); });
        more.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(key); } });
        c.head.insertAdjacentElement('afterend', d);
        d.insertAdjacentElement('afterend', more);
      }

      c.el.addEventListener('pointerenter', function () { worldOn(key); });
      c.el.addEventListener('pointerleave', function () {
        c.el.style.transform = ''; if (!modal.classList.contains('open')) worldOff();
      });
      if (!reduce) {
        c.el.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          var r = c.el.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          c.el.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (y * -8).toFixed(2) + 'deg)';
        });
      }
      var img = c.el.querySelector('img');
      if (img) { img.style.cursor = 'zoom-in'; img.addEventListener('click', function () { openModal(key); }); }
    });
  }

  /* ---------- notes modal ---------- */
  var modal = el('div', 'sx-modal');
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = '<div class="sx-sheet"><button class="sx-x" aria-label="Close">&times;</button><div class="sx-body"></div></div>';
  document.body.appendChild(modal);
  var currentKey = null;

  function openModal(key) {
    var p = PERFUMES[key]; currentKey = key;
    modal.querySelector('.sx-body').innerHTML =
      '<div class="sx-kicker">' + p.badge + '</div>' +
      '<h3 class="sx-title">' + p.name + '</h3>' +
      '<div class="sx-tag">' + p.tag + '</div>' +
      '<div class="sx-pyramid">' +
        '<div class="sx-layer"><small>Top notes</small>' + p.top + '</div>' +
        '<div class="sx-layer"><small>Heart notes</small>' + p.heart + '</div>' +
        '<div class="sx-layer"><small>Base notes</small>' + p.base + '</div>' +
      '</div>' +
      '<div class="sx-meter"><span><b>Longevity</b><b>' + p.longevity + '%</b></span><div class="sx-bar"><i data-w="' + p.longevity + '"></i></div></div>' +
      '<div class="sx-meter"><span><b>Presence</b><b>' + p.sillage + '%</b></span><div class="sx-bar"><i data-w="' + p.sillage + '"></i></div></div>' +
      '<div class="sx-moods">' + p.moods.map(function (m) { return '<span class="sx-mood">' + m + '</span>'; }).join('') + '</div>' +
      '<button class="sx-cta" type="button">Add to bag</button>';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    worldOn(key);
    setTimeout(function () {
      $$('.sx-bar i', modal).forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
    }, 80);
    modal.querySelector('.sx-cta').addEventListener('click', function () {
      if (cards[key] && cards[key].add) cards[key].add.click();
      closeModal();
    });
  }
  function closeModal() {
    modal.classList.remove('open'); document.body.style.overflow = ''; worldOff();
  }
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  modal.querySelector('.sx-x').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- scent quiz ---------- */
  function buildQuiz() {
    var host = document.getElementById('collection');
    var section = el('section', 'sx-quiz sx-reveal');
    section.id = 'quiz';
    section.innerHTML = '<div class="sx-kicker">Find your signature</div><h2>WHICH SCENT IS YOURS?</h2><div class="sx-box"></div>';
    if (host && host.parentNode) host.parentNode.insertBefore(section, host.nextSibling);
    else document.body.appendChild(section);
    var box = $('.sx-box', section), step = 0, score = { ruby: 0, velvet: 0, golden: 0 };

    function render() {
      if (step >= QUIZ.length) return result();
      var q = QUIZ[step];
      box.innerHTML = '<div class="sx-step">' + (step + 1) + ' / ' + QUIZ.length + '</div><div class="sx-q">' + q.q + '</div><div class="sx-opts"></div>';
      q.a.forEach(function (o) {
        var b = el('button', 'sx-opt', o[0]); b.type = 'button';
        b.addEventListener('click', function () { score[o[1]]++; step++; render(); });
        $('.sx-opts', box).appendChild(b);
      });
    }
    function result() {
      var best = 'ruby';
      Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
      var p = PERFUMES[best]; worldOn(best);
      box.innerHTML = '<div class="sx-result"><div class="sx-kicker">Your signature scent</div><h3>' + p.name + '</h3><p>' + p.tag + ' ' + p.desc + '</p>' +
        '<button class="sx-cta" type="button">Discover ' + p.name + '</button><br><button class="sx-again" type="button">Take it again</button></div>';
      $('.sx-cta', box).addEventListener('click', function () { openModal(best); });
      $('.sx-again', box).addEventListener('click', function () { step = 0; score = { ruby: 0, velvet: 0, golden: 0 }; worldOff(); render(); });
    }
    render();
  }

  /* ---------- track ADD TO BAG clicks for the WhatsApp order ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button,a');
    if (!btn || !isAddBtn(btn)) return;
    Object.keys(cards).forEach(function (key) {
      if (cards[key].el.contains(btn)) {
        var txt = cards[key].el.textContent;
        var m = txt.match(/\$\s?(\d+(?:\.\d+)?)/);
        var name = PERFUMES[key].name;
        if (!order[name]) order[name] = { price: m ? parseFloat(m[1]) : 0, qty: 0 };
        order[name].qty++;
      }
    });
  }, true);

  function bagLooksEmpty() {
    var nodes = $$('*').filter(function (n) {
      return n.children.length === 0 && /currently empty/i.test(n.textContent) && n.offsetParent !== null;
    });
    return nodes.length > 0;
  }

  /* ---------- CONTINUE -> WhatsApp ---------- */
  function hookCheckout() {
    if (!WA_CHECKOUT) return;
    var btns = $$('button,a').filter(function (b) { return /^\s*continue\s*$/i.test(b.textContent); });
    btns.forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (bagLooksEmpty()) order = {};
        var names = Object.keys(order).filter(function (n) { return order[n].qty > 0; });
        if (!names.length) return;
        e.preventDefault(); e.stopImmediatePropagation();
        var total = 0, lines = names.map(function (n) {
          var it = order[n], sub = it.price * it.qty; total += sub;
          return '- ' + n + ' x ' + it.qty + ' = $' + sub;
        });
        var msg = 'Hello ' + STORE_NAME + ', I would like to order:\n' + lines.join('\n') + '\nTotal: $' + total;
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
      }, true);
    });
  }

  /* ---------- contact: email -> WhatsApp ---------- */
  function hookContact() {
    $$('a[href^="mailto:"]').forEach(function (a) {
      a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Hello ' + STORE_NAME + ', I have a question.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  /* ---------- scroll reveal ---------- */
  function reveal() {
    var items = $$('.sx-reveal');
    $$('section,footer').forEach(function (s) { if (s.id !== 'home' && items.indexOf(s) < 0) { s.classList.add('sx-reveal'); } });
    items = $$('.sx-reveal');
    if (!('IntersectionObserver' in window) || reduce) { items.forEach(function (i) { i.classList.add('sx-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('sx-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (i) { io.observe(i); });
  }

  function init() {
    findCards(); enhanceCards(); buildQuiz(); hookCheckout(); hookContact(); reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
