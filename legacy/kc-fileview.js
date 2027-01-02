(function() {
  "use strict";
  if (window.kcFileView) return;
  var K = window.KCTools, T = function(s) {
    var a = [].slice.call(arguments, 1);
    return window.kcI18n && kcI18n.t ? kcI18n.t.apply(null, [s].concat(a)) : s.replace(/\{(\d)\}/g, function(m, i) {
      return a[i - 1];
    });
  };
  var E = function(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function(c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var css = `
.kpv{margin:12px 0 10px;max-width:560px}.kpv *{box-sizing:border-box}
.kpv-w{position:relative;overflow:hidden;border-radius:14px;border:1px solid var(--kd-line)}
.kpv-w:not(.open){max-height:330px}.kpv-w.more:not(.open)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(rgba(255,255,255,0),#fff);pointer-events:none}
.kpp{background:#fff;color:#16181d;padding:34px 34px 38px;font:400 13.5px/1.55 Arial,"Helvetica Neue",Helvetica,"Noto Sans",sans-serif;overflow-wrap:anywhere;text-align:start}
.kpp .r{width:34px;height:5px;background:var(--a);margin-bottom:18px}.kpp.d .r{width:100%}
.kpp h1{font-size:25px;line-height:1.18;font-weight:700;margin:0 0 6px;letter-spacing:-.01em;color:#16181d}.kpp h1.s{font-size:19px;margin:22px 0 4px}.kpp h2{font-size:17px;line-height:1.3;margin:22px 0 6px;font-weight:700;color:#16181d}.kpp h3{font-size:14px;margin:16px 0 3px;color:var(--a);font-weight:700}.kpp h4{font-size:13.5px;margin:12px 0 2px;font-weight:700;color:#16181d}
.kpp .sub{color:#61656f;margin:0 0 12px}.kpp p{margin:5px 0}.kpp b{font-weight:700;color:inherit}.kpp .li{position:relative;padding-inline-start:20px;margin:5px 0}.kpp .li i{position:absolute;inset-inline-start:2px;font-style:normal;color:var(--a)}
.kpp pre{font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;background:#f4f5f7;border:0;border-radius:6px;padding:10px 12px;margin:10px 0;color:#16181d}
.kpp .t{overflow-x:auto;margin:10px 0 16px}.kpp table{border-collapse:collapse;width:100%;font-size:12.5px}.kpp td,.kpp th{padding:7px 8px;border-bottom:1px solid #dbdee4;text-align:start;vertical-align:top;font-weight:400;overflow-wrap:normal}.kpp th{font-weight:700;border-bottom:2px solid var(--a)}.kpp tr.tot td{font-weight:700;background:#f4f5f7}.kpp .w table{table-layout:fixed}.kpp .w td{overflow-wrap:anywhere}
.kpv .kpr{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:4px;scrollbar-width:none;border-radius:14px}.kpv .kpr::-webkit-scrollbar{display:none}
.kps{position:relative;flex:0 0 86%;scroll-snap-align:start;border-radius:10px;overflow:hidden;background:#fff;color:#14161b;border:1px solid var(--kd-line);font-family:Arial,"Helvetica Neue",Helvetica,"Noto Sans",sans-serif;text-align:start}.kps::before{content:"";display:block;padding-top:56.25%}
.kps>*{position:absolute;margin:0}.kps .h{left:6.6%;right:6.6%;font-weight:700;line-height:1.05;letter-spacing:-.01em;overflow-wrap:anywhere}.kps ul{left:6.6%;right:12%;top:34%;list-style:none;padding:0;margin:0}.kps[dir=rtl] ul{left:12%;right:6.6%}
.kps li{position:relative;padding-inline-start:1.2em;margin:0 0 .5em;line-height:1.2;color:#3a3f4a}.kps li::before{content:"\\2022";position:absolute;inset-inline-start:.1em;color:var(--a)}.kps .n{bottom:4.5%;inset-inline-end:4%;color:#7a808c;font-size:calc(var(--u)*1.3)}
.kps.c{background:var(--a);color:var(--o);border-color:transparent}.kps.c li{color:var(--o)}.kps.c li::before{color:var(--p)}.kps.c .n{color:var(--o)}
.kps .big{left:0;top:0;bottom:0;width:42%;background:var(--a);color:var(--o);display:flex;flex-direction:column;justify-content:center;text-align:center;padding:0 3%}.kps[dir=rtl] .big{left:auto;right:0}.kps .big b{color:var(--p);font-weight:700;line-height:1;white-space:nowrap}.kps .big span{margin-top:8%;line-height:1.25;font-size:calc(var(--u)*2)}
.kps.num .h{left:46.5%}.kps.num ul{left:46.5%;right:5%;top:45%}.kps.num[dir=rtl] .h{left:6.6%;right:46.5%}.kps.num[dir=rtl] ul{left:5%;right:46.5%}.kps .sq{right:0;bottom:0;width:12%;padding-top:12%;background:var(--p)}.kps[dir=rtl] .sq{right:auto;left:0}
.kpx{background:#fff;color:#16181d;overflow:auto;max-height:330px;font:400 13px/1.4 Calibri,Carlito,Arial,"Noto Sans",sans-serif}.kpv-w.open .kpx{max-height:none}.kpx table{border-collapse:separate;border-spacing:0;min-width:100%}.kpx th,.kpx td{padding:9px 14px;white-space:nowrap;text-align:start;border-bottom:1px solid #e1e4ea;font-weight:400;max-width:320px;overflow:hidden;text-overflow:ellipsis}.kpx th{position:sticky;top:0;background:var(--a);color:#fff;font-weight:700}.kpx .q{text-align:end;font-variant-numeric:tabular-nums}.kpx tr.tot td{font-weight:700;border-top:2px solid #16181d;border-bottom:0}
.kpz{background:var(--kd-plate);padding:6px 16px}.kpz div{padding:9px 0;border-bottom:1px solid var(--kd-line);font-size:14px;overflow-wrap:anywhere}.kpz div:last-child{border:0}
.kpv-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}html:root body .kpv-b button[hidden]{display:none}html:root body .kpv-b button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--kd-rule);background:none;color:var(--kd-text);font:500 14px/1.2 inherit;font-family:inherit;cursor:pointer}@media (hover:hover){html:root body .kpv-b button:hover{background:var(--kd-hover)}}
@media (max-width:520px){.kpp{padding:26px 20px 30px;font-size:13px}.kpp h1{font-size:21px}.kpp td,.kpp th{padding:6px 5px;font-size:11.5px}}@media (max-width:360px){.kpp{padding:22px 12px 26px}.kpp td,.kpp th{padding:6px 3px;font-size:11px}}
@media print{.kpv-b{display:none}}`;
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  function words(b) {
    return b.r && !K.isRtl(b.s) ? b.r.map(function(x) {
      return x[1] ? "<b>" + E(x[0]) + "</b>" : E(x[0]);
    }).join("") : E(b.s);
  }
  var dir = function(s) {
    return K.isRtl(s) ? "rtl" : "ltr";
  };
  function page(f) {
    var t = (/^#\s+(.+)$/m.exec(f.text) || [])[1] || f.topic || f.name.replace(/\.\w+$/, ""), title = (K.blocks("# " + t)[0] || {}).s || t, h = '<div class="kpp' + (f.kind === "docx" ? " d" : "") + '" data-noi18n dir="' + dir(title) + '" style="--a:#' + K.tone(title)[0] + '"><div class="r"></div><h1>' + E(title) + "</h1>" + (f.day ? '<div class="sub">' + E(f.day) + "</div>" : "");
    K.bodyBlocks(title, f.text).forEach(function(b) {
      if (b.t === "gap") return;
      var d = ' dir="' + dir(b.s) + '"';
      if (b.t === "table") {
        h += '<div class="t' + (/\n/.test(b.rows.slice(1).join("")) ? " w" : "") + '"><table dir="' + dir(b.s) + '">' + b.rows.map(function(r, i) {
          var c = i === 0 && b.head ? "th" : "td";
          return "<tr" + (b.strong && b.strong[i] && c === "td" ? ' class="tot"' : "") + ">" + r.map(function(x, k) {
            var a = b.align[k];
            return "<" + c + (a ? ' style="text-align:' + (a === "right" ? "end" : a) + '"' : "") + ">" + x.split("\n").map(function(l) {
              return "<bdi>" + E(l) + "</bdi>";
            }).join("<br>") + "</" + c + ">";
          }).join("") + "</tr>";
        }).join("") + "</table></div>";
        return;
      }
      if (b.t === "code") {
        h += "<pre>" + E(b.s) + "</pre>";
        return;
      }
      if (b.t === "li") {
        h += '<div class="li"' + d + "><i>" + (b.n ? E(b.n) + "." : "&#8226;") + "</i>" + words(b) + "</div>";
        return;
      }
      if (b.t === "h1") {
        h += '<h1 class="s"' + d + ">" + E(b.s) + "</h1>";
        return;
      }
      if (/^h/.test(b.t)) {
        h += "<" + b.t + d + ">" + E(b.s) + "</" + b.t + ">";
        return;
      }
      h += "<p" + d + ">" + words(b) + "</p>";
    });
    return h + "</div>";
  }
  var pt = function(n) {
    return "font-size:calc(var(--u)*" + (n / 9.6).toFixed(2) + ")";
  }, pick = function(t, a, b, c) {
    return t.length > 70 ? c : t.length > 38 ? b : a;
  };
  function slides(f) {
    var d = K.slidesFrom(f.text), c = K.tone(d.title), v = "--a:#" + c[0] + ";--o:#" + c[1] + ";--p:#" + c[2], h = '<div class="kpr" tabindex="0" data-noi18n style="' + v + '"><div class="kps c" dir="' + dir(d.title) + '"><p class="h" style="bottom:38%;' + pt(pick(d.title, 66, 54, 42)) + '">' + E(d.title) + "</p>" + (d.subtitle ? '<p class="h" style="top:65%;font-weight:400;line-height:1.3;right:20%;' + pt(24) + '">' + E(d.subtitle) + "</p>" : "") + '<i class="sq"></i></div>';
    d.slides.forEach(function(s, i) {
      var n = s.bullets.length, w = s.bullets.join(" ").length, last = i === d.slides.length - 1 && i > 0, z = w > 420 ? 18 : w > 300 ? 20 : w > 180 ? 24 : 30, m = !last && n ? K.bigNumber(s.bullets) : null, li = function(b, q) {
        return '<ul style="' + pt(q) + '">' + b.map(function(x) {
          return "<li>" + E(x) + "</li>";
        }).join("") + "</ul>";
      };
      h += '<div class="kps' + (last ? " c" : m ? " num" : "") + '" dir="' + dir(s.title + " " + s.bullets.join(" ")) + '">';
      if (m) h += '<div class="big"><b style="' + pt(m[1].length > 7 ? 72 : m[1].length > 4 ? 96 : 138) + '">' + E(m[1]) + "</b><span>" + E(m[2]) + '</span></div><p class="h" style="top:12%;' + pt(pick(s.title, 36, 30, 26)) + '">' + E(s.title) + "</p>" + (n > 1 ? li(s.bullets.slice(1), Math.min(z, 24)) : "");
      else h += '<p class="h" style="top:9%;' + pt(pick(s.title, 44, 36, 30)) + '">' + E(s.title) + "</p>" + (n ? li(s.bullets, z) : "");
      h += '<span class="n">' + (i + 2) + "</span></div>";
    });
    return h + "</div>";
  }
  function table(f) {
    var rows = K.mendSums(K.rowsFrom(f.text).map(function(r) {
      return Array.isArray(r) ? r : [r];
    })), calc = K.sums(rows), n = 0, all = K.sheetLook(rows, calc);
    rows.forEach(function(r) {
      n = Math.max(n, r.length);
    });
    var h = '<div class="kpx" data-noi18n dir="' + dir(rows.slice(0, 3).join(" ")) + '" style="--a:#' + K.tone((f.topic || "Sheet1").slice(0, 31))[0] + '"><table>';
    rows.forEach(function(r, i) {
      h += "<tr" + (all[i] && all[i].total ? ' class="tot"' : "") + ">";
      for (var c = 0; c < n; c++) {
        var x = all[i].cells[c] || { s: "" }, t = i === 0 && all.head ? "th" : "td";
        h += "<" + t + (x.num ? ' class="q"' : "") + ">" + E(x.s) + "</" + t + ">";
      }
      h += "</tr>";
    });
    return h + "</table></div>";
  }
  function list(f) {
    var out = [], re = /(?:^|\n)[ \t]*(?:[#/*\-\s]*)([\w./-]+\.[A-Za-z0-9]{1,8})[ \t]*\n+```/g, m;
    while (m = re.exec(f.text)) out.push(m[1]);
    return out.length ? '<div class="kpz" data-noi18n>' + out.slice(0, 40).map(function(x) {
      return "<div>" + E(x) + "</div>";
    }).join("") + "</div>" : "";
  }
  function view(f) {
    var h = "";
    try {
      h = f.kind === "pptx" ? slides(f) : f.kind === "xlsx" || f.kind === "csv" ? table(f) : f.kind === "zip" ? list(f) : page(f);
    } catch (e) {
      h = "";
    }
    var el = document.createElement("div");
    el.className = "kpv-in";
    if (!h) return el;
    el.innerHTML = (f.kind === "pptx" ? h : '<div class="kpv-w">' + h + "</div>") + '<div class="kpv-b"><button type="button" class="all" hidden></button></div>';
    var w = el.querySelector(".kpv-w"), a = el.querySelector(".all"), r = el.querySelector(".kpr");
    a.onclick = function() {
      var open = w.classList.toggle("open");
      a.textContent = T(open ? "Show less" : "Show all");
      if (!open) el.scrollIntoView({ block: "nearest" });
    };
    var size = function() {
      if (r) {
        var s = r.querySelector(".kps");
        if (s && s.clientWidth) r.style.setProperty("--u", (s.clientWidth / 100).toFixed(3) + "px");
        return;
      }
      var x = w.querySelector(".kpx"), over = x ? x.scrollHeight > x.clientHeight + 4 : w.scrollHeight > w.clientHeight + 4;
      if (w.classList.contains("open")) return;
      w.classList.toggle("more", over && !x);
      a.hidden = !over;
      if (over) a.textContent = T("Show all");
    };
    if (window.ResizeObserver) new ResizeObserver(size).observe(r || w);
    requestAnimationFrame(size);
    setTimeout(size, 60);
    return el;
  }
  window.kcFileView = { view };
})();
