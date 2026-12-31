(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* 첫 화면: 세 장면을 7초마다 바꾼다. 처음 장면은 html에서 is-on이 붙은 것(마케팅)이다 */
  var show = $('#show'), slides = $$('[data-slide]'), idx = $$('[data-go]'), pause = $('#pause');
  var now = slides.findIndex(function (s) { return s.classList.contains('is-on'); }), timer = null, playing = !reduce.matches;

  function go(n) {
    n = (n + slides.length) % slides.length;
    if (n === now) return;
    /* 앞 장면은 밑에 그대로 두고 새 장면을 위에서 겹쳐 올린다 */
    slides.forEach(function (s, i) {
      s.classList.toggle('was', i === now);
      s.classList.toggle('is-on', i === n);
    });
    idx.forEach(function (d, i) {
      d.classList.toggle('is-on', i === n);
      d.setAttribute('aria-pressed', String(i === n));
    });
    now = n;
  }
  function tick() {
    clearTimeout(timer);
    var on = playing && !document.hidden && !show.querySelector(':focus-visible');
    show.classList.remove('is-playing');
    pause.textContent = playing ? '멈춤' : '재생';
    pause.setAttribute('aria-label', playing ? '장면 넘김 멈춤' : '장면 넘김 재생');
    if (!on) return;
    void show.offsetWidth; /* 색인 선을 처음부터 다시 채운다 */
    show.classList.add('is-playing');
    timer = setTimeout(function () { go(now + 1); tick(); }, 7000);
  }
  idx.forEach(function (d) { d.addEventListener('click', function () { go(+d.dataset.go); tick(); }); });
  pause.addEventListener('click', function () { playing = !playing; tick(); });
  /* 키보드 초점이 안에 있으면 넘기지 않고, 나가면 7초를 다시 센다 */
  show.addEventListener('focusin', function () { if (show.querySelector(':focus-visible')) tick(); });
  show.addEventListener('focusout', function (e) { if (!show.contains(e.relatedTarget)) setTimeout(tick, 0); });
  document.addEventListener('visibilitychange', tick);
  reduce.addEventListener('change', function () { if (reduce.matches) { playing = false; tick(); } });
  tick();

  /* 작업 고르기 */
  var grid = $('#grid'), cards = {}, say = $('#filter-say');
  $$('.card', grid).forEach(function (c) { cards[c.dataset.id] = c; c.hidden = 'more' in c.dataset; });
  var sets = {
    all: ['sds', 'busan', 'hcard', 'cj', 'palace', 'kpbma', 'venti', 'kia'],
    record: ['busan', 'kpbma', 'kra', 'harvard'],
    marketing: ['sds', 'venti', 'cj', 'ninetree'],
    language: ['kia', 'genesis', 'hcard'],
    global: ['palace', 'ddp', 'sangsang']
  };
  $$('#filter button').forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      var set = sets[b.dataset.f];
      var rest = Object.keys(cards).filter(function (k) { return set.indexOf(k) < 0; });
      all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      set.concat(rest).forEach(function (k) {
        cards[k].hidden = set.indexOf(k) < 0;
        cards[k].classList.add('in');
        grid.appendChild(cards[k]);
      });
      grid.classList.toggle('is-three', set.length === 3);
      say.textContent = b.textContent + ' 작업 ' + set.length + '건';
    });
  });

  /* 떠 있는 메뉴 */
  var menu = $('#menu'), panel = $('#panel'), dock = $('#dock');
  function open(on, back) {
    panel.hidden = !on;
    menu.setAttribute('aria-expanded', String(on));
    menu.textContent = on ? 'Close' : 'Menu';
    root.classList.toggle('lock', on);
    if (on) panel.scrollTop = 0;
    else if (back) menu.focus();
  }
  menu.addEventListener('click', function () { open(panel.hidden); });
  dock.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') return open(false, true);
    if (e.key !== 'Tab') return;
    var f = $$('a,button', dock).filter(function (x) { return x.getClientRects().length; });
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || !dock.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !dock.contains(a))) { e.preventDefault(); first.focus(); }
  });

  /* 쪽 안의 연결은 부드럽게 옮겨 간다 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'), t = a && !a.classList.contains('skip') && $(a.getAttribute('href'));
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
    t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });

  /* 지금 보고 있는 구간 */
  var pill = $('.pill'), links = $$('.pill a[data-for]'), parts = $$('main > section');
  function here() {
    /* 좁은 화면: 첫 화면의 색인이 메뉴 자리를 지난 뒤에 메뉴가 나온다 */
    pill.classList.toggle('is-wait', panel.hidden && show.getBoundingClientRect().bottom > innerHeight - 96);
    var mid = innerHeight * 0.5, id = '';
    parts.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) id = s.classList.contains('intro') || s.id === 'about' ? 'top' : s.id;
    });
    links.forEach(function (a) {
      var on = a.dataset.for === id;
      a.classList.toggle('is-here', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var wait = false;
  addEventListener('scroll', function () {
    if (wait) return; wait = true;
    requestAnimationFrame(function () { wait = false; here(); });
  }, { passive: true });
  addEventListener('resize', here);
  here();

  /* 나타남: 처음 화면 아래에 있는 것만 */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.work__head, .card, .biz__top, .biz__fig, .biz__side, .jobs, .pics, .global__t, .years .h2, .clients .h2, table, .names, .half__t, .proof > div, .end .h2, .doors, .ask').forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rv'); io.observe(el); }
    });
  }
})();
