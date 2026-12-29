(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 첫 화면: 세 장면을 7초마다 바꾼다 */
  var slides = $$('[data-slide]'), dots = $$('[data-go]'), pause = $('#pause'), stage = $('#stage');
  var now = 0, timer = null;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var playing = !reduce.matches;

  function show(n) {
    now = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('is-on', i === now); });
    dots.forEach(function (d, i) {
      d.classList.toggle('is-on', i === now);
      d.setAttribute('aria-pressed', String(i === now));
    });
  }
  function run() {
    clearInterval(timer);
    pause.textContent = playing ? '멈춤' : '재생';
    pause.setAttribute('aria-label', playing ? '장면 넘김 멈춤' : '장면 넘김 재생');
    if (playing && !document.hidden) timer = setInterval(function () { if (!held()) show(now + 1); }, 7000);
  }
  /* 키보드 초점이 장면 안에 있으면 넘기지 않고, 나가면 7초를 다시 센다 */
  function held() { return !!stage.querySelector(':focus-visible'); }
  stage.addEventListener('focusin', function () { if (held()) clearInterval(timer); });
  stage.addEventListener('focusout', function (e) { if (!stage.contains(e.relatedTarget)) run(); });
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.dataset.go); run(); }); });
  pause.addEventListener('click', function () { playing = !playing; run(); });
  document.addEventListener('visibilitychange', run);
  reduce.addEventListener('change', function () { if (reduce.matches) { playing = false; run(); } });
  run();

  /* 작업 고르기 */
  var grid = $('#grid'), cards = {}, say = $('#filter-say');
  $$('.card', grid).forEach(function (c) { cards[c.dataset.id] = c; c.hidden = 'more' in c.dataset; });
  document.documentElement.classList.add('ready');
  var sets = {
    all: ['taylor', 'sungsim', 'kia', 'ottogi', 'venti', 'hcard', 'palace'],
    record: ['kpbma', 'sungsim', 'ottogi'],
    marketing: ['taylor', 'venti', 'cj'],
    language: ['genesis', 'kia', 'hcard'],
    global: ['ddp', 'palace', 'sangsang']
  };
  $$('#filter button').forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      var set = sets[b.dataset.f];
      all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      Object.keys(cards).forEach(function (k) { cards[k].hidden = set.indexOf(k) < 0; });
      set.forEach(function (k) { grid.appendChild(cards[k]); });
      say.textContent = b.textContent + ' 작업 ' + set.length + '건';
    });
  });

  /* 떠 있는 메뉴 */
  var menu = $('#menu'), panel = $('#panel'), scrim = $('#scrim'), dock = $('#dock');
  function open(on, back) {
    panel.hidden = scrim.hidden = !on;
    menu.setAttribute('aria-expanded', String(on));
    $('#menu-t').textContent = on ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('lock', on);
    if (!on && back) menu.focus();
  }
  menu.addEventListener('click', function () { open(panel.hidden); });
  scrim.addEventListener('click', function () { open(false); });
  dock.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') return open(false, true);
    if (e.key !== 'Tab') return;
    var f = $$('a,button', dock).filter(function (x) { return x.offsetParent !== null; });
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || !dock.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !dock.contains(a))) { e.preventDefault(); first.focus(); }
  });

  /* 모바일에서는 묶음 이름만 한 줄씩, 누르면 펼친다 */
  var small = matchMedia('(max-width: 640px)');
  function groups() {
    $$('.grp', panel).forEach(function (g, i) {
      var h = $('h2', g), ul = $('ul', g), name = h.textContent;
      h.textContent = '';
      if (!small.matches) { h.textContent = name; ul.hidden = false; return; }
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = name;
      var set = function (on) { b.setAttribute('aria-expanded', String(on)); ul.hidden = !on; };
      set(i === 0);
      b.addEventListener('click', function () { set(ul.hidden); });
      h.appendChild(b);
    });
  }
  small.addEventListener('change', groups);
  groups();
})();
