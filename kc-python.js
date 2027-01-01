/* Python that really runs, on this device. Code used to write Python and say "it was not run here"; now KC runs it, reads the
   error and repairs it before the customer sees it, and the customer can run it too.
   Pyodide (Python for the browser, MPL-2.0) stands in vendor/pyodide and is loaded the first time a program runs (about 6 MB, once).
   The program runs in a worker inside a sealed frame: no network, no way to reach KC, its accounts or other files. It sees only the
   files of its own project, and is stopped when it takes too long.
   A program that asks questions (input) cannot wait in a browser. So KC runs it up to the question, asks the person, and runs it again
   from the start with all the answers so far. Chance is the same every time in one sitting, so the program takes the same way. */
(function () {
  "use strict";
  if (window.kcPython) return;
  const HERE = "vendor/pyodide/", PARTS = { mjs: "pyodide.mjs", asm: "pyodide.asm.mjs", wasm: "pyodide.asm.wasm", lib: "python_stdlib.zip" }, MAX_OUT = 40000;
  let parts = null, box = null;

  /* the program around the program: Python's own words for what went wrong, without KC's lines in them */
  const RUNNER = String.raw`
import sys, os, io, builtins, runpy, traceback, random, json, shutil
HOME = "/home/pyodide/project"
class _Ask(BaseException): pass
class _Full(BaseException): pass
class _Lines(BaseException): pass
class _Out(io.TextIOBase):
    def __init__(self, room): self.room = room; self.parts = []; self.n = 0
    def writable(self): return True
    def write(self, s):
        s = str(s); self.n += len(s); self.parts.append(s)
        if self.n > self.room[0]: raise _Full()
        return len(s)
    def text(self): return "".join(self.parts)
def _kc_run(job):
    job = json.loads(job); os.chdir("/"); shutil.rmtree(HOME, ignore_errors=True); os.makedirs(HOME); os.chdir(HOME)
    names = set(job["files"])
    for p, t in job["files"].items():
        d = os.path.dirname(p)
        if d: os.makedirs(d, exist_ok=True)
        with open(p, "w", encoding="utf-8", newline="") as f: f.write(t)
    old = set(sys.modules); out = _Out([job["room"]]); err = ""; kind = ""; ask = ""; line = 0; answers = list(job["answers"]); none = not answers
    def ask_for(prompt=""):
        nonlocal ask
        out.write(str(prompt))
        if answers:
            a = answers.pop(0); out.write(a + "\n"); return a
        ask = str(prompt) or "?"; raise _Ask()
    class In(io.TextIOBase):
        def readable(self): return True
        def readline(self, n=-1): return ask_for() + "\n"
        def read(self, n=-1):
            if none: raise _Lines()
            t = "\n".join(answers); answers.clear(); return t
        def readlines(self, n=-1): return [a + "\n" for a in self.read().split("\n")]
        def __iter__(self):
            if none: raise _Lines()
            t = [a + "\n" for a in answers]; answers.clear(); return iter(t)
    checks = [0]; wrong = []
    def check(name, got, must):   # KC compares, not the AI
        checks[0] += 1
        if got == must or isinstance(got, float) and isinstance(must, (int, float)) and abs(got - must) <= 1e-9 * max(1, abs(must)): out.write("OK     %s: %r\n" % (name, got))
        else: wrong.append("%s: it gave %r, it must be %r" % (name, got, must)); out.write("WRONG  " + wrong[-1] + "\n")
    builtins.check = check
    keep = (sys.stdout, sys.stderr, sys.stdin, builtins.input, list(sys.path), list(sys.argv))
    sys.stdout = sys.stderr = out; sys.stdin = In(); builtins.input = ask_for; sys.path.insert(0, HOME); sys.argv = [job["entry"]] + job["args"]; random.seed(job["seed"])
    try: runpy.run_path(job["entry"], run_name="__main__")
    except _Ask: kind = "ask"
    except _Lines: kind = "lines"   # it reads whole lines of data, and there are none
    except _Full: kind = "full"
    except SystemExit as e:
        if e.code not in (None, 0): out.parts.append(str(e.code) + "\n" if isinstance(e.code, str) else ""); 
    except ModuleNotFoundError as e: kind = "module"; err = str(e.name or e)
    except BaseException as e:
        kind = "error"; frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename.startswith(HOME) or f.filename in names or f.filename == job["entry"]]
        if isinstance(e, SyntaxError) and e.lineno: line = e.lineno; err = "%s, line %s\n    %s\n%s: %s" % (os.path.relpath(e.filename or job["entry"], HOME) if str(e.filename or "").startswith("/") else e.filename or job["entry"], e.lineno, (e.text or "").strip(), type(e).__name__, e.msg)
        else:
            err = "\n".join("%s, line %s, in %s\n    %s" % (os.path.basename(f.filename), f.lineno, f.name, f.line or "") for f in frames[-4:]) + "\n%s: %s" % (type(e).__name__, e)
            line = frames[-1].lineno if frames else 0
    finally:
        sys.stdout, sys.stderr, sys.stdin, builtins.input = keep[:4]; sys.path[:] = keep[4]; sys.argv[:] = keep[5]
        for m in set(sys.modules) - old:
            f = getattr(sys.modules[m], "__file__", None) or ""
            if f.startswith(HOME): del sys.modules[m]
    made = {}
    for d, _, fs in os.walk("."):
        if "__pycache__" in d: continue
        for f in fs:
            p = os.path.relpath(os.path.join(d, f), ".")
            if len(made) > 20 or os.path.getsize(p) > 400000: continue
            try:
                with open(p, encoding="utf-8", newline="") as h: t = h.read()
            except Exception: continue
            if job["files"].get(p) != t: made[p] = t
    return json.dumps({"out": out.text()[:job["room"]], "kind": kind, "err": err.strip(), "ask": ask, "line": line, "made": made, "checks": checks[0], "wrong": wrong[:8]})
`;
  /* in the worker: Python comes up from the four files KC handed over; nothing is fetched */
  const WORKER = `let py=null; self.onmessage=async e=>{ const m=e.data; try{
    if(m.boot){ const B=m.boot, D=new TextDecoder();   /* a sealed frame may not load modules, so the two files run as plain scripts */
      const eat=(b,from,to)=>{ const t=D.decode(b).replace(/import\\.meta\\.url/g,'"https://kc.invalid/x.js"'), i=t.lastIndexOf(from); if(i<0) throw new Error("Python files do not fit together"); importScripts(URL.createObjectURL(new Blob([t.slice(0,i)+to],{type:"text/javascript"}))); };
      self.fetch=async a=>{ const s=String(a&&a.url||a); if(s.endsWith(".wasm")) return new Response(B.wasm,{headers:{"Content-Type":"application/wasm"}}); if(s.endsWith(".zip")) return new Response(B.lib); throw new TypeError("no network here"); };
      eat(B.asm,"export default _createPyodideModule","self.kcAsm=_createPyodideModule;"); eat(B.mjs,"export{","self.kcLoad=dt;");
      py=await self.kcLoad({indexURL:"https://kc.invalid/",createPyodideModule:self.kcAsm,lockFileContents:{info:{abi_version:"2026_0",arch:"wasm32",platform:"emscripten",version:"314.0.8",python:"3.14.2"},packages:{}},stdin:()=>null});
      py.runPython(m.runner); self.postMessage({ready:1}); return; }
    const f=py.globals.get("_kc_run"), r=f(JSON.stringify(m.job)); f.destroy(); self.postMessage({id:m.id,r:JSON.parse(r)});
  }catch(x){ self.postMessage({id:m.id,fail:String(x&&x.message||x).slice(-600)}); } };`;

  /* kept in a cupboard of its own: a new version of KC does not load the 6 MB again, and Python also runs without internet */
  const KEEP = "kc-python-314.0.8";
  const get = async f => { let c = null; try { c = await caches.open(KEEP); const was = await c.match(HERE + f); if (was) return was.arrayBuffer(); } catch (_) { c = null; }
    const r = await fetch(HERE + f); if (!r.ok) throw new Error(f + " " + r.status); if (c) try { await c.put(HERE + f, r.clone()); } catch (_) { /* no room: it is loaded again next time */ } return r.arrayBuffer(); };
  const load = () => parts || (parts = Promise.all(Object.values(PARTS).map(get)).then(a => Object.fromEntries(Object.keys(PARTS).map((k, i) => [k, a[i]]))).catch(e => { parts = null; throw e; }));
  function shut() { if (box) { box.f.remove(); removeEventListener("message", box.hear); box = null; } }
  function open() {
    if (box) return box.ready;
    const f = document.createElement("iframe"), key = Math.random().toString(36).slice(2), b = box = { f, key, wait: new Map(), n: 0 };
    f.sandbox = "allow-scripts"; f.style.display = "none"; f.title = "Python"; f.setAttribute("aria-hidden", "true");
    b.ready = new Promise((ok, no) => {
      b.hear = e => { if (e.source !== f.contentWindow || !e.data || e.data.key !== key) return; const d = e.data.d;
        if (d.up) load().then(p => { if (box === b) f.contentWindow.postMessage({ boot: p, runner: RUNNER }, "*"); }, no);
        else if (d.ready) ok(b); else if (d.id && b.wait.has(d.id)) { b.wait.get(d.id)(d); b.wait.delete(d.id); } else if (d.fail) no(new Error(d.fail)); };
      addEventListener("message", b.hear);
      f.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:;worker-src blob:"><script>const say=d=>parent.postMessage({key:${JSON.stringify(key)},d},"*");try{const w=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(WORKER).replace(/</g, "\\u003c")}],{type:"text/javascript"})));w.onmessage=e=>say(e.data);w.onerror=e=>say({fail:e.message||"Python could not start"});onmessage=e=>w.postMessage(e.data);say({up:1})}catch(e){say({fail:String(e)})}<\/script>`;
      document.body.appendChild(f);
    });
    b.ready.catch(() => { if (box === b) shut(); });
    return b.ready;
  }

  /* which file to start: the one named, main.py, the one that says it is the main one, or the only one */
  function entry(files, want) {
    const all = Object.keys(files).filter(f => /\.py$/i.test(f)); if (want && files[want] != null) return want;
    return all.find(f => /^(main|app|run)\.py$/i.test(f)) || all.find(f => /if\s+__name__\s*==\s*["']__main__["']/.test(files[f]) && !/test/i.test(f)) || all.find(f => !/test|__init__/i.test(f)) || all[0] || "";
  }
  /* o: {files, entry, answers, args, seed, time, onLoad}. Gives {out, kind: "" | ask | error | module | full | slow | off, err, ask, line, made} */
  async function run(o) {
    const files = {}; for (const f in o.files) if (typeof o.files[f] === "string" && !/^data:/.test(o.files[f].slice(0, 5))) files[f] = o.files[f];
    const start = entry(files, o.entry); if (!start) return { out: "", kind: "off", err: "no Python file", made: {} };
    let b; try { if (!box && o.onLoad) o.onLoad(); b = await open(); } catch (e) { return { out: "", kind: "off", err: String(e && e.message || e), made: {}, entry: start }; }
    if (o.signal && o.signal.aborted) return { out: "", kind: "stopped", err: "", made: {}, entry: start };
    const id = ++b.n; return new Promise(done => {
      let tm; const end = r => { clearTimeout(tm); b.wait.delete(id); if (o.signal) o.signal.removeEventListener("abort", halt); done({ out: "", err: "", ask: "", line: 0, made: {}, ...r, entry: start }); }, halt = () => { shut(); end({ kind: "stopped" }); };
      if (o.signal) o.signal.addEventListener("abort", halt);
      tm = setTimeout(() => { shut(); end({ kind: "slow" }); }, o.time || 15000);
      b.wait.set(id, d => { if (d.fail) { shut(); end({ kind: "error", err: d.fail }); } else end(d.r); });
      b.f.contentWindow.postMessage({ id, job: { files, entry: start, answers: o.answers || [], args: o.args || [], seed: o.seed || 1, room: MAX_OUT } }, "*");
    });
  }
  /* a program with functions that can be tried one by one: its output alone proves little */
  const provable = t => /^def (?!main\b)\w+\(/m.test(t || "") && (/if\s+__name__\s*==/.test(t) || !/^(?:print|input|for|while)\b/m.test(t));
  const bad = r => /^(error|module|slow|full)$/.test(r.kind);
  /* what KC's AI is told about a run */
  function report(r, answers) {
    const text = r.out.replace(/\n(?=\n)/g, "\n "), out = text.length > 3500 ? text.slice(0, 2200) + "\n[…]\n" + text.slice(-1200) : text, head = "KC ran " + r.entry + (answers && answers.length ? " with the typed answers " + JSON.stringify(answers) : "") + ".";
    if (r.kind === "off" || r.kind === "stopped") return "";
    if (r.checks && r.wrong.length) return head + "\nIt printed:\n" + out + `\n${r.wrong.length} of ${r.checks} results WRONG. KC compared them itself:\n${r.wrong.slice(0, 6).join("\n")}\nRead the request again: is what the test expects right? If yes, the program is wrong: repair it with <edit>, or write the file again, and send <run path="_test.py"/> to run the same test again. Only if the test itself is wrong, write _test.py again.`;
    return head + (out.trim() ? "\nIt printed:\n" + out : "\nIt printed nothing.") + (Object.keys(r.made).length ? "\nIt wrote these files: " + Object.keys(r.made).join(", ") : "")
      + (r.kind === "error" ? "\nIt stopped with an ERROR:\n" + r.err : r.kind === "module" ? `\nERROR: the package "${r.err}" does not exist in KC. Only Python's own standard library is here (csv, json, sqlite3, statistics, datetime, re, decimal, itertools and so on): no pandas, numpy, requests, tkinter or pygame, and no internet.` : r.kind === "slow" ? "\nERROR: it did not finish in 15 seconds, so KC stopped it. Look for a loop that never ends." : r.kind === "full" ? "\nERROR: it printed without end, so KC stopped it." : r.kind === "ask" ? `\nThen it asked the person: ${JSON.stringify(r.ask)}. KC stopped there, because nobody was there to answer. To try it with answers, send <run path="${r.entry}"> with one answer on each line </run>.` : r.kind === "lines" ? "\nIt reads its data from standard input, and nobody gave it any. So nothing is proven yet." : "\nIt ended without an error.")
      + (r.kind === "lines" ? `\nTry it now: send <run path="${r.entry}"> with six to ten lines of example data, one below the other, the usual ones and the awkward ones: an empty line, a missing part, letters in place of a number, a date or month that does not exist </run>. Then compare each line of the result.` : r.prove || r.entry === "_test.py" && !r.checks && !bad(r) ? `\nThat does not show yet that it does what was asked. Prove it now: send <run path="_test.py"> with a short test that imports the functions from the files here (from ${(r.entry === "_test.py" ? "main.py" : r.entry).replace(/\.py$/, "").split("/").join(".")} import …). </run> For every case call check("what is tested", result, whatMustComeOut), which is there already; KC compares the two. Work out what must come out from the request, never from the program. Test the usual case, an empty or wrong value, an error (compare its message) and calling it twice.` : bad(r) ? "\nFind the cause and repair it with <edit>. KC runs it again." : "\nCompare what it printed with the request, point by point, and check one of the numbers. If something is missing or wrong, repair it now with <edit>. If all is right, write to the person who asked, in the language of their request: two to four short sentences on what the program does for them and how to put in their own data. They already see what it printed, with a button \"Run\" under your words: do not repeat the output, and do not speak of Preview, Deploy, scripts being executed or this message.");
  }

  /* ---------- the window a program runs in ---------- */
  const T = (s, ...a) => { try { return window.kcI18n ? kcI18n.t(s, ...a) : a.reduce((x, v, i) => x.replace("{" + (i + 1) + "}", v), s); } catch (_) { return s; } }, esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const css = document.createElement("style"); css.textContent = `
.kpy{margin:12px 0 4px;border:1px solid var(--kd-rule,var(--line));border-radius:18px;overflow:hidden}
.kpy pre,#kcPy pre{margin:0;padding:14px 16px;font:14px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre;overflow:auto;background:#0f1012;color:#ece7dc;text-align:left;direction:ltr;border:0;border-radius:0}
.kpy pre{max-height:260px}
.kpy .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px}
.kpy .row span{flex:1;min-width:120px;font-size:14px;color:var(--kd-soft,var(--muted))}
html:root body .kpy button,html:root body #kcPy .go{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--kd-rule,var(--line));background:none;color:var(--kd-text,var(--text));font:inherit;font-size:16px;font-weight:600;cursor:pointer}
html:root body .kpy button.on,html:root body #kcPy .go.on{border-color:transparent;background:var(--kd-gold,#cda650);color:#14110a}
#kcPy{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;display:flex;flex-direction:column;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text))}
#kcPy[hidden],#kcPy [hidden]{display:none!important}
#kcPy header{display:flex;align-items:center;gap:4px;flex:none;padding:calc(env(safe-area-inset-top,0px) + 4px) 8px 4px;border-bottom:1px solid var(--kd-line,var(--line))}
#kcPy header b{flex:1;min-width:0;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html:root body #kcPy .back{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:12px;background:none;color:inherit;cursor:pointer}
#kcPy .back svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
[dir=rtl] #kcPy .back svg{transform:scaleX(-1)}
#kcPy pre{flex:1;min-height:0;font-size:15px}
#kcPy pre i{font-style:normal;color:#e9c877}
#kcPy pre em{font-style:normal;color:#ff9a9d;white-space:pre-wrap;overflow-wrap:anywhere}
#kcPy form,#kcPy .foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;flex:none;padding:12px 14px calc(env(safe-area-inset-bottom,0px) + 12px);border-top:1px solid var(--kd-line,var(--line))}
#kcPy form label{flex:1;min-width:0;display:flex}
html:root body #kcPy input,html:root body #kcPy textarea{flex:1;min-width:0;height:48px;padding:0 16px;border-radius:14px;border:1px solid var(--kd-rule,var(--line));background:var(--kd-card,var(--panel));color:inherit;font:inherit;font-size:16px}
html:root body #kcPy textarea{height:auto;padding:12px 16px;resize:none;line-height:1.45}
#kcPy .foot p{flex:1 1 160px;margin:0;font-size:15px;line-height:1.45}
#kcPy button:focus-visible,.kpy button:focus-visible,#kcPy input:focus-visible,#kcPy textarea:focus-visible{outline:2px solid var(--kd-gold,#cda650);outline-offset:2px}`;
  document.head.append(css);
  let el = null, from = null, now = null;
  function shell() {
    if (el) return el; el = document.createElement("div"); el.id = "kcPy"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = `<header><button type="button" class="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg></button><b dir="ltr" data-noi18n></b></header><pre tabindex="0" role="log" aria-live="polite" data-noi18n></pre><form hidden><label><input autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><textarea rows="5" autocomplete="off" autocapitalize="off" spellcheck="false" hidden></textarea></label><button class="go on"></button></form><div class="foot" hidden></div>`;
    el.querySelector(".back").onclick = close; el.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    el.querySelector("form").onsubmit = e => { e.preventDefault(); const many = now && now.last && now.last.kind === "lines", i = el.querySelector(many ? "form textarea" : "form input"), v = i.value; if (!many) i.value = ""; if (now) { now.answers.push(...(many ? v.replace(/\n+$/, "").split("\n") : [v])); step(); } };
    el.querySelector(".foot").onclick = e => { const b = e.target.closest("button"); if (!b || !now) return; const o = now;
      if (b.dataset.do === "again") { o.answers = []; o.seed = 1 + Math.floor(Math.random() * 1e6); step(); } else if (b.dataset.do === "fix") { close(); o.fix(o.last); } else if (b.dataset.file) give(b.dataset.file, o.made[b.dataset.file]); };
    document.body.append(el); return el;
  }
  function give(name, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" })); a.download = name.split("/").pop(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function close() { if (!el || el.hidden) return; el.hidden = true; if (now && now.busy) shut(); now = null; document.documentElement.style.overflow = ""; try { if (from && from.isConnected) from.focus({ preventScroll: true }); } catch (_) { /* it is gone */ } }
  const say = r => r.kind === "module" ? T("This program needs {1}, and KC does not have it.", r.err) : r.kind === "slow" ? T("The program did not finish, so KC stopped it.") : r.kind === "full" ? T("The program printed without end, so KC stopped it.") : r.kind === "off" ? T("Python could not start. Check the internet and try again.") : r.kind === "error" ? T("The program stopped because of a mistake in it.") : T("Finished");
  async function step() {
    const o = now, pre = el.querySelector("pre"), form = el.querySelector("form"), foot = el.querySelector(".foot"); o.busy = true; form.hidden = foot.hidden = true;
    if (!o.answers.length) pre.innerHTML = "<i>" + esc(T(box ? "Running…" : "Starting Python…")) + "</i>";
    const r = await run({ files: { ...o.files, ...o.kept }, entry: o.entry, answers: o.answers, seed: o.seed }); if (now !== o) return; o.busy = false; o.last = r;
    pre.innerHTML = esc(r.out) + (r.kind === "error" ? "\n<em>" + esc(r.err) + "</em>" : ""); pre.scrollTop = pre.scrollHeight;
    if (r.kind === "ask" || r.kind === "lines") { const many = r.kind === "lines"; form.hidden = false; form.querySelector("input").hidden = many; form.querySelector("textarea").hidden = !many; const i = form.querySelector(many ? "textarea" : "input"); if (many) { pre.textContent = r.out; r.ask = "?"; } i.setAttribute("aria-label", r.ask === "?" ? T("Your answer") : r.ask); i.placeholder = T("Your answer"); form.querySelector("button").textContent = T("Send"); i.focus(); return; }
    if (!bad(r) && r.kind !== "off") { o.made = { ...o.made, ...r.made }; if (o.keep && Object.keys(r.made).length) o.keep(r.made); o.kept = { ...o.kept, ...r.made }; }
    const names = Object.keys(o.made).slice(0, 6), fix = bad(r) && o.fix;
    foot.hidden = false; foot.innerHTML = `<p>${esc(say(r))}</p>` + names.map(n => `<button type="button" class="go" data-file="${esc(n)}">${esc(T("Save {1}", n))}</button>`).join("") + (fix ? `<button type="button" class="go on" data-do="fix">${esc(T("Let KC repair it"))}</button>` : "") + `<button type="button" class="go${fix ? "" : " on"}" data-do="again">${esc(T("Run again"))}</button>`;
  }
  /* o: {files, entry, title, kept, keep(files), fix(result)} */
  function show(o) { shell(); from = document.activeElement; const start = entry(o.files, o.entry); now = { answers: [], seed: 1, made: {}, kept: {}, ...o, entry: start }; el.setAttribute("aria-label", start); el.querySelector("header b").textContent = o.title || start; el.querySelector(".back").setAttribute("aria-label", T("Back")); el.hidden = false; document.documentElement.style.overflow = "hidden"; el.querySelector(".back").focus({ preventScroll: true }); return step(); }

  /* ---------- in a project of Code ---------- */
  const py = a => Object.keys(a.files || {}).some(f => /\.py$/i.test(f)) && a.files["index.html"] == null;
  function open_(a) { return show({ files: a.files, entry: a.py && a.files[a.py.entry] != null ? a.py.entry : "", kept: a.pyData || {}, keep: m => { const all = { ...(a.pyData || {}), ...m }; if (JSON.stringify(all).length < 1e6) { a.pyData = all; if (typeof save === "function") save(); } },
    fix: r => { const i = document.getElementById("aIn"); i.value = T("The program stopped: {1}", bad(r) && r.kind !== "error" ? say(r) : r.err.split("\n").slice(-1)[0]); if (typeof agentSend === "function") { a.pyFault = report(r); agentSend(); } } }); }
  function card(a) {
    const d = document.createElement("div"), r = a.py || {}, out = String(r.out || "").trimEnd(); d.className = "kpy";
    d.innerHTML = (out ? `<pre tabindex="0" data-noi18n>${esc(out.length > 2500 ? out.slice(0, 2500) + "\n…" : out)}</pre>` : "") + `<div class="row"><span>${esc(r.kind === "ask" || r.kind === "lines" ? T("It asks you something. Run it and answer.") : r.kind === "" ? T("KC ran it, no mistakes found.") : bad(r) ? T("It does not run without a mistake yet.") : T("Runs on this device."))}</span><button type="button" class="on">${esc(T("Run"))}</button></div>`;
    d.querySelector("button").onclick = () => open_(a); return d;
  }
  window.kcPython = { run, entry, provable, report, shut, load, bad, show, open: open_, card, has: py };
})();
