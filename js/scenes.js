/* 3D scenes. One WebGL renderer draws every scene and copies the picture to that scene's own canvas,
   so the page never holds more than one WebGL context. Scenes run only while they are on screen.
   Scenes.add(hostId, build): build(THREE, api) returns { step(t, dt), camera, scene }. */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list = []; let R = null, T = null, env = null, loading = null, raf = 0, paused = false, last = 0;

  const load = () => loading ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'cricket/vendor/three.min.js'; s.onerror = no;
    s.onload = () => {
      try {
        T = window.THREE; R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        R.setPixelRatio(1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.autoClear = false;
        /* a small studio: warm light on one side, blue on the other */
        const st = new T.Scene(), box = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
        st.background = new T.Color('#05070c'); box('#ffe2a8', 7, -5, 4, 3, 4, 3); box('#5b93ff', 6, 6, 2, 0, 3, 5); box('#ffffff', 5, 0, 7, 1, 6, 2); box('#ffffff', 1.2, 0, 1, 8, 10, 2);
        const g = new T.PMREMGenerator(R); env = g.fromScene(st, .03).texture; g.dispose(); ok();
      } catch (e) { no(e); }
    };
    document.head.append(s);
  });

  const fit = o => {
    const w = o.host.clientWidth, h = o.host.clientHeight, d = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 2 : 1.6);
    if (!w || !h || (o.w == w && o.h == h && o.d == d)) return; o.w = w; o.h = h; o.d = d;
    o.c.width = Math.round(w * d); o.c.height = Math.round(h * d); o.s.camera.aspect = w / h; o.s.size?.(w, h); o.s.camera.updateProjectionMatrix();
    const mw = Math.max(R.domElement.width, o.c.width), mh = Math.max(R.domElement.height, o.c.height); if (mw != R.domElement.width || mh != R.domElement.height) R.setSize(mw, mh, false);
  };
  const draw = (o, t, dt) => {
    fit(o); if (!o.w) return; o.s.step(t, dt);
    const { width: w, height: h } = o.c; R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.setClearColor(0, 0); R.clear(); R.render(o.s.scene, o.s.camera);
    o.g.clearRect(0, 0, w, h); o.g.drawImage(R.domElement, 0, R.domElement.height - h, w, h, 0, 0, w, h);
  };
  const loop = now => {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = false;
    if (!document.hidden && document.getElementById('stage').hidden) for (const o of list) if (o.s && o.on) { const still = (paused || calm) && !o.s.must?.(); if (!still) o.t += dt; if (!still || o.dirty) { o.dirty = false; draw(o, o.t, still ? 0 : dt); } busy = true; }
    if (busy) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const fail = o => { o.host.classList.add('flat'); o.off?.(); };

  window.Scenes = {
    calm,
    add(id, build, off) {
      const host = document.getElementById(id); if (!host) return;
      const o = { host, off, t: 0, dirty: true }; list.push(o);
      new IntersectionObserver(async ([e]) => {
        o.on = e.isIntersecting; if (!o.on) return;
        if (!o.s && !o.busy) {
          o.busy = true;
          try {
            await load(); o.c = document.createElement('canvas'); o.c.className = 'gl'; o.c.setAttribute('aria-hidden', 'true'); o.g = o.c.getContext('2d'); host.prepend(o.c);
            o.s = build(T, { env, host, calm, poke: () => { o.dirty = true; wake(); } }); o.s.scene.environment = env; host.classList.add('ready');
          } catch (err) { console.warn('3D scene off:', err); o.s = null; return fail(o); }
        }
        o.dirty = true; if (o.s) wake();
      }, { rootMargin: '120px 0px' }).observe(host);
      new ResizeObserver(() => { o.dirty = true; if (o.s) wake(); }).observe(host);
    },
    pause(v) { paused = v; list.forEach(o => o.dirty = true); wake(); }
  };
  addEventListener('visibilitychange', wake);
  new MutationObserver(wake).observe(document.getElementById('stage'), { attributes: true, attributeFilter: ['hidden'] });
  /* fetch the 3D library early but after the page itself is ready */
  addEventListener('load', () => setTimeout(() => load().catch(() => list.forEach(fail)), 600));

  /* ---------- helpers ---------- */
  const rounded = (T, w, d, r) => { const s = new T.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  /* a rounded slab lying flat, its top at y = h */
  const slab = (T, w, d, h, r, bev = .02) => { const g = new T.ExtrudeGeometry(rounded(T, w - bev * 2, d - bev * 2, r), { depth: Math.max(.001, h - bev * 2), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g; };
  const label = (T, w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); paint(g, w, h); }; draw(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; document.fonts?.ready.then(() => { draw(); t.needsUpdate = true; }); return t; };
  const glow = (T, c) => label(T, 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const ease = x => 1 - (1 - x) ** 3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lights = (T, s) => { const a = new T.DirectionalLight('#ffe4b0', 2.2), b = new T.DirectionalLight('#6fa0ff', 1.6); a.position.set(-3, 5, 4); b.position.set(4, 3, -2); s.add(a, b, new T.AmbientLight('#8b98b8', .5)); };
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const lean = (host, k = 1) => { const p = { x: 0, y: 0, X: 0, Y: 0, step(dt) { const f = 1 - Math.exp(-dt * 5); p.x += (p.X - p.x) * f; p.y += (p.Y - p.y) * f; } }; if (fine && !calm) { host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); p.X = ((e.clientX - r.left) / r.width - .5) * k; p.Y = ((e.clientY - r.top) / r.height - .5) * k; }); host.addEventListener('pointerleave', () => { p.X = p.Y = 0; }); } return p; };

  /* ---------- 1. the laptop: drops, bounces, opens. Its screen is live HTML fitted to the 3D screen. ---------- */
  Scenes.add('lap', (T, { host, poke }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100); lights(T, scene);
    const os = document.getElementById('os'), phone = innerWidth < 900, SW = 3, SH = phone ? 2.95 : 1.84, BW = SW + .2, BD = phone ? 2 : 2.05, TILT = .2;
    const metal = new T.MeshStandardMaterial({ color: '#a9b2c6', metalness: .88, roughness: .36 }), dark = new T.MeshStandardMaterial({ color: '#0a0e18', metalness: .4, roughness: .5 }), gold = new T.MeshStandardMaterial({ color: '#d9b25f', metalness: 1, roughness: .25 });
    const lap = new T.Group(), base = new T.Mesh(slab(T, BW, BD, .11, .13, .03), metal); lap.add(base);
    const well = new T.Mesh(new T.PlaneGeometry(BW - .3, BD * .5), dark); well.rotation.x = -Math.PI / 2; well.position.set(0, .112, -BD * .17); lap.add(well);
    const cols = 14, rows = 5, kw = (BW - .36) / cols, kd = BD * .47 / rows, keys = new T.InstancedMesh(slab(T, kw * .86, kd * .84, .03, .018, .006), new T.MeshStandardMaterial({ color: '#1a2132', metalness: .3, roughness: .55, emissive: '#2c5aa8', emissiveIntensity: .05 }), cols * rows), M = new T.Matrix4();
    for (let i = 0; i < cols * rows; i++) keys.setMatrixAt(i, M.makeTranslation((i % cols - (cols - 1) / 2) * kw, .112, -BD * .17 + ((i / cols | 0) - (rows - 1) / 2) * kd)); lap.add(keys);
    const pad = new T.Mesh(slab(T, .95, BD * .27, .006, .05, .002), new T.MeshStandardMaterial({ color: '#8f99b0', metalness: .85, roughness: .3 })); pad.position.set(0, .11, BD * .3); lap.add(pad);
    const hinge = new T.Group(); hinge.position.set(0, .1, -BD / 2 + .04); lap.add(hinge);
    /* the lid lies flat over the keys when closed; hinge.rotation.x opens it */
    const lidH = SH + .24, lid = new T.Mesh(slab(T, BW, lidH, .06, .13, .02), metal); lid.position.set(0, .012, lidH / 2 - .02); hinge.add(lid);
    const bezel = new T.Mesh(new T.PlaneGeometry(BW - .05, lidH - .05), new T.MeshStandardMaterial({ color: '#05070c', roughness: .3, metalness: .2, side: T.DoubleSide })); bezel.rotation.x = Math.PI / 2; bezel.position.set(0, .008, lidH / 2 - .02); hinge.add(bezel);
    const mark = new T.Mesh(new T.PlaneGeometry(.9, .45), new T.MeshStandardMaterial({ map: label(T, 512, 256, g => { g.font = '165px Marcellus,Georgia,serif'; g.fillStyle = '#e8c679'; g.textAlign = 'center'; g.fillText('Shafi', 256, 180); }), transparent: true, metalness: .6, roughness: .3 })); mark.rotation.x = -Math.PI / 2; mark.position.set(0, .075, lidH / 2); hinge.add(mark);
    const trim = new T.Mesh(new T.CylinderGeometry(.035, .035, BW * .6, 16), gold); trim.rotation.z = Math.PI / 2; hinge.add(trim);
    const cy = lidH / 2 - .02, corners = [[-SW / 2, cy + SH / 2], [SW / 2, cy + SH / 2], [SW / 2, cy - SH / 2], [-SW / 2, cy - SH / 2]].map(([x, z]) => new T.Vector3(x, .004, z));
    scene.add(lap);
    const shade = new T.Mesh(new T.PlaneGeometry(6, 4.4), new T.MeshBasicMaterial({ map: glow(T, 'rgba(0,0,0,.95)'), transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = -.01; scene.add(shade);
    const halo = new T.Mesh(new T.PlaneGeometry(7.5, 5.5), new T.MeshBasicMaterial({ map: glow(T, 'rgba(70,125,230,.5)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); halo.rotation.x = -Math.PI / 2; halo.position.y = -.02; scene.add(halo);
    const ring = new T.Mesh(new T.RingGeometry(.96, 1, 96), new T.MeshBasicMaterial({ color: '#7db2ff', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; scene.add(ring);
    const N = 70, sp = new Float32Array(N * 3), sv = Array.from({ length: N }, () => { const a = Math.random() * 6.283, k = 1.4 + Math.random() * 2.6; return [Math.cos(a) * k, 1.2 + Math.random() * 2.6, Math.sin(a) * k * .7]; }), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const sparks = new T.Points(sg, new T.PointsMaterial({ map: glow(T, 'rgba(255,220,140,1)'), size: .1, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sparks.visible = false; scene.add(sparks);

    const open = -(Math.PI / 2 + TILT), p = lean(host), HIT = .62; let go = calm ? 9 : 0, W = 1, H = 1, booted = false;
    const v = new T.Vector3();
    /* the 3x3 projective map that takes the element's corners onto the four projected corners */
    const adj = m => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
    const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[j + 3] + a[i * 3 + 2] * b[j + 6]); return r; };
    const basis = q => { const m = [q[0][0], q[1][0], q[2][0], q[0][1], q[1][1], q[2][1], 1, 1, 1], a = adj(m), x = [0, 1, 2].map(i => a[i * 3] * q[3][0] + a[i * 3 + 1] * q[3][1] + a[i * 3 + 2]); return m.map((n, i) => n * x[i % 3]); };
    let ow = 0, oh = 0;
    const place = () => {
      const q = corners.map(c => { v.copy(c); hinge.localToWorld(v); v.project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
      const t = mul(basis(q), adj(basis([[0, 0], [ow, 0], [ow, oh], [0, oh]]))).map((n, i, a) => n / a[8]);
      os.style.transform = `matrix3d(${[t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, 1].map(n => n.toFixed(8)).join()})`;
      /* front face only: the corners run clockwise on screen */
      const area = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]); os.style.visibility = area > ow * oh * .02 ? 'visible' : 'hidden';
    };
    const pose = () => {
      const f = Math.min(go / HIT, 1), after = go - HIT; let y = 5.2 * (1 - f * f), sq = 0;
      if (after > 0) { const b1 = .42, b2 = .24; if (after < b1) y = .5 * 4 * (after / b1) * (1 - after / b1); else if (after < b1 + b2) { const k = (after - b1) / b2; y = .1 * 4 * k * (1 - k); } else y = 0; sq = Math.exp(-after * 5) * Math.sin(after * 22) * .05; }
      const settle = ease(clamp((go - .5) / 1.3)); lap.position.y = y; lap.rotation.set(sq + (1 - f) * .5, (1 - settle) * -.95 + p.x * .16, sq * .8 + (1 - f) * .35);
      hinge.rotation.x = open * ease(clamp((go - 1.25) / 1.15)); lap.rotation.x += p.y * .07;
      shade.material.opacity = .85 * (1 - clamp(y / 5)); shade.scale.setScalar(1 + y * .12); halo.material.opacity = ease(clamp((go - 1.6) / 1.2)) * .9;
      ring.visible = after > 0 && after < .9; if (ring.visible) { ring.scale.setScalar(1.4 + after * 4.2); ring.material.opacity = .7 * (1 - after / .9); }
      sparks.visible = after > 0 && after < 1.1; if (sparks.visible) { for (let i = 0; i < N; i++) { sp[i * 3] = sv[i][0] * after * 1.1; sp[i * 3 + 1] = Math.max(.02, sv[i][1] * after - 4.4 * after * after); sp[i * 3 + 2] = sv[i][2] * after * 1.1; } sg.attributes.position.needsUpdate = true; sparks.material.opacity = 1 - after / 1.1; }
      if (!booted && go > 1.9) { booted = true; host.dispatchEvent(new Event('boot')); }
      camera.updateMatrixWorld(); lap.updateMatrixWorld(true); place();
    };
    let seen = calm; if (!seen) new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { seen = true; ob.disconnect(); poke(); } }, { threshold: .45 }).observe(host);
    host.addEventListener('replay', () => { if (!calm) { go = 0; poke(); } });
    return {
      scene, camera, must: () => seen && go < 3,
      size(w, h) {
        W = w; H = h; const px = Math.min(w * (phone ? .93 : .8), 900, (h - (phone ? 130 : 270)) * SW / SH), view = h * SW / px, D = view / 2 / Math.tan(camera.fov * Math.PI / 360);
        ow = Math.round(px); oh = Math.round(px * SH / SW); os.style.width = ow + 'px'; os.style.height = oh + 'px';
        const c = new T.Vector3(0, .1 + (cy) * Math.cos(TILT), -BD / 2 + .04 - cy * Math.sin(TILT)), n = new T.Vector3(0, Math.sin(TILT), Math.cos(TILT)); camera.position.copy(c).addScaledVector(n, D); camera.lookAt(c);
        /* slide the picture up so the keyboard has room below */
        camera.setViewOffset(w, h, 0, phone ? 40 : 100, w, h);
      },
      step(t, dt) { if (seen) go += dt; p.step(dt); pose(); }
    };
  }, () => document.getElementById('lap').dispatchEvent(new Event('boot')));

  /* ---------- 2. the keyboard of skills ---------- */
  Scenes.add('keysV', (T, { host, poke }) => {
    const K = SITE.keys, phone = innerWidth < 760, C = phone ? 4 : 7, Rr = Math.ceil(K.length / C), kw = 1.14, kh = .9;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const plate = new T.Mesh(slab(T, C * kw + .4, Rr * kh + .4, .3, .2, .05), new T.MeshStandardMaterial({ color: '#131b2c', metalness: .85, roughness: .35 })); plate.position.y = -.34; g.add(plate);
    const under = new T.Mesh(new T.PlaneGeometry(C * kw * 1.7, Rr * kh * 2.1), new T.MeshBasicMaterial({ map: glow(T, 'rgba(80,140,255,.55)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); under.rotation.x = -Math.PI / 2; under.position.y = -.5; g.add(under);
    const geo = slab(T, kw * .9, kh * .88, .34, .1, .05), side = [new T.MeshStandardMaterial({ color: '#e6cf9a', metalness: .25, roughness: .42 }), new T.MeshStandardMaterial({ color: '#1f2b45', metalness: .4, roughness: .4 })];
    const caps = K.map(([n], i) => {
      const x = i % C, y = i / C | 0, alt = (x + y) % 2, m = new T.Mesh(geo, side[alt].clone()); m.position.set((x - (C - 1) / 2) * kw, 0, (y - (Rr - 1) / 2) * kh);
      const top = new T.Mesh(new T.PlaneGeometry(kw * .84, kh * .8), new T.MeshBasicMaterial({ transparent: true, map: label(T, 300, 230, (c, w, h) => { let s = 62; do c.font = `600 ${s}px Jost,Arial,sans-serif`; while (c.measureText(n).width > w - 34 && --s > 20); c.fillStyle = alt ? '#e9d7a8' : '#141c2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, h / 2); }) })); top.rotation.x = -Math.PI / 2; top.position.y = .343; m.add(top);
      m.userData = { i, x, y, wait: (x * .05 + y * .09) + Math.random() * .12, down: 0 }; g.add(m); return m;
    });
    const ray = new T.Raycaster(), at = new T.Vector2(), p = lean(host), info = document.getElementById('keyI'); let hot = -1, age = calm ? 9 : 0;
    const say = i => { info.replaceChildren(Object.assign(document.createElement('b'), { textContent: K[i][0] }), ' ' + K[i][1]); };
    const pick = e => { const r = host.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, camera); const h = ray.intersectObjects(caps, false)[0]; return h ? h.object.userData.i : -1; };
    host.addEventListener('pointermove', e => { if (e.pointerType != 'mouse') return; const i = pick(e); if (i != hot) { hot = i; if (i >= 0) say(i); host.style.cursor = i >= 0 ? 'pointer' : ''; poke(); } });
    host.addEventListener('pointerleave', () => { hot = -1; poke(); });
    host.addEventListener('click', e => { const i = pick(e); if (i >= 0) { hot = i; caps[i].userData.down = 1; say(i); poke(); } });
    return {
      scene, camera,
      size(w, h) { const need = Math.max(Rr * kh * (phone ? 1.08 : 1.12), (C * kw + 1) / (w / h)) * 1.02, D = need / 2 / Math.tan(camera.fov * Math.PI / 360) + 1.2; const a = phone ? 1.02 : .92; camera.position.set(0, Math.sin(a) * D, Math.cos(a) * D); camera.lookAt(0, 0, 0); },
      step(t, dt) {
        age += dt; p.step(dt); g.rotation.set(p.y * .16, p.x * .22 + (calm ? 0 : Math.sin(t * .35) * .035), 0);
        for (const m of caps) { const u = m.userData, k = clamp((age - u.wait) / .55), wave = calm || age < 1.6 ? 0 : Math.max(0, Math.sin(t * 1.5 - (u.x + u.y) * .55) - .86) * -.7; u.down = Math.max(hot == u.i ? .75 : 0, u.down - dt * 2.4);
          m.position.y = (1 - k * k) * 5 + (k >= 1 ? Math.abs(Math.sin(clamp((age - u.wait - .55) / .3) * Math.PI)) * .14 : 0) - u.down * .17 + wave; m.material.emissive.set('#3f7be0'); m.material.emissiveIntensity = Math.max(u.down * .9, -wave * 2.2); }
      }
    };
  });

  /* ---------- 3. UniLens architecture: five floors, requests travel down and answers come back ---------- */
  Scenes.add('archV', (T, { host, poke }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const L = ['Browser', 'Pages', 'Security', 'Application', 'Data'], GAP = 1.02, W = 3.5, D = 2.3, col = ['#8fb8ff', '#ecdcb8', '#e2c179', '#4f7fd6', '#2c4069'];
    const btn = [...document.querySelectorAll('#archL button')]; let sel = -1;
    const fl = L.map((n, i) => {
      const f = new T.Group(), m = new T.Mesh(slab(T, W, D, .15, .16, .03), new T.MeshStandardMaterial({ color: col[i], metalness: .35, roughness: .32, transparent: true, opacity: .93 })); f.add(m);
      const ink = i > 2 ? '#fff' : '#0e1524', txt = new T.Mesh(new T.PlaneGeometry(W * .94, D * .32), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: label(T, 900, 200, (c, w, h) => { c.font = '600 128px Jost,Arial,sans-serif'; c.fillStyle = ink; c.textBaseline = 'middle'; c.fillText(n, 24, h / 2 + 6); }) })); txt.rotation.x = -Math.PI / 2; txt.position.set(0, .158, D * .32); f.add(txt);
      const add = (geo, c, x, z, y = .15) => { const b = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, metalness: .5, roughness: .35 })); b.position.set(x, y, z); f.add(b); return b; };
      if (i == 0) { const s = add(new T.BoxGeometry(1.1, .62, .05), '#101a30', -.5, -.45, .52); s.rotation.x = -.15; add(new T.BoxGeometry(.98, .5, .02), '#bcd5ff', -.5, -.415, .52).rotation.x = -.15; add(slab(T, .8, .4, .05, .05, .01), '#101a30', -.5, -.12); add(new T.BoxGeometry(.3, .56, .05), '#101a30', .75, -.4, .45); }
      if (i == 1) for (let k = 0; k < 3; k++) add(slab(T, .82, .95, .05 + k * .03, .05, .01), ['#fff', '#e2c179', '#8fb8ff'][k], -1.05 + k * 1.05, -.45);
      if (i == 2) { const s = new T.Shape(); s.moveTo(0, .5); s.quadraticCurveTo(.25, .4, .42, .38); s.quadraticCurveTo(.42, -.2, 0, -.45); s.quadraticCurveTo(-.42, -.2, -.42, .38); s.quadraticCurveTo(-.25, .4, 0, .5); const b = add(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }), '#1b2742', 0, -.5, .68); b.name = 'spin'; }
      if (i == 3) for (let k = 0; k < 5; k++) add(slab(T, .5, .62, .3 + (k == 4 ? .2 : 0), .06, .02), k == 4 ? '#e2c179' : '#dfe9ff', -1.24 + k * .62, -.5);
      if (i == 4) for (let k = 0; k < 3; k++) add(new T.CylinderGeometry(.33, .33, .42, 28), ['#e2c179', '#c8d9fb', '#7f9fdc'][k], -1 + k, -.5, .36);
      g.add(f); return f;
    });
    const dots = Array.from({ length: 6 }, (_, i) => { const s = new T.Mesh(new T.SphereGeometry(.07, 14, 10), new T.MeshBasicMaterial({ color: i % 2 ? '#ffe3a0' : '#9cc6ff' })), h = new T.Sprite(new T.SpriteMaterial({ map: glow(T, i % 2 ? 'rgba(255,215,130,.9)' : 'rgba(120,175,255,.9)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.scale.setScalar(.5); s.add(h); g.add(s); return s; });
    const p = lean(host); let age = calm ? 9 : 0;
    const choose = i => { sel = i; btn.forEach((b, k) => b.setAttribute('aria-pressed', k == i)); poke(); };
    btn.forEach((b, i) => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(sel == i ? -1 : i); });
    return {
      scene, camera, must: () => sel >= 0,
      size(w, h) { const need = Math.max(7.1, 5.1 / (w / h)), d = need / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, .56 * d, .83 * d); camera.lookAt(0, .1, 0); },
      step(t, dt) {
        age += dt; p.step(dt); g.rotation.y = -.5 + p.x * .5 + (calm ? 0 : Math.sin(t * .3) * .12);
        fl.forEach((f, i) => { const k = ease(clamp((age - i * .16) / .8)), Y = (2 - i) * GAP + (1 - k) * 4, x = sel == i ? .55 : 0, f2 = dt ? 1 - Math.exp(-dt * 7) : 1; f.position.y = Y; f.position.x += (x - f.position.x) * f2; f.position.z += (x * .8 - f.position.z) * f2; const m = f.children[0].material, o = sel < 0 || sel == i ? .93 : .3; m.opacity += (o - m.opacity) * f2; m.emissive.set(col[i]); m.emissiveIntensity = sel == i ? .35 : 0; });
        g.traverse(o => { if (o.name == 'spin') o.rotation.y = calm ? 0 : Math.sin(t * 1.2) * .5; });
        dots.forEach((s, i) => { const down = i % 2 == 0, u = (t * .16 + i / 6) % 1; s.position.set((down ? -1 : 1) * (W / 2 + .12), (down ? 1 - u : u) * GAP * 4 - GAP * 2 + .2, D * .2); s.visible = age > 1.4; });
      }
    };
  });

  /* ---------- 4. trees that vote, and the session that drifts away ---------- */
  Scenes.add('woodV', (T, { host, poke }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const P = document.getElementById('rP'), A = document.getElementById('rA'), trees = [], ball = new T.SphereGeometry(.085, 14, 10), off = new T.Color('#3b5a94'), hit = new T.Color('#ffb84d'), wireA = new T.LineBasicMaterial({ color: '#5a78b4', transparent: true, opacity: .55 });
    for (let n = 0; n < 9; n++) {
      const t = new T.Group(); const back = n > 4; t.position.set(back ? -3.45 + (n - 5) * 1.35 : -4.1 + n * 1.35, back ? 1.15 : -.35, back ? -1.8 : .7); const nodes = [], seg = [], at = (d, i) => new T.Vector3((i - (2 ** d - 1) / 2) * 1.12 / 2 ** d * 1.0, 1.15 - d * .62, Math.sin(i * 2.3 + d) * .1);
      for (let d = 0; d < 4; d++) for (let i = 0; i < 2 ** d; i++) { const m = new T.Mesh(ball, new T.MeshStandardMaterial({ color: off, roughness: .35, metalness: .3 })); m.position.copy(at(d, i)); m.scale.setScalar(d ? 1 - d * .14 : 1.25); t.add(m); nodes.push(m); if (d) seg.push(at(d, i), at(d - 1, i >> 1)); }
      t.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg), wireA)); g.add(t); trees.push({ nodes, rank: [4, 1, 7, 2, 5, 8, 0, 6, 3][n], leaf: (n * 5 + 2) % 8, on: 0 });
    }
    const crowd = new T.Group(); crowd.position.set(3.75, .3, 0); crowd.scale.setScalar(1.35); g.add(crowd); const dot = new T.InstancedMesh(new T.SphereGeometry(.055, 10, 8), new T.MeshStandardMaterial({ color: '#8fb8ff', roughness: .4 }), 90), M = new T.Matrix4();
    for (let i = 0; i < 90; i++) { const a = i * 2.4, y = 1 - i / 45, r = Math.sqrt(1 - y * y) * (.35 + (i * 7 % 10) / 14); dot.setMatrixAt(i, M.makeTranslation(Math.cos(a) * r * .8, y * .75, Math.sin(a) * r * .8)); } crowd.add(dot);
    const lone = new T.Mesh(new T.SphereGeometry(.12, 18, 14), new T.MeshStandardMaterial({ color: '#ffb84d', emissive: '#ff9a1f', emissiveIntensity: .7 })), hl = new T.Sprite(new T.SpriteMaterial({ map: glow(T, 'rgba(255,185,80,.8)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); hl.scale.setScalar(.9); lone.add(hl); crowd.add(lone);
    const p = lean(host); let far = .5; for (const e of [P, A]) e.addEventListener('input', poke);
    return {
      scene, camera, must: () => false,
      size(w, h) { const need = Math.max(4.6, 11.2 / (w / h)), d = need / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, d * .3, d * .95); camera.lookAt(0, .5, 0); },
      step(t, dt) {
        p.step(dt); g.rotation.y = p.x * .4 + (calm ? 0 : Math.sin(t * .4) * .1); g.rotation.x = p.y * .12; const votes = Math.round(P.value * 9), f = dt ? 1 - Math.exp(-dt * 6) : 1; host.dataset.votes = votes;
        trees.forEach((r, n) => { const yes = r.rank < votes; r.on += ((yes ? 1 : 0) - r.on) * f; const path = new Set([0]); let i = 0; for (let d = 1; d < 4; d++) { i = i * 2 + (r.leaf >> (3 - d) & 1); path.add(2 ** d - 1 + i); } const run = (t * .9 + n * .37) % 1.6 * 3.2; r.nodes.forEach((m, k) => { const d = Math.floor(Math.log2(k + 1)), on = path.has(k); m.material.color.copy(off).lerp(hit, on ? r.on : 0); m.material.emissive.copy(on ? hit : off); m.material.emissiveIntensity = on ? r.on * .45 + (calm ? 0 : Math.max(0, 1 - Math.abs(run - d)) * .7) : 0; }); });
        const want = .1 + A.value / 100 * 1.75; far += (want - far) * f; lone.position.set(-far * .35, far * .62, far * .55); dot.rotation.y = calm ? 0 : t * .15;
      }
    };
  });

  /* ---------- 5. the chip on its board, behind the contact form ---------- */
  Scenes.add('chipV', (T, { host }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const gold = new T.MeshStandardMaterial({ color: '#d9b25f', metalness: 1, roughness: .28 }), put = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    put(slab(T, 6, 6, .14, .3, .03), new T.MeshStandardMaterial({ color: '#0d1830', metalness: .5, roughness: .5 }), 0, -.16, 0);
    const chip = put(slab(T, 2, 2, .3, .1, .04), new T.MeshStandardMaterial({ color: '#1b2336', metalness: .8, roughness: .3 }), 0, .05, 0); const top = new T.Mesh(new T.PlaneGeometry(1.5, .8), new T.MeshBasicMaterial({ transparent: true, map: label(T, 512, 256, c => { c.font = '150px Marcellus,Georgia,serif'; c.fillStyle = '#e8c679'; c.textAlign = 'center'; c.fillText('Shafi', 256, 175); }) })); top.rotation.x = -Math.PI / 2; top.position.y = .305; chip.add(top);
    const runs = [], pin = new T.BoxGeometry(.09, .07, .32);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) {
      const o = (i - 3) * .27, turn = Math.sign(o) * (Math.abs(i - 3) * .28), a = s * Math.PI / 2, rot = (x, z) => new T.Vector3(x * Math.cos(a) + z * Math.sin(a), .02, -x * Math.sin(a) + z * Math.cos(a));
      const b = put(pin, gold, 0, .08, 0); b.position.copy(rot(o, 1.1)).setY(.08); b.rotation.y = a;
      const pts = [rot(o, 1.25), rot(o, 1.45 + Math.abs(i - 3) * .1), rot(o + turn, 1.75 + Math.abs(i - 3) * .1), rot(o + turn, 2.75)]; g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#b98d42' }))); put(new T.CylinderGeometry(.06, .06, .04, 14), gold, pts[3].x, .01, pts[3].z);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: runs[0]?.sp.material.map || glow(T, 'rgba(130,185,255,1)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.setScalar(.34); g.add(sp); runs.push({ pts, sp, k: (s * 7 + i) * .377 % 1, v: .35 + (i * 3 % 5) * .06 });
    }
    const p = lean(host.parentElement);
    return {
      scene, camera, size(w, h) { const d = Math.max(7.4, 7.6 / (w / h)) / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, d * .72, d * .7); camera.lookAt(0, 0, 0); },
      step(t, dt) { p.step(dt); g.rotation.y = .6 + (calm ? 0 : t * .1) + p.x * .4; g.rotation.x = p.y * .15; for (const r of runs) { const u = (r.k + t * r.v) % 1 * 3, i = Math.min(2, u | 0); r.sp.position.lerpVectors(r.pts[i], r.pts[i + 1], u - i); r.sp.position.y = .08; } }
    };
  });

  /* click or hover on 3D objects that stand for a card further down the page */
  const linkCards = (T, host, camera, groups, cards, poke) => {
    const ray = new T.Raycaster(), at = new T.Vector2(), st = { hot: -1 };
    const pick = e => { const r = host.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, camera); const h = ray.intersectObjects(groups, true).find(h => { let o = h.object; while (o && !groups.includes(o)) o = o.parent; return o; }); if (!h) return -1; let o = h.object; while (!groups.includes(o)) o = o.parent; return groups.indexOf(o); };
    host.addEventListener('pointermove', e => { if (e.pointerType != 'mouse') return; const i = pick(e); if (i != st.hot) { st.hot = i; host.style.cursor = i >= 0 ? 'pointer' : ''; poke(); } });
    host.addEventListener('pointerleave', () => { st.hot = -1; poke(); });
    host.addEventListener('click', e => { const i = pick(e); if (i < 0) return; st.hot = i; poke(); const c = document.getElementById(cards[i]); c.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); });
    cards.forEach((id, i) => { const c = document.getElementById(id); c.addEventListener('pointerenter', () => { st.hot = i; poke(); }); c.addEventListener('pointerleave', () => { st.hot = -1; poke(); }); });
    return st;
  };
  const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: .45, roughness: .36, ...o });
  const shieldGeo = (T, k, d) => { const s = new T.Shape(); s.moveTo(0, .62 * k); s.quadraticCurveTo(.3 * k, .5 * k, .52 * k, .46 * k); s.quadraticCurveTo(.54 * k, -.25 * k, 0, -.6 * k); s.quadraticCurveTo(-.54 * k, -.25 * k, -.52 * k, .46 * k); s.quadraticCurveTo(-.3 * k, .5 * k, 0, .62 * k); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .04 * k, bevelThickness: .04 * k, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g; };

  /* ---------- 6. experience: four steps on a circuit, oldest on the left ---------- */
  Scenes.add('pathV', (T, { host, poke }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const phone = innerWidth < 760, X = phone ? 1.62 : 2.5, W = phone ? 1.42 : 2.05, S = [['Admin work', 'Feb 2024'], ['NSU ACM', 'May 2024'], ['Research', 'Ongoing'], ['UniLens', '2026']], tops = ['#2c4069', '#e2c179', '#4f7fd6', '#ecdcb8'];
    const board = new T.Mesh(slab(T, X * 4 + .7, 3.3, .14, .25, .03), mat(T, '#0d1830', { roughness: .5 })); board.position.y = -.16; g.add(board);
    const steps = S.map(([n, d], i) => {
      const f = new T.Group(), h = .62 + i * .4; f.position.x = (i - 1.5) * X;
      f.add(new T.Mesh(slab(T, W, 1.9, h, .14, .035), mat(T, tops[i])));
      const face = new T.Mesh(new T.PlaneGeometry(W * .92, W * .307), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: label(T, 640, 213, (c, w) => { c.textAlign = 'center'; c.fillStyle = i % 2 ? '#0e1524' : '#fff'; c.font = '600 106px Jost,Arial,sans-serif'; c.fillText(n, w / 2, 98); c.font = '500 78px Jost,Arial,sans-serif'; c.fillText(d, w / 2, 186); }) })); face.position.set(0, i ? h - .4 : .31, .956); f.add(face);
      const o = new T.Group(); o.position.set(0, h, -.1); o.scale.setScalar(phone ? .8 : 1); f.add(o); const put = (geo, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); o.add(q); return q; };
      if (i == 0) for (let k = 0; k < 3; k++) { put(slab(T, 1.1, .7, .26, .05, .02), mat(T, '#1b2742', { metalness: .8 }), 0, .02 + k * .31, 0); for (let j = 0; j < 4; j++) { const l = put(new T.BoxGeometry(.07, .05, .02), new T.MeshBasicMaterial({ color: j % 2 ? '#8db8ff' : '#e2c179' }), -.36 + j * .15, .15 + k * .31, .36); l.userData.led = k * 4 + j; } }
      if (i == 1) { const c = put(new T.SphereGeometry(.2, 20, 14), mat(T, '#1f55b8', { emissive: '#1f55b8', emissiveIntensity: .4 }), 0, .62, 0), ln = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, y = .62 + Math.sin(k * 2.1) * .28, v = new T.Vector3(Math.cos(a) * .62, y, Math.sin(a) * .42); put(new T.SphereGeometry(.095, 14, 10), mat(T, k % 2 ? '#0e1524' : '#8db8ff'), v.x, v.y, v.z); ln.push(c.position.clone(), v); } o.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ln), new T.LineBasicMaterial({ color: '#8db8ff' }))); o.userData.turn = .5; }
      if (i == 2) { const q = put(shieldGeo(T, .9, .14), mat(T, '#e2c179', { metalness: .9, roughness: .25 }), 0, .68, 0); put(new T.BoxGeometry(.3, .24, .1), mat(T, '#0e1524'), 0, .6, .12); const r = put(new T.TorusGeometry(.1, .03, 10, 24, Math.PI), mat(T, '#0e1524'), 0, .72, .12); q.name = r.name = 'lock'; o.userData.sway = .45; }
      if (i == 3) { put(slab(T, 1.35, .72, .06, .06, .015), mat(T, '#9aa5bd', { metalness: .85 }), 0, .01, .2); const s = put(new T.BoxGeometry(1.35, .84, .05), mat(T, '#1b2336', { metalness: .8 }), 0, .5, -.2); s.rotation.x = -.16; const scr = new T.Mesh(new T.PlaneGeometry(1.25, .74), new T.MeshBasicMaterial({ map: label(T, 500, 296, (c, w, h2) => { c.fillStyle = '#0a1226'; c.fillRect(0, 0, w, h2); c.font = '500 27px "JetBrains Mono",monospace'; ['$ manage.py test', 'Ran 75 tests', 'OK', '$ deploy v4'].forEach((t, k) => { c.fillStyle = k == 2 ? '#f0d596' : '#9cc4ff'; c.fillText(t, 28, 62 + k * 58); }); }) })); scr.position.z = .028; s.add(scr); }
      f.userData.h = h; f.userData.o = o; g.add(f); return f;
    });
    /* the lit line runs along the board and climbs each step */
    const pts = [new T.Vector3(-X * 2 - .3, .03, 1.25)]; steps.forEach((f, i) => { const x = f.position.x, y = f.userData.h + .03; pts.push(new T.Vector3(x - W / 2 - .02, pts.at(-1).y, 1.25 - .32), new T.Vector3(x - W / 2 - .02, y, .93), new T.Vector3(x + W / 2 - .05, y, .93)); }); pts[1].z = 1.25;
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#e2c179' })));
    const gm = glow(T, 'rgba(150,200,255,1)'), run = Array.from({ length: 5 }, () => { const q = new T.Sprite(new T.SpriteMaterial({ map: gm, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); q.scale.setScalar(.5); g.add(q); return q; });
    const p = lean(host), st = linkCards(T, host, camera, steps, ['xAdmin', 'xAcm', 'xRes', 'xUni'], poke); let age = calm ? 9 : 0;
    return {
      scene, camera,
      size(w, h) { const need = Math.max(4.9, (X * 4 + 1.3) / (w / h)), d = need / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, d * .4, d * .92); camera.lookAt(0, .95, 0); },
      step(t, dt) {
        age += dt; p.step(dt); g.rotation.y = p.x * .3 + (calm ? 0 : Math.sin(t * .35) * .07); g.rotation.x = p.y * .08;
        steps.forEach((f, i) => { const k = ease(clamp((age - .2 - i * .28) / .7)), up = st.hot == i ? .16 : 0, q = dt ? 1 - Math.exp(-dt * 8) : 1; f.userData.y = (f.userData.y || 0) + (up - (f.userData.y || 0)) * q; f.position.y = (1 - k) * -2.6 + f.userData.y; f.scale.setScalar(.6 + .4 * k); f.children[0].material.emissive.set(tops[i]); f.children[0].material.emissiveIntensity = st.hot == i ? .3 : 0; const o = f.userData.o; if (!calm) { if (o.userData.turn) o.rotation.y = t * o.userData.turn; if (o.userData.sway) o.rotation.y = Math.sin(t * 1.1) * o.userData.sway; o.children.forEach(c => { if (c.userData.led != null) c.visible = Math.sin(t * 5 + c.userData.led * 1.9) > -.55; }); } });
        run.forEach((q, i) => { const u = (t * .11 + i / 5) % 1 * len.at(-1); let j = 1; while (j < len.length - 1 && len[j] < u) j++; q.position.lerpVectors(pts[j - 1], pts[j], clamp((u - len[j - 1]) / (len[j] - len[j - 1] || 1))); q.visible = age > 2; });
      }
    };
  });

  /* ---------- 7. research: a scanned globe with a shield inside, and four studies in orbit ---------- */
  Scenes.add('labV', (T, { host, poke }) => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g); const phone = innerWidth < 760;
    const N = 260, pos = [], dirs = []; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); dirs.push(v); pos.push(v.x * 1.5, v.y * 1.5, v.z * 1.5); }
    const globe = new T.Group(); g.add(globe); const pg = new T.BufferGeometry(), cols = new Float32Array(N * 3); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(cols, 3)); globe.add(new T.Points(pg, new T.PointsMaterial({ size: .085, map: glow(T, 'rgba(255,255,255,1)'), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    const net = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (dirs[i].distanceToSquared(dirs[j]) < .062) net.push(dirs[i].clone().multiplyScalar(1.5), dirs[j].clone().multiplyScalar(1.5)); globe.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(net), new T.LineBasicMaterial({ color: '#5f8de0', transparent: true, opacity: .28 })));
    const core = new T.Mesh(shieldGeo(T, 1.15, .16), mat(T, '#e2c179', { metalness: .75, roughness: .3, emissive: '#b98d42', emissiveIntensity: .35 })); g.add(core); const tick = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.24, .02, 0), new T.Vector3(-.07, -.16, 0), new T.Vector3(-.07, -.16, 0), new T.Vector3(.27, .24, 0)]), 30, .045, 8), mat(T, '#0e1a33')); tick.position.z = .15; core.add(tick);
    const ring = new T.Mesh(new T.TorusGeometry(1, .014, 8, 90), new T.MeshBasicMaterial({ color: '#8db8ff' })); ring.rotation.x = Math.PI / 2; g.add(ring);
    const orbit = new T.Group(); orbit.rotation.set(.16, 0, .1); g.add(orbit); const RX = phone ? 2.05 : 3.1, RZ = 2, oval = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832; oval.push(new T.Vector3(Math.cos(a) * RX, 0, Math.sin(a) * RZ)); } orbit.add(new T.Line(new T.BufferGeometry().setFromPoints(oval), new T.LineBasicMaterial({ color: '#b98d42', transparent: true, opacity: .75 })));
    const sat = [['Risk scoring', '#e2c179'], ['Cybersecurity', '#8db8ff'], ['UniLens report', '#ecdcb8'], ['Next study', '#4f7fd6']].map(([n, c], i) => { const s = new T.Group(), b = new T.Mesh([new T.OctahedronGeometry(.26), new T.IcosahedronGeometry(.25), new T.BoxGeometry(.32, .42, .1), new T.TorusGeometry(.2, .07, 12, 30)][i], mat(T, c, { emissive: c, emissiveIntensity: .18, flatShading: i < 2 })); s.add(b); const tag = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, map: label(T, 512, 110, (x, w, h) => { x.fillStyle = 'rgba(8,14,30,.86)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); x.font = '600 56px Jost,Arial,sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, w / 2, h / 2 + 3); }) })); tag.scale.set(1.5, .322, 1).multiplyScalar(phone ? 1.3 : 1); tag.position.y = -.52; s.add(tag); orbit.add(s); s.userData.b = b; return s; });
    const hits = Array.from({ length: 10 }, (_, i) => { const q = new T.Sprite(new T.SpriteMaterial({ map: glow(T, 'rgba(255,255,255,1)'), color: '#ff7d6b', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); q.userData.d = dirs[(i * 47 + 20) % N]; q.scale.setScalar(.34); globe.add(q); return q; });
    const p = lean(host), st = linkCards(T, host, camera, sat, ['rRisk', 'rCyber', 'rUni', 'rNext'], poke), a1 = new T.Color('#4f86e8'), a2 = new T.Color('#ffe0a0'), cc = new T.Color(); let spin = 0;
    return {
      scene, camera,
      size(w, h) { const need = Math.max(4.7, (RX * 2 + (phone ? 1.95 : 2)) / (w / h)), d = need / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, d * .2, d * .98); camera.lookAt(0, -.08, 0); },
      step(t, dt) {
        p.step(dt); if (st.hot < 0) spin += dt * .28; g.rotation.y = p.x * .5; g.rotation.x = p.y * .25; globe.rotation.y = t * .14; core.rotation.y = calm ? -.25 : Math.sin(t * .8) * .5;
        const y = calm ? .35 : Math.sin(t * .9) * 1.45; ring.position.y = y; ring.scale.setScalar(Math.sqrt(Math.max(.01, 2.36 - y * y)));
        for (let i = 0; i < N; i++) { const k = Math.max(0, 1 - Math.abs(dirs[i].y * 1.5 - y) * 3.2); cc.copy(a1).lerp(a2, k); cols[i * 3] = cc.r; cols[i * 3 + 1] = cc.g; cols[i * 3 + 2] = cc.b; } pg.attributes.color.needsUpdate = true;
        /* a red event flies in, meets the globe, turns blue and fades */
        hits.forEach((q, i) => { const u = calm ? .3 : (t * .22 + i / 10) % 1, r = u < .6 ? 1.5 + (1 - u / .6) * 1.7 : 1.5; q.position.copy(q.userData.d).multiplyScalar(r); q.material.color.set(u < .6 ? '#ff7d6b' : '#8db8ff'); q.material.opacity = u < .6 ? Math.min(1, u * 5) : 1 - (u - .6) / .4; q.scale.setScalar(u < .6 ? .3 : .3 + (u - .6) * 1.5); });
        sat.forEach((s, i) => { const a = spin + .5 + i * Math.PI / 2; s.position.set(Math.cos(a) * RX, 0, Math.sin(a) * RZ); s.userData.b.rotation.set(calm ? .3 : t * .5, calm ? .5 : t * .7, 0); const f = dt ? 1 - Math.exp(-dt * 8) : 1, k = st.hot == i ? 1.35 : 1; s.scale.setScalar(s.scale.x + (k - s.scale.x) * f); s.userData.b.material.emissiveIntensity = st.hot == i ? .75 : .18; });
      }
    };
  });

  /* ---------- 8. GitHub as a city: each tower is a repository, and its height follows the lines of code ---------- */
  Scenes.add('gitV', (T, { host, poke }) => {
    const R0 = SITE.repos, phone = innerWidth < 760, scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100), g = new T.Group(); lights(T, scene); scene.add(g);
    const X = phone ? 1.4 : 2.2, W = X * 5, D = phone ? 5.4 : 4.4, info = document.getElementById('gitI');
    const board = new T.Mesh(slab(T, W + .7, D, .14, .25, .03), mat(T, '#0d1830', { roughness: .5 })); board.position.y = -.14; g.add(board);
    const skin = (c, on, dark, cols, rows, seed) => label(T, cols * 32, rows * 32, (x, w, h) => { x.fillStyle = dark; x.fillRect(0, 0, w, h); for (let i = 0; i < cols * rows; i++) { x.fillStyle = (i * 7 + seed * 13 + (i / cols | 0) * 5) % 11 < 7 ? (i % 5 ? c : on) : 'rgba(255,255,255,.07)'; x.fillRect(i % cols * 32 + 7, (i / cols | 0) * 32 + 8, 18, 15); } });
    const towers = R0.map(([n, , lines, , live], i) => {
      const big = i < 5, h = Math.sqrt(lines / 4167) * 2.7, w = big ? (phone ? .95 : 1.25) : (phone ? .8 : .72), f = new T.Group(), k = i - 5;
      if (big) f.position.set(([1, 3, 0, 4, 2][i] - 2) * X, 0, phone ? -1.5 : -.95); else if (phone) f.position.set((k % 5 - 2) * X, 0, k < 5 ? .35 : 1.75); else f.position.set((k - 4.5) * X / 2, 0, 1.2);
      const map = skin(live ? '#f0d596' : '#8db8ff', '#fff', live ? '#2a2210' : '#101c38', big ? 7 : 4, Math.max(3, Math.round(h * 5)), i), side = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#fff', emissiveIntensity: .55, metalness: .4, roughness: .4 }), roof = mat(T, live ? '#e2c179' : '#4f7fd6');
      const b = new T.Mesh(new T.BoxGeometry(w, h, w), [side, side, roof, roof, side, side]); b.position.y = h / 2; b.userData.i = i; f.add(b);
      const lip = new T.Mesh(slab(T, w + .1, w + .1, .07, .04, .015), roof); lip.position.y = h; f.add(lip);
      if (live) { const beam = new T.Mesh(new T.CylinderGeometry(.26, .1, 1.5, 20, 1, true), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, map: label(T, 8, 128, x => { const q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(110,240,160,0)'); q.addColorStop(1, 'rgba(110,240,160,.75)'); x.fillStyle = q; x.fillRect(0, 0, 8, 128); }) })); beam.position.y = h + .8; f.add(beam); f.userData.beam = beam; }
      const tag = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, map: label(T, 512, live ? 180 : 110, (x, w2, h2) => { x.fillStyle = 'rgba(8,14,30,.88)'; x.beginPath(); x.roundRect(4, 4, w2 - 8, h2 - 8, 24); x.fill(); x.strokeStyle = live ? '#6ef0a0' : '#8db8ff'; x.lineWidth = 4; x.stroke(); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '600 60px Jost,Arial,sans-serif'; x.fillText(n, w2 / 2, 74); if (live) { x.font = '700 52px Jost,Arial,sans-serif'; x.fillStyle = '#6ef0a0'; x.fillText('● LIVE', w2 / 2, 146); } }) }));
      const tw = phone ? 1.62 : 1.7; tag.scale.set(tw, tw * (live ? 180 : 110) / 512, 1); tag.position.set(0, h + (live ? .62 : .42) + (phone && big && [1, 3].includes([1, 3, 0, 4, 2][i]) ? .55 : 0), .1); tag.renderOrder = big ? 2 : 3; f.add(tag); f.userData.tag = tag; f.userData.big = big; f.userData.b = b; f.userData.wait = big ? .1 + i * .16 : .8 + k * .07; g.add(f); return f;
    });
    /* the main branch runs through the streets, with a side branch to every tower */
    const zt = phone ? -.6 : .25, line = new T.LineBasicMaterial({ color: '#b98d42' }), seg = [new T.Vector3(-W / 2, .02, zt), new T.Vector3(W / 2, .02, zt)]; towers.forEach(f => seg.push(new T.Vector3(f.position.x, .02, zt), new T.Vector3(f.position.x, .02, f.position.z))); g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg), line));
    const gm = glow(T, 'rgba(150,200,255,1)'), run = towers.map((f, i) => { const q = new T.Sprite(new T.SpriteMaterial({ map: gm, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); q.scale.setScalar(.42); g.add(q); return q; });
    const ray = new T.Raycaster(), at = new T.Vector2(), p = lean(host), hits = towers.map(f => f.userData.b); let hot = -1, age = calm ? 9 : 0;
    const say = i => { const [n, r, l, d, live] = R0[i], a = (h, t) => Object.assign(document.createElement('a'), { href: h, textContent: t, target: '_blank', rel: 'noopener' }); info.replaceChildren(Object.assign(document.createElement('b'), { textContent: n }), ` ${d}, about ${(Math.round(l / 50) * 50).toLocaleString('en')} lines. `, ...(live ? [a(live, 'Open live'), ' '] : []), a('https://github.com/atikurNSU/' + r, 'View code')); };
    const pick = e => { const r = host.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, camera); const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.i : -1; };
    host.addEventListener('pointermove', e => { if (e.pointerType != 'mouse') return; const i = pick(e); if (i != hot) { hot = i; if (i >= 0) say(i); host.style.cursor = i >= 0 ? 'pointer' : ''; poke(); } });
    host.addEventListener('pointerleave', e => { if (e.pointerType == 'mouse') { hot = -1; poke(); } });
    host.addEventListener('click', e => { const i = pick(e); if (i >= 0) { hot = i; say(i); poke(); } });
    return {
      scene, camera,
      size(w, h) { const need = Math.max(5.6, (W + 1.2) / (w / h)), d = need / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, d * .5, d * .87); camera.lookAt(0, phone ? 1 : 1.15, 0); },
      step(t, dt) {
        age += dt; p.step(dt); g.rotation.y = p.x * .35 + (calm ? 0 : Math.sin(t * .3) * .12); g.rotation.x = p.y * .08; const q = dt ? 1 - Math.exp(-dt * 8) : 1;
        towers.forEach((f, i) => { const u = f.userData, k = ease(clamp((age - u.wait) / .9)), on = hot == i; f.scale.y = Math.max(.01, k); u.lift = (u.lift || 0) + ((on ? .18 : 0) - (u.lift || 0)) * q; f.position.y = u.lift; u.b.material[0].emissiveIntensity = on ? 1.1 : .55; u.tag.visible = k > .9 && (u.big || on); if (u.beam) u.beam.material.opacity = calm ? .8 : .65 + Math.sin(t * 2.2 + i) * .35; });
        run.forEach((s, i) => { const f = towers[i], u = calm ? .5 : (t * .16 + i * .381) % 1, dx = f.position.x + W / 2, dz = Math.abs(f.position.z - zt), L = dx + dz, m = u * L; s.position.set(-W / 2 + Math.min(m, dx), .05, zt + Math.max(0, m - dx) * Math.sign(f.position.z - zt)); s.visible = age > 1.8; });
      }
    };
  });
}
