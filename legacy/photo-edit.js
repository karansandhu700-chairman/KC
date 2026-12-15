(() => {
  "use strict";
  if (window.kcPhotoEdit) return;
  const BASE = new URL("vendor/", document.baseURI).href;
  let segP = null;
  function segmenter() {
    if (segP) return segP;
    segP = (async () => {
      const V = await import(BASE + "mediapipe/vision_bundle.mjs");
      const files = await V.FilesetResolver.forVisionTasks(BASE + "mediapipe/wasm");
      return V.ImageSegmenter.createFromOptions(files, {
        baseOptions: { modelAssetPath: BASE + "models/selfie_multiclass_256x256.tflite", delegate: "CPU" },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true
      });
    })();
    segP.catch(() => {
      segP = null;
    });
    return segP;
  }
  const loadImg = (src) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error("could not read that picture"));
    i.src = src;
  });
  const COLOURS = { white: "#ffffff", black: "#000000", grey: "#8a8a8a", gray: "#8a8a8a", red: "#c62828", blue: "#1e5bd8", navy: "#13234a", green: "#2e7d32", yellow: "#f4c430", orange: "#ef6c00", pink: "#e985a8", purple: "#6a3fb5", gold: "#c9a24a", beige: "#e8dcc4", cream: "#f3ead8", brown: "#6d4c41", "sky blue": "#87ceeb", maroon: "#7b1e2b", teal: "#1b8a8a" };
  function plan(text) {
    const t = String(text || "").toLowerCase();
    if (/\b(remove|delete|erase|cut\s*out|transparent|no background|without (?:the |a )?background)\b/.test(t)) return { kind: "remove" };
    if (/\bblur/.test(t)) return { kind: "blur" };
    const tail = (t.match(/\bbackground\b(?:\s+(?:to|with|into|as|for|of))?\s+(.+)$/) || t.match(/\b(?:to|with|into)\s+(?:a |an |the )?(.+?)\s+background\b/) || [])[1] || "";
    const target = tail.replace(/^(?:a|an|the)\s+/, "").replace(/[.!?]+$/, "").trim();
    for (const k of Object.keys(COLOURS).sort((a, b) => b.length - a.length))
      if (new RegExp("^(?:plain |solid |simple )?" + k + "(?: colou?r| plain| solid)?$").test(target)) return { kind: "colour", colour: COLOURS[k], name: k };
    if (!target || /^(?:colou?r|plain|solid)$/.test(target)) {
      for (const k of Object.keys(COLOURS).sort((a, b) => b.length - a.length))
        if (new RegExp("\\b" + k + "\\b").test(t)) return { kind: "colour", colour: COLOURS[k], name: k };
    }
    if (!target || /^(?:accordingly|nicely|better|properly|suitably|beautifully|something (?:nice|better|good)|whatever|as (?:needed|suitable)|suitable|nice|good|it|this|that)$/.test(target)) {
      if (/\b(change|replace|swap|new|different|better)\b/.test(t)) return { kind: "scene", scene: "an elegant softly lit backdrop with warm golden bokeh lights", auto: true };
    }
    if (target && target.length > 1) return { kind: "scene", scene: target };
    return { kind: "remove", asked: true };
  }
  async function cutout(src) {
    const img = await loadImg(src);
    const max = 2048, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
    const base = document.createElement("canvas");
    base.width = W;
    base.height = H;
    base.getContext("2d").drawImage(img, 0, 0, W, H);
    const seg = await segmenter();
    const res = seg.segment(base);
    const bg = res.confidenceMasks[0], mw = bg.width, mh = bg.height, conf = bg.getAsFloat32Array();
    const m = document.createElement("canvas");
    m.width = mw;
    m.height = mh;
    const md = m.getContext("2d").createImageData(mw, mh);
    for (let i = 0; i < conf.length; i++) {
      let a = 1 - conf[i];
      a = Math.min(1, Math.max(0, (a - 0.25) / 0.5));
      md.data[i * 4 + 3] = Math.round(a * 255);
    }
    m.getContext("2d").putImageData(md, 0, 0);
    try {
      res.close && res.close();
    } catch (_) {
    }
    const mask = document.createElement("canvas");
    mask.width = W;
    mask.height = H;
    const mc = mask.getContext("2d");
    mc.imageSmoothingEnabled = true;
    mc.imageSmoothingQuality = "high";
    mc.filter = `blur(${Math.max(1, Math.round(Math.max(W, H) / 600))}px)`;
    mc.drawImage(m, 0, 0, W, H);
    mc.filter = "none";
    const person = document.createElement("canvas");
    person.width = W;
    person.height = H;
    const pc = person.getContext("2d");
    pc.drawImage(base, 0, 0);
    pc.globalCompositeOperation = "destination-in";
    pc.drawImage(mask, 0, 0);
    let cover = 0;
    const px = mc.getImageData(0, 0, W, H).data;
    for (let i = 3; i < px.length; i += 4 * 16) cover += px[i] > 127;
    return { base, person, W, H, share: cover / (px.length / (4 * 16)) };
  }
  const LOOKS = [[/beach|sea|ocean|coast/, ["#8fd3f4", "#f6e7c8"]], [/sunset|dusk|evening/, ["#2b1e4a", "#f08a4b"]], [/night|stars|city|neon/, ["#0b1026", "#2a3d7a"]], [/garden|forest|park|nature|tree|green/, ["#1f4d2b", "#a7d08c"]], [/snow|winter|ice/, ["#dfe9f3", "#ffffff"]], [/sky|cloud/, ["#5aa0e6", "#dcefff"]], [/wedding|party|celebration|bokeh|golden|warm|elegant/, ["#3a2412", "#d9a85b"]], [/studio|grey|gray|plain/, ["#3c3f46", "#a5a9b2"]]];
  function backdrop(ctx, W, H, words) {
    const [a, b] = (LOOKS.find(([re]) => re.test(words)) || LOOKS[6])[1];
    const g = ctx.createRadialGradient(W * 0.5, H * 0.35, Math.min(W, H) * 0.1, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    g.addColorStop(0, b);
    g.addColorStop(1, a);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 28; i++) {
      const r = Math.max(W, H) * (0.02 + rnd() * 0.06), x = rnd() * W, y = rnd() * H * 0.75;
      const bg = ctx.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, "rgba(255,236,200,0.35)");
      bg.addColorStop(1, "rgba(255,236,200,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  function drawCover(ctx, im, W, H) {
    const r = Math.max(W / im.width, H / im.height), w = im.width * r, h = im.height * r;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  async function run(src, text, opts = {}) {
    const p = plan(text);
    opts.stage && opts.stage("Finding the people in your photo\u2026");
    const c = await cutout(src);
    if (c.share < 0.01) throw Object.assign(new Error("I couldn't find a person in that photo. This works on photos of people."), { soft: true });
    const out = document.createElement("canvas");
    out.width = c.W;
    out.height = c.H;
    const x = out.getContext("2d");
    let note, mime = "image/jpeg";
    if (p.kind === "remove") {
      mime = "image/png";
      note = p.asked ? 'Background removed. Tell me what to put behind, for example "change background to a beach at sunset", "white background" or "blur the background".' : "Background removed.";
    } else if (p.kind === "colour") {
      x.fillStyle = p.colour;
      x.fillRect(0, 0, c.W, c.H);
      note = `Background changed to ${p.name}.`;
    } else if (p.kind === "blur") {
      x.filter = `blur(${Math.round(Math.max(c.W, c.H) / 90)}px)`;
      x.drawImage(c.base, 0, 0);
      x.filter = "none";
      note = "Background blurred.";
    } else {
      opts.stage && opts.stage("Painting the new background\u2026");
      let g = null;
      if (typeof opts.paint === "function") {
        try {
          g = await opts.paint(`${p.scene}. Wide background scenery only, empty of people, photographic, natural light`);
        } catch (e) {
          if (e && (e.name === "AbortError" || e.stopped)) throw e;
          g = null;
        }
      }
      if (g) {
        drawCover(x, await loadImg(g.data), c.W, c.H);
        note = p.auto ? 'Background changed to a soft, warmly lit backdrop. Tell me a place if you want something specific, for example "change background to a palace garden".' : `Background changed to ${p.scene}.`;
        out._meta = g.meta;
      } else {
        backdrop(x, c.W, c.H, p.scene);
        note = (p.auto ? "Background changed to a soft, warmly lit backdrop, made on this phone." : `The image service isn't answering, so I made a ${p.scene.split(" ").slice(0, 4).join(" ")}-style backdrop on this phone instead.`) + " Ask again later for a fully painted scene.";
        out._meta = { model: "On this phone", ms: 0 };
      }
    }
    x.drawImage(c.person, 0, 0);
    return { data: out.toDataURL(mime, 0.9), note, kind: p.kind, meta: out._meta || null };
  }
  window.kcPhotoEdit = { plan, run, warm: () => segmenter().then(() => true) };
})();
