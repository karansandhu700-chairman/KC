(function() {
  "use strict";
  if (window.kcAppTest) return;
  function tester(id, wideSrc, use) {
    var W = window, D = document, E = [], acts = 0, tap = "", dead = {}, low = [], reload = [], tapped = [], blank = [], shown = [], dark = "";
    function bump() {
      acts++;
    }
    function say(m, line) {
      if (/ResizeObserver loop/.test(m)) return;
      var x = (tap ? 'Tapping "' + tap + '": ' : "") + m + (line ? " @@" + line : "");
      if (E.indexOf(x) < 0) E.push(x);
    }
    W.addEventListener("error", function(e) {
      var t = e.target, u = t && t.getAttribute && (t.getAttribute("src") || t.getAttribute("href")) || "";
      if (!e.message && (t && t.tagName === "LINK" && /^(https?:)?\/\//.test(u) || !/^(https?:|data:|blob:|\/\/)/.test(u))) return;
      var at2 = e.lineno;
      if (/^https?:/.test(e.filename || "")) {
        var q = /about:srcdoc:(\d+)/.exec(e.error && e.error.stack || "");
        at2 = q ? +q[1] : 0;
      }
      say("Error: " + (e.message || "could not load " + u.slice(0, 120)), at2);
    }, true);
    W.addEventListener("unhandledrejection", function(e) {
      var m = e.reason && e.reason.message || String(e.reason);
      if (!/play\(\)|NotAllowed|user gesture|aborted/i.test(m)) say("Unhandled promise: " + m);
    });
    var ce = console.error;
    console.error = function() {
      say("console.error: " + [].map.call(arguments, String).join(" ").slice(0, 300));
      ce.apply(console, arguments);
    };
    function put(o, k, f) {
      try {
        o[k] = f;
        if (o[k] !== f) throw 0;
      } catch (_) {
        try {
          Object.defineProperty(o, k, { value: f, configurable: true, writable: true });
        } catch (__) {
        }
      }
    }
    function count(o, k, out) {
      if (!o || typeof o[k] !== "function") return;
      var was = o[k];
      put(o, k, function() {
        bump();
        return out === void 0 ? was.apply(this, arguments) : typeof out === "function" ? out.apply(this, arguments) : out;
      });
    }
    if (use) {
      var still = D.createElement("style");
      still.textContent = "*,*::before,*::after{transition:none!important;animation-duration:.001s!important;animation-delay:0s!important}";
      D.documentElement.appendChild(still);
      put(W, "alert", bump);
      put(W, "print", bump);
      put(W, "open", function() {
        bump();
        return null;
      });
      put(W, "confirm", function() {
        bump();
        return true;
      });
      put(W, "prompt", function(m, d) {
        bump();
        return d ? String(d) : /name|title|text|label|note|task|word/i.test(m || "") ? "Test" : "120";
      });
      put(W, "requestAnimationFrame", function(f) {
        return setTimeout(function() {
          f(W.performance.now());
        }, 16);
      });
      put(W, "cancelAnimationFrame", function(i) {
        clearTimeout(i);
      });
      if (W.CanvasRenderingContext2D) ["fillRect", "clearRect", "fill", "stroke", "fillText", "drawImage", "putImageData"].forEach(function(k) {
        count(CanvasRenderingContext2D.prototype, k);
      });
      if (W.HTMLMediaElement) count(HTMLMediaElement.prototype, "play", function() {
        return Promise.resolve();
      });
      if (W.AudioNode) count(AudioNode.prototype, "connect");
      if (W.speechSynthesis) count(W.speechSynthesis, "speak", function() {
      });
      if (navigator.vibrate) count(navigator, "vibrate", true);
      put(navigator, "clipboard", { writeText: function() {
        bump();
        return Promise.resolve();
      }, readText: function() {
        return Promise.resolve("Test");
      } });
      put(navigator, "share", function() {
        bump();
        return Promise.resolve();
      });
      count(HTMLAnchorElement.prototype, "click", function() {
      });
      count(URL, "createObjectURL");
      count(W, "fetch");
      ["setTimeout", "setInterval"].forEach(function(k) {
        var was = W[k];
        W[k] = function() {
          if (tap) acts++;
          return was.apply(W, arguments);
        };
      });
      W.addEventListener("submit", function(e) {
        if (e.defaultPrevented) return;
        e.preventDefault();
        if (!e.target.getAttribute("action")) {
          bump();
          if (reload.indexOf(tap) < 0) reload.push(tap);
        }
      }, false);
      D.addEventListener("click", function(e) {
        var a = e.target.closest && e.target.closest("a[href]");
        if (a && !/^#/.test(a.getAttribute("href"))) {
          e.preventDefault();
          bump();
        }
      }, false);
    }
    function seen(e) {
      var r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return r.width > 3 && r.height > 3 && c.visibility !== "hidden" && +c.opacity > 0.05 && c.display !== "none";
    }
    function name(b) {
      return (b.getAttribute("aria-label") || b.innerText || b.value || b.title || b.id || "").replace(/\s+/g, " ").trim().slice(0, 30);
    }
    function state() {
      return D.documentElement.outerHTML + [].map.call(D.querySelectorAll("input,select,textarea"), function(x) {
        return /checkbox|radio/.test(x.type) ? x.checked : x.value;
      }).join("|") + (D.activeElement && D.activeElement.tagName === "INPUT" ? D.activeElement.id : "") + W.pageYOffset;
    }
    function pad(n) {
      return (n < 10 ? "0" : "") + n;
    }
    function fill(root) {
      [].forEach.call(root.querySelectorAll("input,select,textarea"), function(x) {
        if (!seen(x) || x.disabled || x.readOnly) return;
        var t = x.type, d = /* @__PURE__ */ new Date(), day = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()), k = (x.id + " " + x.name + " " + (x.placeholder || "")).toLowerCase(), v = "";
        if (x.tagName === "SELECT") {
          if (x.value) return;
          for (var i = 0; i < x.options.length; i++) if (x.options[i].value && !x.options[i].disabled) {
            x.selectedIndex = i;
            v = "x";
            break;
          }
          if (!v) return;
        } else {
          if (/checkbox|range|color|file|hidden|button|submit|reset|image/.test(t)) return;
          if (t === "radio") {
            if (x.required && !root.querySelector('input[name="' + x.name + '"]:checked')) x.checked = true;
            return;
          }
          if (x.value) return;
          v = t === "date" ? day : t === "month" ? day.slice(0, 7) : t === "time" ? "10:30" : t === "datetime-local" ? day + "T10:30" : t === "week" ? d.getFullYear() + "-W10" : t === "email" || /e-?mail/.test(k) ? "test@example.com" : t === "tel" || /phone/.test(k) ? "+15550100" : t === "url" ? "https://example.com" : t === "password" ? "Test1234!" : t === "number" || /amount|price|cost|qty|quantity|budget|number|total|age|weight|height/.test(k) ? String(Math.max(+x.min || 0, Math.min(12, x.max === "" || x.max == null ? 12 : +x.max || 12))) : "Test";
          x.value = v;
        }
        x.dispatchEvent(new Event("input", { bubbles: true }));
        x.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
    function rgb(c) {
      var m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(c || "");
      return m ? [+m[1], +m[2], +m[3], m[4] === void 0 ? 1 : +m[4]] : null;
    }
    function lum(c) {
      var f = function(v) {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    }
    function faint() {
      if (low.length > 2) return;
      var pics = [].filter.call(D.querySelectorAll("body *"), function(x) {
        return /^(IMG|VIDEO|CANVAS|svg)$/.test(x.tagName) || getComputedStyle(x).backgroundImage !== "none";
      }).slice(0, 80).map(function(x) {
        return x.getBoundingClientRect();
      });
      [].slice.call(D.querySelectorAll("body *"), 0, 900).forEach(function(x) {
        if (low.length > 2 || x.disabled || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(x.tagName)) return;
        var own = [].filter.call(x.childNodes, function(n) {
          return n.nodeType === 3 && /[A-Za-z0-9\u00C0-\uFFFF]{2}/.test(n.nodeValue.replace(/[\u2000-\u2BFF\uD800-\uDFFF\uFE0F]/g, ""));
        })[0];
        if (!own || !seen(x)) return;
        var c = getComputedStyle(x), f = rgb(c.webkitTextFillColor || c.color) || rgb(c.color), r = x.getBoundingClientRect(), p = x, b = null;
        if (!f || f[3] < 0.9 || /text/.test(c.webkitBackgroundClip || "")) return;
        if (pics.some(function(q) {
          return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top;
        })) return;
        while (p && p.nodeType === 1) {
          var s = getComputedStyle(p), g = rgb(s.backgroundColor);
          if (+s.opacity < 0.95 || s.filter !== "none" || s.position === "fixed" && p !== x) return;
          if (g && g[3] > 0.95) {
            b = g;
            break;
          }
          if (g && g[3] > 0) return;
          p = p.parentNode;
        }
        if (!b) b = [255, 255, 255];
        var l1 = lum(f), l2 = lum(b), k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05), t = own.nodeValue.replace(/\s+/g, " ").trim().slice(0, 40);
        if (k < 1.75 && !low.some(function(q) {
          return q[0] === t;
        })) low.push([t, dark]);
      });
    }
    function finish() {
      tap = "";
      var t = (D.body && D.body.innerText || "").trim();
      var F = new Function(wideSrc + ";return kcWide()"), w = "";
      try {
        w = F();
      } catch (_) {
      }
      if (full) try {
        sweep();
      } catch (_) {
      }
      parent.postMessage({ id, errors: E.slice(0, 8), text: first || t.slice(0, 300), wide: w, dead: Object.keys(dead).filter(function(k) {
        return dead[k] > 1;
      }).slice(0, 4), low: low.slice(0, 2), reload: reload.slice(0, 2), tapped: tapped.slice(0, 18), blank: blank.slice(0, 2), unseen: full ? unseen() : [], fixed, hollow, self, nopage: nopage.slice(0, 3), stale: stale.slice(0, 2), nochoice: full ? Object.keys(none).filter(function(k) {
        return none[k];
      }).map(function(k) {
        return none[k];
      }).slice(0, 2) : [] }, "*");
    }
    var none = {}, self = "";
    function lists() {
      [].forEach.call(D.querySelectorAll("form select"), function(s) {
        var f = s.closest("form"), box = s.closest("label") || s.parentElement, k = (f.id || (f.closest("dialog") || {}).id || "") + "|" + (s.name || s.id);
        if (!seen(f) || !s.required && !s.multiple) return;
        var any = [].some.call(s.options, function(o) {
          return o.value && !o.disabled;
        });
        if (any) none[k] = null;
        else if (none[k] !== null && D.querySelectorAll("main li,main tbody tr,.row").length > 1) none[k] = [(box && box.firstChild && box.firstChild.nodeType === 3 && box.firstChild.nodeValue.trim() || s.name || s.id).slice(0, 30), ((f.querySelector("h1,h2,h3,legend") || {}).textContent || name(f.querySelector("button") || f)).trim().slice(0, 30)];
      });
    }
    var nopage = [], stale = [];
    function page(n) {
      if ([].some.call(D.querySelectorAll("dialog[open]"), seen) || nopage.indexOf(n) >= 0) return;
      var any = [].some.call(D.body.querySelectorAll("*"), function(x) {
        return !x.closest("header,nav,.tabs,.dock,.tab-bar,[role=tablist],script,style,template") && seen(x) && (/^(canvas|svg|img|video|iframe|input|select|textarea|button)$/i.test(x.tagName) || [].some.call(x.childNodes, function(t) {
          return t.nodeType === 3 && t.nodeValue.trim();
        }));
      });
      if (!any && ![].some.call(D.querySelectorAll("ul,ol,tbody"), function(x) {
        return x.getClientRects().length;
      })) nopage.push(n);
    }
    function old() {
      [].forEach.call(D.querySelectorAll(".empty"), function(e) {
        var l = e.previousElementSibling;
        if (!l || !seen(e) || !/^(ul|ol|table)$/i.test(l.tagName)) return;
        var t = e.textContent.replace(/\s+/g, " ").trim().slice(0, 50);
        if ([].some.call(l.querySelectorAll("tbody tr,li"), seen) && stale.indexOf(t) < 0) stale.push(t);
      });
    }
    function sweep() {
      var tabs = [].filter.call(D.querySelectorAll("[data-tab],[role=tab]"), seen), all = function() {
        for (var i = 0; i < 8; i++) {
          var b = [].filter.call(D.querySelectorAll("li button,tr button,.row button"), function(q) {
            return !q.closest("dialog") && seen(q) && (DEL.test(name(q)) || q.classList.contains("x"));
          })[0];
          if (!b) return;
          b.click();
          var d = [].filter.call(D.querySelectorAll("dialog[open]"), seen).pop(), y = d && [].slice.call(d.querySelectorAll("button")).pop();
          if (y) y.click();
          if (d && d.open) d.close();
        }
      };
      if (!tabs.length) {
        all();
        old();
        return;
      }
      tabs.forEach(function(t) {
        t.click();
        all();
      });
      tabs.forEach(function(t) {
        t.click();
        old();
      });
    }
    var full = false;
    function look() {
      lists();
      old();
      [].forEach.call(D.querySelectorAll("form,dialog"), function(f) {
        if (shown.indexOf(f.id || f) < 0 && seen(f)) shown.push(f.id || f);
      });
    }
    function unseen() {
      var o = [];
      [].forEach.call(D.querySelectorAll("form,dialog"), function(f) {
        if (shown.indexOf(f.id || f) >= 0 || f.querySelector("form") || !f.querySelector("input,select,textarea")) return;
        o.push(((f.querySelector("h1,h2,h3,legend,label,button") || f).textContent || f.id).replace(/\s+/g, " ").trim().slice(0, 30));
      });
      return o.slice(0, 2);
    }
    var fixed = "", rowDone = false, hollow = [], DEL = /delete|remove|erase|trash|🗑|^\s*[×✕✖x]\s*$/i;
    function head(x) {
      var s = x.closest("section,.card,main") || D.body, h = s.querySelector("h1,h2,h3");
      return (h && h.innerText || at || "list").replace(/\s+/g, " ").trim().slice(0, 30);
    }
    function rows() {
      if (rowDone || [].some.call(D.querySelectorAll("dialog[open]"), seen)) return;
      var del = [].filter.call(D.querySelectorAll("li button,tr button,.row button,article button"), function(b2) {
        return seen(b2) && (DEL.test(name(b2)) || b2.classList.contains("x"));
      })[0];
      if (!del) return;
      rowDone = true;
      var row = del.closest("li,tr,.row,article");
      if ([].some.call(row.querySelectorAll("button,input,select,textarea,a[href],[contenteditable]"), function(b2) {
        return b2 !== del && seen(b2);
      })) return;
      var was = state(), a0 = acts, h = head(row);
      tap = "the entry in " + h;
      try {
        (row.querySelector(".grow,b,td") || row).click();
      } catch (x) {
        say("Error: " + x.message);
      }
      if (state() === was && acts === a0) {
        fixed = h;
        return;
      }
      var d = [].filter.call(D.querySelectorAll("dialog[open]"), seen).pop(), f = d && d.querySelector("form"), b = f && f.querySelector("button[type=submit],button:not([type]),input[type=submit]");
      if (b) {
        look();
        fill(f);
        try {
          b.click();
        } catch (x) {
          say("Error: " + x.message);
        }
      }
      if (d && d.open) try {
        d.close();
      } catch (_) {
      }
    }
    function empty() {
      if (hollow.length > 2 || [].some.call(D.querySelectorAll("dialog[open],canvas,.board"), seen)) return;
      var L = [].filter.call(D.querySelectorAll("ul,ol,tbody"), function(x) {
        return !x.children.length && x.parentElement && !x.closest("dialog,nav,header") && seen(x.closest("table") && x.closest("table").parentElement || x.parentElement);
      });
      if (!L.length) return;
      if ([].some.call(D.querySelectorAll("p,small,div,span,td,li"), function(x) {
        return seen(x) && !x.closest("header,nav,button,label,dialog,h1,h2,h3") && [].some.call(x.childNodes, function(n) {
          return n.nodeType === 3 && n.nodeValue.trim().length > 11;
        });
      })) return;
      var h = head(L[0]);
      if (hollow.indexOf(h) < 0) hollow.push(h);
    }
    function bare(b) {
      if (/\S/.test(b.innerText || b.value || "") || b.querySelector("svg *,img,canvas,i,span[class]")) return;
      var ok = [null, "::before", "::after"].some(function(q) {
        var c = getComputedStyle(b, q);
        return c.backgroundImage !== "none" || c.maskImage && c.maskImage !== "none" || q && c.content !== "none" && c.content !== "normal" && (c.content !== '""' || c.clipPath !== "none" || parseFloat(c.borderTopWidth) > 0 || (rgb(c.backgroundColor) || [0, 0, 0, 0])[3] > 0);
      });
      var r = b.getBoundingClientRect(), n = name(b) || "button";
      if (!ok && r.width < 90 && !b.closest("[class*=board],[class*=grid],[class*=cell]") && !/cell|tile|square|swatch|color/i.test(b.className) && blank.indexOf(n) < 0) blank.push(n);
    }
    var first = "", went = 0, QUIET = /close|cancel|back|prev|next|home|stop|pause|reset|clear|undo|redo|delete|remove|play|start|today|\ball\b|^[=<>‹›«»←→↑↓×✕✖+\-−–.0-9\s]*$/i;
    function isTab(b) {
      return !!b.closest("nav,[role=tablist],.tabs,.tab-bar,.dock") || b.getAttribute("role") === "tab" || b.hasAttribute("data-tab");
    }
    var at = "", home = {};
    function buttons() {
      var by = {}, out = [], top = [].filter.call(D.querySelectorAll("dialog[open]"), seen).pop();
      [].forEach.call((top || D).querySelectorAll("button,[role=button],input[type=submit],input[type=button],[onclick]"), function(b) {
        if (b.disabled || !seen(b) || b.closest("a[href]") || b.getAttribute("data-by") === "-1") return;
        var n = name(b) || "button " + (out.length + 1);
        if (top) n += "" + (top.id || "x");
        if (by[n]) return;
        by[n] = 1;
        bare(b);
        out.push([n, b]);
      });
      var last = function(x) {
        return /delete|reset|clear|remove|erase|🗑|logout|sign out/i.test(x[0]) ? 3 : isTab(x[1]) ? 2 : /^(cancel|close|back|×|✕)/i.test(x[0]) ? 1 : 0;
      };
      return out.sort(function(a, b) {
        return last(a) - last(b);
      }).slice(0, 14);
    }
    function go() {
      if (went) return;
      went = 1;
      var t = (D.body && D.body.innerText || "").trim();
      first = t.slice(0, 300);
      if (!t && !D.querySelector("canvas,img,svg,video")) E.push("The page shows nothing: no text or images");
      var up = [].filter.call(D.querySelectorAll("dialog[open]"), function(d) {
        return seen(d) && d.querySelector("[data-close]") && d.querySelector("input,select");
      })[0];
      if (up) self = ((up.querySelector("h1,h2,h3") || {}).textContent || up.id).trim().slice(0, 30);
      if (!use || E.length > 4) return finish();
      try {
        empty();
      } catch (_) {
      }
      try {
        faint();
        var ls = W.localStorage;
        if (ls) count(ls, "setItem");
      } catch (_) {
      }
      buttons().forEach(function(x) {
        if (isTab(x[1])) {
          if (!at || /\b(on|active|selected|current)\b/.test(x[1].className)) at = x[0];
        }
      });
      buttons().forEach(function(x) {
        if (!isTab(x[1])) home[x[0]] = at;
      });
      var round = 0, list = buttons().map(function(x) {
        return x[0];
      }), i = 0, t0 = Date.now(), word = function(n) {
        return n.split("")[0];
      };
      (function step() {
        if (Date.now() - t0 > 6500 || E.length > 5) return finish();
        look();
        if (i >= list.length) {
          var d = [].filter.call(D.querySelectorAll("dialog[open]"), seen).pop();
          if (d) {
            try {
              d.close();
            } catch (_) {
            }
          }
          if (round++) {
            full = true;
            return finish();
          }
          i = 0;
          list = buttons().map(function(x) {
            return x[0];
          });
          if (!list.length) {
            full = true;
            return finish();
          }
        }
        var n = list[i++], find = function(q) {
          return (buttons().filter(function(x) {
            return x[0] === q;
          })[0] || [])[1];
        }, b = find(n), tb;
        if (!b && home[n] && home[n] !== at && (tb = find(home[n]))) {
          at = home[n];
          try {
            tb.click();
          } catch (_) {
          }
          b = find(n);
        }
        if (!b) return step();
        if (isTab(b)) at = n;
        var form = b.closest("form"), was, a0;
        try {
          fill(form || D);
        } catch (_) {
        }
        was = state();
        a0 = acts;
        tap = word(n);
        if (tapped.indexOf(tap) < 0) tapped.push(tap);
        var e0 = E.length;
        try {
          b.click();
        } catch (x) {
          say("Error: " + x.message);
        }
        setTimeout(function() {
          look();
          var more = buttons().map(function(x) {
            return x[0];
          }).filter(function(q) {
            return list.indexOf(q) < 0;
          }).slice(0, 8);
          if (more.length && list.length < 40) {
            var gone = [].some.call(D.querySelectorAll("dialog[open]"), seen) ? [] : more.filter(function(q) {
              return DEL.test(word(q));
            });
            list.splice.apply(list, [i, 0].concat(more.filter(function(q) {
              return gone.indexOf(q) < 0;
            })));
            list = list.concat(gone);
          }
          buttons().forEach(function(x) {
            if (!home[x[0]] && !isTab(x[1])) home[x[0]] = at;
          });
          var same = acts === a0 && E.length === e0 && state() === was;
          if (same && !QUIET.test(word(n)) && !/\b(active|selected|current|on)\b/.test(String(b.className)) && b.getAttribute("aria-pressed") !== "true" && b.getAttribute("aria-selected") !== "true" && !(form && !form.checkValidity())) dead[word(n)] = (dead[word(n)] || 0) + 1;
          if (/dark|light|theme|mode|night|🌙|☀|🌓|🌗/i.test(word(n) + " " + b.id + " " + b.className)) {
            dark = word(n);
            setTimeout(function() {
              try {
                faint();
              } catch (_) {
              }
              tap = "";
              step();
            }, 350);
            return;
          }
          tap = "";
          try {
            if (isTab(b)) {
              page(word(n));
              empty();
            }
            if (!D.contains(b) || !seen(b) || form) rows();
            else if (!rowDone) rows();
          } catch (_) {
          }
          tap = "";
          step();
        }, 70);
      })();
    }
    var wait = function() {
      setTimeout(go, use ? 1100 : 2500);
    };
    D.readyState === "complete" ? wait() : W.addEventListener("load", wait);
    setTimeout(go, 4500);
  }
  window.kcAppTest = { script(id, wide, use) {
    return "<script>(" + tester + ")(" + JSON.stringify(id) + "," + JSON.stringify(wide) + "," + (use ? 1 : 0) + ")<\/script>";
  } };
})();
