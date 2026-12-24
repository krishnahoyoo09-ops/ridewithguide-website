/* Hero background: a 3D scooter riding along a moving road (Three.js r128) */
(function () {
  const cv = document.getElementById('cv');
  if (!window.THREE || !cv) return;
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { console.warn('WebGL unavailable:', e); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const S = new THREE.Scene();
  S.fog = new THREE.Fog(0x041a26, 12, 30);
  const C = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  S.add(new THREE.HemisphereLight(0xffffff, 0x221108, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 6, 6); S.add(key);
  const rim = new THREE.PointLight(0x2ecf86, 2.6, 24); rim.position.set(-5, 2, -3); S.add(rim);
  const fill = new THREE.PointLight(0xaec6ff, 1.4, 26); fill.position.set(6, 3, 6); S.add(fill);
  const under = new THREE.PointLight(0x2ecf86, 1.6, 8); under.position.set(0, .3, 0); S.add(under);

  const M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const black = M(0x17171c, .25, .7), charcoal = M(0x252525, .5, .3), tyreM = M(0x141414, .8, .1);
  const orange = M(0x2ecf86, .35, .4), chrome = M(0xb5b5b5, .25, .85), gold = M(0xc89b2c, .3, .8);
  const red = M(0xd4202c, .35, .4);
  const glow = new THREE.MeshBasicMaterial({ color: 0x2ecf86 });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xfff1d6 }), tail = new THREE.MeshBasicMaterial({ color: 0xff3b00 });

  /* ---- scooter modelled on a sporty black scooter: sharp nose, V headlamp, long seat, up-swept tail ---- */
  const bike = new THREE.Group(), body = new THREE.Group(); bike.add(body);
  const add = (m, x, y, z, r) => { m.position.set(x, y, z); if (r) m.rotation.set(r[0], r[1], r[2]); body.add(m); return m; };
  /* side-profile panel: points are [forward, height], extruded across the bike's width */
  const panel = (pts, depth, mat) => {
    const sh = new THREE.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 });
    g.translate(0, 0, -depth / 2); const m = new THREE.Mesh(g, mat); m.rotation.y = -Math.PI / 2; body.add(m); return m;
  };
  const wheel = z => {
    const w = new THREE.Group();
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(.52, .17, 16, 40), tyreM); tyre.rotation.y = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.4, .045, 10, 40), red); rim.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .2, 16), chrome); hub.rotation.z = Math.PI / 2;
    w.add(tyre, rim, hub);
    for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.05, .84, .07), red); sp.rotation.x = i * Math.PI / 3; w.add(sp); }
    w.position.set(0, .69, z); body.add(w); return w;
  };
  const wf = wheel(1.55), wr = wheel(-1.4);
  panel([[.62,.78],[1.05,.8],[1.5,1.6],[1.38,2.08],[1.05,2.12],[.9,1.55]], .68, black);                       /* front apron */
  panel([[-.35,.8],[.2,.82],[.15,1.6],[-.4,1.62],[-1,1.78],[-1.8,2.12],[-1.95,1.9],[-1.6,1.25],[-1.2,.9]], .72, black); /* rear body */
  panel([[.5,1.7],[.3,1.82],[-1.05,2.08],[-1.45,2.05],[-1.4,1.78],[-.4,1.64],[.1,1.62]], .6, charcoal);       /* seat */
  add(new THREE.Mesh(new THREE.BoxGeometry(.8, .1, 1.05), charcoal), 0, .72, .17);                              /* floorboard */
  [-1, 1].forEach(sd => {
    add(new THREE.Mesh(new THREE.BoxGeometry(.34, .07, .06), lamp), sd * .17, 1.9, 1.42, [0, 0, -sd * .5]);     /* V headlamp */
    add(new THREE.Mesh(new THREE.BoxGeometry(.02, .08, 1.3), red), sd * .4, 1.2, -.9);                       /* side accent stripe */
    add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.15, 10), chrome), sd * .2, 1.23, 1.3, [-.45, 0, 0]); /* fork */
    add(new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .45, 8), charcoal), sd * .5, 2.45, .9);              /* mirror stalk */
    add(new THREE.Mesh(new THREE.BoxGeometry(.22, .14, .04), charcoal), sd * .55, 2.7, .9);                      /* mirror */
  });
  add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.1, 10), chrome), 0, 2.2, .95, [0, 0, Math.PI / 2]); /* handlebar */
  add(new THREE.Mesh(new THREE.BoxGeometry(.3, .1, .22), charcoal), 0, 2.3, .88);                               /* speedo */
  add(new THREE.Mesh(new THREE.BoxGeometry(.06, .14, .1), gold), .25, .8, 1.35);                                /* brake caliper */
  add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .95, 16), charcoal), .3, .95, -.95, [Math.PI / 2, 0, 0]); /* exhaust */
  add(new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .1, 16), chrome), .3, .95, -1.45, [Math.PI / 2, 0, 0]);
  add(new THREE.Mesh(new THREE.BoxGeometry(.5, .06, .06), tail), 0, 1.9, -1.97);                                /* tail light */
  bike.rotation.y = Math.PI / 2 - 0.28;            /* face right, slight 3/4 view */
  S.add(bike);

  /* ---- road: dashes, edge lines, posts and speed lines all scroll left ---- */
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 16), new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: .9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 1); S.add(road);
  [-3, 5].forEach(z => { const e = new THREE.Mesh(new THREE.BoxGeometry(80, .02, .08), glow); e.position.set(0, .02, z); S.add(e); });
  const movers = [];
  const mover = (mesh, span, speedK) => { mesh.userData = { span, k: speedK }; movers.push(mesh); S.add(mesh); };
  for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.5, .02, .12), new THREE.MeshBasicMaterial({ color: 0xf4f2ee })); d.position.set(-24 + i * 3, .02, 2.2); mover(d, 48, 1); }
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Group(); p.add(new THREE.Mesh(new THREE.BoxGeometry(.12, 2.4, .12), charcoal));
    const l = new THREE.Mesh(new THREE.BoxGeometry(.5, .08, .08), glow); l.position.set(0, 1.2, 0); p.add(l);
    p.position.set(-24 + i * 6, 1.2, -4.2); mover(p, 48, 1);
  }
  for (let i = 0; i < 18; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1 + Math.random() * 2, .015, .015), new THREE.MeshBasicMaterial({ color: 0x7ff0c4, transparent: true, opacity: .45 }));
    s.position.set(-24 + Math.random() * 48, .4 + Math.random() * 3, -2 + Math.random() * 7); mover(s, 48, 1.8);
  }

  /* ---- layout, input, loop ---- */
  let mx = 0, wide = true;
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; }, { passive: true });
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false);
    C.aspect = w / h; wide = w > 900;
    C.position.set(0, wide ? 2.6 : 3.2, wide ? 13 : 16); C.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();
  let visible = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  const clock = new THREE.Clock(); let t = 0, intro = 0;
  const baseX = () => (wide ? 3.4 : 0.4);
  (function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05); if (!visible) return;
    t += dt; intro = Math.min(intro + dt / 2, 1);
    const ease = 1 - Math.pow(1 - intro, 3), speed = reduce ? 0 : 9;
    movers.forEach(m => { m.position.x -= speed * m.userData.k * dt; if (m.position.x < -24) m.position.x += m.userData.span; });
    [wf, wr].forEach(w => { w.rotation.x += speed * 1.6 * dt; });
    bike.position.x = baseX() - (1 - ease) * 14;               /* rides in from the left */
    under.position.x = bike.position.x;
    bike.position.y = 0;
    body.position.y = reduce ? 0 : Math.sin(t * 14) * .015;     /* engine vibration */
    body.rotation.z = reduce ? 0 : Math.sin(t * 2) * .012;
    C.position.x += (mx * 1.2 - C.position.x) * .04;
    C.lookAt(wide ? 1.2 : 0, 1.3, 0);
    cv.style.opacity = Math.max(0, 1 - scrollY / (innerHeight * .9));
    R.render(S, C);
  })();
  addEventListener('load', () => setTimeout(() => document.getElementById('ld').classList.add('off'), 400));
})();
