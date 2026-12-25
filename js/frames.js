/* 3D monitor frames. Any <figure data-hud="name on the top bar"> gets one around its picture; data-live adds the LIVE light. */
window.hudAll = root => root.querySelectorAll('figure[data-hud]:not(.hud)').forEach(f => {
  const mon = document.createElement('div'), pic = f.querySelector('img,video'), scr = document.createElement('div'); mon.className = 'mon'; scr.className = 'scr';
  mon.innerHTML = '<i class="bk"></i><i class="ed l"></i><i class="ed r"></i><i class="ed t"></i><i class="ed b"></i><p class="hb"><i></i><i></i><i></i><span></span></p>';
  mon.querySelector('span').textContent = f.dataset.hud; if ('live' in f.dataset) mon.querySelector('p').insertAdjacentHTML('beforeend', '<b class="lvb">LIVE</b>');
  pic.before(mon); scr.append(pic); scr.insertAdjacentHTML('beforeend', '<i class="scan"></i>'); mon.append(scr); mon.insertAdjacentHTML('beforeend', '<i class="led"></i><i class="cor"></i>'); mon.insertAdjacentHTML('afterend', '<i class="base"></i>');
  f.classList.add('hud');
});
hudAll(document);

/* short silent clips play only while they are on screen, and never when motion is off */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clips = [...document.querySelectorAll('video[data-auto]')], go = v => v._on && !document.documentElement.classList.contains('still') ? v.play().catch(() => { }) : v.pause();
  if (!calm) { const io = new IntersectionObserver(l => l.forEach(e => { e.target._on = e.isIntersecting; go(e.target); }), { threshold: .25 }); clips.forEach(v => io.observe(v)); document.addEventListener('motion', () => clips.forEach(go)); }
}
