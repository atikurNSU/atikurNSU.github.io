/* The app from the project, with its colours changed to match this site. */
const SAMPLE = `Nadia Rahman
nadia.rahman@example.com | 01555-000199 | Dhaka

Summary
Hardworking computer science student who was responsible for various projects.

Education
BSc in Computer Science, 2022 - 2026, CGPA 3.6

Experience
Teaching Assistant, 2025
- Helped with lab classes
- Graded 120 assignments each semester

Projects
Library App
- Built a Java and MySQL system that cut book search time by 40%
- Worked on the login page

Skills
Java, MySQL, Git, HTML, teamwork`;
const JOB = 'Junior software engineer. You will build REST APIs in Java and Spring, write SQL queries, use Git and Docker, and write unit tests in an agile team.';
const VERB = 'built,led,designed,created,developed,launched,improved,reduced,cut,increased,automated,organised,organized,managed,wrote,tested,deployed,analysed,analyzed,implemented,graded,taught,delivered,coordinated,won,trained,solved,migrated,optimised,optimized,presented,researched'.split(',');
const WEAK = ['responsible for', 'helped with', 'worked on', 'various', 'hardworking', 'hard working', 'team player', 'duties included', 'passionate', 'familiar with', 'go-getter'];
const SKILL = 'java,python,javascript,typescript,c++,c#,php,sql,mysql,postgresql,oracle,mongodb,firebase,react,angular,vue,node,express,django,flask,spring,rest,api,apis,git,github,docker,kubernetes,aws,azure,linux,html,css,android,kotlin,flutter,unit tests,testing,agile,scrum,machine learning,excel,figma,communication,leadership,teamwork'.split(',');
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), has = (t, w) => new RegExp(`(^|[^a-z0-9+#])${rx(w)}(?![a-z0-9+#])`, 'i').test(t);
const review = (t, job) => {
  const fix = [], words = (t.match(/[^\s]+/g) || []).length, bl = t.split('\n').filter(l => /^\s*[-•*]/.test(l)), low = t.toLowerCase();
  const sec = [['Education', /^\s*education/im], ['Experience', /^\s*(work |professional )?experience/im], ['Projects', /^\s*(featured |academic )?projects?/im], ['Skills', /^\s*(technical )?skills?/im]], miss = sec.filter(s => !s[1].test(t)).map(s => s[0]);
  const con = [['an email address', /\S+@\S+\.\S+/], ['a phone number', /(?:\d[ \t().-]*){10,}/], ['a LinkedIn or GitHub link', /linkedin|github/i]], cm = con.filter(c => !c[1].test(t)).map(c => c[0]);
  const vb = bl.filter(l => VERB.includes((l.match(/[a-z]+/i) || [''])[0].toLowerCase())).length, nm = bl.filter(l => /\d/.test(l)).length, wk = WEAK.filter(w => low.includes(w));
  const want = SKILL.filter(k => has(job, k)), got = want.filter(k => has(t, k) || (k == 'sql' && /sql/i.test(t)));
  if (cm.length) fix.push(['Add ' + cm.join(' and '), 'Recruiters look for this at the top of the page.']);
  if (miss.length) fix.push([`Add a section for ${miss.join(', ')}`, 'Use a plain heading on its own line.']);
  if (!bl.length) fix.push(['Use bullet points', 'Start each achievement on its own line with a dash.']);
  else { if (vb < bl.length) fix.push([`Start ${bl.length - vb} more bullet${bl.length - vb > 1 ? 's' : ''} with an action verb`, 'For example: built, tested, led, improved.']); if (nm / bl.length < .6) fix.push(['Add numbers to your results', `${nm} of ${bl.length} bullets have one. How many users, hours or percent?`]); }
  if (wk.length) fix.push([`Replace weak phrases: ${wk.join(', ')}`, 'Say what you did and what changed because of it.']);
  if (words < 150) fix.push(['Say more about your work', `The CV has ${words} words. One page is usually 300 to 600.`]); else if (words > 800) fix.push(['Shorten it', `${words} words is long for an early-career CV.`]);
  if (want.length > got.length) fix.push([`The job also asks for ${want.filter(k => !got.includes(k)).join(', ')}`, 'Add these only if you have really used them.']);
  const p = [['Contact details', 15, (3 - cm.length) / 3], ['Sections', 20, (4 - miss.length) / 4], ['Action verbs', 15, bl.length ? vb / bl.length : 0], ['Measured results', 15, bl.length ? Math.min(1, nm / bl.length / .6) : 0], ['Clear wording', 10, Math.max(0, 1 - wk.length / 4)], ['Length', 10, words < 150 ? words / 150 : words > 800 ? .5 : 1], ['Match to the job', 15, want.length ? got.length / want.length : 0]].filter(x => want.length || x[0] != 'Match to the job');
  return { p, fix, words, want, got, score: Math.round(p.reduce((s, x) => s + x[1] * x[2], 0) / p.reduce((s, x) => s + x[1], 0) * 100) };
};
const paint = t => { const r = new RegExp(`(${WEAK.map(rx).join('|')})|\\b(${VERB.join('|')})\\b|(\\d[\\d,.]*%?)`, 'gi'); let o = '', i = 0; for (const m of t.matchAll(r)) { o += esc(t.slice(i, m.index)) + `<mark class="${m[1] ? 'w' : m[2] ? 'g' : 'n'}">${esc(m[0])}</mark>`; i = m.index + m[0].length; } return o + esc(t.slice(i)); };
const result = () => { const r = review(S.cv, S.job); return `<div class="card stack"><div class="sc"><b>${r.score}</b><div><h2>${r.score >= 80 ? 'Strong CV' : r.score >= 60 ? 'Good start' : 'Needs work'}</h2><p class="dim">out of 100, ${r.words} words</p></div></div><div>${r.p.map(([k, w, v]) => `<div class="pt"><span>${k}</span><i><b style="width:${v * 100}%"></b></i><span>${Math.round(w * v)} / ${w}</span></div>`).join('')}</div></div><div class="card"><h2>What to fix first</h2><ol class="fx">${r.fix.map(f => `<li><b>${esc(f[0])}</b><br>${esc(f[1])}</li>`).join('') || '<li>Nothing obvious. Ask a friend to read it too.</li>'}</ol></div>${r.want.length ? `<div class="card stack"><h2>Skills in the job advert</h2><div class="row">${r.want.map(k => `<span class="pill ${r.got.includes(k) ? 'g' : 'd'}">${r.got.includes(k) ? 'Found' : 'Missing'}: ${k}</span>`).join('')}</div></div>` : ''}`; };
document.addEventListener('input', e => { const k = e.target.dataset.w; if (k) { S[k] = e.target.value; save(); $('#res').innerHTML = result(); } });
document.addEventListener('change', async e => { if (e.target.id != 'fi' || !e.target.files[0]) return; const f = e.target.files[0]; if (!/\.(txt|md)$/i.test(f.name) || f.size > 2e5) return toast('Choose a .txt file, or paste the text'); S.cv = await f.text(); done('File loaded'); });
acts.clear = () => { S.cv = ''; done(); }; acts.sample = () => { S.cv = SAMPLE; S.job = JOB; done('Sample CV loaded'); };
acts.keep = () => { S.old.unshift({ id: uid(), d: iso(), at: clock(), s: review(S.cv, S.job).score, t: S.cv }); S.old = S.old.slice(0, 12); done('Version saved'); }; acts.load = v => { S.cv = S.old.find(o => o.id == v).t; save(); go('rev'); toast('Version restored'); };
start({
  key: 'cv', name: 'CV Check', note: 'The review is rule-based. Your CV stays on this computer.',
  seed: () => ({ cv: SAMPLE, job: JOB, old: [] }),
  tabs: {
    rev: ['Review', () => `<h1>Paste your CV, see what to fix</h1><div class="two"><div class="card stack"><label>Your CV<textarea id="cv" data-w="cv" rows="19" spellcheck="false">${esc(S.cv)}</textarea></label><div class="row"><button class="b s" data-a="keep">Save this version</button><button class="b s o" data-a="clear">Clear</button><button class="b s o" data-a="sample">Load sample</button></div><label>Or open a .txt file<input type="file" id="fi" accept=".txt,.md"></label><label>Job advert, to compare skills<textarea id="jb" data-w="job" rows="4">${esc(S.job)}</textarea></label></div><div class="stack" id="res" style="gap:16px">${result()}</div></div>`],
    see: ['Marked-up CV', () => `<h1>Your CV, marked up</h1><p class="row"><span><mark class="g">Action verb</mark></span><span><mark class="n">Number</mark></span><span><mark class="w">Weak phrase</mark></span></p><div class="card ex">${S.cv.trim() ? paint(S.cv) : 'Paste a CV in Review first.'}</div>`],
    old: ['Versions', () => `<h1>Saved versions</h1>${S.old.map((o, i) => `<div class="card row x"><div><h3>Score ${o.s}${S.old[i + 1] ? ` (${o.s - S.old[i + 1].s >= 0 ? '+' : ''}${o.s - S.old[i + 1].s} since the last)` : ''}</h3><p class="dim">${nice(o.d)}, ${o.at}</p></div><button class="b s o" data-a="load" data-v="${o.id}">Restore</button></div>`).join('') || '<p class="card none">Save a version in Review to track your score.</p>'}`]
  }
});
