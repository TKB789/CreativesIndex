/*
  The artwork. Each craft area is drawn in its own medium, and the idea's
  words seed the randomness, so every idea has a picture of its own.

  drawArt(canvas, group, seedText, zoom)
  Each painter gets: c (canvas context), w, h, u (1% of the short side),
  p (four colours: ground, light, middle, accent), r(a, b) (random number).
*/
const PALETTES = {
  draw:    ["#7b2436", "#f6d9cf", "#e2725b", "#f2b63d"],
  print:   ["#1d2f4f", "#f1ead8", "#5f8fb8", "#e4572e"],
  sculpt:  ["#6a4230", "#f0dcc4", "#c08a62", "#8fb0a6"],
  clay:    ["#1f5560", "#eaf2ea", "#7fb8b2", "#e08a4f"],
  textile: ["#5a2a5c", "#f7d7e2", "#c25b8c", "#f0a83a"],
  paper:   ["#34506a", "#f4f7f8", "#9db9cc", "#f27d6b"],
  metal:   ["#3c3f46", "#f1e3bd", "#a3a8b3", "#d9a441"],
  wood:    ["#5c3a21", "#f2d6a6", "#c98f4e", "#7f9a6a"],
  home:    ["#7a4712", "#fbeed2", "#e9a93c", "#2f7f8c"],
  grow:    ["#2a4d32", "#f8e3e6", "#86b071", "#f08a9b"],
  food:    ["#7c2f1c", "#fdebc8", "#f39b2d", "#b9c74a"],
  write:   ["#233a63", "#f3efe4", "#8ea9d6", "#ef8354"],
  comics:  ["#12504f", "#fdf3d7", "#ff6f59", "#ffc93c"],
  design:  ["#264a7a", "#e8f1fb", "#62b6cb", "#ff8c61"],
  film:    ["#262b38", "#f7e7c6", "#7c86a5", "#f2843f"],
  anim:    ["#2f3a7c", "#f5f0ff", "#8f9bf0", "#ffb84c"],
  music:   ["#3b2f6b", "#f4e6ff", "#a98be0", "#ff9d7a"],
  stage:   ["#6e1f3f", "#ffeccc", "#d1557a", "#ffc45c"],
  body:    ["#6f2a5a", "#fbe0ec", "#4fa3a5", "#f3b248"],
  games:   ["#4a4716", "#fbf3cf", "#c9b83a", "#d9583b"]
};

const TAU = Math.PI * 2;

function disc(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
  c.fill();
}
function shape(c, points, fill) {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
const oneOf = (r, list) => list[Math.floor(r(0, list.length))];

const PAINTERS = {
  /* Loaded brushstrokes, bristle by bristle */
  draw(c, w, h, u, p, r) {
    const n = Math.ceil(h / (u * 13)) + 1;
    for (let s = 0; s < n; s++) {
      const color = p[1 + (s + Math.floor(r(0, 2))) % 3];
      const y = (s + .3) * u * 13, bend = r(-22, 22) * u, tilt = r(-16, 16) * u;
      const from = r(-.1, .25) * w, to = r(.75, 1.1) * w, wide = r(12, 20) * u;
      c.strokeStyle = color;
      for (let b = 0; b < 70; b++) {
        const o = (b / 70 - .5) * wide;
        c.globalAlpha = r(.25, .95);
        c.lineWidth = r(.15, .6) * u;
        c.beginPath();
        c.moveTo(from + r(-4, 4) * u, y + o);
        c.quadraticCurveTo((from + to) / 2, y + bend + o, to + r(-18, 6) * u, y + tilt + o);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  },

  /* A linocut: sun, sky and hills, all gouge marks */
  print(c, w, h, u, p, r) {
    const sx = r(.3, .7) * w, sy = r(.25, .38) * h, sr = r(13, 19) * u;
    const gouge = (x, y, angle, len, wide, color) => {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      shape(c, [[x, y], [x + dx * len * .4 - dy * wide, y + dy * len * .4 + dx * wide], [x + dx * len, y + dy * len], [x + dx * len * .4 + dy * wide, y + dy * len * .4 - dx * wide]], color);
    };
    for (let ring = sr + 4 * u, k = 0; ring < Math.hypot(w, h); ring += 6.5 * u, k++) {
      const n = Math.floor(ring * TAU / (4.2 * u));
      for (let i = 0; i < n; i++) {
        const a = (i + (k % 2) / 2) / n * TAU;
        gouge(sx + Math.cos(a) * ring, sy + Math.sin(a) * ring, a + r(-.08, .08), r(3.5, 6) * u, r(.4, .9) * u, k % 4 === 3 ? p[2] : p[1]);
      }
    }
    disc(c, sx, sy, sr, p[3]);
    for (let l = 0; l < 3; l++) {
      const base = h * (.62 + l * .14), q = r(0, 6), amp = r(4, 9) * u, f = r(1.2, 2.4) / (60 * u) * 2;
      const top = x => base + Math.sin(x * f + q) * amp;
      const pts = [[0, h]];
      for (let x = 0; x <= w + 2 * u; x += 2 * u) pts.push([x, top(x)]);
      pts.push([w + 2 * u, h]);
      shape(c, pts, p[0]);
      for (let d = 2; d < 22; d += 3.4)
        for (let x = r(-6, 0) * u; x < w; x += r(7, 12) * u)
          gouge(x, top(x) + d * u, Math.atan(Math.cos(x * f + q) * amp * f), r(5, 9) * u, r(.4, .8) * u, l === 1 ? p[2] : p[1]);
    }
  },

  /* Balanced stones */
  sculpt(c, w, h, u, p, r) {
    disc(c, w * r(.3, .7), h * .32, 27 * u, p[2]);
    c.fillStyle = p[3];
    c.fillRect(0, h * .86, w, h);
    const piles = Math.max(1, Math.round(w / (62 * u)));
    for (let k = 0; k < piles; k++) {
      let y = h * .88, rx = r(20, 25) * u;
      const x0 = w * (k + .5) / piles;
      while (rx > 4 * u && y > 8 * u) {
        const ry = rx * r(.34, .6), x = x0 + r(-.14, .14) * rx, tilt = r(-.09, .09);
        y -= ry;
        c.save();
        c.translate(x, y); c.rotate(tilt);
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU);
        c.fillStyle = oneOf(r, [p[1], p[1], "#dcc0a0", "#b9c6bd"]); c.fill();
        c.clip();
        c.strokeStyle = p[0]; c.lineWidth = .45 * u;
        for (let i = 0; i < 16; i++) { // hatching on the shaded side
          c.beginPath(); c.moveTo(rx * (.1 + i * .06), ry); c.lineTo(rx * (.45 + i * .06), -ry * (.5 - i * .02)); c.stroke();
        }
        c.restore();
        y -= ry * .94;
        rx *= r(.68, .86);
      }
    }
  },

  /* A shelf of glazed pots */
  clay(c, w, h, u, p, r) {
    const rows = Math.max(1, Math.round(h / (52 * u))), rowH = h / rows;
    for (let row = 0; row < rows; row++) {
      const floor = (row + 1) * rowH - 5 * u;
      for (let x = r(2, 8) * u; x < w;) {
        const tall = r(.45, .84) * rowH, half = r(9, 16) * u, cx = x + half;
        const neck = r(.25, .8), belly = r(.35, .7), foot = r(.4, .7);
        const body = oneOf(r, [p[1], p[2], p[3]]), glaze = oneOf(r, [p[1], p[2], p[3]].filter(q => q !== body));
        c.save();
        c.beginPath();
        c.moveTo(cx - half * neck, floor - tall);
        c.bezierCurveTo(cx - half * neck, floor - tall * .8, cx - half * 1.2, floor - tall * belly, cx - half * foot, floor);
        c.lineTo(cx + half * foot, floor);
        c.bezierCurveTo(cx + half * 1.2, floor - tall * belly, cx + half * neck, floor - tall * .8, cx + half * neck, floor - tall);
        c.closePath();
        c.fillStyle = body; c.fill(); c.clip();
        const line = floor - tall * r(.4, .65); // glaze, with drips
        c.fillStyle = glaze;
        c.fillRect(cx - half * 1.3, floor - tall, half * 2.6, tall - (floor - line));
        for (let d = -1.2; d < 1.2; d += .24) {
          const drop = r(1, 9) * u;
          c.fillRect(cx + d * half, line - 1, half * .2, drop);
          disc(c, cx + (d + .1) * half, line + drop, half * .1, glaze);
        }
        c.strokeStyle = body; c.lineWidth = .7 * u;
        for (let b = 1; b < 4; b++) { c.beginPath(); c.moveTo(cx - half * 1.3, floor - tall + b * 4 * u); c.lineTo(cx + half * 1.3, floor - tall + b * 4 * u); c.stroke(); }
        c.fillStyle = "rgb(255 255 255 / .28)"; c.fillRect(cx - half * .5, floor - tall, half * .16, tall);
        c.restore();
        x += half * 2 + r(1, 5) * u;
      }
      c.fillStyle = p[1]; c.fillRect(0, floor, w, 1.2 * u);
    }
  },

  /* Cloth on the loom, over and under */
  textile(c, w, h, u, p, r) {
    const size = 4.4 * u, gap = .7 * u, repeat = Math.floor(r(5, 9)), step = oneOf(r, [1, 2, 3]);
    const stripe = Array.from({ length: repeat * 2 }, () => oneOf(r, [p[1], p[2], p[3], p[2]]));
    const thread = (x, y, a, b, color, across) => {
      c.fillStyle = color; c.beginPath(); c.roundRect(x, y, a, b, size * .3); c.fill();
      c.fillStyle = "rgb(0 0 0 / .13)";
      for (let i = 1; i < 4; i++) across ? c.fillRect(x, y + b * i / 4, a, .25 * u) : c.fillRect(x + a * i / 4, y, .25 * u, b);
    };
    for (let j = 0; j * size < h; j++)
      for (let i = 0; i * size < w; i++) {
        const mirror = Math.abs((j % (repeat * 2)) - repeat); // makes diamonds
        const over = (i * 1 + mirror * step) % 4 < 2;
        if (over) thread(i * size, j * size + gap / 2, size * 1.04, size - gap, stripe[j % stripe.length], true);
        else thread(i * size + gap / 2, j * size, size - gap, size * 1.04, i % 12 === 5 ? p[3] : p[1], false);
      }
  },

  /* Folded paper, catching the light */
  paper(c, w, h, u, p, r) {
    const s = 21 * u, cols = Math.ceil(w / s) + 2, rows = Math.ceil(h / s) + 2, grid = [];
    for (let j = 0; j <= rows; j++) grid.push(Array.from({ length: cols + 1 }, (_, i) => [(i - .8 + (j % 2) / 2) * s + r(-4, 4) * u, (j - .5) * s + r(-4, 4) * u]));
    const face = pts => {
      shape(c, pts, r(0, 1) < .1 ? p[3] : oneOf(r, [p[1], p[1], "#d9e4ea", p[2], "#bed0dc", "#7795ab"]));
      const [a, b] = pts, g = c.createLinearGradient(...a, ...b);
      g.addColorStop(0, "rgb(20 40 60 / .2)"); g.addColorStop(1, "rgb(255 255 255 / .16)");
      shape(c, pts, g);
      c.strokeStyle = "rgb(255 255 255 / .7)"; c.lineWidth = .3 * u; c.stroke();
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = grid[j][i], b = grid[j][i + 1], d = grid[j + 1][i], e = grid[j + 1][i + 1];
        if (j % 2) { face([a, b, e]); face([a, e, d]); } else { face([a, b, d]); face([b, e, d]); }
      }
  },

  /* Engine-turned discs */
  metal(c, w, h, u, p, r) {
    const s = 34 * u, spin = r(5, 13);
    for (let j = 0; j * s * .87 < h + s; j++)
      for (let i = 0; i * s < w + s; i++) {
        const x = (i + (j % 2) / 2) * s, y = j * s * .87, R = s * .6;
        const g = c.createConicGradient(r(0, TAU), x, y), hot = r(0, 1) < .4 ? p[3] : p[2];
        [p[0], hot, p[1], hot, p[0], hot, p[1], p[0]].forEach((q, k) => g.addColorStop(k / 7, q));
        disc(c, x, y, R, g);
        c.strokeStyle = "rgb(20 20 25 / .5)"; c.lineWidth = .3 * u;
        for (let k = 0; k < 44; k++) { // curved cuts
          const a = k / 44 * TAU;
          c.beginPath(); c.moveTo(x, y);
          c.quadraticCurveTo(x + Math.cos(a) * R * .6, y + Math.sin(a) * R * .6, x + Math.cos(a + spin / 10) * R, y + Math.sin(a + spin / 10) * R);
          c.stroke();
        }
        disc(c, x, y, R * .12, p[1]);
      }
  },

  /* Tree rings */
  wood(c, w, h, u, p, r) {
    const x0 = w * r(.3, .7), y0 = h * r(.35, .65), waves = [2, 3, 5, 7].map(n => [n, r(0, TAU), r(.02, .07) * 3 / n]);
    const ring = radius => {
      c.beginPath();
      for (let i = 0; i <= 160; i++) {
        const a = i / 160 * TAU, k = 1 + waves.reduce((sum, [n, q, m]) => sum + Math.sin(a * n + q + radius / (90 * u)) * m, 0);
        c.lineTo(x0 + Math.cos(a) * radius * k, y0 + Math.sin(a) * radius * k);
      }
      c.closePath();
    };
    const radii = [];
    for (let q = 2 * u; q < Math.hypot(w, h) * 1.1; q += r(1.4, 5.2) * u) radii.push(q);
    radii.reverse().forEach((q, i) => {
      ring(q);
      c.fillStyle = i % 9 === 4 ? p[3] : oneOf(r, [p[1], p[2], "#e0b375", p[1]]); c.fill();
      c.strokeStyle = p[0]; c.lineWidth = r(.25, .9) * u; c.stroke();
    });
    const a = r(0, TAU), far = r(35, 60) * u; // one split
    shape(c, [[x0, y0], [x0 + Math.cos(a) * far, y0 + Math.sin(a) * far], [x0 + Math.cos(a + .07) * far * .5, y0 + Math.sin(a + .07) * far * .5]], p[0]);
  },

  /* Hand-painted tiles */
  home(c, w, h, u, p, r) {
    const s = 17 * u, kinds = [r(0, 4), r(0, 4), r(0, 4), r(0, 4)].map(Math.floor);
    for (let j = 0; j * s < h; j++)
      for (let i = 0; i * s < w; i++) {
        const k = kinds[(i % 2) + (j % 2) * 2], flip = (i + j) % 2;
        const [a, b, d] = flip ? [p[1], p[3], p[2]] : [p[3], p[1], p[2]];
        c.save();
        c.translate(i * s, j * s);
        c.beginPath(); c.rect(0, 0, s, s); c.clip();
        c.fillStyle = a; c.fillRect(0, 0, s, s);
        if (k === 0) for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) { disc(c, x, y, s * .5, b); disc(c, x, y, s * .3, d); }
        if (k === 1) { disc(c, 0, 0, s, b); disc(c, 0, 0, s * .72, d); disc(c, 0, 0, s * .42, a); }
        if (k === 2) { for (let q = 0; q < 8; q++) { c.save(); c.translate(s / 2, s / 2); c.rotate(q * TAU / 8); c.fillStyle = q % 2 ? b : d; c.beginPath(); c.ellipse(0, -s * .26, s * .09, s * .22, 0, 0, TAU); c.fill(); c.restore(); } disc(c, s / 2, s / 2, s * .08, b); }
        if (k === 3) { shape(c, [[s / 2, 0], [s, s / 2], [s / 2, s], [0, s / 2]], b); shape(c, [[s / 2, s * .25], [s * .75, s / 2], [s / 2, s * .75], [s * .25, s / 2]], d); }
        c.restore();
        c.strokeStyle = p[0]; c.lineWidth = .7 * u; c.strokeRect(i * s, j * s, s, s);
      }
  },

  /* A meadow */
  grow(c, w, h, u, p, r) {
    disc(c, w * r(.25, .75), h * .28, 22 * u, "#3f6b48");
    const n = Math.ceil(w / (8 * u));
    for (let i = 0; i < n; i++) {
      const x = (i + r(.1, .9)) * w / n, top = r(.1, .7) * h, lean = r(-10, 10) * u, x2 = x + lean, front = p[i % 3 ? 2 : 1];
      const at = t => [x + lean * t * t, h + (top - h) * t];
      c.strokeStyle = p[2]; c.lineWidth = .7 * u;
      c.beginPath(); c.moveTo(x, h); for (let t = 0; t <= 1.01; t += .05) c.lineTo(...at(t)); c.stroke();
      for (let t = .12, side = 1; t < .82; t += r(.08, .14), side = -side) {
        const [lx, ly] = at(t);
        c.save(); c.translate(lx, ly); c.rotate(side * r(.7, 1.1)); c.fillStyle = i % 2 ? p[2] : "#5d8f5b";
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3 * u, -5 * u, 0, -12 * u); c.quadraticCurveTo(-3 * u, -5 * u, 0, 0); c.fill(); c.restore();
      }
      const kind = Math.floor(r(0, 3)), size = r(4, 8) * u, color = oneOf(r, [p[1], p[3], "#f4c65a"]);
      if (kind === 0) { for (let q = 0; q < 9; q++) { c.save(); c.translate(x2, top); c.rotate(q * TAU / 9); c.fillStyle = color; c.beginPath(); c.ellipse(0, -size * .8, size * .27, size * .7, 0, 0, TAU); c.fill(); c.restore(); } disc(c, x2, top, size * .32, "#b5482f"); }
      if (kind === 1) for (let q = 0; q < 12; q++) disc(c, x2 + (q % 2 ? 1 : -1) * (q * .13 + .4) * u, top + q * 1.8 * u, (1 + q * .13) * u, color);
      if (kind === 2) { c.strokeStyle = front; c.lineWidth = .3 * u; for (let q = 0; q < 26; q++) { const a = q / 26 * TAU; c.beginPath(); c.moveTo(x2, top); c.lineTo(x2 + Math.cos(a) * size, top + Math.sin(a) * size); c.stroke(); disc(c, x2 + Math.cos(a) * size, top + Math.sin(a) * size, .6 * u, color); } }
    }
  },

  /* Cut fruit */
  food(c, w, h, u, p, r) {
    const s = 33 * u;
    for (let j = 0; j * s * .88 < h + s; j++)
      for (let i = 0; i * s < w + s; i++) {
        const x = (i + (j % 2) / 2) * s + r(-2, 2) * u, y = j * s * .88 + r(-2, 2) * u, R = r(13, 18) * u;
        const [rind, flesh] = oneOf(r, [[p[2], "#ffc35a"], [p[3], "#dbe58a"], ["#d8452f", "#ff8f70"], ["#f0c52f", "#ffe98a"]]);
        const parts = Math.floor(r(8, 12)), turn = r(0, TAU);
        disc(c, x, y, R, rind); disc(c, x, y, R * .9, p[1]);
        for (let q = 0; q < parts; q++) {
          const a = turn + q / parts * TAU, wide = TAU / parts;
          c.save(); c.translate(x, y); c.rotate(a);
          c.fillStyle = flesh; c.beginPath(); c.moveTo(R * .1, 0);
          c.lineTo(Math.cos(wide * .4) * R * .74, -Math.sin(wide * .4) * R * .74);
          c.quadraticCurveTo(R * .92, 0, Math.cos(wide * .4) * R * .74, Math.sin(wide * .4) * R * .74);
          c.closePath(); c.fill();
          c.fillStyle = q % 3 ? "rgb(255 255 255 / .4)" : p[0];
          c.beginPath(); c.ellipse(R * .42, 0, R * .09, R * .03, 0, 0, TAU); c.fill();
          c.restore();
        }
      }
  },

  /* Pages of invented handwriting */
  write(c, w, h, u, p, r) {
    c.save();
    c.translate(w / 2, h / 2); c.rotate(r(-.16, -.06)); c.translate(-w / 2, -h / 2);
    c.lineCap = c.lineJoin = "round";
    let line = 0;
    for (let y = -14 * u; y < h + 24 * u; y += 11 * u, line++) {
      const big = line % 5 === 2, m = big ? 1.8 : 1;
      c.strokeStyle = big ? p[3] : line % 2 ? p[1] : p[2];
      if (big) y += 5 * u;
      for (let x = r(-24, -14) * u; x < w + 20 * u;) {
        const letters = Math.floor(r(3, 9));
        for (let l = 0; l < letters; l++) {
          const wide = r(2.4, 4) * u * m, kind = r(0, 1), up = (kind > .8 ? r(6, 8) : r(2.4, 3.6)) * u * m, down = kind < .14 ? r(4, 6) * u * m : 0;
          c.lineWidth = r(.45, 1) * u * m;
          c.beginPath(); c.moveTo(x, y);
          c.bezierCurveTo(x + wide * 1.1, y - up, x + wide * .1, y - up * 1.15, x + wide * .35, y + down * .4);
          c.bezierCurveTo(x + wide * .3, y + down + .6 * u, x + wide * .8, y + .8 * u + down * .2, x + wide, y);
          c.stroke();
          x += wide;
        }
        x += r(3.5, 6) * u * m;
      }
      if (big) y += 5 * u;
    }
    c.restore();
  },

  /* Panels, dots and bursts */
  comics(c, w, h, u, p, r) {
    const panel = (x, y, a, b) => {
      const kind = Math.floor(r(0, 4)), [ground, ink] = oneOf(r, [[p[1], p[2]], [p[3], p[2]], [p[2], p[1]], [p[1], p[0]]]);
      const cx = x + a * r(.3, .7), cy = y + b * r(.3, .7), far = Math.hypot(a, b);
      c.save(); c.beginPath(); c.rect(x, y, a, b); c.clip();
      c.fillStyle = ground; c.fillRect(x, y, a, b);
      if (kind === 0) for (let j = 0; j * 3 * u < b + 3 * u; j++) for (let i = 0; i * 3 * u < a + 3 * u; i++) disc(c, x + (i + (j % 2) / 2) * 3 * u, y + j * 3 * u, (.2 + 1.7 * j * 3 * u / b) * u, ink);
      if (kind === 1) for (let i = 0; i < 44; i++) { const t = i / 44 * TAU, q = r(.02, .07); shape(c, [[cx + Math.cos(t) * r(9, 15) * u, cy + Math.sin(t) * r(9, 15) * u], [cx + Math.cos(t - q) * far, cy + Math.sin(t - q) * far], [cx + Math.cos(t + q) * far, cy + Math.sin(t + q) * far]], ink); }
      if (kind === 2) { const star = (R, fill) => shape(c, Array.from({ length: 26 }, (_, i) => { const q = R * (i % 2 ? .62 : r(.9, 1.15)); return [cx + Math.cos(i / 26 * TAU) * q, cy + Math.sin(i / 26 * TAU) * q]; }), fill); star(Math.min(a, b) * .52, p[0]); star(Math.min(a, b) * .42, ink); star(Math.min(a, b) * .24, p[1]); }
      if (kind === 3) { disc(c, cx, y + b * .4, Math.min(a, b) * .24, ink); let q = x; while (q < x + a) { const m = r(5, 11) * u, t = b * r(.2, .6); c.fillStyle = p[0]; c.fillRect(q, y + b - t, m + 1, t); c.fillStyle = p[3]; for (let k = y + b - t + 2 * u; k < y + b; k += 4 * u) if (r(0, 1) < .6) c.fillRect(q + m * .3, k, m * .28, 1.6 * u); q += m; } }
      c.restore();
    };
    const gap = 2.4 * u;
    let y = gap;
    while (y < h - gap) {
      let b = r(26, 44) * u; if (h - y - b < 24 * u) b = h - y - gap;
      let x = gap;
      while (x < w - gap) { let a = r(26, 60) * u; if (w - x - a < 24 * u) a = w - x - gap; panel(x, y, a, b); x += a + gap; }
      y += b + gap;
    }
  },

  /* Lines following an invisible current */
  design(c, w, h, u, p, r) {
    const a = r(.6, 1.3), b = r(.6, 1.3), q = r(0, TAU), k = 1 / (38 * u);
    c.lineCap = "round";
    for (let i = 0; i < Math.min(900, w * h / (u * u) / 14); i++) {
      let x = r(-.1, 1.1) * w, y = r(-.1, 1.1) * h;
      const band = Math.sin(x * k + y * k * .6 + q);
      c.strokeStyle = band > .55 ? p[3] : band > -.2 ? p[2] : p[1];
      c.lineWidth = r(.4, 1.5) * u;
      c.beginPath(); c.moveTo(x, y);
      for (let s = 0; s < 34; s++) {
        const t = Math.sin(x * k * a + q) * 1.5 + Math.cos(y * k * b - q) * 1.5;
        x += Math.cos(t) * 1.1 * u; y += Math.sin(t) * 1.1 * u; c.lineTo(x, y);
      }
      c.stroke();
    }
  },

  /* A contact sheet: one sunset, frame by frame */
  film(c, w, h, u, p, r) {
    const cols = Math.max(2, Math.round(w / (36 * u))), rows = Math.max(2, Math.round(h / (30 * u)));
    const a = w / cols, b = h / rows, m = 2.6 * u, q = r(0, 6), sunX = r(.3, .7), n = cols * rows;
    const skies = [["#8fb7d6", "#f4e3c0"], ["#f0b56b", "#f7dca4"], [p[3], "#f6c069"], ["#a8456a", p[3]], ["#3a3f73", "#c25b6e"], ["#141a33", "#3a4478"]];
    for (let f = 0; f < n; f++) {
      const x = (f % cols) * a + m, y = Math.floor(f / cols) * b + m, W = a - 2 * m, H = b - 2 * m, t = f / (n - 1);
      const [hi, lo] = skies[Math.min(5, Math.floor(t * 6))], g = c.createLinearGradient(0, y, 0, y + H);
      g.addColorStop(0, hi); g.addColorStop(.8, lo);
      c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip();
      c.fillStyle = g; c.fillRect(x, y, W, H);
      disc(c, x + W * sunX, y + H * (.18 + t * .85), H * .16, t < .3 ? "#fffbe8" : p[1]);
      for (let l = 0; l < 2; l++) {
        const pts = [[x, y + H]];
        for (let s = 0; s <= 20; s++) pts.push([x + W * s / 20, y + H * (.66 + l * .16 + Math.sin(s * .5 + q + l * 2) * .07)]);
        shape(c, [...pts, [x + W, y + H]], l ? "#171b28" : `rgb(${90 - t * 55} ${95 - t * 55} ${125 - t * 60})`);
      }
      c.restore();
    }
  },

  /* A ball in motion, every frame at once */
  anim(c, w, h, u, p, r) {
    const floor = h * .86;
    c.fillStyle = p[2]; c.fillRect(0, floor, w, h);
    for (let track = 0; track < 3; track++) {
      const color = [p[2], p[1], p[3]][track], R = [6, 7, 9][track] * u, hop = r(34, 60) * u, high = [.7, .55, .62][track] * h, start = r(0, 1), total = Math.ceil(w / hop) + 1;
      for (let i = 0; i < total * 15; i++) {
        const t = i / 15, f = t % 1, x = (t - start) * hop, y = floor - R - 4 * f * (1 - f) * high * Math.pow(.86, Math.floor(t));
        const squash = Math.min(f, 1 - f) < .04 ? .62 : 1 + .16 * Math.abs(f - .5);
        c.globalAlpha = i % 5 === 2 ? 1 : .3;
        c.strokeStyle = c.fillStyle = color; c.lineWidth = .5 * u;
        c.beginPath(); c.ellipse(x, y + (squash < 1 ? R * .38 : 0), R / Math.sqrt(squash), R * squash, 0, 0, TAU);
        i % 5 === 2 ? c.fill() : c.stroke();
      }
    }
    c.globalAlpha = 1;
  },

  /* A harmonograph: sound drawn by swinging pendulums */
  music(c, w, h, u, p, r) {
    [p[2], p[3], p[1]].forEach((color, k) => {
      const [a, b] = oneOf(r, [[1, 2], [2, 3], [3, 4], [1, 3], [3, 5]]), drift = r(.004, .016), q = [r(0, 6), r(0, 6), r(0, 6), r(0, 6)];
      c.strokeStyle = color; c.lineWidth = (k === 2 ? .3 : .45) * u; c.beginPath();
      for (let i = 0; i < 6500; i++) {
        const t = i * .02, m = Math.exp(-t * .011) * .34;
        c.lineTo(w / 2 + w * m * (Math.sin(a * t + q[0]) + Math.sin((b + drift) * t + q[1])), h / 2 + h * m * (Math.sin((a + drift) * t + q[2]) + Math.sin(b * t + q[3])));
      }
      c.stroke();
    });
  },

  /* Curtains, spotlights and an empty stage */
  stage(c, w, h, u, p, r) {
    const fold = 9 * u, floor = h * .8;
    for (let x = 0; x < w; x += fold) {
      const g = c.createLinearGradient(x, 0, x + fold, 0);
      g.addColorStop(0, "#4b1029"); g.addColorStop(.45, p[2]); g.addColorStop(1, "#4b1029");
      c.fillStyle = g; c.fillRect(x, 0, fold + 1, floor);
    }
    c.fillStyle = "#3a0c20"; c.fillRect(0, floor, w, h);
    const lamps = Math.max(3, Math.round(w / (30 * u)));
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < lamps; i++) {
      const x = w * (i + .5) / lamps, to = w * r(.12, .88), wide = r(11, 19) * u, y = r(.86, .94) * h, color = oneOf(r, ["#8a6a30", "#7a5560", "#94672c"]);
      shape(c, [[x - 1.5 * u, 0], [x + 1.5 * u, 0], [to + wide, y], [to - wide, y]], color);
      c.fillStyle = p[3]; c.beginPath(); c.ellipse(to, y, wide, wide * .24, 0, 0, TAU); c.fill();
    }
    c.globalCompositeOperation = "source-over";
    for (let x = 0; x < w; x += fold * 2) { c.fillStyle = p[3]; c.beginPath(); c.ellipse(x + fold, 0, fold, 9 * u, 0, 0, TAU); c.fill(); c.fillStyle = p[0]; c.beginPath(); c.ellipse(x + fold, 0, fold * .86, 7 * u, 0, 0, TAU); c.fill(); }
  },

  /* Feathers and sequins */
  body(c, w, h, u, p, r) {
    const s = 17 * u, sets = [[p[2], p[1], p[3], p[0]], [p[3], p[0], p[1], p[2]], [p[1], p[2], p[0], p[3]], ["#a84a86", p[3], p[2], p[1]]];
    const shift = Math.floor(r(0, 4)), lean = Math.floor(r(1, 4));
    for (let j = Math.ceil(h / (s * .5)) + 1; j >= -1; j--) // lower rows first, so upper ones overlap them
      for (let i = -1; i * s < w + s; i++) {
        const x = (i + (Math.abs(j) % 2) / 2) * s, y = j * s * .5, set = sets[(Math.abs(j) * lean + i + 1 + shift) % 4];
        [.56, .43, .28, .13].forEach((q, k) => disc(c, x, y + s * (.02 + k * .05), s * q, set[k]));
        c.strokeStyle = "rgb(255 255 255 / .3)"; c.lineWidth = .25 * u;
        for (let a = .3; a < 2.9; a += .22) { c.beginPath(); c.moveTo(x + Math.cos(a) * s * .3, y + s * .1 + Math.sin(a) * s * .3); c.lineTo(x + Math.cos(a) * s * .52, y + Math.sin(a) * s * .52); c.stroke(); }
      }
  },

  /* Building blocks */
  games(c, w, h, u, p, r) {
    const s = 11 * u, dx = s * .866, sets = [[p[1], p[2], "#8f8226"], ["#f08a6c", p[3], "#93331e"], ["#d5e3d0", "#7fa58c", "#4d7360"], ["#fff9df", "#e4d9a0", "#aba062"]];
    const q = r(0, TAU), k = r(.5, .9);
    for (let j = -2; j * s * .5 < h + 9 * s; j++)
      for (let i = -1; i * dx * 2 < w + 2 * dx; i++) {
        const tall = Math.round(2 + 2 * Math.sin(i * k + j * .23 + q) + r(-.6, 1.4)) * s * .5;
        const x = i * dx * 2 + (Math.abs(j) % 2) * dx, y = j * s * .5 - tall, [top, left, right] = sets[Math.floor(Math.abs(tall / s * 2 + (r(0, 1) < .2 ? 1 : 0))) % 4];
        shape(c, [[x, y - s / 2], [x + dx, y], [x, y + s / 2], [x - dx, y]], top);
        shape(c, [[x - dx, y], [x, y + s / 2], [x, y + s / 2 + tall + s], [x - dx, y + tall + s]], left);
        shape(c, [[x + dx, y], [x, y + s / 2], [x, y + s / 2 + tall + s], [x + dx, y + tall + s]], right);
      }
  }
};

function drawArt(canvas, group, seedText, zoom = 1) {
  let seed = 2166136261;
  for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const random = (a, b) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
  const c = canvas.getContext("2d"), { width: w, height: h } = canvas, p = PALETTES[group];
  c.reset?.();
  c.fillStyle = p[0];
  c.fillRect(0, 0, w, h);
  PAINTERS[group](c, w, h, Math.min(w, h) / 100 * zoom, p, random);
}
