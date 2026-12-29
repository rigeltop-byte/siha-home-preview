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
