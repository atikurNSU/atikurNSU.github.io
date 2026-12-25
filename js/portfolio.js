/* Menu, laptop tabs, skills, resume and contact form. The words come from js/content.js. */
{
  const $ = id => document.getElementById(id), S = window.SITE, el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };

  /* menu on small screens, and the current section in the menu */
  const menu = $('menu'), nav = $('nav'), shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
  addEventListener('keydown', e => { if (e.key == 'Escape' && nav.classList.contains('open')) { shut(); menu.focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#top')) shut(); });
  const links = new Map([...nav.querySelectorAll('a')].map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) links.forEach((a, k) => k == (e.target.id || (e.target.className == 'edu' ? 'education' : '')) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main>section').forEach(s => spy.observe(s)); /* education sits inside About */ spy.observe(document.querySelector('.edu'));

  /* laptop screen */
  const dock = $('dock'), pane = $('pane'), boot = $('boot');
  const tabs = S.laptop.map((t, i) => { const b = el('button', { type: 'button', textContent: t.tab, id: 'tab' + i }); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'pane'); b.onclick = () => show(i); dock.append(b); return b; });
  const show = (i, focus) => {
    const t = S.laptop[i]; tabs.forEach((b, k) => { b.setAttribute('aria-selected', k == i); b.tabIndex = k == i ? 0 : -1; }); if (focus) tabs[i].focus(); pane.setAttribute('aria-labelledby', 'tab' + i);
    pane.innerHTML = `<h3>${t.title}</h3>${t.html}<p class="to"><a href="#${t.to}">${t.link}</a></p>`; pane.scrollTop = 0; pane.classList.remove('in'); void pane.offsetWidth; pane.classList.add('in');
  };
  dock.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); show((tabs.findIndex(b => b.tabIndex == 0) + n + tabs.length) % tabs.length, true); } });
  show(0);
  $('lap').addEventListener('boot', () => {
    if (Scenes.calm) return $('os').classList.add('on');
    const L = ['> npm run portfolio', 'loading projects ... ok', 'loading skills ... ok', 'ready']; let i = 0; const id = setInterval(() => { if (i < L.length) boot.append(el('p', { textContent: L[i++] })); else { clearInterval(id); $('os').classList.add('on'); } }, 170);
  }, { once: true });
  if (Scenes.calm) $('os').classList.add('on');

  /* skills */
  $('sk').innerHTML = S.skills.map(g => `<article><h3>${g.group}</h3><ul>${g.used.map(([n, w]) => `<li><b>${n}</b><span>${w}</span></li>`).join('')}</ul>${g.course.length ? `<p><i>Studied</i>${g.course.join(', ')}</p>` : ''}${g.next.length ? `<p class="next"><i>Learning next</i>${g.next.join(', ')}</p>` : ''}</article>`).join('');
  $('prof').innerHTML = S.profiles.filter(p => p.url).map(p => `<li><small>${p.name}</small><a href="${p.url}" target="_blank" rel="me noopener">${p.handle || p.name}</a></li>`).join('');

  /* resume: a normal download link, with the host's own save dialog where the page runs inside a viewer */
  const status = $('cvS'); let saver = null; window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => { });
  document.querySelectorAll('[data-resume]').forEach(a => a.addEventListener('click', async e => {
    if (!saver) { if (window.claude?.use) { e.preventDefault(); look(a); } return; }
    e.preventDefault();
    try { const r = await fetch(S.resume.file); if (!r.ok) throw r.status; await saver.save({ filename: S.resume.name, data: await r.blob() }); status.textContent = ''; }
    catch { status.textContent = 'The download did not start. You can still view the resume here.'; look(a); }
  }));
  const stage = $('stage'), look = from => { const box = el('div', { className: 'sheet', tabIndex: 0 }, el('img', { src: 'resume/resume.webp', width: 1405, height: 1987, alt: 'Resume of Md. Atikur Rahman Shafi, one page' })); $('stageT').textContent = 'Resume'; stage.append(box); stage.hidden = false; document.body.style.overflow = 'hidden'; $('quit').focus(); $('quit').addEventListener('click', () => { box.remove(); from.focus(); }, { once: true }); };
  $('cvOpen').onclick = $('cvOpen2').onclick = e => look(e.currentTarget);
  /* Tab stays inside the dialog, Escape closes it */
  stage.addEventListener('keydown', e => { if (e.key == 'Escape') $('quit').click(); if (e.key == 'Tab' && !stage.querySelector('iframe')) { const l = [$('quit'), stage.querySelector('.sheet')].filter(Boolean), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + 1) % l.length].focus(); } });

  /* contact form */
  const f = $('mail'), out = $('fR'), copy = $('fC'), born = Date.now(); let text = '';
  const bad = { fN: v => v.trim().length < 2 && 'Enter your name.', fE: v => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && 'Enter an email address like name@company.com.', fM: v => v.trim().length < 10 && 'Write at least a short sentence.' };
  const check = id => { const i = $(id), m = bad[id](i.value) || ''; let n = $(id + 'x'); if (!n) { n = el('span', { id: id + 'x', className: 'err' }); i.after(n); i.setAttribute('aria-describedby', n.id); } n.textContent = m; i.setAttribute('aria-invalid', !!m); return !m; };
  for (const id in bad) $(id).addEventListener('blur', () => { if ($(id).value) check(id); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); const wrong = Object.keys(bad).filter(id => !check(id)); if (wrong.length) { out.textContent = ''; return $(wrong[0]).focus(); }
    if ($('fW').value || Date.now() - born < 2500) { out.textContent = 'That was very quick. Please try once more.'; return; }
    const name = $('fN').value.trim(), mail = $('fE').value.trim(), msg = $('fM').value.trim(); text = `${msg}\n\n${name}\n${mail}`;
    if (S.formEndpoint) {
      const b = $('fS'); b.disabled = true; b.textContent = 'Sending'; out.textContent = '';
      try { const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name, email: mail, message: msg }) }); if (!r.ok) throw r.status; f.reset(); copy.hidden = true; out.textContent = 'Thank you. Your message was sent.'; }
      catch { out.textContent = `The message was not sent. Copy it and email ${S.email}.`; copy.hidden = false; }
      b.disabled = false; b.textContent = 'Send message'; return;
    }
    el('a', { href: `mailto:${S.email}?subject=${encodeURIComponent('Message from ' + name)}&body=${encodeURIComponent(text)}` }).click();
    out.textContent = `Your email app should open with the message ready. It is not sent until you press send there. If nothing opened, copy it and email ${S.email}.`; copy.hidden = false;
  });
  if (S.formEndpoint) $('fS').textContent = 'Send message';
  copy.onclick = async () => { try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy was blocked'; } setTimeout(() => copy.textContent = 'Copy the message', 1800); };
}
