(function() {
  "use strict";
  const VS = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0,1);}`;
  const FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
out vec4 O;
uniform float T,H,A;
uniform vec2 M,R;
uniform sampler2D E;

float h21(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float ns(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);
}
float fb(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.01+.5;a*=.5;}
  return v;
}

void main(){
  vec2 uv=v_uv;
  float ar=R.x/R.y;
  vec2 au=vec2(uv.x*ar,uv.y);

  float flow=T*.2;
  vec2 w=vec2(fb(au*4.+vec2(flow,0.)),fb(au*4.+vec2(0.,flow)+50.));
  float amp=mix(.06,.13,H);
  vec2 N=(vec2(fb(au*3.+w*.4+flow*.3),fb(au*3.+w*.4+flow*.3+77.))-.5)*amp;

  N+=(uv-.5)*.015;

  vec2 md=M-uv;
  float ml=length(md*vec2(ar,1.));
  N+=md*.25*exp(-ml*ml*6.)*H;

  vec3 env=texture(E,clamp(uv+N,0.,1.)).rgb;

  vec3 F0=vec3(.77,.78,.82);
  vec3 Nv=normalize(vec3(N*8.,1.));
  float NdV=max(dot(Nv,vec3(0,0,1)),0.);
  vec3 Fr=F0+(1.-F0)*pow(1.-NdV,5.);
  vec3 c=env*Fr;

  float ro=.12,a2=ro*ro;

  vec3 L1=normalize(vec3(md*2.,1.5));
  vec3 HV=normalize(L1+vec3(0,0,1));
  float d1=max(dot(Nv,HV),.001);
  d1=d1*d1*(a2-1.)+1.;
  c+=a2/(3.14159*d1*d1)*Fr*.15*H;

  vec3 L2=normalize(vec3(.5,-.3,1.));
  vec3 HV2=normalize(L2+vec3(0,0,1));
  float d2=max(dot(Nv,HV2),.001);
  d2=d2*d2*(a2-1.)+1.;
  c+=a2/(3.14159*d2*d2)*Fr*.07*(1.-H*.5);

  float e=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float rim=smoothstep(0.,.08,e);
  c=c*mix(.35,1.,rim)+vec3(.1)*(1.-rim)*Fr;

  c*=1.-A*.3;
  c+=vec3(1.,-.5,-1.)*sin(length(N)*50.+T*2.)*.012;

  O=vec4(c,1.);
}`;
  const CSS = `
:host{display:inline-flex;position:relative;overflow:hidden;border-radius:var(--lm-radius,12px);cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .15s ease,box-shadow .25s ease}
:host(:hover){transform:translateY(-1px);box-shadow:0 8px 25px rgba(0,0,0,.35)}
:host(:active){transform:translateY(0);box-shadow:0 2px 8px rgba(0,0,0,.25)}
:host([disabled]){opacity:.45;pointer-events:none;cursor:default}
canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;display:block}
.c{position:relative;z-index:1;display:flex;flex-direction:var(--lm-direction,row);align-items:center;justify-content:center;gap:8px;padding:var(--lm-padding,12px 28px);color:var(--lm-color,#fff);font-family:var(--lm-font,system-ui,-apple-system,sans-serif);font-size:var(--lm-font-size,15px);font-weight:var(--lm-font-weight,600);letter-spacing:.02em;text-shadow:0 1px 3px rgba(0,0,0,.45);pointer-events:none;min-height:var(--lm-min-height,44px);line-height:1.4;width:100%}
:host(.lm-fallback) canvas{display:none}
:host(.lm-fallback){background:linear-gradient(135deg,#556,#aab,#667,#99a,#556);background-size:300% 300%;animation:lm-sheen 4s ease-in-out infinite}
@keyframes lm-sheen{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
`;
  function mkShader(gl, src, type) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }
  function mkProgram(gl, vSrc, fSrc) {
    const vs = mkShader(gl, vSrc, gl.VERTEX_SHADER), fs = mkShader(gl, fSrc, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    return p;
  }
  class LM extends HTMLElement {
    constructor() {
      super();
      const sh = this.attachShadow({ mode: "open" });
      sh.innerHTML = `<style>${CSS}</style><canvas part="surface"></canvas><div class="c" part="content"><slot></slot></div>`;
      this._cv = sh.querySelector("canvas");
      this._gl = null;
      this._prog = null;
      this._u = {};
      this._ec = document.createElement("canvas");
      this._ec.width = this._ec.height = 32;
      this._ex = this._ec.getContext("2d");
      this._m = [0.5, 0.5];
      this._h = 0;
      this._ht = 0;
      this._a = 0;
      this._at = 0;
      this._raf = 0;
      this._vis = false;
      this._alive = false;
    }
    connectedCallback() {
      this._alive = true;
      const go = () => {
        if (this._alive && !this._gl) this._boot();
      };
      const soon = () => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 500);
      if (document.readyState === "complete") soon();
      else addEventListener("load", soon, { once: true });
    }
    disconnectedCallback() {
      this._alive = false;
      if (this._raf) {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
      if (this._io) this._io.disconnect();
      if (this._ro) this._ro.disconnect();
      if (this._sf) removeEventListener("scroll", this._sf);
    }
    _boot() {
      if (this._gl) return;
      const gl = this._cv.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: false });
      if (!gl) {
        this._cv.style.display = "none";
        this.classList.add("lm-fallback");
        return;
      }
      this._gl = gl;
      this._idleAt = performance.now();
      const prog = mkProgram(gl, VS, FS);
      if (!prog) {
        this._cv.style.display = "none";
        this.classList.add("lm-fallback");
        return;
      }
      this._prog = prog;
      "T M H A R E".split(" ").forEach((n) => this._u[n] = gl.getUniformLocation(prog, n));
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this._et = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this._et);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this._sample();
      const wake = () => {
        this._idleAt = performance.now();
        if (!this._raf) this._tick(0);
      };
      ["pointerenter", "pointermove", "pointerdown"].forEach((ev) => this.addEventListener(ev, wake, { passive: true }));
      this.addEventListener("pointerenter", () => this._ht = 1);
      this.addEventListener("pointerleave", () => {
        this._ht = 0;
        this._m = [0.5, 0.5];
      });
      this.addEventListener("pointermove", (e) => {
        const r = this.getBoundingClientRect();
        this._m = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
      });
      this.addEventListener("pointerdown", () => this._at = 1);
      this.addEventListener("pointerup", () => this._at = 0);
      this.addEventListener("pointercancel", () => {
        this._at = 0;
        this._ht = 0;
      });
      this._io = new IntersectionObserver(([e]) => {
        this._vis = e.isIntersecting;
        if (this._vis && !this._raf) this._tick(0);
      });
      this._io.observe(this);
      this._ro = new ResizeObserver(() => {
        this._resize();
        this._sample();
        if (!this._raf) this._tick(0);
      });
      this._th = new MutationObserver(() => {
        this._sample();
        this._idleAt = performance.now();
        if (!this._raf) this._tick(0);
      });
      this._th.observe(document.documentElement, { attributes: true, attributeFilter: ["data-light", "data-bg"] });
      this._ro.observe(this);
      let st;
      this._sf = () => {
        clearTimeout(st);
        st = setTimeout(() => {
          this._sample();
          this._idleAt = performance.now();
          if (!this._raf) this._tick(0);
        }, 250);
      };
      addEventListener("scroll", this._sf, { passive: true });
      this._resize();
      this._tick(0);
    }
    _resize() {
      const r = this.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const d = Math.min(devicePixelRatio || 1, matchMedia("(pointer:fine)").matches ? 1 : 2);
      const w = Math.round(r.width * d) || 2, h = Math.round(r.height * d) || 2;
      if (this._cv.width !== w || this._cv.height !== h) {
        this._cv.width = w;
        this._cv.height = h;
        if (this._gl) this._gl.viewport(0, 0, w, h);
      }
    }
    _rgb(s) {
      if (!s || s === "transparent") return null;
      const m = s.match(/[\d.]+/g);
      if (!m || m.length < 3) return null;
      if (m.length >= 4 && +m[3] < 0.1) return null;
      return [+m[0], +m[1], +m[2]];
    }
    _sample() {
      const cols = [];
      let el = this.parentElement;
      while (el && cols.length < 3) {
        const c = this._rgb(getComputedStyle(el).backgroundColor);
        if (c) cols.push(c);
        el = el.parentElement;
      }
      if (!cols.length) cols.push(document.documentElement.hasAttribute("data-light") ? [250, 250, 252] : [20, 20, 35]);
      const rect = this.getBoundingClientRect();
      if (rect.width && rect.height) {
        const probes = [
          [rect.left - 40, rect.top + rect.height / 2],
          [rect.right + 40, rect.top + rect.height / 2],
          [rect.left + rect.width / 2, rect.top - 40],
          [rect.left + rect.width / 2, rect.bottom + 40]
        ];
        const pv = this.style.visibility;
        this.style.visibility = "hidden";
        for (const [x, y] of probes) {
          if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) {
            const t = document.elementFromPoint(x, y);
            if (t && t !== this) {
              const c = this._rgb(getComputedStyle(t).backgroundColor);
              if (c) cols.push(c);
            }
          }
        }
        this.style.visibility = pv;
      }
      const ctx = this._ex, W = 32, H = 32;
      ctx.fillStyle = `rgb(${cols[0]})`;
      ctx.fillRect(0, 0, W, H);
      const pos = [[0.2, 0.3], [0.8, 0.3], [0.5, 0.1], [0.5, 0.9], [0.3, 0.7], [0.7, 0.7]];
      for (let i = 1; i < cols.length; i++) {
        const [r, g, b] = cols[i];
        const [px, py] = pos[(i - 1) % pos.length];
        const gr = ctx.createRadialGradient(px * W, py * H, 0, px * W, py * H, W * 0.5);
        gr.addColorStop(0, `rgba(${r},${g},${b},.6)`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, W, H);
      }
      const lg = ctx.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, "rgba(255,255,255,.18)");
      lg.addColorStop(0.4, "rgba(255,255,255,.04)");
      lg.addColorStop(1, "rgba(0,0,0,.12)");
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
      const gl = this._gl;
      if (gl) {
        gl.bindTexture(gl.TEXTURE_2D, this._et);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this._ec);
      }
    }
    _tick(t) {
      if (!this._alive) return;
      if (!this._vis && this._h < 0.01 && this._a < 0.01) {
        this._raf = 0;
        return;
      }
      if (!this._ht && !this._at && this._h < 0.01 && this._a < 0.01 && performance.now() - (this._idleAt || 0) > 600) {
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame((t2) => this._tick(t2));
      this._h += (this._ht - this._h) * 0.1;
      this._a += (this._at - this._a) * 0.15;
      const gl = this._gl;
      if (!gl) return;
      if (t && this._lt && t - this._lt < 30) return;
      this._lt = t;
      gl.useProgram(this._prog);
      gl.uniform1f(this._u.T, t * 1e-3);
      gl.uniform2f(this._u.M, this._m[0], this._m[1]);
      gl.uniform1f(this._u.H, this._h);
      gl.uniform1f(this._u.A, this._a);
      gl.uniform2f(this._u.R, this._cv.width, this._cv.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this._et);
      gl.uniform1i(this._u.E, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    refresh() {
      this._sample();
    }
  }
  customElements.define("liquid-metal-button", class extends LM {
    constructor() {
      super();
      this.setAttribute("role", "button");
      this.tabIndex = 0;
    }
    connectedCallback() {
      super.connectedCallback();
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.click();
        }
      });
    }
  });
  customElements.define("liquid-metal-card", class extends LM {
    constructor() {
      super();
    }
  });
})();
