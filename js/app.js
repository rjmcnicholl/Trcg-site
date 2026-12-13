/* TRCG Collective site script. Vanilla, ~7KB. */
(function () {
  var d = document, w = window, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  d.documentElement.classList.remove("no-js");

  /* nav */
  var nav = $("#nav"), burger = $("#burger"), links = $("#links");
  function onScroll() { nav.classList.toggle("solid", w.scrollY > 24); }
  onScroll(); w.addEventListener("scroll", onScroll, { passive: true });
  burger.addEventListener("click", function () {
    var o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
  });
  links.addEventListener("click", function (e) { if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });

  /* scroll reveal */
  var rv = $$(".reveal");
  if ("IntersectionObserver" in w && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rv.forEach(function (el, i) { el.style.transitionDelay = Math.min((i % 6) * 60, 300) + "ms"; io.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { el.style.transitionDelay = ""; }); }, 4000);
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* hero: rotating taglines + parallax */
  var h1 = $("#h1");
  if (h1 && !reduce) {
    var T = [["Heat on your feet.", "Peace in your mind."], ["Kicks up.", "Stress down."], ["Lace up.", "Let it go."], ["Good soles.", "Good souls."]], n = 0;
    setInterval(function () {
      if (d.hidden) return;
      h1.classList.add("swap");
      setTimeout(function () { n = (n + 1) % T.length; $("#t1").textContent = T[n][0]; $("#t2").textContent = T[n][1]; h1.classList.remove("swap"); }, 460);
    }, 4600);
  }
  var deps = $$("[data-depth]"), hero = $(".hero");
  if (deps.length && hero && !reduce) {
    var px = 0, py = 0, tick = false;
    function paint() {
      tick = false; var sy = w.scrollY;
      deps.forEach(function (el) {
        var k = parseFloat(el.dataset.depth);
        el.style.transform = "translate3d(" + (px * k * 26).toFixed(1) + "px," + (py * k * 20 - sy * k * 0.12).toFixed(1) + "px,0)";
      });
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(paint); } }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; req();
    });
    w.addEventListener("scroll", function () { if (w.scrollY < 1200) req(); }, { passive: true });
  }

  /* click-to-play YouTube (no third-party load until you tap) */
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-yt]"); if (!b) return;
    var f = d.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1&rel=0&playsinline=1";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = b.getAttribute("aria-label") || "TRCG story";
    b.replaceChildren(f); b.removeAttribute("data-yt"); b.style.cursor = "default";
  });

  /* shop: filter + sort (client side) */
  var grid = $("#grid");
  if (grid) {
    var cards = $$(".card", grid), q = $("#f-q"), fs = $("#f-size"), fb = $("#f-brand"), so = $("#f-sort"), cnt = $("#count"), empty = $("#empty");
    var orig = cards.slice();
    function apply() {
      var term = (q.value || "").trim().toLowerCase(), s = fs ? fs.value : "", b = fb ? fb.value : "", shown = 0;
      var list = orig.slice();
      var m = so.value;
      list.sort(function (a, c) {
        var pa = a.dataset.price === "" ? null : +a.dataset.price, pc = c.dataset.price === "" ? null : +c.dataset.price;
        if (m === "lo" || m === "hi") {
          if (pa === null && pc === null) return 0;
          if (pa === null) return 1;
          if (pc === null) return -1;
          return m === "lo" ? pa - pc : pc - pa;
        }
        return c.dataset.added - a.dataset.added;
      });
      list.forEach(function (c) {
        var ok = (!term || c.dataset.q.indexOf(term) > -1) && (!s || c.dataset.size === s) && (!b || c.dataset.brand === b);
        c.hidden = !ok; if (ok) shown++; grid.appendChild(c);
      });
      cnt.textContent = shown; empty.hidden = shown !== 0;
    }
    ["input", "change"].forEach(function (ev) { $("#tools").addEventListener(ev, apply); });
    $("#tools").addEventListener("reset", function () { setTimeout(apply, 0); });
  }

  /* marketplace logos for quick-view buttons (simple brand-coloured marks; buttons show name + logo only, no price) */
  var MK_LOGO = {
    ebay: '<svg viewBox="0 0 64 26" width="58" height="24"><text x="0" y="21" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="24" letter-spacing="-1"><tspan fill="#e53238">e</tspan><tspan fill="#0064d2">b</tspan><tspan fill="#f5af02">a</tspan><tspan fill="#86b817">y</tspan></text></svg>',
    poshmark: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#7f0353"/><path d="M12 4.5c-3 0-5 2-5 4.8V19h3.2v-3.2h1.8c3 0 4.9-2.1 4.9-5.4S15 4.5 12 4.5zm.1 8.2h-1.9V9.4c0-1.1.7-1.9 1.9-1.9s1.8.8 1.8 2.5-.7 2.7-1.8 2.7z" fill="#fff"/></svg>',
    depop: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#ff2300"/><path d="M7 5.5h3.1v5.1c.6-.8 1.5-1.3 2.7-1.3 2.6 0 4.3 2 4.3 4.9s-1.7 4.9-4.3 4.9c-1.2 0-2.2-.5-2.8-1.4V19H7V5.5zm5 11c1.2 0 2-1 2-2.3s-.8-2.3-2-2.3-2 1-2 2.3.8 2.3 2 2.3z" fill="#fff"/></svg>',
    whatnot: '<svg viewBox="0 0 24 24" width="22" height="22"><rect width="24" height="24" rx="7" fill="#ffe600"/><path d="M4 7h2.6l1.4 6.4L9.6 7h2.3l1.6 6.4L14.9 7h2.6l-2.6 10h-2.6L10.7 11l-1.6 6H6.5L4 7zm14.2 7.4H21V17h-2.8v-2.6z" fill="#111"/></svg>',
    mercari: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#5e6df2"/><path d="M5.5 17V7h2.6l3.9 5 3.9-5h2.6v10h-2.6v-5.6L12 16l-3.9-4.6V17H5.5z" fill="#fff"/></svg>'
  };

  /* quick view */
  var qv, data, cur = null;
  function build() {
    qv = d.createElement("dialog"); qv.id = "qv"; qv.setAttribute("aria-label", "Quick view");
    qv.innerHTML = '<button class="qv-x" type="button" aria-label="Close quick view">✕</button><div class="qv-in"><div class="qv-gal"><div class="qv-main"><img alt="" width="900" height="900"><span class="sticker" hidden></span></div><div class="qv-th"></div></div>' +
      '<div class="qv-info"><span class="brand-l"></span><h2></h2><div class="qv-price"></div><div class="qv-chips"></div><p class="qv-desc"></p><div class="qv-cta"></div><p class="qv-note"></p></div></div>';
    d.body.appendChild(qv);
    qv.addEventListener("click", function (e) { if (e.target === qv) qv.close(); });
    $(".qv-x", qv).addEventListener("click", function () { qv.close(); });
    qv.addEventListener("close", function () {
      if (location.hash.length > 1) history.replaceState(null, "", location.pathname + location.search);
      if (cur) { cur.focus && cur.focus(); cur = null; }
    });
  }
  function show(sku) {
    var it = data[sku]; if (!it) return;
    if (!qv) build();
    var main = $(".qv-main img", qv), th = $(".qv-th", qv), st = $(".sticker", qv);
    main.src = it.i[0]; main.alt = it.t || it.n;
    th.replaceChildren();
    if (it.i.length > 1) it.i.forEach(function (src, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Photo " + (i + 1)); b.setAttribute("aria-current", i === 0);
      var im = d.createElement("img"); im.src = src; im.alt = ""; im.width = 64; im.height = 64; b.appendChild(im);
      b.addEventListener("click", function () { main.src = src; $$("button", th).forEach(function (x) { x.setAttribute("aria-current", x === b); }); });
      th.appendChild(b);
    });
    if (it.k) { st.hidden = false; st.textContent = it.k; st.className = "sticker st-" + it.k.toLowerCase().replace(/\W+/g, ""); } else st.hidden = true;
    $(".brand-l", qv).textContent = it.b || ""; $("h2", qv).textContent = it.n;
    $(".qv-price", qv).textContent = (it.p === null || it.p === undefined) ? "Ask us" : "$" + (it.p % 1 ? it.p.toFixed(2) : it.p);
    var ch = $(".qv-chips", qv); ch.replaceChildren();
    [it.s, it.c, it.sh].forEach(function (t) { if (t) { var s = d.createElement("span"); s.className = "chip"; s.textContent = t; ch.appendChild(s); } });
    $(".qv-desc", qv).textContent = it.d || it.t || "";
    var cta = $(".qv-cta", qv), list = (it.mk && it.mk.length) ? it.mk : [["", it.m, it.u]];
    cta.replaceChildren();
    if (list.length > 1) {
      var lab = d.createElement("p"); lab.className = "qv-mk-l"; lab.textContent = "Shop this item on"; cta.appendChild(lab);
    }
    var row = d.createElement("div"); row.className = "qv-mk" + (list.length > 1 ? "" : " qv-mk-one");
    list.forEach(function (b) {
      var a = d.createElement("a"); a.className = "btn mk-btn mk-" + (b[0] || b[1].toLowerCase()); a.href = b[2]; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", "Shop on " + b[1] + " (opens in a new tab)");
      if (MK_LOGO[b[0]]) { var lg = d.createElement("span"); lg.className = "mk-logo"; lg.setAttribute("aria-hidden", "true"); lg.innerHTML = MK_LOGO[b[0]]; a.appendChild(lg); }
      var nm = d.createElement("span"); nm.textContent = b[1]; if (b[0] === "ebay") nm.className = "sr-only"; a.appendChild(nm);  /* eBay's logo is its wordmark */
      row.appendChild(a);
    });
    cta.appendChild(row);
    $(".qv-note", qv).textContent = "Checkout happens on the marketplace listing. Prices and stock refresh daily.";
    if (!qv.open) qv.showModal();
    history.replaceState(null, "", "#" + sku);
  }
  function open(sku, trigger) {
    cur = trigger || cur;
    if (data) return show(sku);
    fetch("/data/items.json").then(function (r) { return r.json(); }).then(function (j) { data = j; show(sku); }).catch(function () {});
  }
  d.addEventListener("click", function (e) { var b = e.target.closest("[data-qv]"); if (b) open(b.dataset.qv, b); });
  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (/^TRCG-/.test(h) && grid) { var c = d.getElementById(h); if (c) { c.scrollIntoView({ block: "center" }); open(h); } }
  }
  fromHash(); w.addEventListener("hashchange", fromHash);

  /* Matching tiles: "Sole peeking" (Dec 13, 2026). One small decorative Sole per product tile (shop, home, Local Pickup).
     Desktop: CSS hover / keyboard focus. Touch: Sole pops up briefly (about 1s) on pointerdown; the tap itself is untouched,
     so ONE tap still opens the quick view as before (R.J., Dec 13, 2026). */
  var peekTiles = $$(".card .c-img");
  if (peekTiles.length) {
    var peekReduce = w.matchMedia("(prefers-reduced-motion: reduce)");
    peekTiles.forEach(function (t) {
      if (t.querySelector(".sole-peek")) return;
      var sp = d.createElement("span"); sp.className = "sole-peek"; sp.setAttribute("aria-hidden", "true");
      var im = d.createElement("img"); im.src = "/img/sole-peek.webp"; im.alt = ""; im.loading = "lazy"; im.decoding = "async";
      im.width = 300; im.height = 206; sp.appendChild(im); t.appendChild(sp);
    });
    var peeked = null, peekTimer = 0;
    function unpeek() { if (peeked) peeked.classList.remove("is-peek"); peeked = null; clearTimeout(peekTimer); }
    d.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" || peekReduce.matches) return;
      var b = e.target.closest(".card .c-img");
      if (!b) return;
      unpeek(); peeked = b.closest(".card"); peeked.classList.add("is-peek");
      peekTimer = setTimeout(unpeek, 1100);
    }, { passive: true });
  }

})();
