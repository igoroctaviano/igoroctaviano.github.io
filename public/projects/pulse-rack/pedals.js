/**
 * The pedals of the model, one builder per kind.
 * Each pedal is a side profile pushed across its width, with its top printed from a drawing
 * and its knobs, switches and lamps standing on it. Shapes and graphics follow the photos in
 * reference/; sizes are in model/params.js.
 *
 * Frame of a pedal: x across, y up, front edge at +length/2.
 * On a top face, positions are (x from the left edge, y from the back edge), in mm.
 */
window.PedalKit = (function () {
  const PX = 5;
  const SANS = '"Helvetica Neue",Arial,sans-serif';
  const SERIF = 'Georgia,"Times New Roman",serif';
  const SCRIPT = '"Snell Roundhand","Brush Script MT","Apple Chancery",cursive';
  /** Colours are written as they should look on screen (sRGB), like the printed faces, so paint and print match. */
  const std = (c, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o || {})); m.color.convertSRGBToLinear(); return m; };
  const SILVER = std(0xd9dce0, { metalness: .7, roughness: .32 });
  const BLACK = std(0x0c0c0d, { roughness: .5 });

  function tex(w, len, draw) {
    const c = document.createElement('canvas'); c.width = Math.round(w * PX); c.height = Math.round(len * PX);
    const g = c.getContext('2d'); g.scale(PX, PX); draw(g, w, len);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  /** Text helper: size in mm. o: font, weight, align, color, ls (letter spacing, mm), italic, stroke. */
  function T(g, s, x, y, size, o) {
    o = o || {};
    g.font = (o.italic ? 'italic ' : '') + (o.weight || 700) + ' ' + size + 'px ' + (o.font || SANS);
    g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px';
    if (o.stroke) { g.lineWidth = o.sw || .5; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
    g.fillStyle = o.color || '#fff'; g.fillText(s, x, y);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  function rr(g, x, y, w, h, r, fill, stroke, sw) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw || .4; g.stroke(); }
  }
  function line(g, x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w || .4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

  /** Hammered paint (Hammerite), as on the Cornish boxes: pale cells with dark rims, a few millimetres across. */
  function hammer(g, w, len, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, len);
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < w * len / 5; i++) {
      const x = rnd() * w, y = rnd() * len, a = .9 + rnd() * 1.7, b = a * (.55 + rnd() * .4), t = rnd() * Math.PI;
      g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fillStyle = 'rgba(255,255,255,' + (.035 + rnd() * .05) + ')'; g.fill();
      g.lineWidth = .28; g.strokeStyle = 'rgba(0,0,0,' + (.10 + rnd() * .12) + ')'; g.stroke();
    }
  }

  /** ---------- parts that stand on a top face ---------- */
  /** A skirted knob with a coloured cap and a pale line over cap and skirt, as on the Tube Driver. */
  function skirted(r, h, body, top, ang, ptr) {
    const g = new THREE.Group(), m = std(body, { roughness: .42 }), line = std(ptr || 0xf2f2f2);
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(r * .76, r, h * .42, 28), m); sk.position.y = h * .21; g.add(sk);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(r * .64, r * .7, h * .58, 28), m); up.position.y = h * .71; g.add(up);
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(r * .6, r * .64, 1.4, 28), std(top, { roughness: .35 })); cp.position.y = h + .7; g.add(cp);
    const a = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, r * .6), line); a.position.set(0, h + 1.5, -r * .3); g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, r * .3), line); b.position.set(0, h * .34, -r * .84); b.rotation.x = -.9; g.add(b);
    g.rotation.y = ang || 0; return g;
  }
  /** A knob with a ribbed side, as on the Big Muff. */
  function ribbed(r, h, body, ang, ptr) {
    const g = knob(r * .93, h, body, null, 0, ptr), m = std(body, { roughness: .5 }), rib = new THREE.BoxGeometry(1.5, h * .82, 1.3);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = new THREE.Mesh(rib, m); b.position.set(Math.sin(a) * r * .95, h * .43, Math.cos(a) * r * .95); b.rotation.y = a; g.add(b); }
    g.rotation.y = ang || 0; return g;
  }
  function knob(r, h, body, top, ang, ptr) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r, h, 24), std(body || 0x101011, { roughness: .45 })); b.position.y = h / 2; g.add(b);
    if (top) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r * .7, r * .8, 1.6, 24), std(top, { roughness: .4 })); t.position.y = h + .8; g.add(t); }
    const p = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, r * .75), std(ptr || 0xf2f2f2)); p.position.set(0, h + (top ? 1.8 : .25), -r * .5); g.add(p);
    g.rotation.y = ang || 0; return g;
  }
  function footswitch(big) {
    const g = new THREE.Group(), k = big ? 1.5 : 1;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(6.2 * k, 6.2 * k, 2, 6), SILVER); n.position.y = 1; g.add(n);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(4.3 * k, 4.6 * k, 9, 20), SILVER); s.position.y = 6.5; g.add(s);
    const c = new THREE.Mesh(new THREE.SphereGeometry(4.3 * k, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), SILVER); c.scale.y = .45; c.position.y = 11; g.add(c);
    return g;
  }
  function led(c) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .8 })); m.position.y = .8; return m; }
  function cap(w, h, d, c) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c || 0xf4f4f0)); m.position.y = h / 2; return m; }
  function toggle() { const g = new THREE.Group(); const n = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1.6, 6), SILVER); n.position.y = .8; g.add(n); const s = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.3, 9, 10), SILVER); s.position.set(0, 5, 1.2); s.rotation.x = .28; g.add(s); return g; }

  /**
   * Builds one pedal. profile: [[distance back from the front, height], ...] going round the side view.
   * decks: [{a:[s,h], b:[s,h], draw(g,w,len), parts(put)}], a = front end, b = back end of a top face.
   * R: how round the box is. r rounds the edges along the two sides and the four upright corners, f the corners
   * of the side view (the top edges at the front and back). A die-cast box has about 3 to 5 mm, folded steel 1 to 2.
   */
  function make(w, l, profile, capC, wallC, decks, extra, R) {
    const grp = new THREE.Group(), r = R && R.r != null ? R.r : 1.2, f = R && R.f != null ? R.f : r;
    /** The outline. The bottom corners go below the board, so the rounding of the base stays out of sight. */
    const pts = profile.map(p => [p[0], p[1] <= 0 ? -(r + 1) : p[1]]), n = pts.length, sh = new THREE.Shape();
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const cut = pts.map((p, i) => p[1] < 0 ? 0 : Math.min(f, dist(p, pts[(i + n - 1) % n]) * .45, dist(p, pts[(i + 1) % n]) * .45));
    pts.forEach((p, i) => {
      const c = cut[i];
      if (!c) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); return; }
      const q = [pts[(i + n - 1) % n], pts[(i + 1) % n]].map(e => { const k = c / dist(p, e); return [p[0] + (e[0] - p[0]) * k, p[1] + (e[1] - p[1]) * k]; });
      if (i) sh.lineTo(q[0][0], q[0][1]); else sh.moveTo(q[0][0], q[0][1]);
      sh.quadraticCurveTo(p[0], p[1], q[1][0], q[1][1]);
    });
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 4, curveSegments: 6 });
    const body = new THREE.Mesh(geo, [std(capC), std(wallC)]); body.rotation.y = Math.PI / 2; body.position.set(-w / 2 + r, 0, l / 2); grp.add(body);
    /** How far a face must stop short of an end that lies on a rounded corner. */
    const inset = e => { let m = 0; pts.forEach((p, i) => { const dd = dist(p, e); if (cut[i] && dd < cut[i]) m = Math.max(m, cut[i] - dd); }); return m; };
    for (const d of decks) {
      const ds = d.b[0] - d.a[0], dh = d.b[1] - d.a[1], len = Math.hypot(ds, dh), th = Math.atan2(dh, ds);
      const dk = new THREE.Group(); dk.rotation.x = th;
      dk.position.set(0, (d.a[1] + d.b[1]) / 2, l / 2 - (d.a[0] + d.b[0]) / 2);
      /** The print covers the flat of the face only: the texture is drawn for the whole face and cropped at the rounded edges. */
      const pw = w - 1.2, ia = inset(d.a) + .1, ib = inset(d.b) + .1, fw = Math.min(pw, w - 2 * r - .2), fl = len - ia - ib, mx = (pw - fw) / 2 / pw;
      const pg = new THREE.PlaneGeometry(fw, fl), uv = pg.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, mx + uv.getX(i) * (1 - 2 * mx), ia / len + uv.getY(i) * fl / len);
      const pl = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: tex(pw, len, (g) => { g.translate(-.6, 0); d.draw(g, w, len); }), roughness: .55 }));
      pl.rotation.x = -Math.PI / 2; pl.position.set(0, .12, (ib - ia) / 2); dk.add(pl);
      if (d.parts) d.parts((obj, x, y) => { obj.position.x += x - w / 2; obj.position.z += y - len / 2; dk.add(obj); return obj; }, len);
      grp.add(dk);
    }
    if (extra) extra(grp);
    return grp;
  }
  /**
   * Where the jacks are. side: [back from the front, up], one jack on each side. back: [[across from the middle, ...], up].
   * The jack nuts here and the plugs in cables.js both come from this table. The Boss pedals take theirs from the model.
   */
  const JACKS = {
    cp9: { side: [100, 22] }, dyna: { side: [72, 16] }, pcmuff: { side: [92, 26] }, p2: { side: [34, 30] },
    rat: { back: [[-26, 26], 30] }, td: { back: [[-20, 20], 30] }, muff: { back: [[-46, 46], 34] },
    softsus: { back: [[-40, 40], 30] }, ss2: { back: [[-40, 40], 30] }
  };
  /** Jack nuts on both sides, s back from the front, h up. */
  function sideJacks(grp, w, l, s, h) {
    for (const sx of [-1, 1]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 4, 6), SILVER); j.rotation.z = Math.PI / 2; j.position.set(sx * (w / 2 + 1.5), h, l / 2 - s); grp.add(j); }
  }
  function backJacks(grp, l, xs, h) {
    for (const x of xs) { const j = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 4, 6), SILVER); j.rotation.x = Math.PI / 2; j.position.set(x, h, -l / 2 - 1.5); grp.add(j); }
  }
  function sticker(g, st, w, y, h) {
    rr(g, 5, y, w - 10, h, 1, st.bg || '#fff', st.bg === '#fff' || !st.bg ? '#999' : null, .2);
    const n = st.t.length, fs = Math.min(h / n * .78, (w - 14) / Math.max.apply(null, st.t.map(s => s.length)) * 1.55);
    st.t.forEach((s, i) => T(g, s, w / 2, y + h / n * (i + .5) + .2, fs, { color: st.ink || '#111', weight: 800, italic: !!st.italic, stroke: st.outline, sw: .25 }));
  }

  /** ---------- Boss compact ---------- */
  const BOSS = {
    ge7: { c: '#e4e1d6', ink: '#161616', name: ['Equalizer'], model: 'GE-7' },
    cs2: { c: '#2460c4', ink: '#ffffff', name: ['Compression', 'Sustainer'], model: 'CS-2', knobs: [[17, 15, 6.5], [36.5, 23, 5], [56, 15, 6.5]], kb: 0x18181a, kt: 0xc8ccd0 },
    mz2: { c: '#19191b', ink: '#e8452c', name: ['Digital', 'Metalizer'], model: 'MZ-2', knobs: [[13, 17, 5.2], [29, 17, 5.2], [45, 17, 5.2], [61, 17, 5.2]], kb: 0x141415, kt: 0xd02a20 },
    hm2: { c: '#19191b', ink: '#f08a2a', name: ['Heavy Metal'], model: 'HM-2', knobs: [[13, 17, 5.2], [29, 17, 5.2], [45, 17, 5.2], [61, 17, 5.2]], kb: 0x141415, kt: 0xf08a2a }
  };
  function boss(key, d, o) {
    const B = BOSS[key], w = d.w, l = d.l, dark = B.c === '#19191b';
    const prof = [[0, 0], [l, 0], [l, 45], [86, 43], [86, 40], [7, 30], [7, 21], [0, 21]];
    return make(w, l, prof, B.c, B.c, [
      { a: [86, 43], b: [l, 45], draw(g, w, len) {
        g.fillStyle = B.c; g.fillRect(0, 0, w, len);
        if (key === 'ge7') {
          rr(g, 5, 6, w - 10, len - 10, 1, '#111113');
          const fr = ['100', '200', '400', '800', '1.6k', '3.2k', '6.4k'];
          for (let i = 0; i < 8; i++) { const x = 11 + i * 7.3; line(g, x, 13, x, len - 8, '#55585c', .5); T(g, i < 7 ? fr[i] : 'Level', x, 9.5, 1.9, { color: '#e8e8e8', weight: 600 }); }
          line(g, 8, (13 + len - 8) / 2, 59, (13 + len - 8) / 2, '#55585c', .25);
        } else {
          const lab = { cs2: ['LEVEL', 'ATTACK', 'SUSTAIN'], mz2: ['LEVEL', 'TONE', 'DIST'], hm2: ['LEVEL', 'COLOR MIX', 'DIST'] }[key];
          lab.forEach((s, i) => T(g, s, w * (i + .5) / 3, len - 6, 2.2, { color: B.ink, weight: 600 }));
          T(g, 'CHECK', w / 2, 6, 1.8, { color: '#e03a2a', weight: 600 });
        }
      }, parts(put, len) {
        if (key === 'ge7') { const pos = o.sliders || [0, 2, -1, 3, 1, -2, 2, 0]; for (let i = 0; i < 8; i++) put(cap(3.4, 4.5, 6.5, 0xf6f6f2), 11 + i * 7.3, (13 + len - 8) / 2 - pos[i] * 2.2); put(led(0xe02a20), 62.2, 11.5); }
        else { B.knobs.forEach((k, i) => put(knob(k[2], 12, B.kb, B.kt, (i - 1) * .9 + .4), k[0], k[1])); put(led(0xe02a20), 36.5, 8); }
      } },
      { a: [7, 30], b: [86, 40], draw(g, w, len) {
        g.fillStyle = B.c; g.fillRect(0, 0, w, len);
        T(g, '◀ OUTPUT', 4, 5.5, 2.6, { color: B.ink, align: 'left' }); T(g, 'INPUT ◀', w - 4, 5.5, 2.6, { color: B.ink, align: 'right' });
        if (o.sticker) sticker(g, o.sticker, w, 9, o.sticker.t.length > 1 ? 16 : 9.5);
        if (!o.sticker || o.sticker.t.length === 1) {
          const y0 = o.sticker ? 21 : 12;
          B.name.forEach((s, i) => T(g, s, w / 2 + (B.name.length > 1 ? (i ? 6 : -4) : -2), y0 + i * 6.2 + 2.5, B.name.length > 1 ? 5.6 : 6.4, { color: B.ink, weight: 600 }));
          T(g, B.model, w - 6, y0 + B.name.length * 6.2 + 1.8, 3.2, { color: B.ink, align: 'right', weight: 700 });
        } else T(g, B.model, w - 6, 29, 3.2, { color: B.ink, align: 'right', weight: 700 });
        rr(g, 7, 33, w - 14, len - 38, 2.2, '#161618', dark ? '#3a3a3e' : null, .3);
        T(g, 'BOSS', w / 2, 42, 7.5, { color: '#2c2c30', weight: 900, ls: 1, stroke: '#333338', sw: .3 });
      } }
    ], grp => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 16), BLACK); s.rotation.x = Math.PI / 2; s.position.set(0, 25, l / 2 - 7 + 3); grp.add(s);
      sideJacks(grp, w, l, 104, 22);
    });
  }

  /**
   * ---------- Boss compact, from the HM-2 model ----------
   * The four Boss pedals share one box. Its shape comes from vendor/boss-hm2/ (see the credit there).
   * The HM-2 keeps the model's own textures. The others get the same shape with the top repainted:
   * a drawing of the pedal seen from above, laid over the box and its pedal plate.
   */
  const HM = window.BOSS_HM2;
  let hm = null;
  function hmKit() {
    if (hm || !HM) return hm;
    const raw = atob(HM.data), buf = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
    const bin = buf.buffer, geo = {}, M = HM.meta;
    for (const k in HM.geo) {
      const g = HM.geo[k], b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bin.slice(g.p, g.p + g.n * 12)), 3));
      b.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bin.slice(g.nm, g.nm + g.n * 3)), 3, true));
      if (g.uv != null) b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bin.slice(g.uv, g.uv + g.n * 8)), 2));
      b.setIndex(new THREE.BufferAttribute(new Uint16Array(bin.slice(g.i, g.i + g.ni * 2)), 1));
      geo[k] = b;
    }
    /** Box and plate again, with the texture laid on from straight above. */
    for (const k of ['body', 'plate']) {
      const b = geo[k].clone(), pos = b.attributes.position, uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) { uv[i * 2] = Math.min(.995, Math.max(.005, pos.getX(i) / M.w + .5)); uv[i * 2 + 1] = Math.min(.995, Math.max(.005, .5 - pos.getZ(i) / M.l)); }
      b.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo[k + 'Top'] = b;
    }
    const L = new THREE.TextureLoader(), dir = 'vendor/boss-hm2/tex/';
    const col = n => { const t = L.load(dir + n + '_baseColor.jpg'); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
    const nor = n => L.load(dir + n + '_normal.jpg');
    const mat = {
      body: new THREE.MeshStandardMaterial({ map: col('Boitier'), normalMap: nor('Boitier'), roughness: .5, metalness: .1 }),
      plate: new THREE.MeshStandardMaterial({ map: col('Pedal'), normalMap: nor('Pedal'), roughness: .5, metalness: .1 }),
      pad: new THREE.MeshStandardMaterial({ map: col('material'), normalMap: nor('material'), roughness: .9 }),
      sole: new THREE.MeshStandardMaterial({ map: col('backplate_Pad'), roughness: .95 }),
      alu: std(0xa9acb0, { metalness: .7, roughness: .6 }),
      screws: new THREE.MeshStandardMaterial({ map: col('Screw_body'), roughness: .4, metalness: .6 }),
      washers: new THREE.MeshStandardMaterial({ map: col('Screw_washer'), roughness: .5, metalness: .5 }),
      thumb: new THREE.MeshStandardMaterial({ map: col('Front_Knob'), roughness: .6, metalness: .2 }),
      dc: new THREE.MeshStandardMaterial({ map: col('Alim'), roughness: .6 }),
      jacks: SILVER, knobNut: std(0x8d9095, { metalness: .8, roughness: .35 }),
      knobBody: std(0x1b1b1c, { metalness: .3, roughness: .35 }),
      knobHat: new THREE.MeshStandardMaterial({ map: col('Knob_Hat'), roughness: .5 })
    };
    return hm = { geo, mat, M };
  }
  /** The top of a Boss pedal from straight above: x from the left, y from the back edge, mm. */
  function bossTop(key, o, M) {
    const B = BOSS[key], w = M.w, pb = M.plateBack, pad = M.padBack, k = (pad - pb) / 34;
    return tex(w, M.l, (g) => {
      g.fillStyle = B.c; g.fillRect(0, 0, w, M.l);
      if (key === 'ge7') {
        rr(g, 5, 5, w - 10, pb - 10, 1, '#111113');
        const fr = ['100', '200', '400', '800', '1.6k', '3.2k', '6.4k'];
        for (let i = 0; i < 8; i++) { const x = 11 + i * 7.3; line(g, x, 13, x, pb - 8, '#55585c', .5); T(g, i < 7 ? fr[i] : 'Level', x, 9, 1.9, { color: '#e8e8e8', weight: 600 }); }
        line(g, 8, (13 + pb - 8) / 2, 59, (13 + pb - 8) / 2, '#55585c', .25);
        ['+15', '0', '-15'].forEach((s, i) => T(g, s, 7.2, 14.5 + i * (pb - 23) / 2, 1.5, { color: '#e8e8e8', weight: 600 }));
      } else {
        const lab = { cs2: ['LEVEL', 'ATTACK', 'SUSTAIN'], mz2: ['LEVEL', 'EQ  L · H', 'DIST'], hm2: ['LEVEL', 'COLOR MIX', 'DIST'] }[key];
        lab.forEach((s, i) => T(g, s, w * (i + .5) / 3, pb - 5.5, 2.2, { color: B.ink, weight: 600 }));
        T(g, 'CHECK', w / 2, 3.2, 1.7, { color: key === 'cs2' ? '#ffffff' : B.ink, weight: 600 });
      }
      const y = v => pb + v * k;
      T(g, '◀ OUTPUT', 4, y(5.6), 2.7, { color: B.ink, align: 'left' }); T(g, 'INPUT ◀', w - 4, y(5.6), 2.7, { color: B.ink, align: 'right' });
      const st = o.sticker, two = st && st.t.length > 1;
      if (st) { g.save(); g.translate(0, y(9) - 9); sticker(g, st, w, 9, two ? 17 : 10); g.restore(); }
      if (!two) {
        const y0 = y(st ? 21.5 : 12);
        B.name.forEach((s, i) => T(g, s, w / 2 + (B.name.length > 1 ? (i ? 6 : -4) : -2), y0 + i * 6.4 + 2.5, B.name.length > 1 ? 5.8 : 6.6, { color: B.ink, weight: 600 }));
        T(g, B.model, w - 6, y0 + B.name.length * 6.4 + 2, 3.3, { color: B.ink, align: 'right', weight: 700 });
      } else T(g, B.model, w - 6, y(30.5), 3.3, { color: B.ink, align: 'right', weight: 700 });
    });
  }
  const BOSS_KNOBS = {
    mz2: { hat: 0xd02a20, strip: 0xd02a20 },
    cs2: { hat: 0xc8ccd0, strip: 0xf2f2f2, at: [[14.5, 15, 1.2, -.5], [36.5, 27.5, .92, .3], [58.5, 15, 1.2, .8]] }
  };
  function bossModel(key, d, o) {
    const { geo, mat, M } = hmKit(), grp = new THREE.Group(), own = key === 'hm2', B = BOSS[key];
    const add = (g, m, x, y, z, s, ry) => { const me = new THREE.Mesh(g, m); me.position.set(x || 0, y || 0, z || 0); if (s) me.scale.setScalar(s); if (ry) me.rotation.y = ry; grp.add(me); return me; };
    if (own) { add(geo.body, mat.body); add(geo.plate, mat.plate); }
    else { const top = new THREE.MeshStandardMaterial({ map: bossTop(key, o, M), roughness: .5, metalness: .05 }); add(geo.bodyTop, top); add(geo.plateTop, top); }
    for (const k of ['pad', 'sole', 'alu', 'screws', 'washers', 'thumb', 'dc', 'jacks']) add(geo[k], mat[k]);
    const X = x => x - M.w / 2, Z = z => z - M.l / 2, deckY = z => M.deck.y + M.deck.slope * z;
    if (key === 'ge7') {
      const pos = o.sliders || [0, 2, -1, 3, 1, -2, 2, 0], mid = (13 + M.plateBack - 8) / 2;
      for (let i = 0; i < 8; i++) { const c = cap(3.4, 4.5, 6.5, 0xf6f6f2); c.position.set(X(11 + i * 7.3), deckY(mid) + 2.25, Z(mid - pos[i] * 2.2)); grp.add(c); }
      const l = led(0xe02a20); l.position.set(X(62.1), deckY(11) + .6, Z(11.3)); grp.add(l);
    } else {
      const K = BOSS_KNOBS[key] || {}, hat = own ? mat.knobHat : std(K.hat, { roughness: .45 }), strip = std(own ? 0xd9701f : K.strip, { roughness: .8 });
      (K.at || M.knobs.map((p, i) => [p[0], p[1], 1, [-.5, .4, -.2, .7][i]])).forEach(p => {
        const y = M.deck.knobY + (deckY(p[1]) - deckY(M.knobs[0][1]));
        for (const part of ['knobNut', 'knobBody', 'knobHat', 'knobStrip']) add(geo[part], part === 'knobHat' ? hat : part === 'knobStrip' ? strip : mat[part], X(p[0]), y, Z(p[1]), p[2], part === 'knobNut' ? 0 : p[3]);
      });
      const lamp = add(geo.lamp, new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xe01818, emissiveIntensity: .7, transparent: true, opacity: .85 }), X(M.lamp[0]), 0, Z(M.lamp[1]));
      lamp.userData.lamp = true;
    }
    grp.scale.set(d.w / M.w, d.h / M.h, d.l / M.l);
    return grp;
  }

  /** ---------- Ibanez 9 series ---------- */
  function cp9(d) {
    const w = d.w, l = d.l, C = '#d6362a';
    return make(w, l, [[0, 0], [l, 0], [l, 46], [82, 44], [82, 41], [8, 33], [8, 24], [0, 24]], C, C, [
      { a: [82, 44], b: [l, 46], draw(g, w, len) { g.fillStyle = C; g.fillRect(0, 0, w, len); ['SUSTAIN', 'LEVEL', 'ATTACK'].forEach((s, i) => T(g, s, 13 + i * 22, len - 5, 2.2, { color: '#111', weight: 600 })); },
        parts(put) { put(knob(7, 12, 0x161617, 0xc4c8cc, -.5), 14, 16); put(knob(5.2, 11, 0x161617, 0xc4c8cc, .3), 35, 22); put(knob(7, 12, 0x161617, 0xc4c8cc, .8), 56, 16); } },
      { a: [8, 33], b: [82, 41], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        rr(g, 9, 4, w - 18, 21, 1, '#d7dade', '#1a1a1a', .8);
        T(g, 'Ibanez', w / 2, 11, 8, { color: '#2a4fb0', italic: true, weight: 800, font: SERIF });
        T(g, 'CP9', 13, 20, 2.4, { color: '#111', align: 'left' }); T(g, 'Compressor/Limiter', w - 12, 20, 2.6, { color: '#111', align: 'right', weight: 500 });
        rr(g, 9, 29, w - 18, len - 35, 1.2, '#1a1a1a');
        const gr = g.createLinearGradient(0, 31, 0, len - 8); gr.addColorStop(0, '#eef0f2'); gr.addColorStop(.45, '#9da2a8'); gr.addColorStop(.5, '#e6e8ea'); gr.addColorStop(1, '#8e9399');
        rr(g, 11.5, 31.5, w - 23, len - 40, .8, gr);
        /** The foot plate is one bright pressing with two grooves across it. */
        const ph = len - 40; for (const k of [1, 2]) { line(g, 11.5, 31.5 + ph * k / 3, w - 11.5, 31.5 + ph * k / 3, '#5d6166', .7); line(g, 11.5, 32.3 + ph * k / 3, w - 11.5, 32.3 + ph * k / 3, '#f6f7f8', .4); }
      }, parts(put) { put(led(0xe02a20), 35, 2.2); } }
    ], grp => sideJacks(grp, w, l, ...JACKS.cp9.side), { r: 2.4, f: 2 });
  }

  /** ---------- MXR Dyna Comp ---------- */
  function dyna(d) {
    const w = d.w, l = d.l, h = 32, C = '#dc3a1e';
    return make(w, l, [[0, 0], [l, 0], [l, h], [0, h]], C, C, [
      { a: [2, h], b: [l - 2, h], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        T(g, 'OUTPUT', 16, 30, 2.3, { color: '#1a1a1a', weight: 600 }); T(g, 'SENSITIVITY', 43, 30, 2.3, { color: '#1a1a1a', weight: 600 });
        T(g, 'MXR', w / 2, 45, 11, { color: '#8a1a10', font: SCRIPT, weight: 700, italic: true });
        T(g, 'Dyna Comp', w / 2, 92, 9.5, { color: '#8a1a10', font: SCRIPT, weight: 700, italic: true });
      }, parts(put) { put(knob(10.5, 14, 0x121213, null, -.7), 16.5, 15); put(knob(10.5, 14, 0x121213, null, .6), 43.5, 15); put(footswitch(), w / 2, 68); } }
    ], grp => sideJacks(grp, w, l, ...JACKS.dyna.side), { r: 3, f: 3 });
  }

  /** ---------- ProCo RAT ---------- */
  function rat(d) {
    /**
     * The RAT of 1988 to 2002: a plain upright steel box with a flat top, the ProCo mark on its front wall.
     * Print is white on satin black.
     */
    const w = d.w, l = d.l, H = 56, C = '#121213', W = '#f3f3f1', ROUND = '"Arial Rounded MT Bold","Helvetica Neue",Arial,sans-serif';
    const sx = 6, sw = w - 12, kx = [0, 1, 2].map(i => sx + sw * (i + .5) / 3), ky = 26;
    return make(w, l, [[0, 0], [l, 0], [l, H], [0, H]], C, C, [
      { a: [0, H], b: [l, H], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        /** One strip of three joined label boxes. */
        rr(g, sx, 6, sw, 7.6, .2, null, W, .55);
        [1, 2].forEach(i => line(g, sx + sw * i / 3, 6, sx + sw * i / 3, 13.6, W, .55));
        ['DISTORTION', 'FILTER', 'VOLUME'].forEach((s, i) => T(g, s, kx[i], 10, 3.15, { color: W, weight: 700, ls: .1 }));
        /** A scale ring round each knob, open towards the front, with a tick at each end. */
        kx.forEach(x => {
          g.strokeStyle = W; g.lineWidth = .6; g.beginPath(); g.arc(x, ky, 11.6, Math.PI * .72, Math.PI * 2.28); g.stroke();
          for (const an of [.72, 1.25, 1.75, 2.28]) { const c = Math.cos(Math.PI * an), s2 = Math.sin(Math.PI * an); line(g, x + 10.2 * c, ky + 10.2 * s2, x + 12.6 * c, ky + 12.6 * s2, W, .6); }
        });
        /** The name plate: white frame, wide heavy letters, the lamp in the A. */
        rr(g, w / 2 - 25, 42.5, 50, 12.5, .4, '#0b0b0c', W, 1);
        g.save(); g.translate(w / 2, 49.1); g.scale(1.85, 1); T(g, 'RAT', 0, 0, 10.6, { color: W, weight: 900, ls: 1 }); g.restore();
        g.fillStyle = '#d2281c'; g.beginPath(); g.moveTo(w / 2, 46.6); g.lineTo(w / 2 + 1.9, 50.4); g.lineTo(w / 2 - 1.9, 50.4); g.closePath(); g.fill();
      }, parts(put) {
        kx.forEach((x, i) => {
          /** The pale line runs over the edge of the knob and down its side. */
          const k = knob(8.4, 14, 0x0c0c0d, null, [.7, .55, .6][i], 0xe9e6d6);
          const side = new THREE.Mesh(new THREE.BoxGeometry(.9, 9, .5), std(0xe9e6d6)); side.position.set(0, 9.6, -7.95); k.add(side);
          put(k, x, ky);
        });
        put(footswitch(), w / 2, 73);
      } },
      { a: [0, 2], b: [0, H], draw(g, w, len) {
        g.fillStyle = '#0f0f10'; g.fillRect(0, 0, w, len);
        /** "pro" over "co": fat round letters with their grey shadow. */
        const y = len / 2 - 5;
        const mark = (dx, dy, c, edge, ew) => { T(g, 'pro', w / 2 - 2 + dx, y + dy, 12.5, { color: c, font: ROUND, weight: 900, stroke: edge, sw: ew }); T(g, 'co', w / 2 + 4 + dx, y + 10.5 + dy, 12.5, { color: c, font: ROUND, weight: 900, stroke: edge, sw: ew }); };
        mark(-1.5, 1.3, '#7d8084', '#7d8084', 1.2); mark(0, 0, W, W, 1.2);
      } }
    ], grp => {
      backJacks(grp, l, ...JACKS.rat.back);
      /** The lid is a folded sheet over the box: its edges show as a thin step along both sides. */
      for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.2, H - 14, l + .6), std(0x161617, { roughness: .5 })); e.position.set(sd * (w / 2 + .3), 14 + (H - 14) / 2, 0); grp.add(e); }
    }, { r: .8, f: .8 });
  }

  /** ---------- Chandler Tube Driver ---------- */
  function td(d, o) {
    /**
     * A folded steel case, higher at the back, its top bent round to the front in a wide curve.
     * The print is laid out from studio-right-board-close.jpg: knobs 38 mm from the back edge, the name in wide heavy letters 76 mm across.
     */
    const w = d.w, l = d.l, C = '#dcdccf', red = o.knob === 'red', K = red ? '#d8281e' : '#e8c81e', ink = '#131313', kx = [14, 39.5, 65, 90.5], ky = 38;
    /** One word, stretched to a set width, as the wide letters of the name. */
    const wide = (g, s, x, y, size, width) => { g.font = '900 ' + size + 'px ' + SANS; const k = width / g.measureText(s).width; g.save(); g.translate(x, y); g.scale(k, 1); T(g, s, 0, 0, size, { color: ink, weight: 900, align: 'left' }); g.restore(); };
    return make(w, l, [[0, 0], [l, 0], [l, 52], [l - 7, 60], [8, 52], [0, 44]], C, C, [
      { a: [8, 52], b: [l - 7, 60], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        T(g, 'OUT ▲', 33, 11.5, 3.2, { color: ink }); T(g, '▼ IN', 71, 11.5, 3.2, { color: ink });
        line(g, 3, 17.5, w - 3, 17.5, ink, .6);
        T(g, 'POWER', 26.5, 22, 2.6, { color: ink }); T(g, 'DRIVE', 78, 22, 2.6, { color: ink });
        kx.forEach(x => { for (let i = 0; i <= 10; i++) { const a = Math.PI * (.75 + 1.5 * i / 10); g.fillStyle = ink; g.beginPath(); g.arc(x + 11.6 * Math.cos(a), ky + 11.6 * Math.sin(a), .45, 0, 7); g.fill(); } T(g, '0', x - 8, ky + 13, 2.6, { color: ink }); T(g, '10', x + 8, ky + 13, 2.6, { color: ink }); });
        T(g, 'OUT', 14, 55, 3, { color: ink }); T(g, 'LEVEL', 14, 58.8, 3, { color: ink });
        T(g, 'HI', 39.5, 55, 3, { color: ink }); T(g, 'LO', 65, 55, 3, { color: ink }); T(g, 'E.Q.', 52.2, 59.2, 2.7, { color: ink });
        for (const sx of [-1, 1]) { line(g, 52.2 + sx * 5, 59.2, 52.2 + sx * 12.7, 59.2, ink, .4); line(g, 52.2 + sx * 12.7, 59.2, 52.2 + sx * 12.7, 57.2, ink, .4); }
        T(g, 'TUBE', 90.5, 55, 3, { color: ink }); T(g, 'DRIVE', 90.5, 58.8, 3, { color: ink });
        line(g, 3, 63.5, w - 3, 63.5, ink, .6);
        wide(g, 'TUBE', 14, 75.5, 17.5, 76); wide(g, 'DRIVER', 14, 90.5, 16.5, 77); T(g, '®', w - 9.5, 95.5, 3.4, { color: ink });
        line(g, 3, 99.5, w - 3, 99.5, ink, .6);
        if (o.tag) { rr(g, 74, 103, 31, 11, .4, '#151515'); T(g, o.tag, 89.5, 108.7, 7, { color: '#f2f2f2', ls: .6 }); }
        T(g, 'REAL  TUBE  OVERDRIVE', w / 2 - 2, 119, 3.5, { color: ink, weight: 800, ls: .7 }); T(g, '®', w - 13, 118, 2, { color: ink });
        T(g, 'Concept & Design :', 31, 127.5, 3.2, { color: ink, weight: 700 }); T(g, 'B. K. Butler', 75, 127, 6, { color: ink, font: SCRIPT, weight: 600, italic: true });
        T(g, 'CHANDLER INDUSTRIES, INC.', w / 2, 134.5, 3.3, { color: ink, weight: 800 });
        T(g, 'SAN FRANCISCO', w / 2, 138.3, 1.7, { color: ink, weight: 600, ls: .5 });
        T(g, 'MADE IN USA ©', w / 2, 145, 3.6, { color: ink, weight: 700, ls: .7 });
      }, parts(put) {
        kx.forEach((x, i) => put(skirted(10, 14, 0x121213, K, [-.8, .5, -.2, .9][i], red ? 0xf4f4f4 : 0x222222), x, ky));
        put(led(0x2fd04a), 26.5, 26.5); put(led(0xe02a20), 78, 26.5); put(footswitch(), w / 2 - 1, 108.5);
      } }
    ], grp => {
      backJacks(grp, l, ...JACKS.td.back);
      /** Two screws low on the front, as in the photos. */
      for (const x of [-w / 2 + 14, w / 2 - 14]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.2, 12), SILVER); sc.rotation.x = Math.PI / 2; sc.position.set(x, 12, l / 2 + .5); grp.add(sc); }
    }, { r: 2.2, f: 6 });
  }

  /** ---------- Sovtek Big Muff ("Civil War") ---------- */
  function muff(d, o) {
    const w = d.w, l = d.l, C = o.worn ? '#cfc8b0' : '#d6d4ca', NAVY = '#1d2540', cx = w / 2 + 2;
    return make(w, l, [[0, 0], [l, 0], [l, 58], [l - 6, 65], [7, 42], [0, 36]], C, C, [
      { a: [7, 42], b: [l - 6, 65], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        if (o.worn) { g.fillStyle = 'rgba(70,60,40,.16)'; for (let i = 0; i < 260; i++) g.fillRect((i * 37.7) % w, (i * 91.3) % len, 1 + (i % 5) * .7, .35); }
        T(g, 'DISTORTION', cx, 7, 3.6, { color: '#1a1a1a', font: SERIF, weight: 700, ls: .8 });
        T(g, 'VOLUME', 36, 59, 3.6, { color: '#1a1a1a', font: SERIF, weight: 700, ls: .6 }); T(g, 'TONE', w - 34, 59, 3.6, { color: '#1a1a1a', font: SERIF, weight: 700, ls: .6 });
        rr(g, 9, 72, w - 18, 56, 1.2, NAVY);
        T(g, 'BIG MUFF π', w / 2, 70.5, 13.5, { color: C, font: SERIF, weight: 900, stroke: '#141a30', sw: 2.4, ls: 1.4 });
        T(g, 'ELECTRO - HARMONIX', 45, 121, 3.3, { color: '#e9e6da', font: SERIF, weight: 700, ls: .5 }); T(g, '/', 79, 120.5, 6, { color: '#e9e6da', font: SERIF, weight: 400 }); T(g, '★', 85, 120.5, 5, { color: '#e9e6da' }); T(g, 'SOVTEK®', 104, 121, 3.5, { color: '#e9e6da', font: SERIF, weight: 700, ls: .5 });
        T(g, 'made in RUSSIA', w - 12, 137, 3.3, { color: '#1a1a1a', align: 'right', weight: 600 });
        if (o.tape) { g.save(); g.translate(26, 14); g.rotate(-.2); g.fillStyle = '#3fd35a'; g.fillRect(-11, -6, 22, 12); g.restore(); }
      }, parts(put) {
        put(ribbed(11, 15, 0x0f0f10, .2), cx, 19); put(ribbed(11, 15, 0x0f0f10, -.9), 36, 44); put(ribbed(11, 15, 0x0f0f10, .8), w - 34, 44);
        put(led(0xe02a20), cx, 47); put(footswitch(true), w / 2, 96);
      } }
    ], grp => {
      backJacks(grp, l, ...JACKS.muff.back);
      for (const x of [-w / 2 + 12, w / 2 - 12]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.2, 12), SILVER); sc.rotation.x = Math.PI / 2; sc.position.set(x, 10, l / 2 + .5); grp.add(sc); }
    }, { r: 1.6, f: 6 });
  }

  /** ---------- TC Electronic Booster+ Line Driver & Distortion ---------- */
  function tcboost(d) {
    const w = d.w, l = d.l, h = 42, C = '#151517', ink = '#f0f0f0', kx = [0, 1, 2, 3].map(i => w * (.15 + i * .235));
    return make(w, l, [[0, 0], [l, 0], [l, h], [0, h]], C, C, [
      { a: [2, h], b: [l - 2, h], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        ['OUTPUT', 'INPUT', 'EX.POWER', 'EX.BYPASS'].forEach((s, i) => T(g, s, kx[i], 4.5, 2.4, { color: ink, weight: 600 }));
        ['VOLUME', 'BASS', 'TREBLE', 'DISTORTION'].forEach((s, i) => { T(g, s, kx[i], 36, 2.4, { color: ink, weight: 600 }); for (let k = 0; k <= 6; k++) { const a = Math.PI * (.75 + 1.5 * k / 6); g.fillStyle = ink; g.beginPath(); g.arc(kx[i] + 10 * Math.cos(a), 20 + 10 * Math.sin(a), .4, 0, 7); g.fill(); } });
        T(g, 'NOISE SUPPRESSOR', 8, 43, 2, { color: ink, align: 'left', weight: 600 }); T(g, 'THRESHOLD', 62, 43, 2, { color: ink, align: 'left', weight: 600 });
        rr(g, 40, 41.6, 18, 2.8, 1.2, '#050505', '#666', .2);
        T(g, 'BOOSTER', 7, 57, 6, { color: ink, align: 'left', weight: 800 }); T(g, '+', 42, 55, 5, { color: ink, weight: 800 });
        T(g, 'LINE DRIVER &', 7, 62.7, 2.5, { color: ink, align: 'left', weight: 600 });
        T(g, 'DISTORTION', 7, 68.5, 6, { color: ink, align: 'left', weight: 800 });
        T(g, 'BYPASS', w - 20, 64, 2.5, { color: ink, weight: 600 });
        T(g, 'OF DENMARK', 67, 79, 1.8, { color: ink, weight: 500 });
        T(g, 't.c. electronic', 6, 86, 8.5, { color: ink, align: 'left', weight: 800 });
      }, parts(put) {
        kx.forEach((x, i) => put(knob(6.4, 12, 0x101011, 0xd8281e, [-.6, .2, .5, -.3][i]), x, 20));
        put(cap(4, 3, 2.4, 0x202022), 47, 43); put(footswitch(), w * .62, 62);
      } }
    ], grp => backJacks(grp, l, kx.map(x => x - w / 2), 22), { r: 2, f: 2 });
  }

  /** ---------- Pete Cornish Soft Sustain ---------- */
  /** o.eq false: the same pedal without the graphic equaliser, its top left plain (my SS-2). */
  function softsus(d, o) {
    const eq = !(o && o.eq === false);
    const w = d.w, l = d.l, h = 48, C = '#5b5d62';
    return make(w, l, [[0, 0], [l, 0], [l, h], [0, h]], C, C, [
      { a: [2, h], b: [l - 2, h], draw(g, w, len) {
        hammer(g, w, len, C);
        if (eq) {
        rr(g, 12, 10, 58, 36, 1, '#101012');
        const fr = ['100', '200', '400', '800', '1.6k', '3.2k', '6.4k', 'Lev'];
        for (let i = 0; i < 8; i++) { const x = 17 + i * 6.9; line(g, x, 18, x, 42, '#55585c', .5); T(g, fr[i], x, 14, 1.8, { color: '#e8e8e8', weight: 600 }); }
        rr(g, 78, 28, 30, 8, .5, '#101012'); T(g, 'E.Q.ON', 93, 32.2, 4, { color: '#f2f2f2' });
        }
        rr(g, 18, 76, 84, 17, .6, '#f3f3f0', '#111', .5); rr(g, 20, 78, 32, 13, .4, '#111');
        T(g, 'Pete', 27, 80.5, 2.6, { color: '#f3f3f0', font: SERIF, italic: true, weight: 500, align: 'left' }); T(g, 'CORNISH', 36, 86.5, 5.4, { color: '#f3f3f0', weight: 800 });
        for (let i = 0; i < 5; i++) line(g, 56, 80 + i * 2.3, 98 - (i % 2) * 8, 80 + i * 2.3, '#333', .35);
        rr(g, 14, 97, 92, 8, .5, '#101012'); T(g, 'SOFT SUSTAIN', w / 2, 101.3, 5, { color: '#f2f2f2', ls: .4 });
        rr(g, 8, 109, 34, 8, .5, '#101012'); T(g, 'SUSTAIN', 25, 113.2, 3.6, { color: '#f2f2f2' });
        rr(g, 45, 109, 36, 8, .5, '#101012'); T(g, 'DRY  MIX  DIST', 63, 113.2, 3.3, { color: '#f2f2f2' });
        rr(g, 84, 109, 30, 8, .5, '#101012'); T(g, 'VOLUME', 99, 113.2, 3.6, { color: '#f2f2f2' });
      }, parts(put) {
        if (eq) { [1, 0, 0, 0, 0, 0, 0, -3].forEach((p, i) => put(cap(3.2, 4.5, 6, 0xf6f6f2), 17 + i * 6.9, 30 - p * 2.2)); put(led(0xff8fa0), 93, 42); put(toggle(), 93, 51); }
        [24, 62, 99].forEach((x, i) => put(knob(8, 13, 0x0f0f10, null, [-.9, 0, .7][i], 0x3a78d8), x, 135));
      } }
    ], grp => {
      backJacks(grp, l, ...JACKS.softsus.back);
      /** Two screws low on the front, as in the close-up photo, and the seam of the base plate round the box. */
      for (const sd of [-1, 1]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.2, 10), SILVER); sc.rotation.x = Math.PI / 2; sc.position.set(sd * (w / 2 - 11), 7, l / 2 + .4); grp.add(sc); }
    }, { r: 4.5, f: 4.5 });
  }

  /** ---------- Pete Cornish Big Muff ---------- */
  function pcmuff(d) {
    /** A plain upright die-cast box, 82 × 153 × 50: flat top, the maker's label on the front wall, jacks on the sides. */
    const w = d.w, l = d.l, h = 50, C = '#131315', W = '#f2f2f0';
    return make(w, l, [[0, 0], [l, 0], [l, h], [0, h]], C, C, [
      { a: [2, h], b: [l - 2, h], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        rr(g, 10, 61, w - 20, 6.5, .3, W); ['VOLUME', 'TONE', 'SUSTAIN'].forEach((s, i) => T(g, s, [11.5, w / 2, w - 11.5][i], 64.4, 2.7, { color: '#111', align: ['left', 'center', 'right'][i] }));
        rr(g, 10, 80, w - 20, 6.5, .3, W); T(g, 'OUTPUT', 11.5, 83.4, 2.7, { color: '#111', align: 'left' }); T(g, 'INPUT/POWER ON', w - 11.5, 83.4, 2.7, { color: '#111', align: 'right' });
        rr(g, 4, 107, w - 8, 10, .4, '#0c0c0d', '#8f9093', .5); T(g, 'BIG MUFF', w / 2, 112.2, 5.6, { color: W, ls: .6 });
        for (const x of [21, w - 21]) { g.fillStyle = '#050506'; g.beginPath(); g.arc(x, 124, 1.9, 0, 7); g.fill(); }
      }, parts(put) {
        put(knob(8.5, 14, 0x0e0e0f, null, .25), w / 2, 21); put(knob(8.5, 14, 0x0e0e0f, null, .55), 22, 45); put(knob(8.5, 14, 0x0e0e0f, null, 0), w - 22, 45);
        put(led(0xe02a20), w / 2, 73.5); put(footswitch(), w / 2, 136);
      } },
      { a: [0, 2], b: [0, h - 2], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        rr(g, 18, 4, 39, len - 9, .5, '#eef0ee');
        ['pete cornish', 'musical', 'accessories'].forEach((s, i) => T(g, s, 20.5, 8.6 + i * 4.7, 4.2, { color: '#111', align: 'left', weight: 800 }));
        ['unit 30a', '144/160 station street', 'london'].forEach((s, i) => T(g, s, 55, 24.5 + i * 3.6, 2.4, { color: '#333', align: 'right', weight: 600 }));
      } }
    ], grp => sideJacks(grp, w, l, ...JACKS.pcmuff.side), { r: 3, f: 3 });
  }

  /** ---------- lamp and antenna at the back of Gilmour's boards ---------- */
  /**
   * Littlite L-series lamp, 12 inch: a 3 × 1 × 1.5 inch dimmer base on its mounting plate, the dimmer knob and
   * the ribbed gooseneck on top, and the finned hood at the end. The neck arches forward over the pedals and a
   * little to one side: left, or right with o.flip.
   */
  function lite(d, o) {
    const g = new THREE.Group(), k = o && o.flip ? -1 : 1, h = d.h, w = d.w, blk = std(0x0d0d0e, { roughness: .5 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(w + 5, 3, d.l + 5), std(0x0a0a0b, { roughness: .6 })); plate.position.y = 1.5; g.add(plate);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h - 3, d.l), blk); b.position.y = 3 + (h - 3) / 2; g.add(b);
    /** Along the top, as in the photos: screw, dimmer knob, screw, gooseneck. */
    for (const x of [-32, 4]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, .8, 10), SILVER); sc.position.set(k * x, h + .4, 0); g.add(sc); }
    const kn = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 15, 28), std(0x0b0b0c, { roughness: .65 })); kn.position.set(k * -15, h + 7.5, 0); g.add(kn);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.4, 2.5, 28), blk); skirt.position.set(k * -15, h + 1.25, 0); g.add(skirt);
    const bx = k * 16, col = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 9, 16), blk); col.position.set(bx, h + 4.5, 0); g.add(col);
    const pts = [[0, 6, 0], [0, 120, -5], [-15, 200, 32], [-35, 218, 92], [-46, 196, 134]].map(p => new THREE.Vector3(bx + k * p[0], h + p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 3.6, 8), std(0x0a0a0b, { roughness: .85 })));
    /** The ribs of the gooseneck, as rings along it. */
    const ring = new THREE.TorusGeometry(3.9, .7, 5, 10);
    for (let i = 1; i < 44; i++) { const t = i / 44, r = new THREE.Mesh(ring, blk); r.position.copy(curve.getPoint(t)); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangent(t)); g.add(r); }
    /** The hood: 2.5 inches long, finned to shed heat, its light out of the far end and the underside. */
    const tan = curve.getTangent(1), end = curve.getPoint(1), hood = new THREE.Group();
    hood.add(new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 63, 16), blk));
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.2, 2.6, 16), blk); f.position.y = -22 + i * 6; hood.add(f); }
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1, 14), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd890, emissiveIntensity: .7 })); glow.position.y = 31.8; hood.add(glow);
    hood.position.copy(end).addScaledVector(tan, 30); hood.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan); g.add(hood);
    return g;
  }
  function ant(d) {
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, d.l), std(0x141416, { roughness: .4 })); b.position.y = d.h / 2; g.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 22, 12), SILVER); s.position.set(0, d.h + 11, -d.l / 4); g.add(s);
    const wp = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 330, 8), std(0x0a0a0b)); wp.position.set(0, d.h + 187, -d.l / 4); g.add(wp);
    return g;
  }

  /** ---------- Pete Cornish single pedals in the 171 x 121 die-cast box ---------- */
  function cornishLogo(g, x, y, k, ink, paper) {
    /** "Pete" over the boxed CORNISH, k = scale. */
    rr(g, x, y, 44 * k, 11 * k, .3, ink);
    T(g, 'CORNISH', x + 22 * k, y + 5.9 * k, 8.6 * k, { color: paper, weight: 500, ls: .5 * k });
    T(g, 'Pete', x + 9 * k, y - 3 * k, 5 * k, { color: ink, font: SERIF, italic: true, weight: 500 });
  }
  function sideText(g, s, x, y, size, bg, ink) {
    g.save(); g.translate(x, y); g.rotate(-Math.PI / 2);
    rr(g, -size * s.length * .36, -size * .75, size * s.length * .72, size * 1.5, .4, bg); T(g, s, 0, .2, size, { color: ink, weight: 700 });
    g.restore();
  }
  function drawer(grp, x, y, z, rot) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(46, 3, 15), std(0x151516, { roughness: .7 })); m.position.set(x, y, z); if (rot) m.rotation.y = rot; grp.add(m);
  }
  /** Deluxe P-2: black box, white panel, three lined knobs, ringed footswitch. */
  function p2(d) {
    const w = d.w, l = d.l, h = 55, C = '#111113';
    return make(w, l, [[0, 0], [l, 0], [l, h], [0, h]], C, C, [
      { a: [2, h], b: [l - 2, h], draw(g, w, len) {
        g.fillStyle = C; g.fillRect(0, 0, w, len);
        rr(g, 8, 13, w - 16, 92, .8, '#f4f4f1');
        T(g, 'VOLUME TONE SUSTAIN', w / 2, 23, 7.2, { color: '#111', font: SERIF, weight: 900 });
        rr(g, 12, 60, w - 24, 39, .5, null, '#111', .5);
        cornishLogo(g, 16, 70, .95, '#111', '#f4f4f1');
        T(g, 'P-2', 79, 75.5, 15, { color: '#111', font: SERIF, weight: 900 }); T(g, 'TM', 101, 68.5, 3.6, { color: '#111', font: SERIF, weight: 700 });
        T(g, 'DELUXE  SERIES', w / 2, 91, 8.4, { color: '#111', font: SERIF, weight: 900 });
        sideText(g, 'OUT', 9, 142, 5, '#2c2c2e', '#f2f2f2'); sideText(g, 'IN/PWR', w - 9, 140, 5, '#2c2c2e', '#f2f2f2');
        for (const p of [[22, 120], [w - 22, 113]]) { g.fillStyle = '#060607'; g.beginPath(); g.arc(p[0], p[1], 2, 0, 7); g.fill(); }
      }, parts(put) {
        [28, 60.5, 93].forEach((x, i) => put(knob(10.5, 14, 0x0d0d0e, null, [.35, .2, .3][i], 0xf4f4f4), x, 44));
        put(led(0xe9eef2), w / 2, 111);
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(25, 27, 7, 40), std(0x0a0a0b, { roughness: .6 })); ring.position.y = 3.5; put(ring, w / 2, 141);
        const well = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, .6, 30), std(0x020202)); well.position.y = 7.2; put(well, w / 2, 141);
        const fs = footswitch(true); fs.scale.setScalar(1.25); fs.position.y = 5; put(fs, w / 2, 141);
      } }
    ], grp => { sideJacks(grp, w, l, ...JACKS.p2.side); drawer(grp, 0, h + 1.2, -l / 2 + 8); }, { r: 4, f: 4 });
  }

  const KIND = { cp9: cp9, dyna: dyna, rat: rat, td: td, muff: muff, tcboost: tcboost, softsus: softsus, p2: p2, ss2: (d, o) => softsus(d, Object.assign({}, o, { eq: false })), pcmuff: pcmuff, lite: lite, ant: ant };
  /** key: a name in params.pedals. o: per-pedal options (label, sticker, knob, tag, worn, sliders). */
  function build(P, key, o) {
    o = o || {};
    const d = P.pedals[key];
    const g = BOSS[key] ? (window.BOSS_HM2 ? bossModel(key, d, o) : boss(key, d, o)) : KIND[key](d, o);
    const info = { t: o.label || d.n, s: d.fix ? d.note || '' : d.w + ' × ' + d.l + ' mm, ' + d.h + ' high · ' + (d.src || 'estimate') };
    if (BOSS[key] && window.BOSS_HM2) info.s += ' · shape: HM-2 model by axeldelval31, CC BY';
    g.traverse(m => { if (m.isMesh) m.userData.info = info; });
    return g;
  }
  /**
   * The jacks of a pedal for cables.js: { side: [back from the front, up] } or { back: [[across from the middle, ...], up] },
   * and dc: [across from the middle, up] for the power socket on the back. null for things that take no patch cable.
   */
  function jacks(P, key) {
    const d = P.pedals[key];
    if (BOSS[key]) {
      const kit = window.BOSS_HM2 && hmKit();
      if (!kit) return { side: [104, 22], dc: [0, 14] };
      const { geo, M } = kit, box = k => { if (!geo[k].boundingBox) geo[k].computeBoundingBox(); return geo[k].boundingBox; };
      const j = box('jacks'), c = box('dc');
      return {
        side: [(M.l / 2 - (j.min.z + j.max.z) / 2) * d.l / M.l, (j.min.y + j.max.y) / 2 * d.h / M.h],
        dc: [(c.min.x + c.max.x) / 2 * d.w / M.w, (c.min.y + c.max.y) / 2 * d.h / M.h]
      };
    }
    return JACKS[key] ? Object.assign({ dc: [0, 13] }, JACKS[key]) : null;
  }
  return { build, jacks };
})();
