// 메뉴 줄: 스크롤하면 흰 바탕과 아래 선을 넣는다
const bar = document.querySelector('.bar');
const stick = () => bar.classList.toggle('stuck', scrollY > 0);
addEventListener('scroll', stick, { passive: true });
stick();

// 펼침 메뉴: details라서 스크립트 없이도 열린다. 여기서는 닫는 방법만 더한다
const drops = [...document.querySelectorAll('.drop')];
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  drops.filter(d => d.open).forEach(d => { d.open = false; d.querySelector('summary').focus(); });
});
addEventListener('click', e => {
  drops.forEach(d => { if (d.open && (!d.contains(e.target) || e.target.closest('a'))) d.open = false; });
});
drops.forEach(d => d.addEventListener('focusout', e => {
  if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false;
}));

// 마지막 안내: 올리거나 초점이 간 줄의 사업부 사진을 왼쪽 틀에 보인다
const shots = document.querySelectorAll('.frame figure');
document.querySelectorAll('.contact .row').forEach((row, i) => {
  const show = () => shots.forEach((f, n) => f.classList.toggle('on', n === i));
  row.addEventListener('mouseenter', show);
  row.addEventListener('focus', show);
});

// 화면 아래쪽 묶음만 감춰 두었다가 들어올 때 한 번 올린다. 스크립트가 없으면 처음부터 보인다
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting && x.boundingClientRect.top > 0) return;
    x.target.classList.remove('wait');
    io.unobserve(x.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('wait');
    io.observe(el);
  });
  addEventListener('beforeprint', () => document.querySelectorAll('.wait').forEach(el => el.classList.remove('wait')));
}
