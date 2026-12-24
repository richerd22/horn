(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Daylight" : "Night drive"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("horn-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["ho", "#horns"], ["si", "#signals"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the horn and the road: press to blow, then slide the listener away. Sound leaves at 343 meters a second and arrives when it arrives. */
  var hn = $("hn");
  if (hn) {
    var blow = $("hn-b"), far = $("hn-d"), out = $("hn-o"), cv = $("hn-c"), cx = cv.getContext("2d"), ear = $("hn-e"), C = 343, TOP = Math.log(3000) / Math.LN10;
    var ac = null, kind = "dj", blasts = [], held = null, raf = 0, W = 0, H = 0, D = 1, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* notes in hertz; peak is the tone's bright spot, end how long it takes to let go, far how well it survives a long road (low notes do better) */
    var V = {
      dj: {f: [415, 523, 622], peak: 1500, cut: 5200, end: .07, bend: .93, vol: 1.05, keep: .5},
      goal: {f: [147, 185, 220], peak: 620, cut: 2600, end: .22, bend: .97, vol: 1, keep: .8},
      train: {f: [311, 370, 415, 494, 622], peak: 1100, cut: 3800, end: .16, bend: .95, vol: 1, keep: .65},
      ship: {f: [73, 110], peak: 300, cut: 1300, end: .4, bend: .985, vol: 1.15, keep: 1},
      car: {f: [330], peak: 1300, cut: 4200, end: .5, bend: .4, vol: .85, keep: .5, growl: 27},
      vuvu: {f: [233], peak: 900, cut: 3600, end: .09, bend: .9, vol: .8, keep: .55, wob: 5}
    };
    function curve(k) { var n = 1024, a = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; a[i] = Math.tanh(k * x) / Math.tanh(k); } return a; }
    /* one blast, from the diaphragm to the listener's ear; returns the function that lets go */
    function voice(c, to, name, d, t) {
      var v = V[name], env = c.createGain(), drive = c.createWaveShaper(), mid = c.createBiquadFilter(), top = c.createBiquadFilter(), air = c.createBiquadFilter(), road = c.createDelay(12), dist = c.createGain(), osc = [];
      drive.curve = curve(2.6); mid.type = "peaking"; mid.frequency.value = v.peak; mid.Q.value = .8; mid.gain.value = 9; top.type = "lowpass"; top.frequency.value = v.cut;
      air.type = "lowpass"; air.frequency.value = Math.max(260, 16000 / (1 + d / (170 * v.keep))); road.delayTime.value = d / C; dist.gain.value = v.vol * .3 * Math.pow(10, -(d <= 1 ? 0 : 20 * Math.log(d) / Math.LN10) * (.42 - .12 * v.keep) / 20) * Math.exp(-d / (5200 * v.keep));
      v.f.forEach(function (f) { [1, 1.004, .5].forEach(function (m, i) { var o = c.createOscillator(), g = c.createGain(); o.type = i === 2 ? "triangle" : "sawtooth"; g.gain.value = (i === 2 ? .35 : .5) / v.f.length; o.frequency.setValueAtTime(f * m * v.bend, t); o.frequency.exponentialRampToValueAtTime(f * m, t + (v.growl ? .34 : .05)); o.connect(g); g.connect(drive); o.start(t); osc.push([o, f * m]); }); });
      if (v.growl || v.wob) { var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = v.growl || v.wob; l.type = v.growl ? "sawtooth" : "sine"; lg.gain.value = v.growl ? .22 : .12; l.connect(lg); lg.connect(env.gain); l.start(t); osc.push([l, 0]); }
      drive.connect(mid); mid.connect(top); top.connect(env); env.connect(road); road.connect(air); air.connect(dist); dist.connect(to);
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.8, t + .025);
      return function (t2) {
        t2 = Math.max(t2, t + .09); env.gain.setValueAtTime(.8, t2); env.gain.linearRampToValueAtTime(0, t2 + v.end);
        osc.forEach(function (o) { if (v.growl && o[1]) { o[0].frequency.setValueAtTime(o[1], t2); o[0].frequency.exponentialRampToValueAtTime(o[1] * .36, t2 + v.end); } o[0].stop(t2 + v.end + .05); });
      };
    }
    hn.voice = voice; /* for the test */
    function meters() { return Math.pow(10, far.value / 1000 * TOP); }
    function words(d) { return d < 1000 ? (d < 10 ? Math.round(d) : Math.round(d / (d < 100 ? 1 : 10)) * (d < 100 ? 1 : 10)) + (Math.round(d) === 1 ? " meter" : " meters") : (d / 1000).toFixed(1) + " km"; }
    function say() { var d = meters(), s = d / C, w = words(d); out.innerHTML = "<b>" + w + "</b> " + (s < .05 ? "right away" : s.toFixed(s < 1 ? 2 : 1) + " s late"); far.setAttribute("aria-valuetext", w + ", heard " + (s < .05 ? "right away" : s.toFixed(1) + " seconds late")); ear.style.left = far.value / 10 + "%"; }
    function now() { return performance.now() / 1000; }
    function press() {
      if (held) return; if (!ac) { var K = window.AudioContext || window.webkitAudioContext; if (K) { ac = new K(); var lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 12; lim.connect(ac.destination); ac.bus = lim; } }
      if (ac && ac.state !== "running") ac.resume();
      held = {a: now(), b: 0, off: ac ? voice(ac, ac.bus, kind, meters(), ac.currentTime + .01) : null}; blasts.push(held); hn.classList.add("on"); spin();
    }
    function let_go() { if (!held) return; held.b = now(); if (held.off) held.off(ac.currentTime + .01); held = null; hn.classList.remove("on"); }
    blow.addEventListener("pointerdown", function (e) { e.preventDefault(); try { blow.setPointerCapture(e.pointerId); } catch (x) {} press(); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { blow.addEventListener(n, let_go); });
    blow.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } });
    blow.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") let_go(); });
    blow.addEventListener("contextmenu", function (e) { e.preventDefault(); }); blow.addEventListener("blur", let_go); window.addEventListener("blur", let_go);
    all("[data-horn]", hn).forEach(function (b) { b.addEventListener("click", function () { let_go(); kind = b.dataset.horn; all("[data-horn]", hn).forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); all("[data-art]", blow).forEach(function (o) { o.toggleAttribute("hidden", o.dataset.art !== kind); }); blow.setAttribute("aria-label", "Blow the " + b.textContent.trim() + " horn. Press and hold."); }); });
    far.addEventListener("input", function () { say(); draw(); });
    function at(d) { return Math.max(0, Math.log(Math.max(1, d)) / Math.LN10 / TOP); }
    function draw() {
      var c = cx, t = now(), pad = W * .0, y = H * .56, hit = false, me = far.value / 1000; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      blasts = blasts.filter(function (b) { return !b.b || t - b.b < 3000 / C + .3; });
      blasts.forEach(function (b) {
        var x1 = at((t - b.a) * C), x0 = b.b ? at((t - b.b) * C) : 0; if (x0 >= 1) return; if (x1 >= me && x0 <= me && (t - b.a) * C >= 1) hit = true;
        var n = calm ? 1 : Math.max(1, Math.ceil((x1 - x0) * 26)); for (var i = 0; i <= n; i++) { var x = x0 + (Math.min(1, x1) - x0) * i / n, r = H * (.16 + .28 * Math.min(1, x * 1.6 + .12)); c.globalAlpha = Math.max(.12, 1 - x * .82); c.strokeStyle = i % 2 ? "#ffbf0f" : "#fff8e2"; c.lineWidth = 5; c.beginPath(); c.arc(pad + x * W - r * .8, y, r, -.95, .95); c.stroke(); }
      });
      c.globalAlpha = 1; ear.classList.toggle("hit", hit);
    }
    function spin() { cancelAnimationFrame(raf); (function f() { draw(); if (blasts.length) raf = requestAnimationFrame(f); })(); }
    function size() { var b = cv.getBoundingClientRect(); W = b.width; H = b.height; D = Math.min(2, window.devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; draw(); }
    if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else window.addEventListener("resize", size);
    say(); size();
  }

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }
})();
