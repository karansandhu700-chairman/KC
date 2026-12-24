(() => {
  "use strict";
  const MB = 1024 * 1024, GB = 1024 * MB;
  const fmt = (b) => b == null ? "unknown" : b >= GB ? (b / GB).toFixed(1) + " GB" : Math.round(b / MB) + " MB";
  async function probe() {
    var _a, _b, _c, _d;
    const out = { checks: [], gpu: null };
    const add = (name, state, detail) => out.checks.push({ name, state, detail });
    let adapter = null, device = null;
    if (!("gpu" in navigator)) {
      add("WebGPU", "fail", "Not available. Without it a model would fall back to the CPU, which is too slow to be worth using.");
    } else {
      try {
        adapter = await navigator.gpu.requestAdapter();
        if (!adapter) {
          add("WebGPU", "fail", "The browser exposes WebGPU but gave no adapter, so no GPU is usable here.");
        } else {
          const info = (adapter.requestAdapterInfo ? await adapter.requestAdapterInfo() : null) || {};
          const lim = adapter.limits || {};
          out.gpu = {
            vendor: info.vendor || "",
            architecture: info.architecture || "",
            description: info.description || "",
            maxBufferSize: lim.maxBufferSize || 0,
            maxStorageBufferBindingSize: lim.maxStorageBufferBindingSize || 0
          };
          add("WebGPU", "pass", [info.vendor, info.architecture, info.description].filter(Boolean).join(" ") || "Adapter available.");
          const cap = lim.maxStorageBufferBindingSize || 0;
          add(
            "Largest single buffer",
            cap >= 1 * GB ? "pass" : cap ? "warn" : "fail",
            cap ? fmt(cap) + ". A model's largest weight tensor must fit inside this." : "Not reported."
          );
          try {
            device = await adapter.requestDevice();
            add("GPU device", "pass", "A device was created, so compute shaders can run.");
          } catch (e) {
            add("GPU device", "fail", "The adapter refused a device: " + (e.message || e));
          }
        }
      } catch (e) {
        add("WebGPU", "fail", "Probing it failed: " + (e.message || e));
      }
    }
    const dm = navigator.deviceMemory;
    add(
      "Device memory",
      dm ? dm >= 8 ? "pass" : dm >= 4 ? "warn" : "fail" : "warn",
      dm ? dm + " GB reported (rounded by the browser)." : "Not reported by this browser \u2014 Safari does not expose it. Memory still limits what will load."
    );
    let quota = null, usage = null, persisted = null;
    try {
      if ((_a = navigator.storage) == null ? void 0 : _a.estimate) {
        const e = await navigator.storage.estimate();
        quota = (_b = e.quota) != null ? _b : null;
        usage = (_c = e.usage) != null ? _c : null;
      }
      if ((_d = navigator.storage) == null ? void 0 : _d.persisted) persisted = await navigator.storage.persisted();
    } catch (_) {
    }
    add(
      "Storage available",
      quota == null ? "warn" : quota >= 4 * GB ? "pass" : quota >= 1 * GB ? "warn" : "fail",
      quota == null ? "Could not be measured." : fmt(quota) + " quota, " + fmt(usage) + " in use."
    );
    add(
      "Storage kept",
      persisted ? "pass" : "warn",
      persisted ? "This origin has persistent storage, so a stored model will not be evicted." : "Not persistent yet. A phone may evict a stored model when space runs low; KC can request persistence when you import one."
    );
    let opfs = false;
    try {
      opfs = !!(navigator.storage && navigator.storage.getDirectory && await navigator.storage.getDirectory());
    } catch (_) {
      opfs = false;
    }
    add(
      "Private file storage",
      opfs ? "pass" : "fail",
      opfs ? "Available, so a model file you pick stays in this app's own storage and is never uploaded." : "Not available, so there is nowhere to keep an imported model."
    );
    const simd = (() => {
      try {
        return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
      } catch (_) {
        return false;
      }
    })();
    add("WebAssembly SIMD", simd ? "pass" : "warn", simd ? "Available, which a CPU fallback would need to be even tolerable." : "Missing, so a CPU fallback would be far slower still.");
    add(
      "Cross-origin isolation",
      self.crossOriginIsolated ? "pass" : "warn",
      self.crossOriginIsolated ? "On, so multi-threaded WebAssembly is available." : "Off. GitHub Pages cannot send the headers that enable it, so WebAssembly threads are unavailable here. WebGPU does not need it."
    );
    const fail = out.checks.filter((c) => c.state === "fail").length;
    const warn = out.checks.filter((c) => c.state === "warn").length;
    const gpuOk = out.checks.some((c) => c.name === "WebGPU" && c.state === "pass");
    out.verdict = !gpuOk ? { state: "no", text: "This browser cannot run a model at usable speed. WebGPU is the deciding factor and it is not available here." } : fail ? { state: "no", text: "WebGPU works, but " + fail + " other requirement" + (fail === 1 ? " is" : "s are") + " not met, so a model would not load reliably." } : warn ? { state: "maybe", text: "WebGPU works and nothing is missing outright, but " + warn + " item" + (warn === 1 ? " needs" : "s need") + " attention. A small model is worth trying; a large one probably is not." } : { state: "yes", text: "This device meets every requirement measured here. Running a model locally is a real possibility on it." };
    out.verdict.note = "Measured on this device just now.";
    return out;
  }
  const make = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x !== void 0) e.textContent = x;
    return e;
  };
  let sheet = null, body = null;
  function build() {
    if (sheet) return sheet;
    sheet = make("section", "sheet");
    sheet.id = "kcLocalAI";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "kcLocalAITitle");
    const card = make("div", "card kc-localai-card"), head = make("div", "hd"), h = make("h2", "", "AI on this phone");
    h.id = "kcLocalAITitle";
    const x = make("button", "iconbtn");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    x.type = "button";
    x.setAttribute("aria-label", "Close Local AI");
    x.addEventListener("click", () => sheet.classList.remove("show"));
    head.append(h, x);
    body = make("div", "bd");
    card.append(head, body);
    sheet.append(card);
    document.body.append(sheet);
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet) sheet.classList.remove("show");
    });
    return sheet;
  }
  async function open() {
    build();
    sheet.classList.add("show");
    body.replaceChildren(make("p", "hint", "Measuring this device\u2026"));
    let r;
    try {
      r = await probe();
    } catch (e) {
      body.replaceChildren(make("p", "hint", "The probe failed: " + (e.message || e)));
      return true;
    }
    body.replaceChildren();
    if (window.kcPhone) body.append(window.kcPhone.section());
    const v = make("div", "kc-verdict kc-verdict-" + r.verdict.state);
    v.append(make("b", "", r.verdict.state === "yes" ? "Yes \u2014 this device can run a model" : r.verdict.state === "maybe" ? "Possibly \u2014 with limits" : "No \u2014 not on this device"));
    v.append(make("p", "", r.verdict.text));
    v.append(make("p", "kc-verdict-note", r.verdict.note));
    body.append(v);
    const list = make("div", "kc-localai-list");
    for (const c of r.checks) {
      const row = make("div", "kc-localai-row kc-localai-" + c.state);
      const top = make("div", "kc-localai-top");
      top.append(make("b", "", c.name), make("span", "kc-localai-tag", c.state === "pass" ? "OK" : c.state === "warn" ? "Caution" : "Missing"));
      row.append(top, make("p", "", c.detail));
      list.append(row);
    }
    body.append(list);
    body.append(make("p", "hint", "The checks above were measured on this device just now. Nothing was downloaded to produce them."));
    return true;
  }
  window.KeyChatLocalAI = { probe, fmt, open };
})();
