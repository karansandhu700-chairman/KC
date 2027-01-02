/* Is someone speaking? The Silero speech detector (MIT, vendor/silero), calculated here in plain JavaScript: no extra program, nothing leaves the device.
   Speech: 0 to 1 for every 32 ms of sound. Turn: from those numbers, when the person has finished.
   index.html uses it in Talk mode where KC records by itself, and to notice that someone speaks while KC reads aloud. */
(function (root) {
  "use strict";
  const RATE = 16000, HOP = 512, PRE = 64;
  /* sound to 129 frequencies: a window of 256, every 128 */
  const COS = new Float32Array(129 * 256), SIN = new Float32Array(129 * 256);
  for (let k = 0; k < 129; k++) for (let i = 0; i < 256; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / 256), a = 2 * Math.PI * k * i / 256; COS[k * 256 + i] = w * Math.cos(a); SIN[k * 256 + i] = w * Math.sin(a); }

  function weights(buf) {
    let at = 0; const f = n => { const x = new Float32Array(buf.slice(at, at + n * 4)); at += n * 4; return x; }, table = (r, c) => { const s = f(r), q = new Int8Array(buf, at, r * c), w = new Float32Array(r * c); at += r * c; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) w[i * c + j] = q[i * c + j] * s[i]; return w; };
    const W = {}; for (const [k, r, c] of [["a", 128, 387], ["b", 64, 384], ["c", 64, 192], ["d", 128, 192]]) { W[k] = table(r, c); W[k + "0"] = f(r); }
    W.x = table(512, 128); W.h = table(512, 128); W.g0 = f(512); W.o = f(128); W.o0 = f(1)[0]; if (at !== buf.byteLength) throw new Error("not the speech weights"); return W;
  }
  /* one step of a 3-wide filter with ReLU; x: frames of n numbers */
  function conv(x, len, n, w, w0, m, stride) {
    const out = Math.floor((len - 1) / stride) + 1, y = new Float32Array(out * m);
    for (let t = 0; t < out; t++) for (let o = 0; o < m; o++) { let s = w0[o]; const at = o * n * 3; for (let k = 0; k < 3; k++) { const p = t * stride + k - 1; if (p < 0 || p >= len) continue; const row = p * n; for (let i = 0; i < n; i++) s += w[at + i * 3 + k] * x[row + i]; } y[t * m + o] = s > 0 ? s : 0; }
    return y;
  }
  const sig = x => 1 / (1 + Math.exp(-x));

  class Speech {
    constructor(W) { this.W = W; this.h = new Float32Array(128); this.c = new Float32Array(128); this.pre = new Float32Array(PRE); this.box = new Float32Array(HOP); this.n = 0; this.pos = 0; this.last = 0; this.low = 0; }
    /* 512 samples at 16,000 a second */
    frame(s) {
      const W = this.W, x = new Float32Array(PRE + HOP + 64), F = new Float32Array(4 * 129); x.set(this.pre); x.set(s, PRE); for (let i = 0; i < 64; i++) x[PRE + HOP + i] = x[PRE + HOP - 2 - i]; this.pre = s.slice(HOP - PRE);
      for (let t = 0; t < 4; t++) for (let k = 0; k < 129; k++) { let a = 0, b = 0; const w = k * 256, p = t * 128; for (let i = 0; i < 256; i++) { const v = x[p + i]; a += COS[w + i] * v; b += SIN[w + i] * v; } F[t * 129 + k] = Math.sqrt(a * a + b * b); }
      const y = conv(conv(conv(conv(F, 4, 129, W.a, W.a0, 128, 1), 4, 128, W.b, W.b0, 64, 2), 2, 64, W.c, W.c0, 64, 2), 1, 64, W.d, W.d0, 128, 1), g = new Float32Array(512), h = this.h, c = this.c;
      for (let i = 0; i < 512; i++) { let v = W.g0[i]; const r = i * 128; for (let j = 0; j < 128; j++) v += W.x[r + j] * y[j] + W.h[r + j] * h[j]; g[i] = v; }
      let o = W.o0; for (let j = 0; j < 128; j++) { c[j] = sig(g[128 + j]) * c[j] + sig(g[j]) * Math.tanh(g[256 + j]); }
      for (let j = 0; j < 128; j++) { h[j] = sig(g[384 + j]) * Math.tanh(c[j]); if (h[j] > 0) o += W.o[j] * h[j]; }
      return sig(o);
    }
    /* sound as it comes, at any rate; gives back a number for each full 32 ms */
    push(s, rate) {
      const out = [], step = rate / RATE, a = step > 1 ? Math.min(1, 1.6 / step) : 1; let p = this.pos;
      /* a soft low-pass, then the samples in between */
      const v = new Float32Array(s.length); let l = this.low; for (let i = 0; i < s.length; i++) { l += a * (s[i] - l); v[i] = l; } this.low = l;
      while (p < s.length) { const i = Math.floor(p), x0 = i > 0 ? v[i - 1] : this.last; this.box[this.n++] = x0 + (v[i] - x0) * (p - i); if (this.n === HOP) { out.push(this.frame(this.box)); this.n = 0; } p += step; }
      this.pos = p - s.length; if (s.length) this.last = v[s.length - 1]; return out;
    }
  }

  /* when has the person finished? After a short start ("I want to…") or an earlier pause KC waits longer. */
  class Turn {
    constructor() { this.t = 0; this.said = 0; this.quiet = 0; this.on = false; this.spoke = false; this.paused = false; }
    wait() { return (this.said < 2.5 ? 1.7 : 1.4) + (this.paused ? .4 : 0); }
    /* gives back true when the turn is over */
    add(p) { const d = HOP / RATE; this.t += d; this.on = this.on ? p > .35 : p > .5;
      if (this.on) { if (this.spoke && this.quiet > .7) this.paused = true; this.quiet = 0; this.said += d; if (this.said >= .22) this.spoke = true; }
      else { this.quiet += d; if (!this.spoke && this.quiet > .6) this.said = 0; }
      return this.spoke ? this.quiet >= this.wait() : this.t >= 12 && !this.on; }
  }

  let W = null, asked = null;
  /* fetched the first time someone talks to KC; without it KC measures loudness as before */
  const load = () => asked || (asked = fetch("vendor/silero/vad.bin").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { W = weights(b); }).catch(() => { asked = null; }));
  /* the sound of a microphone since the last look. An analyser needs no extra file and works on old phones */
  function tap(ctx, node) {
    const an = ctx.createAnalyser(); an.fftSize = 16384; node.connect(an); const buf = new Float32Array(an.fftSize); let at = ctx.currentTime;
    return () => { const now = ctx.currentTime, n = Math.min(buf.length, Math.round((now - at) * ctx.sampleRate)); at = now; if (n <= 0) return new Float32Array(0); an.getFloatTimeDomainData(buf); return buf.slice(buf.length - n); };
  }
  const api = { load, ready: () => !!W, speech: () => new Speech(W), Speech, Turn, weights, tap, HOP, RATE };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.kcHear = api;
})(typeof window === "undefined" ? globalThis : window);
