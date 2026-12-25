{
const $ = id => document.getElementById(id);
const store = { get(k) { try { return +localStorage.getItem('shafi-' + k) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem('shafi-' + k, v); } catch { } } };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* hero lettering */
document.querySelector('.word').innerHTML = [...'Portfolio'].map((c, i) => `<span aria-hidden="true" data-c="${c}" style="--i:${i}">${c}</span>`).join('');
if (!still) { const end = 16, t0 = performance.now(); const tick = t => { const k = Math.min(1, Math.max(0, (t - t0 - 900) / 1100)); $('cnt').textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }

/* the dome over the hero flattens as it rises */
const work = $('tour');
const dome = () => { const y = work.getBoundingClientRect().top / innerHeight; work.style.setProperty('--r', still ? .4 : Math.min(1, Math.max(0, y * 1.25)).toFixed(3)); };
addEventListener('scroll', dome, { passive: true }); addEventListener('resize', dome); dome();

/* project cards */
const art = {};
art.rank = `<rect width="640" height="320" fill="#b98d42"/><rect x="70" y="30" width="500" height="50" rx="25" fill="#fbf6ea"/><circle cx="102" cy="53" r="10" fill="none" stroke="#211a10" stroke-width="4"/><path d="M110 61l9 9" stroke="#211a10" stroke-width="4" stroke-linecap="round"/><text x="134" y="62" font-size="20" fill="#1a150d">foods to lower blood sugar</text>${[[430, .96], [330, .81], [220, .54]].map(([w, v], i) => `<rect x="70" y="${100 + i * 70}" width="500" height="58" rx="6" fill="#211a10"/><rect x="90" y="${115 + i * 70}" width="${[240, 200, 260][i]}" height="10" rx="5" fill="#ecdcb8"/><rect x="90" y="${135 + i * 70}" width="${w * .8}" height="8" rx="4" fill="#e2c179"/><text x="550" y="${137 + i * 70}" text-anchor="end" font-size="25" font-weight="800" fill="#fbf6ea">${i + 1}</text>`).join('')}`;
const card = ({ pic, alt, live, name, tag, problem, does, points, mine, stack, repo }) => `<article>${pic.includes('.') ? `<img src="${pic}" width="1000" height="500" loading="lazy" alt="${alt}">` : `<svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" font-family="Jost,Arial,sans-serif" aria-hidden="true">${art[pic]}</svg>`}<div><span class="tag alt">${tag}</span><h3>${name}</h3><p><b>Problem.</b> ${problem}</p><p><b>Solution.</b> ${does}</p><ul>${points.map(p => `<li>${p}</li>`).join('')}</ul><p class="mine"><b>My part.</b> ${mine}</p><p class="stack">${stack}</p><p class="go">${live ? `<a class="btn dark" href="${live}" target="_blank" rel="noopener" aria-label="${name} live demo">Live demo</a>` : ''}<a class="btn ${live ? 'line' : 'dark'}" href="https://github.com/${repo}" target="_blank" rel="noopener" aria-label="${name} code on GitHub">View code</a></p></div></article>`;
$('git').innerHTML = [
  { pic: 'img/classsync.webp', alt: 'ClassSync schedule table listing course, section, instructor, room and timeslot', live: 'https://classsync-beta.vercel.app/', name: 'ClassSync', tag: 'Live, full-stack web app', repo: 'atikurNSU/ClassSync', stack: 'React, Express, MongoDB, Tailwind CSS',
    problem: 'A timetable with two classes in one room, or one instructor in two places, is only noticed when people turn up.', does: 'A timetable manager that checks every entry before saving it.',
    points: ['One conflict module runs on both create and update, for instructor clashes, room clashes and lab or theory room type.', 'All problems come back in one response, so the user fixes them together.', 'Still open: automated tests, sign-in, and the club-hour rule in the API.'], mine: 'I built all of it: the React pages, the conflict checks, the Express API and the MongoDB database.' },
  { pic: 'img/exam.webp', alt: 'A quiz page with a timer and the camera box, using sample questions', live: 'https://online-exam-proctoring-system-tau.vercel.app/', name: 'Online Exam Proctoring', tag: 'Live, full-stack web app', repo: 'atikurNSU/online-exam-proctoring-system', stack: 'React, Express, MongoDB, face-api.js',
    problem: 'In an online exam, nobody can see who is really sitting it.', does: 'An exam platform that checks identity while the exam is running.',
    points: ['Compares the live face with the registered one every 3 seconds.', 'Submits and flags the exam if the face does not match, no face is visible, or the student leaves the tab.', 'Stores numbers that describe the face, never a photo or video, and hashes passwords.'], mine: 'I built all of it: the React pages, the face check, the Express API and the MongoDB database.' },
  { pic: 'rank', name: 'Search Result Ranking', tag: 'Machine learning, team project', repo: 'adritobhuiyan-cse/Search-Result-Ranking-Optimization-Using-Learning-to-Rank-Techniques', stack: 'Python, pandas, scikit-learn, XGBoost',
    problem: 'Keyword matching alone often puts the best passage too far down the results.', does: 'A learning-to-rank pipeline on the MS MARCO dataset.',
    points: ['18 features per query and passage pair, including BM25 and TF-IDF similarity.', 'Training and test sets are split by query, so no query appears in both.', 'Measured with NDCG, MAP and MRR.'], mine: 'Text cleaning and missing-value handling for the full dataset.' }
].map(card).join('');
/* NSU ACM SC. To add a picture, put it in img/acm/ and add a row: file, width, height, caption, description. */
$('shots').innerHTML = [
  ['ic17.webp', 1500, 1000, 'Innovation Challenge Season 17, August 2025', 'Finalists, faculty and organisers gathered around the painted NSU plaza floor'],
  ['capstone-spring-2025.webp', 1500, 652, 'Innovation Challenge Season 16, Spring 2025', 'Finalists and visitors at the Innovation Challenge and ECE capstone showcase in the NSU plaza'],
  ['technovation-stage.webp', 1200, 521, 'Technovation 2.0 closing ceremony, November 2019', 'Prize winners standing on stage behind a flower-lined table'],
  ['technovation-robots.webp', 1200, 520, 'Robo soccer at Technovation 2.0, November 2019', 'Two wooden robots facing a tennis ball on a small green football pitch']
].map(([f, w, h, c, alt]) => `<figure data-hud="${c.split(',')[0].toLowerCase().replace(/[ .]+/g, '-')}" style="--r:${w / h}"><img src="img/acm/${f}" width="${w}" height="${h}" loading="lazy" alt="${alt}"><figcaption>${c}</figcaption></figure>`).join('');
hudAll($('shots'));
$('years').innerHTML = Object.entries({
  2026: [
    ['Cornell Tech AI & Society Masterclass', '30 Sep to 2 Oct', 'Taught by Professor Mor Naaman'],
    ['Innovation Challenge Season 20', '19 to 20 Aug', 'Capstone project showcase'],
    ['Web Development & Prompt Engineering', '15 Mar', 'Online workshop'],
    ['Computational Thinking and Problem Solving', '1 Mar', 'Seminar by Professor Valentina Dagienė']],
  2025: [
    ['Microsoft 365 Specialization', '26 to 28 Nov', 'Online workshop'],
    ['Innovation Challenge Season 17', 'August', 'Capstone project showcase'],
    ['HackNSU Season 5', '6 to 27 Feb', 'National-level hackathon']],
  2024: [
    ['Innovation Challenge Season 15', '2 Dec', 'Project competition'],
    ['DevOps: From Basics to Career Growth', '30 Sep', 'Workshop'],
    ['Innovation Challenge Season 14', '23 May', 'Project competition'],
    ['Short Course on Data Science', '17 to 21 Feb', 'Taught by Dr. Jennifer Widom']],
  2023: [
    ['DB Hackathon', '19 Oct', 'Database design challenge'],
    ['Innovation Challenge Season 13', '8 Jun', 'Project competition'],
    ['Intra NSU Programming Contest', '26 May', 'Coding contest']]
}).reverse().map(([y, l]) => `<section><h4>${y}</h4><ul>${l.map(([t, d, k]) => `<li><time>${d}</time><b>${t}</b><span>${k}</span></li>`).join('')}</ul></section>`).join('');

const repo = { uber: 'uber-clone', rental: 'rental-marketplace', safety: 'women-safety-app', students: 'student-management', restaurant: 'restaurant-management', travel: 'travel-app', air: 'air-ticket-management', advising: 'university-advising', mind: 'mental-health-app', cv: 'cv-review-system' };
const demo = ([id, t, d, s]) => `<article><img src="img/demo-${id}.webp" width="880" height="440" loading="lazy" alt="${t} demo screen"><div><h3>${t}</h3><p>${d}</p>${s ? `<p class="stack">${s}</p>` : ''}<button class="btn dark" data-demo="${id}" data-t="${t}" aria-label="Open the ${t} demo">Open demo</button><a class="src" href="https://github.com/atikurNSU/${repo[id]}" target="_blank" rel="noopener" aria-label="${t} code on GitHub">Code on GitHub</a></div></article>`;
$('cards').innerHTML = [
  ['uber', 'Uber Clone', 'Sign in, set a pick-up and drop-off, compare fares and follow the driver on a simulated map.', 'JavaScript, Node.js, SQLite'],
  ['rental', 'Rental Marketplace', 'Rent or lend clothes and everyday items, with search, date clashes, booking requests and listings.', 'JavaScript, Node.js, SQLite'],
  ['safety', 'Women Safety App', 'Hold for SOS, share a simulated location, set a check-in timer or trigger a fake call. The demo sends no real alert.', 'JavaScript, Node.js, SQLite']
].map(demo).join('');
$('course').innerHTML = [
  ['students', 'Student Management', 'Keep student records, enter marks and attendance, and see GPAs update at once.'],
  ['restaurant', 'Restaurant Management', 'Take table orders, send them to the kitchen, bill with VAT and track sales.'],
  ['travel', 'Travel App', 'Pick a place in Bangladesh and get a day plan, a cost estimate and a packing list.'],
  ['air', 'Air Ticket Management', 'Search flights, choose seats and get a boarding pass.'],
  ['advising', 'University Advising', 'Plan a semester with prerequisite, seat and clash checks.'],
  ['mind', 'Mental Health App', 'Mood log, breathing, grounding and a private journal.'],
  ['cv', 'CV Review System', 'Paste a CV and get a score, fixes and a job match.']
].map(demo).join('');

/* risk score from the paper: 0.7 x 100 x P(RF) + 0.3 x anomaly percentile */
const risk = () => {
  const p = +$('rP').value, a = +$('rA').value, s = Math.round(70 * p + .3 * a), i = s <= 30 ? 0 : s <= 60 ? 1 : s <= 85 ? 2 : 3;
  $('rS').textContent = s; $('rM').style.left = Math.min(99, Math.max(1, s)) + '%'; $('rPv').textContent = p.toFixed(2); $('rAv').textContent = a;
  $('rN').textContent = ['Low', 'Medium', 'High', 'Critical'][i]; $('rD').textContent = ['No action required', 'Monitor and review periodically', 'Immediate analyst review', 'Raise an alert and escalate'][i];
};
$('rP').oninput = $('rA').oninput = risk; risk();

/* UniLens film: our play button until it starts, then the browser's controls */
const film = $('story'), filmGo = $('storyGo'); film.controls = false;
filmGo.onclick = () => { film.controls = true; filmGo.hidden = true; film.focus({ preventScroll: true }); film.play().catch(() => { }); };
film.onended = () => { film.controls = false; filmGo.hidden = false; film.load(); };

/* cricket and the demos open over the page; closing removes the frame, which also stops the camera */
const stage = $('stage'); let from;
const open = (src, title, btn, allow = '') => { const f = document.createElement('iframe'); f.src = src; f.title = title; f.allow = allow; f.onload = () => f.focus(); from = btn; film.pause(); $('stageT').textContent = title; stage.append(f); stage.hidden = false; document.body.style.overflow = 'hidden'; $('quit').focus(); };
$('play').onclick = e => open('cricket/index.html', 'Motion-controlled 3D cricket', e.currentTarget, 'camera; fullscreen; autoplay');
document.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => open(`demos/${b.dataset.demo}.html`, b.dataset.t + ', interactive demo', b));
$('quit').onclick = () => { stage.querySelector('iframe')?.remove(); stage.hidden = true; document.body.style.overflow = ''; from?.focus(); };

/* snake */
{
  const c = $('sC'), x = c.getContext('2d'), N = 20, Q = 20, D = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  let s, dir, turns, food, pts, timer = 0; $('sB').textContent = store.get('snake');
  const put = () => { do food = [Math.random() * N | 0, Math.random() * N | 0]; while (s.some(p => p[0] == food[0] && p[1] == food[1])); };
  const reset = () => { s = [[9, 10], [8, 10], [7, 10], [6, 10]]; dir = D.r; turns = []; pts = 0; food = [14, 10]; };
  const draw = () => {
    x.fillStyle = '#0f0c08'; x.fillRect(0, 0, 400, 400); x.fillStyle = '#1f1810'; for (let i = 0; i < N; i++) for (let j = i % 2; j < N; j += 2) x.fillRect(i * Q, j * Q, Q, Q);
    x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(food[0] * Q + 10, food[1] * Q + 10, 7, 0, 7); x.fill();
    s.forEach((p, i) => { x.fillStyle = i ? (i % 2 ? '#b98d42' : '#c9a45c') : '#e2c179'; x.beginPath(); x.roundRect(p[0] * Q + 1, p[1] * Q + 1, Q - 2, Q - 2, 5); x.fill(); });
    const h = s[0]; x.fillStyle = '#1a150d'; for (const k of [-4, 4]) { x.beginPath(); x.arc(h[0] * Q + 10 + dir[0] * 4 + dir[1] * k, h[1] * Q + 10 + dir[1] * 4 + dir[0] * k, 2.4, 0, 7); x.fill(); }
  };
  const over = () => { clearTimeout(timer); timer = 0; if (pts > store.get('snake')) store.set('snake', pts); $('sB').textContent = Math.max(pts, store.get('snake')); $('sGo').textContent = 'Play again'; $('sGo').hidden = false; };
  const step = () => {
    if (turns.length) dir = turns.shift();
    const h = [s[0][0] + dir[0], s[0][1] + dir[1]], eat = h[0] == food[0] && h[1] == food[1];
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || (eat ? s : s.slice(0, -1)).some(p => p[0] == h[0] && p[1] == h[1])) return over();
    s.unshift(h); if (eat) { $('sS').textContent = ++pts; put(); } else s.pop();
    draw(); timer = setTimeout(step, Math.max(70, 150 - pts * 3));
  };
  const turn = k => { if (!timer) return; const last = turns.at(-1) || dir, n = D[k]; if (turns.length < 3 && last[0] + n[0] | last[1] + n[1] && last != n) turns.push(n); };
  $('sGo').onclick = () => { reset(); $('sS').textContent = 0; $('sGo').hidden = true; c.focus({ preventScroll: true }); draw(); clearTimeout(timer); timer = setTimeout(step, 350); };
  const keys = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' };
  addEventListener('keydown', e => { const k = keys[e.key]; if (k && timer && e.target.id != 'tI') { e.preventDefault(); turn(k); } });
  document.querySelectorAll('.pad button').forEach(b => b.onpointerdown = e => { e.preventDefault(); turn(b.dataset.d); });
  document.querySelectorAll('.pad button').forEach(b => b.onclick = e => { if (!e.detail) turn(b.dataset.d); });
  let a = null; c.onpointerdown = e => { a = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!a) return; const X = e.clientX - a[0], Y = e.clientY - a[1]; if (Math.max(Math.abs(X), Math.abs(Y)) < 24) return; turn(Math.abs(X) > Math.abs(Y) ? X > 0 ? 'r' : 'l' : Y > 0 ? 'd' : 'u'); a = [e.clientX, e.clientY]; };
  c.onpointerup = c.onpointercancel = () => a = null;
  reset(); draw();
}

/* typing test */
{
  const T = ['for (int i = 0; i < n; i++) sum += arr[i];', 'SELECT name, cgpa FROM students WHERE dept = \'CSE\';', 'public static void main(String[] args) {}', 'if (node == null) return new Node(value);', 'printf("Hello, Dhaka!\\n"); return 0;', 'git commit -m "Fix login bug" && git push', 'UPDATE rides SET status = \'done\' WHERE id = 42;', 'while (low <= high) mid = (low + high) / 2;'];
  const inp = $('tI'); let n = 0, t0 = 0, done = false, slips = 0, prev = '';
  const show = () => { const t = T[n], v = inp.value; $('tP').replaceChildren(...[...t].map((ch, i) => { const e = document.createElement('span'); e.textContent = ch; e.className = i < v.length ? v[i] == ch ? 'ok' : 'no' : i == v.length ? 'at' : ''; return e; })); };
  const fresh = () => { t0 = 0; done = false; slips = 0; prev = inp.value = ''; inp.readOnly = false; $('tR').textContent = 'The clock starts with your first key.'; show(); };
  $('tB').textContent = store.get('wpm');
  inp.oninput = () => {
    if (done) return; const t = T[n]; inp.value = inp.value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').slice(0, t.length); const v = inp.value; t0 ||= performance.now();
    if (v.length > prev.length) for (let i = prev.length; i < v.length; i++) if (v[i] != t[i]) slips++; prev = v; show();
    if (v == t) { done = true; inp.readOnly = true; const m = Math.max(.01, (performance.now() - t0) / 60000), w = Math.round(t.length / 5 / m), acc = Math.max(0, Math.round(100 * (1 - slips / t.length))); if (w > store.get('wpm')) store.set('wpm', w); $('tB').textContent = Math.max(w, store.get('wpm')); $('tR').textContent = `${w} words a minute, ${acc}% accurate. Press Enter for the next one.`; }
    else if (v.length == t.length) $('tR').textContent = 'Nearly. Fix the red characters to finish.';
  };
  inp.onpaste = e => e.preventDefault();
  inp.onkeydown = e => { if (e.key == 'Enter' && done) { n = (n + 1) % T.length; fresh(); } };
  $('tN').onclick = () => { n = (n + 1) % T.length; fresh(); inp.focus(); };
  show();
}

/* memory match */
{
  const W = ['Java', 'C', 'MySQL', 'Git', 'Linux', 'Python', 'Django', 'Firebase']; let open, moves, left, lock;
  const best = () => $('mB').textContent = store.get('mem') || 'none';
  const deal = () => {
    open = null; moves = 0; left = 8; lock = 0; $('mS').textContent = 0; $('mR').textContent = 'Find the eight pairs.';
    const d = [...W, ...W]; for (let i = 15; i; i--) { const j = Math.random() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; }
    $('mG').replaceChildren(...d.map((w, i) => { const b = document.createElement('button'); b.ariaLabel = `Card ${i + 1}, face down`; b.onclick = () => flip(b, w, i); return b; }));
  };
  const face = (b, w, i, up) => { b.textContent = up ? w : ''; b.classList.toggle('up', up); b.ariaLabel = `Card ${i + 1}, ${up ? w : 'face down'}`; };
  const flip = (b, w, i) => {
    if (lock || b.className) return; face(b, w, i, true);
    if (!open) { open = [b, w, i]; return; }
    const o = open; open = null; $('mS').textContent = ++moves;
    if (o[1] == w) { o[0].className = b.className = 'hit'; if (!--left) { const p = store.get('mem'); if (!p || moves < p) store.set('mem', moves); best(); $('mR').textContent = `All matched in ${moves} moves.`; } }
    else { const id = lock = setTimeout(() => { if (lock != id) return; face(...o, false); face(b, w, i, false); lock = 0; }, 750); }
  };
  $('mN').onclick = () => { clearTimeout(lock); deal(); }; best(); deal();
}

/* copy buttons */
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Select the text to copy'; } setTimeout(() => b.textContent = 'Copy', 1800); });
}

/* depth: pictures lean towards the pointer, the hero layers drift apart. Uses `rotate` and `translate` so the scroll animations keep `transform`. */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  document.querySelectorAll('.shots,.cards article,.hud .mon,.plan article,.reel').forEach(e => {
    e.classList.add('tilt');
    const max = e.offsetWidth > 520 ? 7 : 11;
    e.addEventListener('pointermove', v => {
      const r = e.getBoundingClientRect(), x = Math.max(-.5, Math.min(.5, (v.clientX - r.left) / r.width - .5)), y = Math.max(-.5, Math.min(.5, (v.clientY - r.top) / r.height - .5));
      e.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 2 * max}deg`; e.style.setProperty('--gx', x * 100 + 50 + '%'); e.style.setProperty('--gy', y * 100 + 50 + '%');
    });
    e.addEventListener('pointerleave', () => { e.style.rotate = ''; });
  });
  const hero = document.querySelector('.hero'), layers = [['.word', -16], ['.me', 10], ['.facts', 24], ['.does', 34], ['.intro', 26]].map(([q, k]) => [hero.querySelector(q), k]);
  hero.addEventListener('pointermove', v => { const x = v.clientX / innerWidth - .5, y = v.clientY / innerHeight - .5; for (const [e, k] of layers) e.style.translate = `${x * k}px ${y * k * .6}px`; });
}

/* the code that types itself behind every section */
{
  const $ = id => document.getElementById(id);
  const CODE = `def risk_score(p_fraud, anomaly_pct):
    score = 0.7 * 100 * p_fraud + 0.3 * anomaly_pct
    return round(score)

for session in audit_log.sessions():
    s = risk_score(model.predict(session), iso.rank(session))
    if s >= 85: alert(session.user, s, "critical")

SELECT u.name, COUNT(*) AS failed
FROM login_events e JOIN users u ON u.id = e.user_id
WHERE e.status = 'FAILED'
GROUP BY u.name HAVING COUNT(*) > 5;

public class Ride {
    private Driver driver;
    public void accept(Driver d) {
        this.driver = d;
        status = Status.ON_THE_WAY;
    }
}

$ nmap -sV localhost
PORT     STATE  SERVICE
22/tcp   open   ssh
443/tcp  open   https
3306/tcp closed mysql

while (!queue.isEmpty()) {
    Node n = queue.poll();
    for (Edge e : graph.get(n)) relax(n, e);
}

const hash = await crypto.subtle.digest("SHA-256", data);
console.log(toHex(hash));  // 9f86d081884c7d65...

class Facility(models.Model):
    name = models.CharField(max_length=120)
    verified = models.BooleanField(default=False)

$ git commit -m "verify facility before showing it"
$ python manage.py test
Ran 75 tests ... OK

if (swing.speed > 6 && ball.inZone(bat)) {
    shot = timing(ball, bat);
    scoreboard.add(shot.runs);
}
`.split('\n');
  const LH = 24, tint = { hero: ['#e2c179', .62], tour: ['#7fa8ee', .34], work: ['#e2c179', .52], ghub: ['#7fa8ee', .34], skillz: ['#7fa8ee', .34], exper: ['#7fa8ee', .34], resea: ['#7fa8ee', .34], resum: ['#7a5822', .3], games: ['#e2c179', .52], acm: ['#e2c179', .52], about: ['#7a5822', .42], contact: ['#e2c179', .52] };
  const seen = new Set(), cv = [];
  let W = 0, H = 0, rows = 0, cols = [], last = 0, on = !calm;
  for (const k in tint) {
    const box = document.createElement('div'), c = document.createElement('canvas'); box.className = 'fx'; box.ariaHidden = 'true'; box.append(c);
    document.querySelector('.' + k).prepend(box); const o = { c, g: c.getContext('2d'), k }; cv.push(o);
    new IntersectionObserver(([e]) => { e.isIntersecting ? seen.add(o) : seen.delete(o); if (e.isIntersecting) paint(o); }).observe(box);
  }
  const size = () => {
    const w = document.documentElement.clientWidth, h = innerHeight; if (w == W && h <= H) return;
    W = w; H = h; rows = Math.ceil(H / LH); const n = Math.max(1, Math.round(W / 460));
    cols = Array.from({ length: n }, (_, i) => { let at = Math.floor(i * CODE.length / n); const lines = Array.from({ length: rows - 1 }, () => CODE[at++ % CODE.length]); return { lines, at, n: 0, v: 1 + i % 2 }; });
    for (const o of cv) { o.c.width = W; o.c.height = H; } seen.forEach(paint);
  };
  const paint = ({ g, k }) => {
    const [ink, a] = tint[k], cw = W / cols.length; g.clearRect(0, 0, W, H); g.font = '500 16px "JetBrains Mono",Consolas,monospace'; g.fillStyle = ink;
    cols.forEach((c, i) => {
      const x = i * cw + 18; g.save(); g.beginPath(); g.rect(i * cw, 0, cw - 8, H); g.clip();
      c.lines.forEach((t, r) => { g.globalAlpha = a * (.35 + .65 * r / rows); g.fillText(t, x, (r + 1) * LH); });
      const t = CODE[c.at % CODE.length].slice(0, c.n), y = c.lines.length * LH + LH; g.globalAlpha = Math.min(1, a * 2.2); g.fillText(t, x, y - 4); g.fillRect(x + g.measureText(t).width + 2, y - 17, 9, 17); g.restore();
    });
  };
  const step = t => {
    if (on) requestAnimationFrame(step);
    if (t - last < 50 || document.hidden || !$('stage').hidden) return; last = t;
    for (const c of cols) { c.n += c.v; if (c.n > CODE[c.at % CODE.length].length + 3) { c.lines.push(CODE[c.at++ % CODE.length]); c.lines.shift(); c.n = 0; } }
    seen.forEach(paint);
  };
  addEventListener('resize', size); size(); document.fonts?.ready.then(() => seen.forEach(paint));
  const b = $('bgGo'), say = () => { b.textContent = on ? 'Pause the animations' : 'Play the animations'; };
  b.onclick = () => { on = !on; say(); Scenes.pause(!on); document.documentElement.classList.toggle('still', !on); document.dispatchEvent(new Event('motion')); if (on) requestAnimationFrame(step); }; say(); if (on) requestAnimationFrame(step);

  /* headings decode as they arrive */
  if (!calm) document.querySelectorAll('section>.wrap>h2').forEach(h => new IntersectionObserver(([e], ob) => {
    if (!e.isIntersecting) return; ob.disconnect(); const full = h.textContent; let n = 0; h.style.height = h.offsetHeight + 'px'; h.setAttribute('aria-label', full);
    const id = setInterval(() => { n += .6; h.textContent = [...full].map((c, i) => i < n || c == ' ' ? c : '01<>/{}#$'[Math.random() * 9 | 0]).join(''); if (n >= full.length) { clearInterval(id); h.textContent = full; h.style.height = ''; } }, 32);
  }, { threshold: .6 }).observe(h));
}
