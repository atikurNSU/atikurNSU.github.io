/* The app from the project, with its colours changed to match this site. */
const X = [70, 200, 330, 460, 590, 720], Y = [70, 180, 290, 400, 510];
const P = { 'University Gate': [1, 1], 'Central Station': [3, 2], 'Lake Park': [0, 3], 'City Hospital': [4, 0], 'Airport': [5, 1], 'Market Square': [2, 4], 'Cricket Stadium': [5, 4], 'Tech Hub': [4, 3] };
const pt = n => [X[P[n][0]], Y[P[n][1]]];
const veh = c => `<svg viewBox="0 0 62 32" aria-hidden="true">${c}</svg>`;
const R = {
  Bike: { base: 25, km: 12, eta: 3, seats: 1, art: veh('<circle cx="16" cy="23" r="7" fill="none" stroke="#1a150d" stroke-width="3"/><circle cx="46" cy="23" r="7" fill="none" stroke="#1a150d" stroke-width="3"/><path d="M16 23l9-11h13l8 11M38 12l-2-6h6" fill="none" stroke="#a87a2c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>') },
  Car: { base: 60, km: 28, eta: 5, seats: 4, art: veh('<path d="M4 22v-6l10-2 8-8h18l10 8 8 2v6z" fill="#a87a2c"/><path d="M19 14l6-5h7v5zM35 9h5l6 5H35z" fill="#f0e2c0"/><circle cx="17" cy="23" r="6" fill="#1a150d"/><circle cx="46" cy="23" r="6" fill="#1a150d"/>') },
  XL: { base: 90, km: 40, eta: 7, seats: 6, art: veh('<path d="M4 23V5h38l14 9 3 2v7z" fill="#1a150d"/><path d="M9 9h9v6H9zM21 9h9v6h-9zM33 9h8l8 6H33z" fill="#f0e2c0"/><circle cx="17" cy="24" r="6" fill="#a87a2c"/><circle cx="46" cy="24" r="6" fill="#a87a2c"/>') }
};
const DR = ['Karim, 4.9 rating', 'Nasrin, 4.8 rating', 'Jamal, 4.7 rating', 'Tania, 5.0 rating'];
let T = null, raf = 0;                                   // the trip in progress
const way = (a, b) => [a, [b[0], a[1]], b].filter((p, i, l) => !i || p[0] != l[i - 1][0] || p[1] != l[i - 1][1]);
const len = w => w.slice(1).reduce((s, p, i) => s + Math.abs(p[0] - w[i][0]) + Math.abs(p[1] - w[i][1]), 0);
const km = () => len(way(pt(S.from), pt(S.to))) / 65;
const fare = k => R[k].base + R[k].km * km();
const along = (w, d) => { for (let i = 1; i < w.length; i++) { const l = Math.abs(w[i][0] - w[i - 1][0]) + Math.abs(w[i][1] - w[i - 1][1]); if (d <= l) return [w[i - 1][0] + (w[i][0] - w[i - 1][0]) * d / l, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * d / l]; d -= l; } return w.at(-1); };
const line = w => 'M' + w.map(p => p.join(' ')).join('L');
const map = () => {
  const road = X.map(x => `M${x} -700V1300`).join('') + Y.map(y => `M-900 ${y}H1700`).join('');
  return `<svg viewBox="-45 0 880 580" role="group" aria-label="Sample city map. Choose a place to set it.">
  <rect x="-900" y="-700" width="2600" height="2000" fill="#dacba8"/><path d="M-900 415H56V1300H-900z" fill="#b9cfd2"/><path d="M84 304H186V386H84zM474 194H576V276H474z" fill="#c3cfa4"/>
  <path d="${road}" stroke="#fff" stroke-width="22" fill="none"/><path d="${road}" stroke="#e9dfc8" stroke-width="2" stroke-dasharray="9 11" fill="none"/>
  <path d="${line(way(pt(S.from), pt(S.to)))}" stroke="#a87a2c" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  ${Object.keys(P).map(n => { const [x, y] = pt(n), on = n == S.from ? '#0b7a4b' : n == S.to ? '#c02639' : '#1a150d'; return `<g class="pl" data-a="pin" data-v="${n}" role="button" tabindex="0" aria-label="${n}"><circle cx="${x}" cy="${y}" r="${n == S.from || n == S.to ? 13 : 8}" fill="${on}" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y - 21}" text-anchor="middle">${n}</text></g>`; }).join('')}
  <g id="cab" ${T?.pos ? '' : 'hidden'}><circle r="19" fill="#1a150d"/><path d="M-9 5v-6l4-6H5l4 6v6z" fill="#fff"/></g></svg>`;
};
const book = () => T ? trip() : `<h1>Where to, ${esc(S.user)}?</h1>
  <div class="stack"><label>Pick-up<select id="fr" data-c="from">${opts(Object.keys(P), S.from)}</select></label><label>Drop-off<select id="to" data-c="to">${opts(Object.keys(P), S.to)}</select></label></div>
  <p class="dim sm">Tap the map to change the drop-off. Trip length ${km().toFixed(1)} km.</p>
  <div class="stack">${Object.entries(R).map(([k, v]) => `<button class="car" data-a="kind" data-v="${k}" aria-pressed="${S.kind == k}">${v.art}<span><b>${k}</b><br><span class="dim sm">${v.eta} min away, ${v.seats} ${v.seats > 1 ? 'seats' : 'seat'}</span></span><b>${tk(fare(k))}</b></button>`).join('')}</div>
  <button class="b" data-a="book">Request ${S.kind}, ${tk(fare(S.kind))}</button>`;
const trip = () => T.at == 'done' ? `<h1>You've arrived</h1><p>${esc(T.to)}, ${T.km.toFixed(1)} km with ${T.driver.split(',')[0]}</p><p class="big">${tk(T.fare)}</p><p><b>Rate your driver</b></p><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-v="${n}" aria-label="${n} stars" class="${n <= (T.r || 0) ? 'on' : ''}">&#9733;</button>`).join('')}</div><button class="b" data-a="finish">Done</button>`
  : `<h1>${{ find: 'Finding a driver', come: 'Driver on the way', ride: 'On your trip' }[T.at]}</h1><p id="st" class="dim" role="status">${T.at == 'find' ? 'Checking drivers near you' : T.at == 'come' ? 'Meet at ' + esc(T.from) : 'Heading to ' + esc(T.to)}</p><div class="prog"><i id="pr"></i></div>${T.at == 'find' ? '' : `<div class="car">${R[T.kind].art}<span><b>${T.driver}</b><br><span class="dim sm">Dhaka Metro ${T.plate}</span></span></div>`}<div class="row x"><span>${esc(T.from)} to ${esc(T.to)}</span><b>${tk(T.fare)}</b></div>${T.at == 'ride' ? '' : '<button class="b o" data-a="cancel">Cancel ride</button>'}`;
const run = (at, w, next) => { T.at = at; draw(); const t0 = performance.now(), L = len(w) || 1, dur = Math.min(9000, 1200 + L * 9); const f = t => { if (!T || T.at != at) return; const k = Math.min(1, (t - t0) / dur), p = T.pos = along(w, L * k); const c = $('#cab'); if (c) { c.removeAttribute('hidden'); c.setAttribute('transform', `translate(${p})`); } if ($('#pr')) $('#pr').style.width = k * 100 + '%'; k < 1 ? raf = requestAnimationFrame(f) : next(); }; raf = requestAnimationFrame(f); };
acts.book = () => {
  const far = [X[P[S.from][0] > 2 ? 0 : 5], Y[P[S.from][1] > 2 ? 1 : 3]];
  T = { id: uid(), from: S.from, to: S.to, kind: S.kind, km: km(), fare: fare(S.kind), driver: DR[Math.random() * 4 | 0], plate: 'Ga ' + (10 + Math.random() * 89 | 0) + '-' + (1000 + Math.random() * 8999 | 0) }; const me = T;
  T.at = 'find'; draw(); setTimeout(() => { if (T != me) return; run('come', way(far, pt(T.from)), () => run('ride', way(pt(T.from), pt(T.to)), () => { T.at = 'done'; draw(); })); }, 1800);
};
acts.cancel = () => { cancelAnimationFrame(raf); S.trips.unshift({ ...T, date: iso(), state: 'Cancelled', fare: 0 }); T = null; done('Ride cancelled, nothing charged'); };
acts.rate = v => { T.r = +v; draw(); };
acts.finish = () => { S.trips.unshift({ id: T.id, from: T.from, to: T.to, kind: T.kind, fare: T.fare, r: T.r, date: iso(), state: 'Completed' }); T = null; done('Trip saved to your history'); };
acts.pin = v => { if (T) return; if (v == S.from) return toast('That is your pick-up point'); S.to = v; done(); };
acts.kind = v => { S.kind = v; done(); };
acts.login = f => { S.user = f.name.trim() || 'Guest'; done(); }; acts.out = () => { if (T) return toast('Finish your trip first'); S.user = ''; done(); };
document.addEventListener('change', e => { const k = e.target.dataset.c; if (!k) return; const o = k == 'from' ? 'to' : 'from', old = S[k]; S[k] = e.target.value; if (S.from == S.to) S[o] = old; done(); });
document.addEventListener('keydown', e => { if ((e.key == 'Enter' || e.key == ' ') && e.target.closest?.('.pl')) { e.preventDefault(); acts.pin(e.target.closest('.pl').dataset.v); } });
const login = () => `<form class="card stack login" data-a="login"><h1>Sign in to ride</h1><label>Your name<input id="nm" name="name" required value="Shafi" autocomplete="off"></label><p class="dim sm">No password needed, this is a demo.</p><button class="b">Continue</button></form>`;
start({
  key: 'uber', name: 'Ride', note: 'The city, drivers and fares are made up.',
  seed: () => ({ user: 'Shafi', from: 'University Gate', to: 'Cricket Stadium', kind: 'Car', trips: [{ id: 'a', from: 'Airport', to: 'University Gate', kind: 'XL', fare: 415, r: 5, date: iso(-2), state: 'Completed' }, { id: 'b', from: 'Tech Hub', to: 'Lake Park', kind: 'Bike', fare: 121, r: 4, date: iso(-6), state: 'Completed' }] }),
  tabs: {
    ride: ['Ride', () => S.user ? `<div class="ride"><section class="side">${book()}</section><section class="map">${map()}</section></div>` : login(), () => { if (T?.pos) $('#cab')?.setAttribute('transform', `translate(${T.pos})`); }],
    trips: ['Trips', () => `<div style="width:min(1000px,100%);margin:auto;padding:28px 16px;flex:1" class="stack"><h1>Your trips</h1><div class="g4"><p class="card stat"><b>${S.trips.filter(t => t.state == 'Completed').length}</b>completed</p><p class="card stat"><b>${tk(S.trips.reduce((s, t) => s + t.fare, 0))}</b>spent</p></div><div class="tw"><table><thead><tr><th>Date</th><th>Trip</th><th>Type</th><th>Fare</th><th>Status</th></tr></thead><tbody>${S.trips.map(t => `<tr><td>${nice(t.date)}</td><td>${esc(t.from)} to ${esc(t.to)}</td><td>${t.kind}</td><td>${tk(t.fare)}</td><td><span class="pill ${t.state == 'Completed' ? 'g' : 'd'}">${t.state}${t.r ? `, ${t.r}&#9733;` : ''}</span></td></tr>`).join('')}</tbody></table></div></div>`],
    me: ['Account', () => S.user ? `<div style="width:min(520px,100%);margin:auto;padding:28px 16px;flex:1" class="stack"><h1>${esc(S.user)}</h1><p>Rider since this demo opened. Payments are cash in this version.</p><button class="b o" data-a="out">Sign out</button></div>` : login()]
  }
});
