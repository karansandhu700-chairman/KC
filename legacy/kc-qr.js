(function() {
  "use strict";
  if (window.kcQR) return;
  const V = [0, [7, 1, 19, []], [10, 1, 34, [6, 18]], [15, 1, 55, [6, 22]], [20, 1, 80, [6, 26]], [26, 1, 108, [6, 30]], [18, 2, 68, [6, 34]], [20, 2, 78, [6, 22, 38]], [24, 2, 97, [6, 24, 42]], [30, 2, 116, [6, 26, 46]]];
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 285;
  }
  const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
  function check(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const h = g.concat(0);
      g.forEach((c, k) => {
        h[k + 1] ^= mul(c, EXP[i]);
      });
      g = h;
    }
    const r = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) {
      const f = r[i];
      if (f) g.forEach((c, k) => {
        r[i + k] ^= mul(c, f);
      });
    }
    return r.slice(data.length);
  }
  const bch = (v, poly, bits) => {
    let r = v << bits;
    const top = 32 - Math.clz32(poly);
    while (32 - Math.clz32(r) >= top) r ^= poly << 32 - Math.clz32(r) - top;
    return v << bits | r;
  };
  const MASK = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  window.kcQR = function(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text))), v = V.findIndex((x, i) => i && x[1] * x[2] - 2 >= bytes.length);
    if (v < 1) return "";
    const [ec, blocks, per, spots] = V[v], size = 17 + 4 * v;
    let bits = "0100" + bytes.length.toString(2).padStart(8, "0") + bytes.map((b) => b.toString(2).padStart(8, "0")).join("") + "0000";
    bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, "0");
    const data = bits.match(/.{8}/g).map((b) => parseInt(b, 2)).slice(0, blocks * per);
    for (let i = 0; data.length < blocks * per; i++) data.push(i % 2 ? 17 : 236);
    const D = [], E = [];
    for (let b = 0; b < blocks; b++) {
      D.push(data.slice(b * per, (b + 1) * per));
      E.push(check(D[b], ec));
    }
    const all = [];
    for (let i = 0; i < per; i++) D.forEach((d2) => all.push(d2[i]));
    for (let i = 0; i < ec; i++) E.forEach((e) => all.push(e[i]));
    const m = Array.from({ length: size }, () => new Array(size).fill(null)), put = (r, c, x) => {
      if (r >= 0 && c >= 0 && r < size && c < size) m[r][c] = x ? 1 : 0;
    };
    [[0, 0], [0, size - 7], [size - 7, 0]].forEach(([r, c]) => {
      for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) {
        const d2 = Math.max(Math.abs(i - 3), Math.abs(j - 3));
        put(r + i, c + j, d2 === 3 || d2 < 2);
      }
    });
    spots.forEach((r) => spots.forEach((c) => {
      if (m[r][c] === null) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) put(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    }));
    for (let i = 8; i < size - 8; i++) {
      put(6, i, i % 2 === 0);
      put(i, 6, i % 2 === 0);
    }
    put(size - 8, 8, 1);
    if (v > 6) {
      const w = bch(v, 7973, 12);
      for (let i = 0; i < 18; i++) {
        const x = w >> i & 1;
        put(Math.floor(i / 3), size - 11 + i % 3, x);
        put(size - 11 + i % 3, Math.floor(i / 3), x);
      }
    }
    const kind = (g, mask) => {
      const w = bch(8 | mask, 1335, 10) ^ 21522;
      for (let i = 0; i < 15; i++) {
        const x = w >> i & 1;
        g[i < 6 ? i : i < 8 ? i + 1 : size - 15 + i][8] = x;
        g[8][i < 8 ? size - 1 - i : i < 9 ? 7 : 14 - i] = x;
      }
    };
    const free = m.map((r) => r.map((x) => x === null));
    kind(m, 0);
    m.forEach((r, i) => r.forEach((x, j) => {
      if (x !== null) free[i][j] = false;
    }));
    let n = 0;
    const word = all.map((b) => b.toString(2).padStart(8, "0")).join("");
    for (let c = size - 1, up = true; c > 0; c -= 2, up = !up) {
      if (c === 6) c--;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (const k of [c, c - 1]) if (free[r][k]) m[r][k] = word[n++] === "1" ? 1 : 0;
      }
    }
    let best = null, low = 1 / 0;
    MASK.forEach((f, k) => {
      const g = m.map((r, i) => r.map((x, j) => free[i][j] && f(i, j) === 0 ? 1 - x : x));
      kind(g, k);
      let bad = 0;
      for (let i = 0; i < size; i++) for (const at of [(j) => g[i][j], (j) => g[j][i]]) for (let j = 1, run = 1; j <= size; j++) {
        if (j < size && at(j) === at(j - 1)) run++;
        else {
          if (run > 4) bad += run - 2;
          run = 1;
        }
      }
      for (let i = 1; i < size; i++) for (let j = 1; j < size; j++) if (g[i][j] === g[i - 1][j] && g[i][j] === g[i][j - 1] && g[i][j] === g[i - 1][j - 1]) bad += 3;
      if (bad < low) {
        low = bad;
        best = g;
      }
    });
    let d = "";
    best.forEach((r, i) => r.forEach((x, j) => {
      if (x) d += "M" + (j + 4) + " " + (i + 4) + "h1v1h-1z";
    }));
    return '<svg viewBox="0 0 ' + (size + 8) + " " + (size + 8) + '" shape-rendering="crispEdges" role="img"><path style="fill:#fff;stroke:none" d="M0 0h' + (size + 8) + "v" + (size + 8) + 'H0z"/><path style="fill:#000;stroke:none" d="' + d + '"/></svg>';
  };
})();
