(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOLD = 6000;

  /* 첫 화면: 6초 막대가 다 차면 다음 장으로. 막대와 사진 확대를 같은 시간으로 움직인다 */
  const hero = $('.hero');
  const slides = $$('.slide', hero);
  const dots = $$('.index li', hero);
  const pause = $('.pause', hero);
  let now = 0;
  let paused = false;
  let held = false;
  let bar = null;
  let zooms = [];
  const sync = () => {
    const stop = paused || held;
    [bar, ...zooms].forEach((a) => {
      if (!a || a.playState === 'finished') return;
      if (stop) a.pause(); else a.play();
    });
  };
  const show = (n) => {
    now = (n + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.classList.toggle('on', i === now);
      s.inert = i !== now;
    });
    dots.forEach((d, i) => {
      d.classList.toggle('on', i === now);
      const b = $('button', d);
      if (i === now) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    const line = $('.line em', dots[now]);
    if (bar) { bar.onfinish = null; bar.cancel(); }
    if (still) {
      dots.forEach((d, i) => { $('.line em', d).style.transform = i === now ? 'none' : ''; });
      return;
    }
    bar = line.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: HOLD, fill: 'forwards' });
    bar.onfinish = () => show(now + 1);
    zooms = $$('.full', slides[now])
      .map((e) => e.animate([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: HOLD }));
    sync();
  };
  show(0);
  dots.forEach((d, i) => $('button', d).addEventListener('click', () => show(i)));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'PLAY' : 'PAUSE';
    pause.setAttribute('aria-label', paused ? '자동 넘김 다시 시작' : '자동 넘김 멈춤');
    sync();
  });
  /* 키보드 초점이 첫 화면 안에 있는 동안은 넘기지 않는다 */
  hero.addEventListener('focusin', (e) => {
    if (e.target.matches(':focus-visible')) { held = true; sync(); }
  });
  hero.addEventListener('focusout', (e) => {
    if (!hero.contains(e.relatedTarget)) { held = false; sync(); }
  });
  let x0 = null;
  hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(now + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* 회사 문장: 화면 가운데를 지나는 동안 낱말이 앞에서부터 밝아진다. 한 번 밝아진 낱말은 그대로 둔다 */
  const h1 = $('h1');
  let words = [];
  let lit = 0;
  if (!still) {
    const list = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    words = list.map((w, i) => {
      const s = document.createElement('span');
      s.textContent = w;
      if (i) h1.append(list[i - 1] === '브랜드' ? '\u00a0' : ' '); /* '브랜드 언어를'은 줄이 갈리지 않게 */
      h1.append(s);
      return s;
    });
    h1.classList.add('dimmed');
  }
  const light = () => {
    if (lit >= words.length) return;
    const r = h1.getBoundingClientRect();
    const from = innerHeight * 0.78;
    const to = innerHeight * 0.5 - r.height * 0.5;
    const p = Math.min(1, Math.max(0, (from - r.top) / (from - to)));
    const n = Math.ceil(p * words.length);
    for (; lit < n; lit += 1) words[lit].classList.add('lit');
  };

  /* 머리줄: 첫 화면을 지나면 바탕이 생긴다 */
  const top = $('.bar');
  const family = $('.family');
  const onScroll = () => {
    /* 첫 화면 아래의 색인 줄이 머리줄 밑으로 지나가기 전에 머리줄에 바탕을 깐다 */
    const past = scrollY > hero.offsetHeight - top.offsetHeight - 120;
    top.classList.toggle('solid', past);
    top.classList.toggle('moved', !past && scrollY > 24);
    /* 쪽 끝에 닿으면 아래 8% 안에 걸린 묶음도 모두 보인다 */
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) $$('.rv').forEach((el) => el.classList.add('in'));
    light();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* 나타남 */
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.head, .intro > *, .grid li, .row, .blk, .nums, .awards > *, .contact > *').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('rv');
      io.observe(el);
    });
  }

  /* WORK: 사업별로 보기 */
  const grid = $('.grid');
  const cards = $$('li', grid);
  const btns = $$('.filter button');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    const f = b.dataset.f;
    cards.forEach((c) => {
      c.hidden = f !== 'all' && c.dataset.c !== f;
      c.classList.add('in');
    });
    const seen = cards.filter((c) => !c.hidden);
    const n = seen.length;
    const even = f !== 'all';
    /* 셋씩 놓고 남는 수에 맞춰 끝의 둘이나 넷을 반 칸으로 둔다. 두 칸 화면에서 홀수면 첫 카드를 가로로 채운다 */
    const halves = [0, 4, 2][n % 3];
    grid.classList.toggle('even', even);
    grid.classList.toggle('one', even && n === 1);
    cards.forEach((c) => c.classList.remove('half', 'first'));
    if (even) {
      if (halves) seen.slice(-halves).forEach((c) => c.classList.add('half'));
      if (n % 2) seen[0].classList.add('first');
    }
    $('.cnt').textContent = `(${String(n).padStart(2, '0')})`;
    $('#work-status').textContent = `${b.textContent} 작업 ${n}건`;
  }));

  /* FAMILY SITE 목록 */
  document.addEventListener('click', (e) => {
    if (family.open && !family.contains(e.target)) family.open = false;
  });
  family.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !family.contains(e.relatedTarget)) family.open = false;
  });

  /* 좁은 화면 메뉴 */
  const mbtn = $('.menu-btn');
  const mmenu = $('#mmenu');
  const behind = [$('main'), $('.foot')];
  const menu = (open) => {
    mmenu.hidden = !open;
    mbtn.textContent = open ? 'CLOSE' : 'MENU';
    mbtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-on', open);
    behind.forEach((el) => { el.inert = open; });
  };
  mbtn.addEventListener('click', () => menu(mmenu.hidden));
  $$('nav a', mmenu).forEach((a) => a.addEventListener('click', () => menu(false)));
  $('.bar .logo').addEventListener('click', () => { if (!mmenu.hidden) menu(false); });
  matchMedia('(min-width: 769px)').addEventListener('change', (e) => { if (e.matches) menu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (family.open) { family.open = false; $('summary', family).focus(); }
    if (!mmenu.hidden) { menu(false); mbtn.focus(); }
  });
})();
