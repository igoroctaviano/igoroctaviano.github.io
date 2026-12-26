/**
 * Front panels of the rack units, one drawing per kind of unit.
 * Each panel is drawn in millimetres on a 19 inch face (483 mm wide), from the photos in reference/.
 * Knobs, switches, lamps and handles are real parts standing on the panel; the drawing lists them.
 *
 * RackFaces.build(u, W, H) returns { map, mat, parts }: the printed face, its material and a group of the standing parts,
 * centred on the panel, x across, y up, z out of the panel.
 */
window.RackFaces = (function () {
  const S = 4;
  const SANS = '"Helvetica Neue",Arial,sans-serif', NARROW = '"Arial Narrow","Helvetica Neue",Arial,sans-serif', FAT = 'Impact,"Arial Narrow",sans-serif';
  const SERIF = 'Georgia,"Times New Roman",serif', SCRIPT = '"Snell Roundhand","Brush Script MT","Apple Chancery",cursive';
  const MONO = 'Menlo,"Courier New",monospace', HAND = '"Marker Felt","Bradley Hand","Comic Sans MS",cursive';
  const INK = '#ecebe6', RED = '#ff3b28', GRN = '#62e052', AMB = '#ffb13a', BLU = '#4a80e6', LEDOFF = '#4a0f0b';
  const rad = a => (a - 90) * Math.PI / 180;
  /**
   * The smallest print. Measured on the photos, panel legends are about 2.4 to 2.8 mm high, whatever the unit,
   * so sizes written smaller than that are lifted most of the way there.
   */
  const small = size => size < 3.7 ? size + (3.7 - size) * .8 : size;

  /** Drawing tools. Lengths in mm; angles in degrees, clockwise from straight up. */
  function pen(g, parts) {
    const d = {
      g, parts,
      bg(c, W, H) { g.fillStyle = c; g.fillRect(0, 0, W, H); },
      brushed(x, y, w, h, a) { for (let i = 0; i < h / .45; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255,' : '0,0,0,') + a + ')'; g.fillRect(x, y + i * .45, w, .22); } },
      box(x, y, w, h, fill, stroke, sw, r) {
        g.beginPath();
        if (r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); } else g.rect(x, y, w, h);
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw || .35; g.stroke(); }
      },
      line(x1, y1, x2, y2, c, w) { g.strokeStyle = c || INK; g.lineWidth = w || .35; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); },
      poly(pts, fill, stroke, sw, open) {
        g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (!open) g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw || .35; g.lineJoin = 'round'; g.stroke(); }
      },
      dot(x, y, r, fill, stroke, sw) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw || .35; g.stroke(); } },
      arc(x, y, r, a0, a1, c, w) { g.strokeStyle = c || INK; g.lineWidth = w || .35; g.beginPath(); g.arc(x, y, r, rad(a0), rad(a1)); g.stroke(); },
      /** o: a (l, c, r), c colour, w weight, f font, i italic, ls letter spacing, fit forced width, glow, stroke, sw. */
      t(s, x, y, size, o) {
        o = o || {};
        if (!o.raw) size = small(size);
        g.font = (o.i ? 'italic ' : '') + (o.w || 700) + ' ' + size + 'px ' + (o.f || SANS);
        g.textAlign = o.a === 'l' ? 'left' : o.a === 'r' ? 'right' : 'center'; g.textBaseline = 'middle';
        if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px';
        g.save(); g.translate(x, y);
        if (o.rot) g.rotate(o.rot * Math.PI / 180);
        if (o.fit) { const m = g.measureText(s).width; if (m > 0) g.scale(o.fit / m, 1); }
        if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = S * size * .35; }
        if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || .4; g.lineJoin = 'round'; g.strokeText(s, 0, 0); }
        if (o.c !== 'none') { g.fillStyle = o.c || INK; g.fillText(s, 0, 0); }
        g.restore();
        if ('letterSpacing' in g) g.letterSpacing = '0px';
      },
      /** Lines of text, stacked. */
      tt(lines, x, y, size, o, lead) { const ld = Math.max(lead || size * 1.15, small(size) * 1.04); lines.forEach((s, i) => d.t(s, x, y + i * ld, size, o)); },
      led(x, y, r, c, on) {
        if (on) { const gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2); gr.addColorStop(0, c); gr.addColorStop(.3, c + 'aa'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); }
        d.dot(x, y, r, on ? c : '#2a0a08', on ? '#fff6' : '#5a2018', .25);
        if (on) d.dot(x - r * .25, y - r * .25, r * .35, '#fff9');
      },
      /** Small indicator in a chrome bezel, as on the Cornish units. */
      lamp(x, y, c, on) { d.dot(x, y, 2.3, '#3b3d40', '#77797c', .3); d.led(x, y, 1.5, c, on); },
      screw(x, y, r, c) { r = r || 3; d.dot(x, y, r, c || '#1b1c1e', '#3d3f42', .3); d.dot(x, y, r * .62, c ? null : '#26272a'); d.line(x - r * .55, y - r * .2, x + r * .55, y + r * .2, '#050505', r * .22); },
      jack(x, y, r) { r = r || 4.6; d.dot(x, y, r, '#a4a7ab', '#55575a', .3); d.dot(x, y, r * .72, '#6d7074'); d.dot(x, y, r * .46, '#050506'); },
      key(x, y, w, h, c, label, size, lc) { d.box(x, y, w, h, c || '#17171a', '#000', .25, .5); d.line(x + .5, y + .5, x + w - .5, y + .5, 'rgba(255,255,255,.16)', .3); if (label) d.t(label, x + w / 2, y + h / 2 + .1, size || 2, { c: lc || INK }); },
      arrow(x, y, s, dir, c) { const p = { u: [[-1, .6], [0, -.6], [1, .6]], d: [[-1, -.6], [0, .6], [1, -.6]], l: [[.6, -1], [-.6, 0], [.6, 1]], r: [[-.6, -1], [.6, 0], [-.6, 1]] }[dir]; d.poly(p.map(q => [x + q[0] * s, y + q[1] * s]), null, c || INK, .5, false); },
      ticks(x, y, r, n, a0, a1, c, len) { for (let i = 0; i < n; i++) { const a = rad(a0 + (a1 - a0) * i / (n - 1)); d.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + (len || 1)), y + Math.sin(a) * (r + (len || 1)), c || INK, .3); } },
      ring(x, y, r, labels, a0, a1, size, c) { labels.forEach((s, i) => { const a = rad(a0 + (a1 - a0) * i / (labels.length - 1)); d.t(s, x + Math.cos(a) * r, y + Math.sin(a) * r, size, { c: c || INK, w: 600, raw: size < 2 }); }); },
      /** Standing parts. */
      knob(x, y, dia, o) { d.dot(x + .6, y + .9, dia * .56, 'rgba(0,0,0,.45)'); parts.push(Object.assign({ k: 'knob', x, y, d: dia }, o || {})); },
      toggle(x, y, up) { d.dot(x + .5, y + .7, 5, 'rgba(0,0,0,.5)'); parts.push({ k: 'toggle', x, y, up: up !== false }); },
      btn(x, y, w, h, c, glow) { d.box(x - w / 2 - .6, y - h / 2 - .6, w + 1.2, h + 1.2, '#050506'); parts.push({ k: 'btn', x, y, w, h, c, glow }); },
      rocker(x, y, w, h, c) { d.box(x - w / 2 - .8, y - h / 2 - .8, w + 1.6, h + 1.6, '#060607', '#2c2d30', .3, .6); parts.push({ k: 'rocker', x, y, w, h, c: c || 0x111113 }); },
      jewel(x, y, r, c) { d.dot(x, y, r * 1.5, '#b9bcc0', '#66686b', .3); parts.push({ k: 'jewel', x, y, r, c }); },
      tube(x, y, dia, c) { d.dot(x, y, dia * .55, '#040405'); parts.push({ k: 'tube', x, y, d: dia, c }); },
      handle(x, y0, y1, c) { parts.push({ k: 'handle', x, y0, y1, c }); },
      /** Strip of embossed label tape. */
      tape(x, y, w, h, s, size, o) { d.box(x, y, w, h, (o && o.bg) || '#151517', '#3a3a3d', .25, .4); d.t(s, x + w / 2, y + h / 2 + .15, size, Object.assign({ w: 500, ls: size * .12 }, o || {})); },
      /** Red or green figures on a dark window. */
      digits(x, y, w, h, s, size, c, bg) { d.box(x, y, w, h, bg || '#1d0504', '#000', .3); d.t(s, x + w / 2, y + h / 2 + .2, size, { c: c || RED, glow: c || RED, i: true, w: 700, f: NARROW, ls: size * .08 }); }
    };
    return d;
  }

  /** The colour of the rack screws when a panel does not set its own: black in Gilmour's rack, bright in mine. */
  let EAR;
  function ears(d, W, H, u, c) {
    if (!c && EAR != null) c = '#' + EAR.toString(16).padStart(6, '0');
    const ys = u === 1 ? [H * .24, H * .76] : u === 2 ? [9, H - 9] : [9, 36, H - 36, H - 9];
    for (const x of [7.5, W - 7.5]) for (const y of ys) { d.dot(x + .5, y + .7, 4.9, 'rgba(0,0,0,.45)'); d.parts.push({ k: 'screw', x, y, r: 4.2, c: c ? parseInt(c.slice(1), 16) : undefined, a: ((x * 7 + y * 13) % 31) / 10 }); }
  }
  const selector = (d, x, y, labels, a0, step, size) => {
    labels.forEach((s, i) => {
      const a = rad(a0 + i * step), c = Math.cos(a), sn = Math.sin(a);
      d.line(x + c * 7.5, y + sn * 7.5, x + c * 12.5, y + sn * 12.5, INK, .4);
      d.t(s, x + c * 14.5, y + sn * 14.5, size, { a: c > .25 ? 'l' : c < -.25 ? 'r' : 'c', w: 700 });
    });
  };

  /** ---------- the panels ---------- */
  const F = {};

  F.furman = (d, u, W, H, o) => {
    d.bg('#0c0c0e', W, H);
    d.t('ON', 32, 10.5, 3.6, { w: 500 }); d.t('OFF', 32, 37, 3.6, { w: 500 }); d.rocker(47.5, 23, 9, 18); d.t('LIGHTS', 46.5, 41.6, 3.4, { w: 500 });
    d.dot(38.5, 10.5, .9, '#2a2a2c'); d.dot(38.5, 37, .9, '#2a2a2c');
    d.t('FURMAN', 66, 8.6, 7.6, { a: 'l', c: '#3b8bea', i: true, w: 900, fit: 33 });
    d.t('PL-8', 66, 16.3, 4.6, { a: 'l', c: '#8d8d8a', w: 500 });
    d.t('POWER CONDITIONER', 66, 22.6, 4.6, { a: 'l', c: '#5e5e62', w: 500, fit: 54 }); d.t('AND LIGHT MODULE', 66, 28.4, 4.6, { a: 'l', c: '#5e5e62', w: 500, fit: 50 });
    d.tube(151, 21.5, 33, o.tube); d.t('PULL', 181, 22, 4, { w: 500 });
    /** The two dimmer knobs and their label are an addition to Gilmour's units; a stock PL-8 has none. */
    if (o.tape) { d.knob(217, 25, 10, { a: -35, h: 9 }); d.knob(268, 25, 10, { a: 25, h: 9 }); d.tape(226, 3.6, 32, 11, 'D I M', 5.4); }
    d.t('PULL', 304, 22, 4, { w: 500 }); d.tube(336, 21.5, 33, o.tube);
    d.t('ON', 414.5, 7.2, 3.6, { w: 500 }); d.t('OFF', 414.5, 33.5, 3.6, { w: 500 }); d.jewel(407, 21, 2.6, 0xff3b1c);
    d.rocker(433, 20.7, 19, 18.5, 0xe2331f); d.line(446.5, 9, 446.5, 31, '#77797c', .3);
    d.t('SWITCHED OUTLETS', 432, 39.8, 3.6, { w: 500, fit: 42 });
    ears(d, W, H, u);
  };

  F.tc2290 = (d, u, W, H, o) => {
    d.bg('#0b0b0d', W, H);
    d.t('TC 2290 DYNAMIC DIGITAL DELAY + EFFECTS CONTROL PROCESSOR', 39, 6.6, 5.6, { a: 'l', fit: 226 });
    d.t('t.c. electronic', 446, 6.2, 7.4, { a: 'r', w: 900, fit: 50 });
    const secs = [[39, 69, 'INPUT'], [70, 112, 'FEEDBACK'], [113, 156, 'OUTPUT  VOLUMES'], [157, 212, 'MODULATION'], [213, 230, 'PAN'], [231, 248, 'DYN'], [250, 304, 'DELAY'], [305, 347, 'KEYBOARD'], [349, 377, 'PRESET'], [378, 408, 'ASSIGN'], [409, 425, 'EXT.'], [426, 444, 'SPEC.']];
    for (const s of secs) { d.box(s[0], 12, s[1] - s[0] - .8, 71, null, INK, .45, 1.6); const w = Math.min(s[2].length * 2.05 + 2, s[1] - s[0] - 5); d.box((s[0] + s[1]) / 2 - w / 2 - .4, 10.4, w, 3.4, '#0b0b0d'); d.t(s[2], (s[0] + s[1]) / 2 - .4, 12.2, 1.9, { w: 600, fit: s[2].length * 2.05 > s[1] - s[0] - 7 ? s[1] - s[0] - 7 : 0 }); }
    const K = '#202024';
    /** Input: meter, delay on, gain. */
    [RED, AMB, GRN, GRN, GRN].forEach((c, i) => { d.box(43, 22 + i * 4.2, 2.2, 2.6, i > 1 ? c : '#3a1410'); d.t(['+3', '0', '−3', '−10', '−20'][i], 46.6, 23.4 + i * 4.2, 1.9, { w: 500, a: 'l', raw: true }); });
    d.box(56.5, 20.4, 5, 1.6, RED); d.t('DELAY ON', 61, 24.4, 1.7, { w: 500, fit: 13 }); d.key(56, 26.5, 9, 9, K);
    d.t('INPUT GAIN', 54, 47.5, 2, { w: 500 }); d.knob(54, 65, 22, { a: 0, h: 13 });
    /** A display with its arrow keys and two more keys. */
    const num = (x0, val, w, labs, keys, win) => {
      /** One dark window holds the figures and the legends beside them. */
      d.box(x0 + 2.5, 19.5, win || 37, 16, '#1d0504', '#000', .3);
      d.digits(x0 + 3, 20, w, 15, val, 14.5);
      labs.forEach((s, i) => d.t(s, x0 + w + 4, 22.6 + i * 3.5, 1.6, { a: 'l', w: 500, c: i ? '#8f6f68' : '#d9b0a6' }));
      d.box(x0 + 4.5, 43.5, 4, 1.5, GRN);
      d.key(x0 + 3, 52.6, 9.4, 9.6, K); d.arrow(x0 + 7.7, 57.4, 2.4, 'u'); d.key(x0 + 3, 64.4, 9.4, 9.6, K); d.arrow(x0 + 7.7, 69.2, 2.4, 'd');
      keys.forEach((s, i) => { const x = x0 + 14 + i * 11; d.key(x, 64.4, 10, 9.6, K); d.box(x + 2.5, 55.6, 3, 1.2, '#6a4a1c'); d.t(s, x + 4.5, 61.3, 1.6, { w: 500 }); if (i) d.line(x + 4.5, 40, x + 4.5, 53.6, INK, .35); });
    };
    num(70, o.v1 || '79', 20, ['LEVEL', 'HIGH', 'LOW'], ['INV.', 'SELECT']);
    num(113, o.v2 || '63', 20, ['DELAY', 'DIRECT', 'PAN'], ['INV.', 'SELECT']);
    num(157, o.v3 || '40', 20, ['SINE', 'RAND', 'ENV', 'TRIG'], [], 52);
    d.t('OSC. / THRESHOLD', 184, 15.6, 1.6, { w: 500 });
    d.tt(['DELAY', 'PAN', 'DYN'], 196, 22.6, 1.6, { w: 500, a: 'l', c: '#8f6f68' }, 3.5);
    d.t('SPEED', 164, 50, 1.6, { w: 500 }); d.t('DEPTH', 176, 50, 1.6, { w: 500 });
    d.key(171.5, 52.6, 9.4, 9.6, K); d.arrow(176.2, 57.4, 2.4, 'u'); d.key(171.5, 64.4, 9.4, 9.6, K); d.arrow(176.2, 69.2, 2.4, 'd');
    for (const [x, s] of [[185, 'WAVE\nFORM'], [198, 'SELECT']]) { d.key(x, 64.4, 10, 9.6, K); d.tt(s.split('\n'), x + 4.5, s.length > 6 ? 57.8 : 61.3, 1.6, { w: 500 }, 2.2); d.line(x + 4.5, 40, x + 4.5, 53.6, INK, .35); }
    for (const [x, a, b] of [[213, 'MOD.', 'DELAY\nDIRECT'], [231, 'MOD.', 'REVERSE']]) {
      d.box(x + 6.5, 19.5, 3, 1.2, '#6a4a1c'); d.t(a, x + 8, 24, 1.7, { w: 500 }); d.key(x + 3.5, 26.5, 9, 9, K);
      d.tt(b.split('\n'), x + 8, b.length > 8 ? 57.4 : 61.3, 1.6, { w: 500 }, 3.6); d.box(x + 6.5, 51.2, 3, 1.2, '#6a4a1c'); d.key(x + 3.5, 64.4, 10, 9.6, K);
    }
    d.box(253, 16.5, 3, 1.3, AMB); d.t('TIME', 260.5, 17.2, 1.7, { w: 500 });
    d.digits(253, 19.5, 48, 16, o.v4 || '470', 14.5); d.box(254.5, 43.5, 4, 1.5, GRN);
    d.key(253, 52.6, 9.4, 9.6, K); d.arrow(257.7, 57.4, 2.4, 'u'); d.key(253, 64.4, 9.4, 9.6, K); d.arrow(257.7, 69.2, 2.4, 'd');
    ['MOD.', 'SAMPLE', 'LEARN'].forEach((s, i) => { const x = 264 + i * 12.5; d.key(x, 64.4, 10.2, 9.6, K); d.box(x + 3, 55.6, 3, 1.2, '#6a4a1c'); d.t(s, x + 4.7, 61.3, 1.6, { w: 500 }); });
    ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', 'ENTER'].forEach((s, i) => { const x = 308.5 + (i % 3) * 12.6, y = 19.5 + Math.floor(i / 3) * 15.4; d.key(x, y, 10.6, 11.5, K, s, s.length > 1 ? 1.2 : 5.6); });
    d.digits(351.5, 19.5, 24, 16, o.v5 || '26', 14.5); d.box(354, 43.5, 4, 1.5, GRN); d.line(363, 46, 363, 58, INK, .35);
    d.t('PRESET STORE', 363, 61.3, 1.6, { w: 500 }); d.key(352.5, 64.4, 10.2, 9.6, K); d.key(364, 64.4, 10.2, 9.6, K);
    d.t('KEY A', 385.5, 24, 1.6, { w: 500 }); d.t('KEY B', 400, 24, 1.6, { w: 500 }); d.key(381, 26.5, 9.5, 9, K); d.key(395.5, 26.5, 9.5, 9, K);
    d.line(379, 46, 389, 46, INK, .4); d.t('MIDI', 393, 46.2, 1.7, { w: 500 }); d.line(397, 46, 406.5, 46, INK, .4);
    d.box(383, 55.6, 3, 1.2, '#6a4a1c'); d.box(398, 55.6, 3, 1.2, RED); d.t('CHANNEL ENABLE', 393, 61.3, 1.6, { w: 500 }); d.key(381, 64.4, 10.2, 9.6, K); d.key(395.5, 64.4, 10.2, 9.6, K);
    d.t('EFFECTS', 417, 15.6, 1.5, { w: 500 });
    for (let i = 0; i < 5; i++) { d.box(412, 20 + i * 4.3, 2.6, 1.4, '#6a4a1c'); d.t('' + (i + 1), 419, 20.8 + i * 4.3, 1.8, { w: 500 }); }
    d.box(415, 43.5, 4, 1.5, GRN); d.line(417, 46, 417, 58, INK, .35); d.t('CHANGE', 417, 61.3, 1.6, { w: 500 }); d.key(412.2, 64.4, 10.2, 9.6, K);
    d.box(433, 19.5, 3, 1.2, '#6a4a1c'); d.key(430, 26.5, 9.5, 9, K); d.line(426, 46, 430, 46, INK, .4); d.t('POWER', 435, 46.2, 1.6, { w: 500 }); d.line(440, 46, 443, 46, INK, .4);
    d.rocker(434.6, 66, 7.5, 13);
    if (o.tape) { d.tape(447.5, 30.5, 25, 11, 'MIDI', 6.6); d.tape(447.5, 45.5, 25, 11, o.tape, 6.6); }
    for (const y of [22, 68]) for (const x of [26, 458]) d.dot(x, y, 1.3, '#1d1d20', '#333', .2);
    ears(d, W, H, u);
  };

  F.univibe = (d, u, W, H) => {
    d.bg('#050506', W, H);
    const L = (s, x, y, sz) => d.t(s, x, y, sz || 4.6, { f: FAT, w: 400, ls: .35 });
    L('VOLUME', 61, 5.6); L('INTENSITY', 139, 5.6); L('SLOW SPEED', 190, 5.6); L('FAST', 228, 5.6); L('FAST SPEED', 267, 5.6); L('POWER', 418, 5.6);
    for (const x of [61, 139, 190, 267]) {
      d.arc(x, 25, 11.2, -140, 140, INK, .55); d.ticks(x, 25, 11.2, 9, -140, 140, INK, 1.6); d.ring(x, 25, 15, ['3', '5', '7', '9'], -100, 100, 2.6);
      L('MIN.', x - 9, 39.8, 2.9); L('MAX.', x + 9, 39.8, 2.9);
      d.knob(x, 25, 14.5, { a: [-30, 10, 60, -70][[61, 139, 190, 267].indexOf(x)], h: 12, ptr: 0x6aa0ff });
    }
    d.box(89, 16, 23, 15, null, INK, .6, .6); d.box(90.2, 17.2, 10.3, 12.6, '#d8281c'); d.box(100.5, 17.2, 10.3, 12.6, '#f4f2ee');
    d.parts.push({ k: 'rocker', x: 100.5, y: 23.5, w: 20, h: 12, c: 0xf2efe8, c2: 0xd8281c });
    L('CHORUS', 91, 40.2, 3.4); L('VIBRATO', 113, 40.2, 3.4); d.line(91, 37.6, 91, 33, INK, .4); d.line(113, 37.6, 113, 33, INK, .4);
    d.toggle(228, 24); L('SLOW/REMOTE', 228, 40.2, 3.4);
    d.t('Uni-Vibe', 345, 25, 22, { f: SCRIPT, i: true, w: 700, c: '#f6f4ee', fit: 92, stroke: '#f6f4ee', sw: .5 });
    d.jewel(419, 23, 4, 0xff2a1a);
    ears(d, W, H, u);
  };

  F.ips33b = (d, u, W, H, o) => {
    const C = '#201b22';
    d.bg(C, W, H); d.brushed(0, 0, W, H, .018);
    d.rocker(46, 20, 8, 14, 0x141416); d.box(44.3, 15.5, 3.4, 2, '#c8281c');
    d.t('IPS', 58, 11.5, 3.6, { a: 'l', w: 900, i: true }); d.line(66.5, 11.5, 92, 11.5, INK, .5);
    d.t('33B', 75, 24, 15.5, { w: 900, c: C, stroke: INK, sw: .8, fit: 34 });
    d.t('SUPER HARMONY MACHINE', 40, 39.6, 2.6, { a: 'l', w: 600, fit: 86, ls: 1.2 });
    d.line(132, 39.4, 430, 39.4, '#8c8894', .35);
    d.box(99, 11, 67, 18, o.off ? '#70786a' : '#93a777', '#000', .4);
    if (!o.off) { d.t(o.l1 || '97 Whammy UP', 103, 16.6, 4.6, { a: 'l', f: MONO, w: 600, c: '#33431f' }); d.t(o.l2 || 'Mix 100%', 162, 24, 4.6, { a: 'r', f: MONO, w: 600, c: '#33431f' }); }
    ['0dB', '6dB', '12dB', '18dB'].forEach((s, i) => { d.t(s, 174.5, 13 + i * 4.4, 1.7, { a: 'r', w: 500 }); d.box(176, 12.2 + i * 4.4, 2.6, 1.5, i < 2 ? '#3a1410' : GRN); });
    d.t('HEADROOM', 175, 33, 1.6, { w: 500 });
    d.t('PROGRAM NUMBER', 207, 8, 1.7, { w: 500 }); d.digits(192, 11, 30, 16, o.num || '888', 12.5);
    d.t('OVERFLOW', 198, 33, 1.6, { w: 500 }); d.t('BYPASS', 216, 33, 1.6, { w: 500 });
    const K = '#2a252c';
    d.key(236, 14, 10, 11, K); d.t('COMPARE', 241, 33, 1.6, { w: 500 });
    d.key(248.5, 8.5, 10, 10, K); d.arrow(253.5, 13.5, 2.6, 'u'); d.key(248.5, 20.5, 10, 10, K); d.arrow(253.5, 25.5, 2.6, 'd');
    d.key(261, 14, 10, 11, K); d.t('STORE', 266, 33, 1.6, { w: 500 });
    d.line(238, 37, 248, 37, INK, .3); d.t('PROGRAM', 253.5, 37, 1.6, { w: 500 }); d.line(259, 37, 270, 37, INK, .3);
    d.key(279, 14, 10, 11, K); d.arrow(284, 19.5, 2.6, 'l'); d.key(291.5, 8.5, 10, 10, K); d.arrow(296.5, 13.5, 2.6, 'u'); d.key(291.5, 20.5, 10, 10, K); d.arrow(296.5, 25.5, 2.6, 'd'); d.key(304, 14, 10, 11, K); d.arrow(309, 19.5, 2.6, 'r');
    d.line(280, 37, 289, 37, INK, .3); d.t('PARAMETER', 296.5, 37, 1.6, { w: 500 }); d.line(304, 37, 313, 37, INK, .3);
    ['TITLE', 'UTILITY', 'BYPASS'].forEach((s, i) => { d.key(323 + i * 13, 14, 11.5, 11, K); d.t(s, 328.7 + i * 13, 33, 1.6, { w: 500, fit: 11.5 }); });
    ['DATA ENTRY/MIX', 'OUTPUT LEVEL', 'INPUT LEVEL'].forEach((s, i) => { const x = 377 + i * 25.5; d.ticks(x, 19, 7.2, 11, -140, 140, INK, 1.3); d.knob(x, 19, 10.5, { a: [-20, 30, -45][i], h: 10 }); d.t(s, x, 33, 1.6, { w: 500, fit: [23, 22, 20][i] }); });
    for (let i = 0; i < 6; i++) d.dot(441.5 + (i % 2) * 1.6, 18.4 + Math.floor(i / 2) * 1.6, .55, INK);
    d.t('DigiTech', 445.5, 20, 5.2, { a: 'l', w: 800, fit: 24 });
    ears(d, W, H, u);
  };

  F.pcm70 = (d, u, W, H, o) => {
    d.bg('#0c0c0e', W, H);
    d.t('HEADROOM', 48, 5.4, 2, { w: 500 }); d.t('INPUT', 72, 5.4, 2, { w: 500 });
    ['0dB', '6', '12', '18', '24'].forEach((s, i) => { d.t(s, 47.5, 12 + i * 5.4, 2, { a: 'r', w: 500 }); d.box(50, 10.8 + i * 5.4, 4.4, 2.5, [RED, AMB, GRN, GRN, GRN][i]); });
    d.ticks(71, 23.5, 9.2, 11, -140, 140, INK, 1.2); d.knob(71, 23.5, 14, { a: -20, h: 11 }); d.t('0', 64.5, 36.4, 2, { w: 500 }); d.t('10', 78, 36.4, 2, { w: 500 });
    d.t('PCM 70', 99, 5.4, 2.7, { a: 'l', w: 600 }); d.t('DIGITAL EFFECTS PROCESSOR', 120, 5.4, 2.3, { a: 'l', w: 500 });
    d.box(95, 27.5, 232, 13, '#4a7bd8');
    d.box(99, 9.5, 97, 18.5, '#04070b', '#000', .4);
    if (!o.off) d.t(o.disp || '43 TIME', 105, 19, 7, { a: 'l', f: MONO, w: 600, c: '#52d8f4', glow: '#3fc0f0', ls: 1 });
    d.knob(217, 21.5, 24, { a: 0, h: 12, ptr: 0x0c0c0e });
    const K = '#141417';
    d.key(241, 8.5, 11, 10.5, K); d.arrow(246.5, 13.7, 2.6, 'u'); d.key(241, 21.5, 11, 10.5, K); d.arrow(246.5, 26.7, 2.6, 'd');
    for (let i = 0; i < 10; i++) { const x = 258 + (i % 5) * 13.2, y = 8.5 + Math.floor(i / 5) * 13; d.key(x, y, 11.6, 10.5, K); d.t('' + i, x + 2.4, y + 2.6, 1.8, { w: 500 }); }
    [['PGM', 331, 8.5], ['REG', 331, 21.5], ['LOAD', 349, 8.5], ['BYP', 349, 21.5]].forEach(k => d.key(k[1], k[2], 11.5, 10.5, K, k[0], 2));
    d.box(334, 33, 3, 1.4, GRN);
    d.t('POWER', 433, 5.4, 2, { w: 500 }); d.rocker(435, 22, 8, 14);
    d.t('lexicon', 459, 21, 5.4, { w: 800, fit: 21 }); d.line(448.5, 25.4, 469.5, 25.4, INK, .5);
    ears(d, W, H, u);
  };

  F.mxr = (d, u, W, H, o) => {
    d.bg('#09090b', W, H); d.box(24, 2.5, 433, H - 5, '#0e0e11', '#2a2a2e', .4, 1);
    d.box(31, 10, 35, 15, '#0e0e11', '#6c96ee', 1.3, 3.2); d.t('MXR', 48.5, 18, 10, { w: 900, fit: 27, stroke: '#6c96ee', sw: .5 });
    for (const s of [[69, 62], [190, 36], [266, 120]]) d.box(s[0], 15.2, s[1], 4.6, '#4172dc');
    d.digits(133, 8, 55, 24, o.off ? '' : (o.disp || '0405'), 19, RED, '#2a0705'); d.t('DELAY TIME ms', 160, 34.4, 2.2, { w: 500, raw: true });
    d.t('BANDWIDTH (Hz)', 246, 8, 2.2, { w: 500 });
    [['16k', 233], ['8k', 246], ['4k', 260]].forEach((b, i) => { d.led(b[1], 15.5, 1.5, RED, i === 0); d.t(b[0], b[1], 23.5, 2, { w: 500 }); });
    d.t('DELAY SYSTEM II', 389, 17.5, 5.6, { a: 'l', w: 800, fit: 62 });
    d.led(371, 30, 1.2, RED, false); d.t('-12dB', 371, 25.5, 1.6, { w: 500 }); d.led(392, 30, 1.2, RED, false); d.t('LIMIT', 392, 25.5, 1.6, { w: 500 });
    d.t('POWER', 47, 57, 2.2, { w: 500 }); d.dot(47, 70, 4.2, '#77797c'); d.dot(47, 70, 3, '#111113'); d.parts.push({ k: 'btn', x: 47, y: 70, w: 5, h: 5, c: 0x1a1a1c, round: true });
    const ks = [[79, 'SPEED', -60], [119, 'WIDTH', 100], [160, 'FINE', -20], [279, 'MIX', 150], [343, 'REGEN', 120], [383, 'LEVEL', -100]];
    for (const k of ks) { d.t(k[1], k[0], 38.5, 2.3, { w: 500 }); d.ticks(k[0], 55, 9.6, 3, -140, 140, INK, .9); d.knob(k[0], 55, 15, { a: k[2], h: 12, ptr: 0xd8d05a }); }
    d.arc(208, 55, 14.2, -140, 140, '#4172dc', 3.6); d.knob(208, 55, 19, { a: 25, h: 13 });
    d.t('0.1', 70, 68, 1.6, { w: 500 }); d.t('Hz', 79, 68.5, 1.6, { w: 500 }); d.t('20', 88, 68, 1.6, { w: 500 }); d.t('0%', 110, 68, 1.6, { w: 500 }); d.t('100%', 129, 68, 1.6, { w: 500 });
    d.poly([[79, 73], [79, 77], [90, 77]], null, INK, .35, true); d.t('SWEEP', 99, 77, 2.1, { w: 500 }); d.poly([[108, 77], [119, 77], [119, 73]], null, INK, .35, true);
    d.poly([[160, 73], [160, 77], [172, 77]], null, INK, .35, true); d.t('DELAY SET', 184, 77, 2.1, { w: 500 }); d.poly([[196, 77], [208, 77], [208, 73]], null, INK, .35, true);
    const pb = (x, y) => { d.dot(x, y, 3.6, '#77797c'); d.dot(x, y, 2.6, '#101012'); d.parts.push({ k: 'btn', x, y, w: 4.4, h: 4.4, c: 0x161618, round: true }); };
    d.tt(['DRY', 'DEFEAT'], 247, 50, 2, { w: 500 }, 3); pb(247, 70); d.line(251, 70, 307, 70, INK, .35); d.t('DRY', 268, 66.8, 1.6, { w: 500 }); d.t('DELAY', 290, 66.8, 1.6, { w: 500 });
    d.tt(['INVERT', 'DELAY'], 311, 50, 2, { w: 500 }, 3); pb(311, 70);
    d.t('OFF', 334, 68, 1.6, { w: 500 }); d.t('FULL', 352, 68, 1.6, { w: 500 }); d.t('dB', 383, 68.5, 1.6, { w: 500 }); d.t('+20', 392, 68, 1.6, { w: 500 });
    d.led(414, 40.5, 1.6, RED, false); d.led(434, 40.5, 1.6, RED, false);
    d.tt(['REPEAT', 'HOLD'], 414, 50, 2, { w: 500 }, 3); d.tt(['DELAY', 'BYPASS'], 434, 50, 2, { w: 500 }, 3); pb(414, 70); pb(434, 70);
    for (const x of [28, 453]) for (const y of [7, H - 7]) d.dot(x, y, 1.2, '#1d1d20', '#333', .2);
    ears(d, W, H, u);
  };

  F.vent = (d, u, W, H) => {
    d.bg('#0c0c0d', W, H);
    for (let r = 0, y = 5.5; y < H - 4.5; y += 3.6, r++) for (let x = 30 + (r % 2) * 2.1; x < W - 29; x += 4.2) d.dot(x, y, 1.35, '#020202');
    ears(d, W, H, u);
  };

  F.empty = (d, u, W, H) => {
    d.bg('#030304', W, H);
    for (const x of [7.5, W - 7.5]) { d.box(x - 7.5, 0, 15, H, '#101012'); for (let y = 6; y < H; y += 14.8) d.box(x - 1.6, y - 1.6, 3.2, 3.2, '#000'); }
  };

  F.mistress = (d, u, W, H) => {
    d.bg('#060607', W, H);
    const L = (s, x, y, sz) => d.t(s, x, y, sz || 3.4, { w: 700, ls: .25 });
    const g = [[62, 'SPEED', 0x7d8a5e], [94, 'RANGE', 0x7d8a5e], [125, 'COLOUR', 0x7d8a5e], [177, 'SPEED', 0xd9d9d4], [208, 'DEPTH', 0xd9d9d4], [255, 'SPEED', 0xdc2a1e], [285, 'DEPTH', 0xdc2a1e], [331, 'SPEED', 0xd9d9d4], [362, 'DEPTH', 0xd9d9d4]];
    g.forEach((k, i) => { L(k[1], k[0], 6.6); d.knob(k[0], 23, 11.5, { a: [-40, 35, 20, -30, 40, -60, 10, -45, 30][i], h: 10, c: k[2], metal: k[2] === 0xd9d9d4, ptr: 0x2a4fb0 }); });
    L('ELECTRIC MISTRESS', 93, 38.8, 3.6); L('MONO  CHORUS', 193, 38.8, 3.6); L('TREMULATOR', 270, 38.8, 3.6); L('LEFT CHORUS', 346, 38.8, 3.6);
    L('+9V', 405, 6.6, 3); L('+18V', 425, 6.6, 3); d.lamp(405, 22, RED, true); d.lamp(425, 22, RED, true); L('S/N 264', 415, 38.5, 2.4);
    ears(d, W, H, u);
  };

  F.dynacord = (d, u, W, H, o) => {
    const P = '#dddcd7', K = '#3c3c3c', R = '#c8452e';
    d.bg(P, W, H); d.brushed(0, 0, W, H, .02);
    const sec = (x, w, s) => { d.box(x, 5.5, w, 33, null, '#6c6c6a', .4, 2.6); const tw = s.length * 1.7 + 3; d.box(x + w / 2 - tw / 2, 4.3, tw, 2.6, P); d.t(s, x + w / 2, 5.6, 2.4, { c: R, w: 600, ls: .2 }); };
    sec(54, 61, 'PRE-AMP'); sec(125, 150, 'ROTOR-EFFECT'); sec(281, 71, 'SPEED-CONTROL');
    const kn = (x, dia, a) => { d.ticks(x, 21.5, dia * .68, 9, -140, 140, K, 1); d.knob(x, 21.5, dia, { a, h: 10, c: 0x8d9094, ptr: 0x1c1c1c }); };
    d.led(66, 13.5, 1, RED, true); d.t('PEAK', 68.6, 13.6, 1.7, { c: R, w: 600, a: 'l', fit: 8 }); kn(94, 13, -20); d.ring(94, 21.5, 11.5, ['3', '4', '5', '6', '7', '8'], -70, 70, 1.6, K); d.t('GAIN', 94, 35.6, 2, { c: K, w: 600 });
    kn(149, 13, 10); d.t('ROTOR-BALANCE', 149, 35.6, 2, { c: K, w: 600 }); d.t('BASS', 139, 30.8, 1.5, { c: K, w: 500 }); d.t('TREBLE', 160, 30.8, 1.5, { c: K, w: 500 });
    kn(186, 10, -45); d.t('BASIS', 186, 35.6, 2, { c: K, w: 600 }); d.t('STEREO 1', 174, 9.4, 1.5, { c: K, w: 500, raw: true, fit: 11 }); d.t('STEREO 2', 199, 9.4, 1.5, { c: K, w: 500, raw: true, fit: 11 }); d.t('MONO', 172, 12.6, 1.5, { c: K, w: 500, raw: true, fit: 7 }); d.t('SUPER', 200, 12.6, 1.5, { c: R, w: 500, raw: true, fit: 8 }); d.t('STEREO', 201, 15.6, 1.5, { c: R, w: 500, raw: true, fit: 9 });
    kn(220, 13, 30); d.t('VOLUME', 220, 35.6, 2, { c: K, w: 600 });
    d.t('EFFECT', 252, 11.4, 1.9, { c: K, w: 600 }); d.toggle(252, 22); d.t('OFF', 252, 34, 1.9, { c: K, w: 600 });
    d.led(289, 14.5, .8, GRN, false); d.t('TREBLE', 291.5, 14.6, 1.6, { c: K, w: 500, a: 'l' }); d.led(289, 30, .8, GRN, false); d.t('BASS', 291.5, 30.1, 1.6, { c: K, w: 500, a: 'l' });
    d.toggle(309, 22); d.tt(['FAST', 'SLOW/REM', 'STOP'], 318, 17.6, 1.9, { c: K, w: 600, a: 'l' }, 4.4);
    if (o.trim) {
      d.t('SLOW', 377, 6.6, 2.4, { c: K, w: 600 }); d.t('SPEED', 405, 6.6, 2.4, { c: K, w: 600 }); d.t('FAST', 433, 6.6, 2.4, { c: K, w: 600 });
      [363, 391, 420, 447].forEach((x, i) => { d.dot(x, 21, 8.6, '#19191b', '#f1f1ee', .5); d.ticks(x, 21, 6.6, 9, -140, 140, '#f1f1ee', 1.4); d.knob(x, 21, 10, { a: [-20, 15, -40, 30][i], h: 10 }); d.t(i % 2 ? 'TREBLE' : 'BASS', x, 36.2, 2.2, { c: K, w: 600 }); });
    } else {
      d.dot(372, 21, 6.4, '#1a1a1c', '#555', .4); d.dot(372, 21, 3.4, '#050505'); d.t('POWER', 372, 34.6, 2, { c: K, w: 600 });
      d.t('DYNACORD', 425, 14.5, 5.8, { c: '#1c1c1c', w: 800, fit: 44 }); d.t('CLS 222', 425, 24.5, 4.6, { c: '#3a3a3a', w: 500, fit: 30 });
    }
    if (o.handles) { d.handle(22, 6, H - 6, 0x74777b); d.handle(W - 22, 6, H - 6, 0x74777b); }
    ears(d, W, H, u, '#2a2b2d');
  };

  F.samson = (d, u, W, H) => {
    d.bg('#a9a8b6', W, H); d.brushed(0, 0, W, H, .05);
    for (let i = 0; i < 5; i++) d.line(8, 31 + i * 2, 78 - i * 6, 31 + i * 2, '#4b59b8', .7);
    d.t('UHF', 84, 36, 4.6, { w: 900, c: '#26262c' }); d.t('Synth Series', 100, 36.6, 2.4, { w: 500, c: '#26262c', f: SERIF });
    d.tape(4, 8.5, 60, 11.5, 'ELECTRIC', 6.2, { bg: '#0c0c0e', w: 600 }); d.tape(419, 8.5, 60, 11.5, 'ACOUSTIC', 6.2, { bg: '#0c0c0e', w: 600 });
    const meter = x => { d.box(x, 11.5, 44, 21, '#15181b', '#4a4a52', .4, 1); d.box(x + 4, 14.5, 17, 4.2, '#d8281c'); d.box(x + 28, 20.5, 12, 3.6, '#c43a24'); for (let i = 0; i < 5; i++) d.box(x + 4 + i * 4.4, 20.8, 3.4, 3, '#4aa06a'); d.t('AF LEVEL', x + 22, 35.6, 1.6, { w: 500, c: '#2a2a30' }); };
    meter(130); meter(342);
    [[86, 22], [110, 22], [191, 25], [299, 22], [325, 22], [404, 25]].forEach((p, i) => { d.ticks(p[0], p[1], 6.6, 9, -140, 140, '#33333a', 1); d.knob(p[0], p[1], 9.5, { a: [-30, 0, 120, -20, 10, 130][i], h: 9, c: 0xecebe6, ptr: 0x222226 }); });
    d.t('GROUP', 86, 6.5, 1.7, { w: 500, c: '#2a2a30' }); d.t('GROUP', 299, 6.5, 1.7, { w: 500, c: '#2a2a30' });
    d.t('SAMSON', 244, 8.2, 5.6, { w: 900, c: '#25252b', fit: 34 }); d.t('DUAL UHF SYNTHESIZED DIVERSITY RECEIVER', 244, 13.6, 1.5, { w: 500, c: '#3a3a42', fit: 38 });
    d.box(235.5, 19, 17, 6.4, '#44b89a', '#1c5c4c', .3, .6); d.t('POWER', 244, 22.3, 2, { w: 600, c: '#0c2c24' });
    d.t('UR-5D', 244, 36, 7.4, { w: 900, c: '#8f8ea6', fit: 44 });
    const note = (x, y, w, s, r) => { d.g.save(); d.g.translate(x, y); d.g.rotate(r * Math.PI / 180); d.box(-w / 2, -4.6, w, 9.2, '#f3f2ec', '#b9b8b0', .2); d.t(s, 0, .3, 6, { f: HAND, w: 500, c: '#2a44b0' }); d.g.restore(); };
    note(119, 6.4, 30, 'ACO-MK', -3); note(321, 5.2, 34, 'ACO - 5', 3); note(113, 38.6, 28, 'Elec-2', -4);
    ears(d, W, H, u, '#2a2b2d');
  };

  F.peterson = (d, u, W, H, o) => {
    d.bg('#0a0a0c', W, H);
    d.box(27, 7, 431, 78, null, INK, .75, 4.5);
    d.t('ON', 75, 51, 2.5, { w: 500 }); d.box(72.2, 56, 5.6, 12.5, '#050506', '#2a2a2d', .3); d.box(73, 60.5, 4, 5, '#1c1c1f'); d.t('OFF', 75, 74, 2.5, { w: 500 });
    /** Strobe window. */
    const g = d.g; g.beginPath(); g.moveTo(113, 50); g.lineTo(117, 38); g.quadraticCurveTo(144, 18, 171, 38); g.lineTo(175, 50); g.lineTo(144, 67); g.closePath(); g.fillStyle = '#c21d14'; g.fill();
    const gr = g.createRadialGradient(144, 44, 2, 144, 44, 30); gr.addColorStop(0, 'rgba(255,90,60,.55)'); gr.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = gr; g.fill();
    for (const s of [-1, 1]) { g.save(); g.translate(144, 67); g.scale(s, 1); d.poly([[-31, -17], [0, 0], [0, -7], [-29.5, -23]], '#17090a', '#e9e7e0', .3); for (let i = 1; i < 9; i++) { const k = i / 9; d.line(-31 + 31 * k, -17 + 17 * k, -29.5 + 29.5 * k, -23 + 16 * k, '#e9e7e0', .5); } g.restore(); }
    d.t('♭ <', 114, 26.5, 3, { w: 500 }); d.t('> ♯', 174, 26.5, 3, { w: 500 }); d.t('A3=440 HZ', 100, 56, 1.8, { w: 500 }); d.t('A3=440 HZ', 188, 56, 1.8, { w: 500 });
    d.t('NOTE', 224, 22.5, 2.7, { w: 500 });
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'].forEach((s, i) => { const a = rad(-60 + i * 30); d.t(s, 224 + Math.cos(a) * 12.6, 60 + Math.sin(a) * 12.6, 2.6, { w: 700, c: i > 8 || i === 0 ? '#e8452e' : INK }); });
    d.knob(224, 60, 15, { a: -20, h: 13, c: 0xc9ccd0, metal: true, ptr: 0x111111 });
    d.t('VERNIER', 283, 22.5, 2.7, { w: 500 }); d.arc(283, 46, 11, -55, 55, '#a51b12', 6); d.ticks(283, 46, 8.6, 11, -50, 50, '#f3c9b8', 4.6); d.t('♭ <', 266, 30, 2.4, { w: 500 }); d.t('> ♯', 300, 30, 2.4, { w: 500 });
    d.knob(283, 61, 9, { a: 10, h: 11, c: 0xc9ccd0, metal: true, ptr: 0x111111 });
    d.t('peterson', 382, 36, 12.5, { w: 800, fit: 80 }); d.t('STROBE TUNER', 382, 52.5, 5.2, { w: 400, fit: 71, ls: .3 }); d.t('MODEL', 362, 60.5, 5.2, { w: 400, fit: 32 }); d.t('R450', 399, 60.5, 5.6, { w: 800, fit: 32 });
    d.poly([[4, 102], [134, 102], [145, 91], [164, 120], [177, 96], [190, 102], [479, 102]], null, INK, .8, true);
    d.box(298.5, 97.5, 9, 9, '#eeede8', '#777', .3, .6); d.t('MUTE', 303, 113.5, 2.3, { w: 500 });
    d.dot(348, 102, 3.4, '#1a1a1c', '#444', .4); d.dot(348, 102, 1.5, '#000'); d.t('MIC', 348, 113.5, 2.3, { w: 500 });
    d.jack(389, 102, 5); d.t('INPUT', 389, 113.5, 2.3, { w: 500 }); d.jack(419, 102, 5); d.t('OUTPUT', 419, 113.5, 2.3, { w: 500 });
    d.tt(['U.S. PATENT 3,952,625', 'MADE IN U.S.A.'], 55, 118, 1.6, { w: 500 }, 2.4);
    for (const x of [60, 100, 300, 440]) d.screw(x, x === 100 || x === 300 ? 11.5 : 78, 1.6);
    if (o.handles) { d.handle(44, 14, H - 14, 0xc9ccd0); d.handle(W - 44, 14, H - 14, 0xc9ccd0); }
    ears(d, W, H, u);
  };

  F.f2b = (d, u, W, H, o) => {
    d.bg('#09090b', W, H);
    const mine = o.style === 'mine', face = mine ? '#232325' : '#3b2622', ink = '#f0eee8';
    d.box(37, 3.5, 412, H - 7, face); d.brushed(37, 3.5, 412, H - 7, mine ? .05 : .03);
    if (mine) for (const x of [0, W - 31]) { d.box(x, 6, 31, H - 12, '#4b83ad', '#2c5676', .4, 1.2); d.brushed(x, 6, 31, H - 12, .05); }
    else for (const x of [42.5, 443.5]) for (const y of [12, 32]) d.screw(x, y, 2.2, '#b08d3c');
    const ch = (x0, name) => {
      d.t(name, x0 + 10.5, 7.6, 4, { f: SERIF, w: 700, c: ink });
      for (const dx of [0, 21]) { d.dot(x0 + dx, 22, 5.4, '#0b0b0c', '#2a2a2c', .5); d.dot(x0 + dx, 22, 2.6, '#000'); d.t(dx ? '2' : '1', x0 + dx, 36.5, 3, { f: SERIF, w: 700, c: ink }); }
      d.t('BRIGHT', x0 + 40, 12.2, 1.8, { c: ink, w: 600 }); d.toggle(x0 + 40, 24);
      ['VOLUME', 'BASS', 'MIDDLE', 'TREBLE'].forEach((s, i) => {
        const x = x0 + 60 + i * 31.2; d.t(s, x, 6.8, 1.9, { c: ink, w: 600 });
        d.ring(x, 24, 11.4, ['2', '3', '4', '5', '6', '7', '8'], -120, 120, 1.7, ink);
        d.knob(x, 24, 15, mine ? { a: [-40, 10, 30, -15][i], h: 9, c: 0x101012, cap: 0xd92a22 } : { a: [150, 140, 160, 145][i], h: 12 });
      });
    };
    ch(63, 'Ch. A'); ch(250.5, 'Ch. B');
    d.led(431, 22, 1.5, RED, true);
    ears(d, W, H, u, mine ? '#9aa0a6' : null);
  };

  /** ---------- Pete Cornish units of the 1994 rack ---------- */
  const CORN = '#070708';
  const lab = (d, s, x, y, sz, o) => d.t(s, x, y, sz || 4.4, Object.assign({ w: 700, ls: .22 }, o || {}));
  const loop = (d, x, y, s, on, gap) => { d.toggle(x, y); d.lamp(x + (gap || 13), y, RED, on); s.split('\n').forEach((t, i, a) => lab(d, t, x + (gap || 13) + 9, y + (i - (a.length - 1) / 2) * 5.2, 4.3, { a: 'l' })); };

  F.mididisp = (d, u, W, H, o) => {
    d.bg(CORN, W, H);
    d.tape(10, 2.5, 62, 12.5, 'MIDI ch 16', 7.6);
    lab(d, 'AC', 47, 21.5, 3.6); d.lamp(47, 33.5, RED, true);
    d.box(60, 13, 310, 23, '#150303', '#000', .4);
    d.t(o.disp || '53 SHINE ON', 66, 24.8, 19, { a: 'l', f: MONO, w: 700, c: RED, glow: RED, ls: 2.4 });
    for (const p of [[392, 14.5], [403, 22], [392, 29.5], [381, 22]]) { d.g.save(); d.g.translate(p[0], p[1]); d.g.rotate(Math.PI / 4); d.box(-4.2, -4.2, 8.4, 8.4, '#111113', '#232326', .3, .6); d.g.restore(); }
    d.key(431, 8, 11, 10, '#101012'); lab(d, 'EXIT', 446, 13.4, 3.4, { a: 'l' });
    d.btn(436.5, 29.5, 11, 9, 0xe32a1c, true); lab(d, 'ENTER', 446, 29.8, 3.4, { a: 'l' });
    ears(d, W, H, u);
  };

  F.routing5 = (d, u, W, H) => {
    d.bg(CORN, W, H);
    d.toggle(38, 19); lab(d, 'RESET', 46, 19.2, 2.7, { a: 'l' });
    [['+32V', 38], ['+24V', 51], ['+5V', 67]].forEach(v => { d.lamp(39, v[1], RED, true); lab(d, v[0], 48, v[1] + .2, 2.9, { a: 'l' }); });
    d.tt(['GUITAR/EFFECTS', 'ROUTING UNIT', 'S/N 216/A', 'FEB 1994'], 78, 45.5, 2.3, { a: 'l', w: 700 }, 5.8);
    lab(d, 'PRE-AMP OUTPUT', 149, 12.2, 5, { fit: 52 });
    d.box(124, 25.5, 50, 8, '#0c1408', '#000', .3); for (let i = 0; i < 20; i++) d.box(124.8 + i * 2.46, 26.4, 1.9, 6.2, i < 16 ? '#b9f06a' : '#e8f0c0');
    d.line(163, 34, 163, 37, INK, .4); lab(d, '0dB', 163, 40.5, 2.6); d.knob(153, 65, 13, { style: 'chicken', a: 60 });
    lab(d, 'VOLUME ROUTING', 246, 11.6, 5, { fit: 52 });
    d.toggle(240, 29); d.toggle(240, 54, false);
    [['BYPASS', 22, AMB, false], ['ON', 35, GRN, true], ['GUITAR', 48, GRN, true], ['STEEL', 61, AMB, false]].forEach(v => { d.led(254, v[1], 1.5, v[2], v[3]); lab(d, v[0], 262, v[1] + .2, 4.2, { a: 'l' }); });
    /** Loop switches 1 to 8, and 9, 10, 19 to 24. */
    const ys = [16, 41, 67, 103, 129, 154, 179, 204];
    ['1 BOSS COMP', '2 MXR COMP', '3 IBANEZ\n   COMP', '4 WHAMMY', '5 HYPERFUZZ', '6 P.C. MUFF', '7 TUBE\n  DRIVER 1', '8 RAT'].forEach((s, i) => loop(d, 306, ys[i], s, i === 0));
    ['9 SOFT SUS', '10 SOV.\n    MUFF', '19 MXR DDL', '20 TC 2290', '21 PCM 70', '22 DOPPOLA', '23 LESLIE', '24 L. CHORUS'].forEach((s, i) => loop(d, 369, ys[i], s, i === 3 || i === 5 || i === 7, 12));
    d.toggle(425, 16); d.lamp(437, 16, RED, false);
    lab(d, 'EFFECTS CONTROL SWITCHES', 352, 85, 4.6, { fit: 86 });
    lab(d, 'DRY DEFEAT', 433, 31, 4.6, { fit: 36 }); lab(d, 'ECHO RETURNS', 433, 49, 4.6, { fit: 44 });
    d.tt(['— BOARD', '— OFF', '— ON'], 409, 80, 2.5, { a: 'l', w: 700 }, 5);
    [[436, 63, -50], [441, 94, 40], [436, 131, 150], [436, 183, 155]].forEach(k => d.knob(k[0], k[1], 13, { style: 'chicken', a: k[2] }));
    lab(d, 'INPUT SELECT', 46, 88, 4.6, { fit: 41 });
    d.toggle(40, 107); d.toggle(40, 132, false);
    [['RADIO', 100, GRN, false], ['CABLE', 113, AMB, true], ['GUITAR', 126, GRN, true], ['STEEL/AUX', 138, AMB, false]].forEach(v => { d.led(52, v[1], 1.5, v[2], v[3]); lab(d, v[0], 62, v[1] + .2, 4.2, { a: 'l' }); });
    lab(d, 'MONO', 131, 98.6, 2.8); lab(d, 'OUTPUT SIGNAL MONITORS', 185, 98, 4.6, { fit: 78 }); lab(d, 'STEREO', 242, 98.6, 2.8);
    for (const x of [131, 225, 259]) { d.box(x - 4.4, 109, 8.8, 28, '#0c1408', '#000', .3); for (let i = 0; i < 10; i++) d.box(x - 3.4, 110 + i * 2.65, 6.8, 2, '#d9f7a0'); }
    selector(d, 133, 174, ['GUITAR', 'STEEL', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -165, 30, 2.8); d.knob(133, 174, 12, { style: 'chicken', a: -105 });
    selector(d, 242, 171, ['PRE-AMP', 'VOL GL/STR', 'ECHO SEND', '19', '20', '21', '22', '23', '24', 'STEREO OUT'], -135, 30, 2.8); d.knob(242, 171, 12, { style: 'chicken', a: -15 });
    lab(d, 'AUX', 48, 180, 3.2); d.jack(48, 198);
    d.jack(90, 204); d.box(102, 200, 23, 7, null, '#3a3a3d', .3); lab(d, 'MONITOR', 113.5, 203.7, 3.2); d.dot(90, 214.5, 2.2, '#2f5fd8');
    d.jack(214, 202); d.jack(268, 202); lab(d, 'L', 226, 203, 3.4); lab(d, 'MONITOR', 241.5, 203, 3.2); lab(d, 'R', 257, 203, 3.4); d.dot(241, 210.5, 2.2, '#f07a1c');
    for (const y of [40, H / 2, H - 40]) for (const x of [22, 461]) d.screw(x, y, 2.2);
    ears(d, W, H, u);
  };

  F.routing2 = (d, u, W, H) => {
    d.bg(CORN, W, H);
    d.lamp(42, 21, RED, true); lab(d, '+32V', 51, 21.2, 2.9, { a: 'l' }); d.lamp(42, 33.5, RED, true); lab(d, '+24V', 51, 33.7, 2.9, { a: 'l' });
    d.jack(73, 17); d.box(84.5, 9, 23, 7, null, '#3a3a3d', .3); lab(d, 'MONITOR', 96, 12.7, 3.2); d.dot(76, 28, 2.2, '#2f5fd8');
    selector(d, 105, 46, ['INPUT', '11', '12', '13', '14', '15', '16', '17', '18', 'OUTPUT'], -135, 30, 2.8); d.knob(105, 46, 12, { style: 'chicken', a: 105 });
    lab(d, 'MONO', 155, 15.5, 4.2); d.box(149.6, 26, 8.8, 25, '#0c1408', '#000', .3); for (let i = 0; i < 9; i++) d.box(150.6, 27 + i * 2.62, 6.8, 2, '#d9f7a0');
    [['11 TUBE 2', '12 EL. MIST'], ['13 UNIVIBE', '14 CHORUS'], ['15 TREM', '16 EQ.‘C’'], ['17 EQ.‘A’', '18 EQ.‘B’']].forEach((p, i) => { const x = [176, 239, 303, 366][i]; loop(d, x, 23, p[0], i === 0, 12.5); loop(d, x, 55, p[1], false, 12.5); });
    d.tt(['S/N 259', 'JAN 1994'], 421, 32, 2.3, { a: 'l', w: 700 }, 9);
    ears(d, W, H, u);
  };

  F.voicebox = (d, u, W, H) => {
    d.bg(CORN, W, H);
    [['+32V', 44, 22, RED], ['−15V', 60, 22, RED], ['+24V', 44, 34, RED], ['−15V', 60, 34, GRN], ['+12V', 44, 46, RED], ['+9V', 45, 58, RED]].forEach(v => { lab(d, v[0], v[1], v[2] - 5.6, 2.7); d.lamp(v[1], v[2], v[3], true); });
    lab(d, 'S/N 263 FEB 1994', 46, 73.5, 2.2);
    d.line(75, 9, 75, 80, INK, .6); d.line(171, 9, 171, 80, INK, .6);
    lab(d, 'ON', 96, 8.5, 3.6); d.btn(95, 26, 12, 12, 0xe02a1c);
    d.box(108.5, 4.6, 23, 7, null, '#3a3a3d', .3); lab(d, 'MONITOR', 120, 8.3, 3.2); d.jack(119, 19.5); d.dot(121, 30.5, 2, '#f07a1c');
    lab(d, 'VOLUME', 146, 8.5, 3.6); d.knob(144, 27, 17, { a: 55, h: 12, c: 0xf0efea, ptr: 0x111111 });
    lab(d, 'VOICE', 121, 39.5, 4.4); lab(d, 'BOX', 121, 47.5, 4.4);
    d.knob(94, 59, 13, { style: 'chicken', a: -60 }); d.knob(143, 58, 13, { style: 'chicken', a: -70 });
    lab(d, 'DOPPOLA', 97, 73.5, 3.4); lab(d, 'V.B. VOL', 124, 73.5, 3.4); lab(d, 'MAIN', 148, 73.5, 3.4);
    /** The graphic equaliser. */
    d.box(187, 14.5, 56, 35, '#0a0a0b', '#1f1f22', .4);
    ['100', '200', '400', '800', '1.6k', '3.2k', '6.4k', 'Level'].forEach((s, i) => { const x = 191.5 + i * 6.8 + (i === 7 ? 1.6 : 0); d.t(s, x, 17.5, 1.5, { w: 500 }); for (let k = 0; k < 5; k++) d.line(x - 1.8, 22 + k * 5.4, x + 1.8, 22 + k * 5.4, '#c9c8c3', .3); d.line(x, 21, x, 45, '#3a3a3d', .5); d.box(x - 1.7, [34, 35, 35, 35, 36, 35, 34, 30][i] - 2.6, 3.4, 5.2, '#f1f0ea', '#555', .25, .8); });
    d.box(178, 63, 74, 17, '#f1f0ea', '#111', .5); d.box(181, 68, 33, 10, '#0c0c0d'); d.t('CORNISH', 197.5, 73.2, 7.4, { w: 500, c: '#f1f0ea', fit: 30 }); d.t('Pete', 197, 65.6, 3, { f: SERIF, i: true, w: 500, c: '#111' });
    for (let i = 0; i < 4; i++) d.line(217, 67.5 + i * 3, 249 - (i % 2) * 6, 67.5 + i * 3, '#333', .3);
    lab(d, 'E.Q. ON', 278, 6.4, 3.4); d.btn(278, 24, 12, 12, 0x2f6fe0);
    d.box(290.5, 2.6, 23, 7, null, '#3a3a3d', .3); lab(d, 'MONITOR', 302, 6.3, 3.2); d.jack(302, 17.5); d.dot(302, 27.5, 2, '#f07a1c');
    lab(d, 'VOLUME', 327, 6.4, 3.4); d.knob(329, 25, 17, { a: -30, h: 12, c: 0xf0efea, ptr: 0x111111 });
    d.poly([[294, 40], [261, 40], [261, 80.5], [343, 80.5], [343, 40], [310, 40]], null, INK, .6, true);
    d.jack(302, 39.5); d.dot(302, 49.5, 2, '#f07a1c'); d.jack(302, 60); lab(d, 'R', 293, 49.5, 3.2); lab(d, 'L', 293, 69.5, 3.2);
    d.knob(278, 59, 17, { a: 0, h: 12, c: 0xe22a1e, ptr: 0xf4f4f4 }); d.knob(329, 58, 17, { a: -10, h: 12, c: 0xe22a1e, ptr: 0xf4f4f4 });
    lab(d, 'LEFT', 277, 70.8, 3.4); lab(d, 'RIGHT', 327, 70.8, 3.4); lab(d, 'MAIN MASTER VOLUME', 302, 76.8, 3.6, { fit: 68 });
    lab(d, 'DOPPOLA', 391, 5.6, 3.2); d.led(366, 18, 1.6, GRN, true); d.toggle(390, 18); d.dot(414, 16, 1.6, '#c9ccd0', '#555', .3);
    lab(d, 'REMOTE/SLOW', 366, 27.5, 3.2); lab(d, 'FAST', 415, 26.5, 3.2);
    for (const [x, s] of [[367, '264'], [415, '700']]) { d.dot(x, 49, 11.5, '#1a1a1c', '#3a3a3d', .5); d.dot(x, 49, 8.6, '#a9acb0', '#55575a', .4); d.box(x - 5.4, 46.2, 10.8, 5.6, '#e8e7e0', '#111', .4, .8); d.t(s, x, 49.2, 3.4, { w: 700, c: '#111', ls: .6 }); }
    lab(d, 'SPEED', 390, 73.5, 3.2); d.t('264', 366, 72, 7, { f: HAND, w: 500, c: '#3f7fe8', rot: -8 }); d.t('490', 418, 67.5, 7, { f: HAND, w: 500, c: '#2a3f8a', rot: -6 });
    ears(d, W, H, u);
  };

  F.sendret = (d, u, W, H) => {
    d.bg(CORN, W, H);
    [['+32V', 63], ['+24V', 82], ['+9V', 102], ['+7V', 119]].forEach(v => { lab(d, v[0], v[1], 8.4, 2.7); d.lamp(v[1], 24, RED, true); });
    lab(d, 'SEND', 202, 6.4, 3.6); d.knob(198, 24, 13, { style: 'chicken', a: -70 }); lab(d, 'RETURN', 253, 6.2, 3.6); d.knob(255, 24, 13, { style: 'chicken', a: 60 });
    lab(d, 'S/R ON', 305, 5.4, 3.4); d.btn(304, 24, 12, 12, 0x2f6fe0);
    d.box(321.5, 1.8, 23, 7, null, '#3a3a3d', .3); lab(d, 'MONITOR', 333, 5.5, 3.2); d.jack(335, 23);
    lab(d, 'ACOUSTIC  ON', 367, 5, 3.4); d.btn(366, 24, 12, 12, 0x1f8f86);
    lab(d, 'ACOUSTIC  D.I.', 420, 16, 3.6); lab(d, 'S/N 265', 418, 26.5, 2.3);
    ears(d, W, H, u);
  };

  F.emo = (d, u, W, H) => {
    d.bg('#09090b', W, H);
    d.box(37, 8, 97, H - 16, null, INK, .6, 3); d.box(171, 8, 272, H - 16, null, INK, .6, 3);
    for (let i = 0; i < 3; i++) { d.box(60 + i * 15.5, 4.5, 14, 12, '#09090b', INK, .6); d.t('EMO'[i], 67 + i * 15.5, 10.8, 9.5, { w: 900 }); }
    d.t('SYSTEMS', 46, 6.4, 1.5, { w: 500 });
    d.led(62, 30, 2, RED, true); d.t('POWER', 70, 30.2, 2.5, { a: 'l', w: 600 }); d.led(62, 43, 2, AMB, true); d.t('FUSE FAIL', 70, 43.2, 2.5, { a: 'l', w: 600 });
    d.dot(62, 60, 5.2, '#141416', '#3a3a3d', .5); d.line(58.6, 60, 65.4, 60, '#000', 1); d.t('13 Amp H.R.C.', 71, 60.2, 2.5, { a: 'l', w: 600 });
    d.tt(['DISCONNECT POWER', 'BEFORE CHANGING FUSE'], 42, 72.5, 1.5, { a: 'l', w: 500 }, 2.3); d.t('This equipment must be earthed', 133, 72.5, 1.5, { a: 'r', w: 500, fit: 44 });
    d.t('POWER', 215, 14.6, 4.4); d.t('DISTRIBUTION', 307, 14.6, 4.4, { fit: 50 }); d.t('SYSTEM', 400, 14.6, 4.4);
    d.box(270, 19.5, 74, 8, null, INK, .45); d.t('10AMP  FILTER', 307, 23.7, 3.4, { w: 600 });
    d.tt(['Made in England by', 'E.M.O. SYSTEMS LTD. Durham City'], 307, 68, 1.7, { w: 500 }, 2.8);
    for (const p of [[182, 30], [432, 30], [182, 68], [432, 68], [125, 30]]) d.screw(p[0], p[1], 1.8);
    ears(d, W, H, u);
  };

  F.volts = (d, u, W, H) => {
    d.bg('#09090b', W, H);
    [['240V', '1a', 76], ['120V', '1a', 110], ['12V', '2a', 140]].forEach(v => {
      d.tape(v[2] - 12, 5, 24, 8.4, v[0], 4.2, { bg: '#1c1c1f', w: 700 }); d.led(v[2], 26, 2.2, AMB, true);
      d.tape(v[2] - 8, 37, 16, 8.4, v[1], 4.2, { bg: '#1c1c1f', w: 700 }); d.knob(v[2], 62, 12, { h: 7, noPtr: true });
    });
    for (const p of [[46, 22], [437, 22], [46, 68], [437, 68]]) d.screw(p[0], p[1], 1.8, '#3a2c1a');
    ears(d, W, H, u);
  };

  /** Bottom of the 1994 case: the pedal power panel and the drawer. Drawn to their own size. */
  F.pcma = (d, u, W, H) => {
    d.bg('#0a0a0c', W, H);
    d.t('PCMA S/N 262 FEB 94', 14, 9, 3.2, { a: 'l' }); d.tape(W - 96, 4.5, 64, 9, 'UPPER ROW +18VDC', 3.2, { w: 700 });
    d.t('O/P', 16, 32, 3.6);
    'ABCDEFGHIJKL'.split('').forEach((s, i) => { const x = 36 + i * (W - 96) / 11; d.t(s, x, 32, 4); d.lamp(x + 2, 22, RED, i > 5); d.lamp(x + 2, 43, RED, i < 6 || i > 7); });
    d.tape(34, 49, 62, 9, 'LOWER ROW +9VDC', 3.2, { w: 700 });
    for (const y of [26, 64]) d.screw(W - 10, y, 2.6, '#9a9da1');
    for (const x of [W * .3, W * .68]) { d.box(x - 24, H - 22, 48, 11, '#040405', '#1f1f22', .4, 5); d.box(x - 21, H - 20, 42, 5, '#17171a', null, 0, 2.5); }
  };
  F.gdrawer = (d, u, W, H) => {
    d.bg('#0c0c0d', W, H); d.box(3, 3, W - 6, H - 6, null, '#1c1c1f', .8, 2);
    d.box(W / 2 - 62, H / 2 - 11, 124, 22, '#040405', '#232326', .6, 2); d.box(W / 2 - 58, H / 2 - 8, 116, 7, '#1a1a1d', null, 0, 1);
  };

  /** ---------- units only my rack has ---------- */
  F.aat = (d, u, W, H) => {
    d.bg('#0d0d0f', W, H);
    d.poly([[56, 12.5], [58.5, 6.5], [60, 11], [62, 6.5], [63.5, 11], [65.5, 6.5], [68, 12.5]], null, INK, .7, true); d.line(63, 9, 70, 9, INK, .5);
    d.tt(['Advanced Audio', 'Technologies'], 72, 8, 1.9, { a: 'l', w: 500 }, 2.6);
    d.dot(73, 24, 6.6, '#2a2a2d'); d.parts.push({ k: 'btn', x: 73, y: 24, w: 11, h: 11, c: 0x0a0a0b, round: true }); d.t('POWER', 73, 36.6, 2.2, { w: 500 });
    [['POWER', 'OK', RED, 108], ['BANKS', 'OK', BLU, 123], ['GND', 'OK', GRN, 138], ['WIRING', 'OK', GRN, 153], ['PROTECTION', 'FAULT', RED, 168]].forEach(v => { d.led(v[3], 24.5, 1.2, v[2], false); d.t(v[0], v[3], 33.2, 1.7, v[0].length > 8 ? { w: 500, fit: 13.4 } : { w: 500 }); d.t(v[1], v[3], 36.7, 1.7, { w: 500 }); });
    d.box(226, 14.5, 33, 16, '#2a2c8a', '#000', .5, .6); d.box(228, 16.5, 29, 12, '#3b3fb4');
    d.t('POWER CONDITIONER', 365, 16.6, 2.6, { a: 'r', w: 500, ls: .9 }); d.t('PWC-2 CI G2', 365, 24.5, 7.6, { a: 'r', w: 800, fit: 49 }); d.t('CUSTOM INSTALLATION', 365, 31.2, 1.7, { a: 'r', w: 500, ls: 1.1 });
    d.line(193, 36.6, 365, 36.6, INK, .6);
    d.box(369, 5.5, 46, 28.5, '#070708', '#2c2c2f', .6, 1.6);
    d.poly([[378, 19.5], [384, 10.5], [400, 10.5], [406, 19.5], [400, 28.5], [384, 28.5]], '#111113', '#3a3a3d', .5);
    for (const x of [384.5, 392, 399.5]) d.dot(x, x === 392 ? 17.6 : 19.5, 1.5, '#000', '#333', .3);
    d.t('ALWAYS  ON', 392, 38.4, 2, { w: 500 });
    d.screw(38, 16, 1.8); d.screw(38, 34, 1.8); d.screw(444, 16, 1.8); d.screw(444, 34, 1.8);
    ears(d, W, H, u, '#b0b3b7');
  };

  F.quadraverb = (d, u, W, H, o) => {
    d.bg('#101012', W, H);
    d.t('ALESIS', 40, 6.8, 4.2, { a: 'l', w: 800, fit: 24 }); d.line(40, 9.6, 64, 9.6, INK, .4);
    d.t('QUADRAVERB', 71, 7.4, 7.4, { a: 'l', w: 900, i: true, c: '#3d8fd6', fit: 63 });
    d.t('20K BANDWIDTH SIMULTANEOUS DIGITAL EFFECTS PROCESSOR', 140, 6.8, 1.6, { a: 'l', w: 500, fit: 66 });
    ['CLIP', '-6 dB', '-12 dB', '-18 dB'].forEach((s, i) => { d.t(s, 50, 18.6 + i * 5.2, 1.8, { a: 'r', w: 500 }); d.led(53.5, 18.5 + i * 5.2, .8, i ? GRN : RED, false); });
    for (const [x, s, a] of [[77, 'INPUT', -30], [106, 'OUTPUT', 150]]) { d.ticks(x, 23, 9.2, 11, -140, 140, INK, 1); d.knob(x, 23, 13.5, { a, h: 11 }); d.t(s, x, 38.4, 2.3, { w: 500 }); }
    d.box(139, 13, 66, 19, o.off === false ? '#b8a23a' : '#2c2414', '#000', .5, .8);
    const K = '#55575b';
    for (const [x, s] of [[241, 'PAGE'], [261, 'VALUE']]) { d.arrow(x, 10, 2.8, 'u'); d.key(x - 7, 14, 14, 5, K); d.t(s, x, 23.4, 2, { w: 600 }); d.key(x - 7, 27.5, 14, 5, K); d.arrow(x, 36.6, 2.8, 'd'); }
    [['PROG', 'STORE'], ['REVERB', 'CONFIG'], ['DELAY', 'MIX'], ['PITCH', 'MOD'], ['EQ', 'NAME'], ['MIDI', 'BYPASS']].forEach((p, i) => {
      const x = [294, 320, 340, 360, 381, 402][i];
      d.t(p[0], x, 10.4, 1.8, { w: 600, c: i ? INK : '#77797c' }); d.key(x - 7, 13.5, 14, 5, K); d.dot(x, 16, .6, '#1c1c1f');
      d.t(p[1], x, 23.6, 1.8, { w: 600 }); d.key(x - 7, 27, 14, 5, K); d.dot(x, 29.5, .6, '#1c1c1f');
    });
    d.t('POWER', 437, 6.6, 1.8, { w: 600 }); d.key(430, 9.5, 14, 5.5, K);
    d.tt(['FULLY PROGRAMMABLE', 'MIDI CONTROLLABLE'], 434, 27, 1.9, { w: 700, i: true, c: '#3d8fd6' }, 3);
    ears(d, W, H, u, '#b0b3b7');
  };

  F.mr9 = (d, u, W, H) => {
    d.bg('#21388e', W, H); d.brushed(0, 0, W, H, .03);
    d.t('INPUT', 62, 9.5, 2.3, { w: 700, f: MONO }); d.jack(62, 24, 5);
    for (let i = 0; i < 8; i++) { const x = 192 + i * 14.8; d.led(x, 19.5, 1, i < 2 ? '#3a63ff' : RED, i > 1 && i < 4); d.t('L' + (i + 1), x, 30, 2.1, { w: 700, f: MONO }); }
    d.dot(325, 21.5, 4.4, '#0a0a0c', '#16245c', .5); d.parts.push({ k: 'btn', x: 325, y: 21.5, w: 7, h: 7, c: 0x0a0a0b, round: true }); d.t('EDIT', 325, 31, 2.1, { w: 700, f: MONO });
    d.t('SKRYDSTRUP R&D', 400, 17.5, 7, { w: 500, f: HAND, fit: 66 }); d.t('MR9 LOOP SYSTEM', 400, 27.5, 3.2, { w: 700, f: MONO, fit: 50 });
    for (const x of [34, 449]) for (const y of [13, 31]) d.screw(x, y, 1.8, '#121e52');
    ears(d, W, H, u, '#b0b3b7');
  };

  F.mesa = (d, u, W, H) => {
    d.bg('#0b0b0d', W, H);
    /** Upper strip: jacks, eight knobs, equaliser, switches. */
    d.box(31, 4, 435, 50, null, INK, .7, 3);
    d.t('INPUT', 45, 7.6, 2.2, { w: 600 }); d.jack(44, 15.5, 4.8); d.t('FOOT', 44, 26.4, 2.2, { w: 600 }); d.t('SWITCH', 44, 30, 2.2, { w: 600, fit: 11.4 }); d.jack(44, 40, 4.8);
    ['VOLUME', 'MASTER', 'TREBLE', 'BASS', 'MIDDLE', 'REVERB', 'LEAD DRIVE', 'LEAD MASTER'].forEach((s, i) => {
      const x = [66, 97, 125, 155, 186, 216.5, 247, 278][i];
      d.box(x - 13, 4, 26, 5, '#0b0b0d'); d.poly([[x - 13, 4], [x - 13, 9], [x + 13, 9], [x + 13, 4]], null, INK, .6, true);
      d.ring(x, 29, 12.4, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -150, 150, 2.2);
      d.knob(x, 29, 16.5, { a: [-90, -100, 20, 0, 10, -110, -30, -90][i], h: 13, flute: true });
      d.t(s, x, 49.6, 2.4, { w: 600 });
    });
    d.box(296, 8, 93, 37, '#060607', INK, .9, 3);
    ['80', '240', '750', '2200', '6600'].forEach((s, i) => { const x = 307 + i * 17.8; d.box(x - 6.6, 11, 13.2, 31, '#101012', '#2a2a2d', .3); d.line(x, 13, x, 40, '#000', 1); d.line(x - 6.6, 26.5, x + 6.6, 26.5, '#3a3a3d', .3); d.t(s, x, 49.6, 2.2, { w: 600 }); d.parts.push({ k: 'btn', x, y: [30, 31, 30, 31, 30][i], w: 12, h: 4.4, c: 0x1c1c1e, d: 5 }); });
    [['EQ. AUTO', 'EQ. IN', 399], ['ON', 'STANDBY', 421], ['ON', 'POWER', 442]].forEach(v => { d.t(v[0], v[2], 12.2, 2.1, { w: 600 }); d.rocker(v[2], 27, 8, 17); d.t(v[1], v[2], 43.6, 2.1, { w: 600 }); });
    d.jewel(457, 26, 2.6, 0xff3b1c);
    d.t('STUDIO PREAMP', 422, 50, 3.6, { f: SERIF, i: true, w: 700, fit: 56 });
    /** Lower strip. */
    d.rocker(62, 71, 11, 14); d.tt(['RHYTHM', 'BRIGHT'], 79, 62.5, 1.7, { w: 600 }, 2.3);
    [['RHYTHM', 117], ['LEAD', 142], ['EQ', 167]].forEach(v => { d.led(v[1], 67.5, .9, RED, false); d.t(v[0], v[1], 75, 2.1, { w: 600 }); });
    d.tt(['LEAD', 'MODE'], 203, 62.5, 1.7, { w: 600 }, 2.3); d.tt(['RHYTHM', '(FT. SWITCH)'], 200, 76, 1.7, { w: 600 }, 2.3); d.rocker(217, 70, 11, 14);
    d.tt(['LEAD', 'FAT'], 232, 62.5, 1.7, { w: 600 }, 2.3); d.rocker(246, 70, 11, 14); d.tt(['LEAD', 'BRIGHT'], 261, 62.5, 1.7, { w: 600 }, 2.3); d.rocker(275, 70, 11, 14);
    d.t('MESA/BOOGIE', 337, 70, 9, { f: SERIF, i: true, w: 700, c: '#e9d9a8', fit: 76 }); d.line(300, 76, 374, 76, '#e9d9a8', .5);
    for (const x of [404, 433]) { d.ticks(x, 71, 8, 11, -150, 150, INK, 1.1); d.knob(x, 71, 11.5, { a: x === 404 ? -40 : 20, h: 10, flute: true }); }
    d.tt(['OUTPUT', 'LEVEL'], 451, 62, 1.7, { w: 600 }, 2.3);
    ears(d, W, H, u, '#b0b3b7');
  };

  F.rane = (d, u, W, H) => {
    d.bg('#0c0c0e', W, H);
    d.box(3.5, 16, 23, 9.5, '#0c0c0e', INK, .6, .8); d.t('RANE', 15, 21, 5.6, { w: 900, fit: 19 });
    d.box(33, 4, 395, 36, null, INK, .6, 6);
    d.tt(['MASTER', 'OUTPUT'], 49, 8.2, 1.9, { w: 700 }, 2.5); d.ticks(49, 24.5, 7.6, 11, -140, 140, INK, .9); d.knob(49, 24.5, 11, { a: -150, h: 10 }); d.t('L', 42, 36, 1.7, { w: 600 }); d.t('R', 56, 36, 1.7, { w: 600 });
    for (let i = 0; i < 6; i++) {
      const x = 82 + i * 54.6;
      d.line(x - 15, 9, x - 15, 36, INK, .35); d.t('' + (i + 1), x + 14, 7.6, 3, { w: 800 });
      d.ticks(x, 24.5, 8, 11, -140, 140, INK, .9); d.knob(x, 24.5, 12.5, { a: [-10, 0, 20, -5, 15, -15][i], h: 13, c: 0x9a9da1, ptr: 0x111111 }); d.t('LEVEL', x, 37, 1.6, { w: 600 });
      d.ticks(x + 29, 24.5, 7, 11, -140, 140, INK, .9); d.knob(x + 29, 24.5, 10, { a: [10, -20, 0, 30, -10, 5][i], h: 9 }); d.t('MIX  /  PAN', x + 29, 37, 1.6, { w: 600 });
    }
    d.line(395, 9, 395, 36, INK, .35); d.tt(['MASTER', 'INPUT'], 412, 8.2, 1.9, { w: 700 }, 2.5); d.ticks(412, 24.5, 7.6, 11, -140, 140, INK, .9); d.knob(412, 24.5, 11, { a: 140, h: 10 });
    d.led(441, 29, 1, GRN, false); d.t('POWER', 449, 33.5, 2, { w: 600 }); d.t('SM 26B', 462, 16, 3.4, { w: 800, fit: 20 }); d.t('SPLITTER MIXER', 462, 20.6, 1.4, { w: 500, fit: 20 });
    ears(d, W, H, u, '#b0b3b7');
  };

  F.drawer = (d, u, W, H) => {
    d.bg('#0b0b0c', W, H); d.box(22, 4, W - 44, H - 8, '#0e0e10', '#1f1f22', .6, 1.5);
    d.box(W / 2 - 55, H / 2 - 9, 110, 18, '#040405', '#232326', .5, 2); d.box(W / 2 - 51, H / 2 - 6, 102, 6, '#1a1a1d', null, 0, 1);
    d.dot(W - 60, H / 2, 4, '#77797c', '#333', .4); d.box(W - 61, H / 2 - 2.4, 2, 4.8, '#111');
    ears(d, W, H, u, '#b0b3b7');
  };

  /** A plain panel with a name, for a unit that has no drawing yet. */
  F.plain = (d, n, W, H, o, u) => { d.bg(u.c || '#111113', W, H); d.t(u.n, 30, H / 2, 6, { a: 'l', c: u.ink || INK }); ears(d, W, H, n); };

  /** ---------- standing parts ---------- */
  const mats = {}, geos = {};
  /** Colours are written as they should look on screen (sRGB), like the printed faces. */
  const srgb = m => { m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); return m; };
  const mat = (c, metal) => mats[c + (metal ? 'm' : '')] || (mats[c + (metal ? 'm' : '')] = srgb(new THREE.MeshStandardMaterial(metal ? { color: c, metalness: .7, roughness: .32 } : { color: c, roughness: .5 })));
  const geo = (k, make) => geos[k] || (geos[k] = make());
  /** A cylinder lying along z, its base on the panel. */
  const cyl = (r0, r1, h, seg) => geo('c' + [r0, r1, h, seg].join(), () => new THREE.CylinderGeometry(r1, r0, h, seg || 24).rotateX(Math.PI / 2).translate(0, 0, h / 2));
  const bx = (w, h, dz) => geo('b' + [w, h, dz].join(), () => new THREE.BoxGeometry(w, h, dz).translate(0, 0, dz / 2));

  function part(p) {
    const g = new THREE.Group();
    const add = (ge, m, x, y, z) => { const o = new THREE.Mesh(ge, m); o.position.set(x || 0, y || 0, z || 0); g.add(o); return o; };
    if (p.k === 'knob') {
      const r = p.d / 2, h = p.h || p.d * .7, body = mat(p.c === undefined ? 0x0d0d0e : p.c, p.metal);
      if (p.style === 'chicken') {
        add(cyl(r * .78, r * .7, 5, 20), body);
        const bar = add(geo('ch' + r, () => new THREE.BoxGeometry(r * .62, r * 2.5, 9).translate(0, r * .35, 4.5 + 3)), body);
        add(geo('chl' + r, () => new THREE.BoxGeometry(.9, r * 1.25, .4).translate(0, r * .95, 12.2)), mat(0xf4f4f4)); void bar;
      } else {
        add(cyl(r, r * (p.flute ? .86 : .9), h, p.flute ? 12 : 24), body);
        if (p.cap) add(cyl(r * .72, r * .64, 2.4, 24), mat(p.cap), 0, 0, h);
        if (!p.noPtr) add(geo('pt' + r, () => new THREE.BoxGeometry(Math.max(.8, r * .13), r * .7, .5).translate(0, r * .55, .25)), mat(p.ptr === undefined ? 0xf4f4f4 : p.ptr), 0, 0, h + (p.cap ? 2.4 : 0));
      }
      g.rotation.z = -(p.a || 0) * Math.PI / 180;
    } else if (p.k === 'toggle') {
      add(cyl(4.6, 4.6, 1.8, 6), mat(0xc9ccd0, true)); add(cyl(2.9, 2.6, 3.4, 16), mat(0xb4b7bb, true));
      const s = add(geo('tg', () => new THREE.CylinderGeometry(1.75, 1.2, 10.5, 12).rotateX(Math.PI / 2).translate(0, 0, 5.25)), mat(0xd4d7db, true), 0, 0, 2.2); s.rotation.x = p.up ? -.38 : .38;
    } else if (p.k === 'btn') {
      const m = p.glow ? srgb(new THREE.MeshStandardMaterial({ color: p.c, emissive: p.c, emissiveIntensity: .55, roughness: .4 })) : mat(p.c);
      add(p.round ? cyl(p.w / 2, p.w / 2 * .92, p.d || 2.4, 20) : bx(p.w, p.h, p.d || 3), m);
    } else if (p.k === 'rocker') {
      if (p.c2 !== undefined) { add(bx(p.w / 2, p.h, 3), mat(p.c2), -p.w / 4); const r = add(bx(p.w / 2, p.h, 4.4), mat(p.c), p.w / 4); r.rotation.y = .12; }
      else { const r = add(bx(p.w, p.h, 3.2), mat(p.c)); r.rotation.x = .16; }
    } else if (p.k === 'jewel') {
      add(cyl(p.r * 1.5, p.r * 1.4, 1.6, 20), mat(0xc9ccd0, true));
      const m = srgb(new THREE.MeshStandardMaterial({ color: p.c, emissive: p.c, emissiveIntensity: .8, roughness: .3 }));
      const s = add(geo('jw' + p.r, () => new THREE.SphereGeometry(p.r, 14, 10)), m, 0, 0, 1.4); s.scale.z = .8;
    } else if (p.k === 'tube') {
      add(cyl(p.d / 2, p.d / 2 * .94, 11, 32), mat(p.c === undefined ? 0x121214 : p.c, p.c !== undefined));
    } else if (p.k === 'screw') {
      /** A pan-head slotted screw in a cup washer, as holds every unit in Gilmour's rack. */
      const m = mat(p.c === undefined ? 0x1c1d20 : p.c, true);
      add(cyl(p.r * 1.12, p.r * 1.05, .7, 20), m);
      const hd = add(geo('sh' + p.r, () => new THREE.SphereGeometry(p.r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)), m, 0, 0, .6); hd.scale.z = .55;
      const sl = add(bx(p.r * 1.7, p.r * .24, .5), mat(0x030304), 0, 0, .6 + p.r * .5); sl.rotation.z = p.a;
    } else if (p.k === 'handle') {
      const len = p.y1 - p.y0, m = mat(p.c, true);
      for (const s of [-1, 1]) add(bx(9, 6, 26), m, 0, s * (len / 2 - 3));
      add(geo('hb' + len, () => new THREE.BoxGeometry(9, len, 6).translate(0, 0, 26)), m);
      p = Object.assign({}, p, { y: (p.y0 + p.y1) / 2 });
    }
    g.userData.at = [p.x, p.y];
    return g;
  }

  const cache = {};
  function build(u, W, H, opt) {
    EAR = opt && opt.screw != null ? opt.screw : undefined;
    const key = [u.f, u.u, W, H, JSON.stringify(u.o || {}), u.f ? '' : u.n, EAR].join('|');
    let c = cache[key];
    if (!c) {
      const cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
      const g = cv.getContext('2d'); g.scale(S, S);
      const parts = [], d = pen(g, parts);
      (F[u.f] || F.plain)(d, u.u, W, H, u.o || {}, u);
      const map = new THREE.CanvasTexture(cv); map.encoding = THREE.sRGBEncoding; map.anisotropy = 8;
      c = cache[key] = { map, parts, mat: new THREE.MeshStandardMaterial({ map, roughness: .78, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .32 }) };
    }
    const grp = new THREE.Group();
    for (const p of c.parts) { const o = part(p); o.position.set(o.userData.at[0] - W / 2, H / 2 - o.userData.at[1], 0); grp.add(o); }
    return { map: c.map, mat: c.mat, parts: grp };
  }
  return { build, has: k => !!F[k] };
})();
