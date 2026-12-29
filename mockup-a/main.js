(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 첫 화면: 진행 막대가 끝나면(5.3초) 다음 장으로 */
  const hero = $('.hero');
  const slides = $$('.slide', hero);
  const dots = $$('.ctrl li', hero);
  const pause = $('.pause', hero);
  let now = 0;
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
  };
  show(0);
  $('.prev', hero).addEventListener('click', () => show(now - 1));
  $('.next', hero).addEventListener('click', () => show(now + 1));
  dots.forEach((d, i) => {
    $('button', d).addEventListener('click', () => show(i));
    $('em', d).addEventListener('animationend', () => show(now + 1));
  });
  pause.addEventListener('click', () => {
    const off = hero.classList.toggle('paused');
    pause.setAttribute('aria-label', off ? '자동 넘김 다시 시작' : '자동 넘김 멈춤');
  });
  /* 키보드 초점이 첫 화면 안에 있는 동안은 넘기지 않는다(멈춤 단추 상태와 따로 둔다) */
  const hold = (e) => {
    if (e.target.closest('.slide') || e.target.matches(':focus-visible')) hero.classList.add('held');
  };
  hero.addEventListener('focusin', hold);
  hero.addEventListener('keydown', () => hero.classList.add('held'));
  hero.addEventListener('focusout', () => {
    if (!hero.contains(document.activeElement)) hero.classList.remove('held');
  });
  let x0 = null;
  hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(now + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* WORK: 사업별로 보기 */
  const grid = $('.grid');
  const cards = $$('li', grid);
  const btns = $$('.filter button');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    const f = b.dataset.f;
    const list = cards.filter((c) => {
      c.hidden = f !== 'all' && c.dataset.c !== f;
      c.classList.remove('wide');
      return !c.hidden;
    });
    grid.dataset.n = list.length;
    if (list.length !== 2 && list.length !== 4) list[0].classList.add('wide');
    $('#work-status').textContent = `${b.textContent} 작업 ${list.length}건`;
  }));

  /* 메뉴 줄: 내리면 숨고 올리면 나온다 */
  const bar = $('.bar');
  const family = $('.family');
  const mbtn = $('.menu-btn');
  const mmenu = $('#mmenu');
  let y0 = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - y0) < 6) return;
    if (mmenu.hidden) bar.classList.toggle('up', y > y0 && y > 120);
    if (y > y0) family.open = false;
    y0 = y;
  }, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('up'));

  /* FAMILY SITE 목록 */
  document.addEventListener('click', (e) => {
    if (family.open && !family.contains(e.target)) family.open = false;
  });

  /* 모바일 메뉴 */
  const behind = [$('main'), $('.foot')];
  const menu = (open) => {
    mmenu.hidden = !open;
    mbtn.setAttribute('aria-expanded', String(open));
    mbtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.documentElement.classList.toggle('menu-on', open);
    behind.forEach((el) => { el.inert = open; });
  };
  mbtn.addEventListener('click', () => menu(mmenu.hidden));
  $$('nav a', mmenu).forEach((a) => a.addEventListener('click', () => menu(false)));
  matchMedia('(min-width:1001px)').addEventListener('change', (e) => { if (e.matches) menu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (family.open) { family.open = false; $('summary', family).focus(); }
    if (!mmenu.hidden) { menu(false); mbtn.focus(); }
  });
})();
