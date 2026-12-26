/**
 * Plugs, patch cables and looms for a pedal board, worked out from where the pedals stand.
 *
 * Every jack gets a Switchcraft 228 (the flat right-angle 1/4 inch plug Gilmour's boards use) with a coloured
 * heat-shrink sleeve and a white marker on the cable. Each cable then finds its own way between the pedals
 * to the back of the board: to the loom along the back edge (Gilmour's boards) or over the back edge (mine).
 * Cables that share a gap lie on top of each other, so a crowded gap shows as a stack.
 *
 * Board coordinates: x from the left edge, s up the slope from the front edge, y off the board. Millimetres.
 * The plug's size is read from studio-right-board-close.jpg against the GE-7 it is plugged into.
 */
window.CableKit = (function () {
  const V3 = THREE.Vector3;
  const std = (c, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o || {})); m.color.convertSRGBToLinear(); return m; };
  const COL = { orange: 0xe8791f, yellow: 0xd8b62e, blue: 0x2a58bd, green: 0x4d6652, red: 0xb5302a, purple: 0x5c3870, grey: 0x8a8e88, black: 0x161617 };
  const SILVER = std(0xd9dce0, { metalness: .7, roughness: .32 }), WIRE = std(0x0c0c0d, { roughness: .5 }), TAG = std(0xf1f0e8, { roughness: .7 }), TIE = std(0x050506, { roughness: .4 });
  const sleeves = {}, sleeve = n => sleeves[n] || (sleeves[n] = std(COL[n] != null ? COL[n] : COL.orange, { roughness: .78 }));

  /**
   * The plug, in its own frame: +x out of the jack, +z the way the cable leaves.
   * It stands 13 mm off the pedal: a disc 19 across and 9 thick, a 12 mm tail, and the sleeve over the first 22 mm of cable.
   */
  const G = { cx: 7.5, r: 9.5, sleeve: 37.5, wire: 2.6, dc: 1.5, cell: 2.75, soft: 300 };
  const discG = new THREE.CylinderGeometry(G.r, G.r, 9, 28).rotateZ(Math.PI / 2).translate(G.cx, 0, 0);
  const capG = new THREE.CylinderGeometry(6.4, 7.6, 1.2, 24).rotateZ(-Math.PI / 2).translate(G.cx + 5.1, 0, 0);
  const tailG = new THREE.BoxGeometry(8, 12, 12).translate(G.cx, 0, 11.5);
  const slG = new THREE.CylinderGeometry(3.9, 3.9, 22, 14).rotateX(Math.PI / 2).translate(G.cx, 0, G.sleeve - 11);
  const dcG = new THREE.CylinderGeometry(3.6, 3.6, 12, 12).rotateX(Math.PI / 2).translate(0, 0, -6);
  function plug(at, out, dir, col) {
    const g = new THREE.Group(), info = { t: 'Switchcraft 228 plug', s: 'Flat right-angle ¼ inch mono plug, ' + col + ' heat-shrink sleeve. It stands 13 mm off the pedal.' };
    for (const m of [new THREE.Mesh(discG, SILVER), new THREE.Mesh(capG, SILVER), new THREE.Mesh(tailG, SILVER), new THREE.Mesh(slG, sleeve(col))]) { m.userData.info = info; g.add(m); }
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(out, new V3().crossVectors(dir, out), dir));
    g.position.copy(at);
    return g;
  }

  /** Black braided sleeving, as on the looms in the photos. */
  let braidTex = null;
  function braid() {
    if (braidTex) return braidTex;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = '#070708'; g.fillRect(0, 0, 64, 64);
    g.lineWidth = 2.2;
    for (let i = -64; i < 128; i += 8) {
      g.strokeStyle = '#1a1d26'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke();
      g.strokeStyle = '#14151b'; g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke();
    }
    braidTex = new THREE.CanvasTexture(c); braidTex.wrapS = braidTex.wrapT = THREE.RepeatWrapping; braidTex.encoding = THREE.sRGBEncoding;
    return braidTex;
  }
  /** A loom through the given points: a braided tube with a cable tie every so often. */
  function bundle(pts, R, o) {
    o = o || {};
    const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = curve.getLength();
    const t = braid().clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(len / (R * 2.2))), 3);
    const info = { t: o.name || 'Cable loom', s: o.note || 'Patch cables and power leads in black braided sleeving, tied every few inches' };
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, Math.round(len / 8)), R, 12), new THREE.MeshStandardMaterial({ map: t, roughness: .9 }));
    tube.userData.info = info; g.add(tube);
    for (const end of [0, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 12, 8), tube.material); cap.position.copy(curve.getPointAt(end)); cap.userData.info = info; g.add(cap); }
    const every = o.ties === 0 ? 0 : o.ties || 70;
    if (every && len > every) {
      const tg = new THREE.TorusGeometry(R + .5, .9, 6, 18);
      for (let d = every / 2; d < len; d += every) { const m = new THREE.Mesh(tg, TIE); m.position.copy(curve.getPointAt(d / len)); m.quaternion.setFromUnitVectors(new V3(0, 0, 1), curve.getTangentAt(d / len)); g.add(m); }
    }
    return g;
  }

  /** A small binary heap of [priority, value]. */
  function Heap() { this.a = []; }
  Heap.prototype.push = function (p, v) { const a = this.a; let i = a.length; a.push([p, v]); while (i) { const q = (i - 1) >> 1; if (a[q][0] <= p) break; a[i] = a[q]; i = q; } a[i] = [p, v]; };
  Heap.prototype.pop = function () {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= last[0]) break; a[i] = a[c]; i = c; } a[i] = last; }
    return top[1];
  };

  /**
   * The board as a grid of 2.75 mm cells. block: what stands there (pedals, plugs, lamp bases), costly to cross.
   * use: how many cables already lie there, so the next one runs beside them or, where there is no room, on top.
   */
  function Grid(W, L, pad) {
    const c = G.cell, nx = Math.ceil(W / c), ns = Math.ceil((L + pad) / c), n = nx * ns;
    const block = new Float32Array(n), use = new Float32Array(n), stamp = new Int32Array(n);
    const ci = x => Math.min(nx - 1, Math.max(0, Math.floor(x / c))), cj = s => Math.min(ns - 1, Math.max(0, Math.floor(s / c)));
    let tick = 0;
    function rect(x1, s1, x2, s2) {
      if (x1 > x2) { const t = x1; x1 = x2; x2 = t; } if (s1 > s2) { const t = s1; s1 = s2; s2 = t; }
      for (let j = cj(s1); j <= cj(s2); j++) for (let i = ci(x1); i <= ci(x2); i++) {
        const x = (i + .5) * c, s = (j + .5) * c;
        if (x >= x1 && x <= x2 && s >= s1 && s <= s2) block[j * nx + i] = G.soft;
      }
    }
    /** Cheapest way from (x0, s0) to row sGoal. Returns the cells, how high the cable lies in each, and how many cells cross something solid. */
    function path(x0, s0, sGoal, weight) {
      const g = new Float32Array(n).fill(Infinity), from = new Int32Array(n).fill(-1), done = new Uint8Array(n), heap = new Heap();
      const jg = cj(sGoal), start = cj(s0) * nx + ci(x0);
      g[start] = 0; heap.push(Math.abs(jg - cj(s0)), start);
      let end = -1;
      while (heap.a.length) {
        const u = heap.pop(); if (done[u]) continue; done[u] = 1;
        const i = u % nx, j = (u - i) / nx;
        if (j === jg) { end = u; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ns) continue;
          const v = b * nx + a; if (done[v]) continue;
          const cost = g[u] + (di && dj ? 1.4142 : 1) * (1 + block[v] + 2.2 * use[v]);
          if (cost < g[v]) { g[v] = cost; from[v] = u; heap.push(cost + Math.abs(jg - b), v); }
        }
      }
      const cells = []; for (let u = end; u >= 0; u = from[u]) cells.push(u); cells.reverse();
      let hits = 0; const pts = cells.map((u, k) => { if (k > 4 && block[u]) hits++; const i = u % nx; return { x: (i + .5) * c, s: ((u - i) / nx + .5) * c, lev: Math.floor(use[u]) }; });
      tick++;
      for (const u of cells) { const i = u % nx, j = (u - i) / nx; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ns) continue; const v = b * nx + a; if (stamp[v] !== tick) { stamp[v] = tick; use[v] += weight; } } }
      pts[0].x = x0; pts[0].s = s0;
      return { pts, hits };
    }
    return { rect, path };
  }

  /**
   * Plugs and cables for one board.
   * o: P, W, L, items [{p, x, s, plugs}], plugs {pedal key: [left or first, right or second]},
   *    goal 'loom' (a loom along the back edge, leaving at the side given by exit: -1 left, 1 right) or 'edge' (each cable over the back edge),
   *    tail(x, y): for 'edge', the points a cable follows after the edge, in the board's frame.
   * Returns { group, end, ends, count, patch, deep, crossed }: end is where the loom leaves the board (board frame, three.js axes),
   * deep how many cables lie on each other at the worst place, crossed how many found no free way round a pedal.
   */
  function board(o) {
    const P = o.P, W = o.W, L = o.L, grp = new THREE.Group(), jobs = [], grid = Grid(W, L, 8);
    grp.userData.cables = true;
    const V = (x, y, s) => new V3(x - W / 2, y, -s);
    const X = new V3(1, 0, 0), BACK = new V3(0, 0, -1);
    for (const it of o.items) { const d = P.pedals[it.p]; grid.rect(it.x - 2.5, it.s - 2.5, it.x + d.w + 2.5, it.s + d.l + 2.5); }
    for (const it of o.items) {
      const d = P.pedals[it.p], J = PedalKit.jacks(P, it.p), name = it.label || d.sn || d.n;
      if (!J) {
        /** The lamp's supply lead and the antenna's coax. */
        const side = o.goal === 'loom' ? (o.exit > 0 ? 1 : 0) : null;
        if (it.p === 'lite') jobs.push(side == null ? { x: it.x + d.w / 2, s: it.s + d.l + 3, h: 14, r: 1.8, w: .4, pre: V(it.x + d.w / 2, 14, it.s + d.l - 3), name: 'Lamp supply lead' } : { x: it.x + (side ? d.w + 4 : -4), s: it.s + d.l / 2, h: 14, r: 1.8, w: .4, pre: V(it.x + (side ? d.w - 3 : 3), 14, it.s + d.l / 2), name: 'Lamp supply lead' });
        if (it.p === 'ant') jobs.push({ x: it.x + (side ? d.w + 6 : -6), s: it.s + d.l / 2, h: 9, r: 2.3, w: .7, pre: V(it.x + (side ? d.w - 4 : 4), 9, it.s + d.l / 2), name: 'Antenna coax' });
        continue;
      }
      const cols = it.plugs || (o.plugs || {})[it.p] || ['orange', 'orange'];
      if (J.side) [-1, 1].forEach((sx, k) => {
        const xe = it.x + (sx > 0 ? d.w : 0), sj = it.s + J.side[0], h = J.side[1];
        grp.add(plug(V(xe, h, sj), new V3(sx, 0, 0), BACK, cols[k]));
        grid.rect(xe, sj - G.r - 1, xe + sx * 14, sj + G.sleeve - 3);
        jobs.push({ x: xe + sx * G.cx, s: sj + G.sleeve, h, r: G.wire, w: 1, tag: true, pre: V(xe + sx * G.cx, h, sj + 16), name: 'Patch cable, ' + name });
      });
      if (J.back) J.back[0].forEach((xj, k) => {
        const dir = xj < 0 ? -1 : 1, x0 = it.x + d.w / 2 + xj, sb = it.s + d.l, h = J.back[1];
        grp.add(plug(V(x0, h, sb), BACK, new V3(dir, 0, 0), cols[k]));
        grid.rect(x0 - dir * (G.r + 1), sb, x0 + dir * (G.sleeve - 3), sb + 14);
        jobs.push({ x: x0 + dir * G.sleeve, s: sb + G.cx, h, r: G.wire, w: 1, tag: true, pre: V(x0 + dir * 16, h, sb + G.cx), name: 'Patch cable, ' + name });
      });
      if (J.dc) {
        const x0 = it.x + d.w / 2 + J.dc[0], sb = it.s + d.l, h = J.dc[1];
        const pl = new THREE.Mesh(dcG, WIRE); pl.position.copy(V(x0, h, sb)); pl.userData.info = { t: 'Power plug', s: name }; grp.add(pl);
        jobs.push({ x: x0, s: sb + 13, h, r: G.dc, w: .4, pre: V(x0, h, sb + 6), name: 'Power lead, ' + name });
      }
    }
    /** Nearest the back first: those cables lie on the board, the ones from the front rows run over them. */
    jobs.sort((a, b) => b.s - a.s);
    const yL = 8, sL = L + 2, ends = [];
    let deep = 0, crossed = 0;
    for (const jb of jobs) {
      const res = grid.path(jb.x, jb.s, o.goal === 'loom' ? L - 3 : L + 2, jb.w), raw = res.pts, n = raw.length;
      if (res.hits > 3) crossed++;
      /** How high the cable lies: on the board, or on the cables already there. Smoothed so it rises and falls gently. */
      const lev = raw.map((_, k) => { let m = 0; for (let q = Math.max(0, k - 4); q <= Math.min(n - 1, k + 4); q++) m = Math.max(m, raw[q].lev); return m; });
      const levS = lev.map((_, k) => { let a = 0, c = 0; for (let q = Math.max(0, k - 4); q <= Math.min(n - 1, k + 4); q++) { a += lev[q]; c++; } return a / c; });
      deep = Math.max(deep, Math.max.apply(null, lev) + 1);
      const pts = [jb.pre, V(jb.x, jb.h, jb.s)];
      let dist = 0, lastK = 0;
      for (let k = 5; k < n; k += 5) {
        if (n - 1 - k < 3) k = n - 1;
        dist += Math.hypot(raw[k].x - raw[lastK].x, raw[k].s - raw[lastK].s); lastK = k;
        const f = Math.min(1, dist / 50), ease = f * f * (3 - 2 * f), base = jb.r + levS[k] * jb.r * 1.85;
        pts.push(V(raw[k].x, jb.h + (base - jb.h) * ease, raw[k].s));
      }
      if (lastK !== n - 1 && n > 1) pts.push(V(raw[n - 1].x, jb.r + levS[n - 1] * jb.r * 1.85, raw[n - 1].s));
      const xe = raw[n - 1].x;
      if (o.goal === 'loom') { pts.push(V(xe + o.exit * 12, yL - 1, sL - 1), V(xe + o.exit * 30, yL, sL)); ends.push(xe); }
      else if (o.tail) { pts.push(V(xe, jb.r + .6, L + 3)); for (const p of o.tail(xe, jb.r)) pts.push(p); ends.push(xe); }
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = curve.getLength();
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(20, Math.round(len / 6)), jb.r, 7), WIRE);
      tube.userData.info = { t: jb.name, s: jb.tag ? 'Screened cable about 5 mm thick, a numbered white marker near the plug' : 'Thin lead' }; grp.add(tube);
      if (jb.tag) {
        const u = Math.min(.9, 34 / len), m = new THREE.Mesh(new THREE.CylinderGeometry(jb.r + .7, jb.r + .7, 7, 10), TAG);
        m.position.copy(curve.getPointAt(u)); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), curve.getTangentAt(u)); m.userData.info = tube.userData.info; grp.add(m);
      }
    }
    let end = null;
    if (o.goal === 'loom' && ends.length) {
      /**
       * Along the back edge: loose cables from the far end up to the lamp, then three braided sleeves side by side
       * from the lamp to the edge of the board, as in the photos.
       */
      const lamp = o.items.find(it => it.p === 'lite'), far = o.exit > 0 ? Math.min.apply(null, ends) : Math.max.apply(null, ends), out = o.exit > 0 ? W + 6 : -6;
      const from = lamp ? lamp.x + (o.exit > 0 ? P.pedals.lite.w : 0) + o.exit * 12 : far;
      if ((from - far) * o.exit > 20) grp.add(bundle([V(far + o.exit * 20, yL - 2, sL), V((far + from) / 2, yL - 2, sL), V(from + o.exit * 10, yL - 1, sL)], 5.5, { ties: 0, name: 'Loose cables', note: 'Cables from the far end of the board, on their way to the loom' }));
      for (const [dy, ds] of [[-2.5, -6], [-2.5, 6], [6.5, 0]]) grp.add(bundle([V(from, yL + dy, sL + ds), V((from + out) / 2, yL + dy, sL + ds), V(out, yL + dy, sL + ds)], 5.8, { ties: 0 }));
      const tg = new THREE.TorusGeometry(12.5, 1, 6, 20).rotateY(Math.PI / 2).scale(1, .85, 1.15);
      for (let x = from + o.exit * 30; (out - x) * o.exit > 15; x += o.exit * 75) { const m = new THREE.Mesh(tg, TIE); m.position.copy(V(x, yL + .5, sL)); grp.add(m); }
      end = V(out, yL + .5, sL);
    }
    return { group: grp, end, ends, count: jobs.length, patch: jobs.filter(j => j.tag).length, deep, crossed };
  }

  return { board, bundle };
})();
