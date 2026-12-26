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

  /* helper: slugify a size label like "Men's 11" -> "mens-11" */
  function sizeSlug(s) {
    return String(s || "").toLowerCase().replace(/['’]/g, "").replace(/^size\s+/i, "").replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
  }
  function matchSizeOption(sel, raw) {
    if (!sel || !raw) return "";
    var want = String(raw).trim(), wantSlug = sizeSlug(want);
    var opts = Array.prototype.slice.call(sel.options).map(function (o) { return o.value; }).filter(Boolean);
    var exact = opts.find(function (v) { return v.toLowerCase() === want.toLowerCase() || sizeSlug(v) === wantSlug; });
    if (exact) return exact;
    if (/^[0-9]+(\.[0-9]+)?$/.test(wantSlug)) {
      var mens = opts.find(function (v) { return sizeSlug(v) === "mens-" + wantSlug; });
      if (mens) return mens;
      var anyNum = opts.find(function (v) { return sizeSlug(v).endsWith("-" + wantSlug) || sizeSlug(v) === wantSlug; });
      if (anyNum) return anyNum;
    }
    return "";
  }

  /* Clearance + Kids routing. Blowfish / clearance:true leave the main grids;
     kids sizes and titles (C, Y, PS, TD, GS, Youth, Toddler, etc.) land in /kids/. */
  function pathName() { return (location.pathname || "/").replace(/index\.html$/, ""); }
  function isClearancePage() { return /^\/clearance\/?$/.test(pathName()); }
  function isKidsPage() { return /^\/kids\/?$/.test(pathName()); }
  function blobHasBlowfish(s) { return String(s || "").toLowerCase().indexOf("blowfish") > -1; }
  function isKidsSize(s) { return /(?:^|\s)(?:size\s+)?\d+(?:\.\d+)?\s*(?:C|Y|PS|TD|GS)\b/i.test(String(s || "")); }
  function isKidsText(s) {
    var t = String(s || "").replace(/billionaire boys club/ig, " ");
    return /\b(youth|kids?|toddler|preschool|grade[\s-]?school|infant|crib|little kids?|big kids?)\b/i.test(t)
      || /\b(GS|TD|PS)\b/.test(t)
      || /\b\d+(?:\.\d+)?\s*[CYcy]\b/.test(t);
  }
  function itemIsClearance(it, sku) {
    if (it && it.clearance === true) return true;
    return blobHasBlowfish([sku, it && it.b, it && it.n, it && it.t].join(" "));
  }
  function itemIsKids(it) {
    if (!it || it.cat && it.cat !== "sneakers") return false;
    if (it.kids === true) return true;
    return isKidsSize(it.s) || isKidsText([it.n, it.t, it.s, it.b].join(" "));
  }
  function cardBlob(c) {
    return [c.dataset.sku, c.dataset.brand, c.dataset.size, c.dataset.q, (c.querySelector(".c-name") || {}).textContent].join(" ");
  }
  function cardIsClearance(c) { return c.dataset.clearance === "true" || blobHasBlowfish(cardBlob(c)); }
  function cardIsKids(c) { return c.dataset.kids === "true" || isKidsSize(c.dataset.size) || isKidsText(cardBlob(c)); }
  function sectionPath(it, sku) {
    if (itemIsClearance(it, sku)) return "/clearance/";
    if (itemIsKids(it)) return "/kids/";
    return "/shop/" + ((it && it.cat) || "sneakers") + "/";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" })[ch];
    });
  }
  function money(p) { return (p === null || p === undefined || p === "") ? "Ask us" : "$" + (p % 1 ? Number(p).toFixed(2) : p); }
  function stickerClass(k) { return "st-" + String(k || "").toLowerCase().replace(/\W+/g, ""); }
  function makeCard(sku, it, flag) {
    var art = d.createElement("article");
    art.className = "card reveal in";
    art.id = sku;
    art.dataset.sku = sku;
    art.dataset.price = (it.p === null || it.p === undefined) ? "" : Number(it.p).toFixed(2);
    art.dataset.added = "0";
    art.dataset.size = it.s || "";
    art.dataset.brand = it.b || "";
    art.dataset.q = [it.t, it.n, it.b, it.s].join(" ").toLowerCase();
    if (flag) art.dataset[flag] = "true";
    var img = (it.i && it.i[0] ? it.i[0].replace(/-1\.webp$/, "-s.webp") : "/img/p/" + sku + "-s.webp");
    var title = it.n || it.t || sku;
    var cond = [it.s, it.c].filter(Boolean).join(" · ");
    var mk = (it.mk && it.mk[0]) || ["", it.m || "Shop", it.u || "#"];
    art.innerHTML = '<button class="c-img" type="button" data-qv="' + esc(sku) + '" aria-label="Quick view: ' + esc(title) + '">'
      + '<img src="' + esc(img) + '" alt="' + esc(it.t || title) + '" width="360" height="480" loading="lazy" decoding="async">'
      + (it.k ? '<span class="sticker ' + stickerClass(it.k) + '" aria-hidden="true">' + esc(it.k) + "</span>" : (flag === "clearance" ? '<span class="sticker st-clearance" aria-hidden="true">Clearance</span>' : ""))
      + '<span class="c-qv" aria-hidden="true">Quick view</span></button>'
      + '<div class="c-body"><h3 class="c-name">' + esc(title) + "</h3>"
      + (cond ? '<p class="c-meta">' + esc(cond) + "</p>" : "")
      + '<div class="c-foot"><div><span class="c-price">' + esc(money(it.p)) + "</span></div>"
      + '<a class="btn btn-sm" href="' + esc(mk[2] || it.u || "#") + '" target="_blank" rel="noopener" data-qv="' + esc(sku) + '" data-track-out="' + esc((mk[0] || "shop")) + '" data-track-sku="' + esc(sku) + '" aria-label="Shop: ' + esc(title) + '">Shop <span aria-hidden="true">→</span></a>'
      + "</div></div>";
    return art;
  }
  function ensureOption(sel, value) {
    if (!sel || !value) return;
    var has = Array.prototype.slice.call(sel.options).some(function (o) { return o.value === value; });
    if (!has) { var o = d.createElement("option"); o.value = value; o.textContent = value; sel.appendChild(o); }
  }

  /* shop: filter + sort + shareable size links (client side) */
  var grid = $("#grid");
  if (grid) {
    var cards = $$(".card", grid), q = $("#f-q"), fs = $("#f-size"), fb = $("#f-brand"), so = $("#f-sort"), cnt = $("#count"), empty = $("#empty"), copyBtn = $("#f-copylink");
    if (!isClearancePage() && !isKidsPage()) {
      cards.forEach(function (c) { if (cardIsClearance(c) || (location.pathname.indexOf("/shop/sneakers") === 0 && cardIsKids(c))) c.remove(); });
      cards = $$(".card", grid);
      if (cnt) cnt.textContent = cards.length;
    } else if (isClearancePage()) {
      cards.forEach(function (c) { if (!cardIsClearance(c)) c.remove(); });
      cards = $$(".card", grid);
    } else if (isKidsPage()) {
      cards.forEach(function (c) { if (cardIsClearance(c) || !cardIsKids(c)) c.remove(); });
      cards = $$(".card", grid);
    }
    var orig = cards.slice();
    function syncUrl() {
      if (!w.URLSearchParams || !history.replaceState) return;
      var params = new URLSearchParams();
      if (fs && fs.value) params.set("size", sizeSlug(fs.value));
      if (fb && fb.value) params.set("brand", fb.value);
      if (q && q.value.trim()) params.set("q", q.value.trim());
      if (so && so.value && so.value !== "new") params.set("sort", so.value);
      var qs = params.toString();
      var next = location.pathname + (qs ? "?" + qs : "") + (location.hash || "");
      if (next !== location.pathname + location.search + location.hash) history.replaceState(null, "", next);
      if (copyBtn) {
        copyBtn.textContent = (fs && fs.value) ? ("Copy " + fs.value + " link") : "Copy size link";
        copyBtn.classList.toggle("copy-link-on", !!(fs && fs.value));
      }
    }
    function apply(skipUrl) {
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
      if (!skipUrl) syncUrl();
    }
    /* hydrate filters from URL params on load (e.g. ?size=mens-11) */
    if (w.URLSearchParams && location.search) {
      var initP = new URLSearchParams(location.search);
      var pSize = initP.get("size"), pBrand = initP.get("brand"), pQ = initP.get("q"), pSort = initP.get("sort");
      if (fs && pSize) { var matched = matchSizeOption(fs, pSize); if (matched) fs.value = matched; }
      if (fb && pBrand) {
        var bOpt = Array.prototype.slice.call(fb.options).find(function (o) { return o.value.toLowerCase() === pBrand.toLowerCase(); });
        if (bOpt) fb.value = bOpt.value;
      }
      if (q && pQ) q.value = pQ;
      if (so && (pSort === "lo" || pSort === "hi" || pSort === "new")) so.value = pSort;
      apply(true);
      syncUrl();
    }
    ["input", "change"].forEach(function (ev) { $("#tools").addEventListener(ev, function () { apply(false); }); });
    $("#tools").addEventListener("reset", function () { setTimeout(function () { apply(false); }, 0); });
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var shareUrl = location.origin + location.pathname + location.search;
        var done = function () {
          var prev = copyBtn.textContent;
          copyBtn.textContent = "Link copied!";
          setTimeout(function () { copyBtn.textContent = (fs && fs.value) ? ("Copy " + fs.value + " link") : "Copy size link"; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(done).catch(function () { prompt("Copy this size link:", shareUrl); });
        } else {
          var ta = d.createElement("textarea"); ta.value = shareUrl; ta.style.position = "fixed"; ta.style.opacity = "0";
          d.body.appendChild(ta); ta.select(); try { d.execCommand("copy"); done(); } catch (e) { prompt("Copy this size link:", shareUrl); }
          ta.remove();
        }
      });
    }
    fetch("/data/items.json").then(function (r) { return r.json(); }).then(function (j) {
      data = data || j;
      var changed = false;
      if (isClearancePage() || isKidsPage()) {
        Object.keys(j).forEach(function (sku) {
          var it = j[sku], want = isClearancePage() ? itemIsClearance(it, sku) : (itemIsKids(it) && !itemIsClearance(it, sku));
          if (!want || d.getElementById(sku)) return;
          var card = makeCard(sku, it, isClearancePage() ? "clearance" : "kids");
          grid.appendChild(card); orig.push(card); ensureOption(fs, it.s); ensureOption(fb, it.b); changed = true;
        });
      } else {
        orig = orig.filter(function (c) {
          var it = j[c.dataset.sku];
          var drop = itemIsClearance(it, c.dataset.sku) || (location.pathname.indexOf("/shop/sneakers") === 0 && itemIsKids(it));
          if (drop) { c.remove(); changed = true; return false; }
          return true;
        });
      }
      if (changed) {
        if (q && so) apply(true);
        else if (cnt) cnt.textContent = orig.length;
        fromHash();
      }
    }).catch(function () {});
  }

  /* free privacy-friendly outbound click tracking (fires GoatCounter event when active) */
  function trackEvent(path, title) {
    try {
      if (w.goatcounter && typeof w.goatcounter.count === "function") {
        w.goatcounter.count({ path: path, title: title || path, event: true });
      }
      var k = "trcg_clicks";
      var log = JSON.parse(localStorage.getItem(k) || "{}");
      log[path] = (log[path] || 0) + 1;
      localStorage.setItem(k, JSON.stringify(log));
    } catch (e) {}
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-track-out], #qv .qv-cta a");
    if (!a) return;
    var mk = a.dataset.trackOut || (a.textContent || "marketplace").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    var sku = a.dataset.trackSku || (location.hash ? location.hash.slice(1) : "item");
    trackEvent("outbound/" + mk + "/" + sku, "Outbound " + mk + " " + sku);
  });

  /* VIP Drop Alerts signup (works via configured free endpoint OR mailto + one-click copy fallback) */
  var vipForm = $("#vip-form");
  if (vipForm) {
    var vEmail = $("#vip-email"), vSize = $("#vip-size"), vStatus = $("#vip-status"), vBtn = $("#vip-submit");
    vipForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = (vEmail.value || "").trim(), sz = vSize ? vSize.value : "";
      if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        vStatus.hidden = false; vStatus.className = "vip-status vip-err";
        vStatus.textContent = "Enter a valid email address so we know where to send drop alerts.";
        vEmail.focus(); return;
      }
      var ep = (vipForm.dataset.endpoint || "").trim();
      var fallback = (vipForm.dataset.email || "Support@trcgcollective.com").trim();
      trackEvent("vip-signup/" + (sz ? sizeSlug(sz) : "any"), "VIP Drop Signup");
      if (ep) {
        vBtn.disabled = true; vBtn.textContent = "Joining...";
        fetch(ep, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify({ email: em, size: sz || "Any size", source: "trcgcollective.com" }) })
          .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r; })
          .then(function () {
            vStatus.hidden = false; vStatus.className = "vip-status vip-ok";
            vStatus.textContent = "You're on the VIP list" + (sz ? " for " + sz + " drops" : "") + "! Watch your inbox for fresh heat.";
            vipForm.reset();
          })
          .catch(function () {
            vStatus.hidden = false; vStatus.className = "vip-status vip-err";
            vStatus.innerHTML = 'Couldn\'t reach the signup server right now. Email <a href="mailto:' + fallback + '">' + fallback + '</a> with your size and we\'ll add you right away.';
          })
          .finally(function () { vBtn.disabled = false; vBtn.textContent = "Join VIP Drops →"; });
      } else {
        var subj = "VIP Drop Alerts Signup" + (sz ? " (" + sz + ")" : "");
        var body = "Hey TRCG Collective!\n\nAdd me to VIP Drop Alerts:\nEmail: " + em + "\nPreferred shoe size: " + (sz || "Any size") + "\n";
        var mailUrl = "mailto:" + fallback + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
        vStatus.hidden = false; vStatus.className = "vip-status vip-ok";
        vStatus.innerHTML = 'Opening your email app to confirm <b>' + em.replace(/</g, "&lt;") + '</b>' + (sz ? ' (' + sz.replace(/</g, "&lt;") + ')' : '') + '. Didn\'t open? <a href="' + mailUrl + '">Tap here to send</a> or <button type="button" class="vip-copy" id="vip-copy-btn">copy signup details</button> and send to <b>' + fallback + '</b>.';
        var cbtn = $("#vip-copy-btn");
        if (cbtn) cbtn.addEventListener("click", function () {
          var txt = "To: " + fallback + "\nSubject: " + subj + "\n\n" + body;
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { cbtn.textContent = "Copied!"; });
        });
        try { w.location.href = mailUrl; } catch (err) {}
      }
    });
  }

  /* marketplace logos for quick-view buttons (simple brand-coloured marks; buttons show name + logo only, no price) */
  var MK_LOGO = {
    ebay: '<svg viewBox="0 0 64 26" width="58" height="24"><text x="0" y="21" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="24" letter-spacing="-1"><tspan fill="#e53238">e</tspan><tspan fill="#0064d2">b</tspan><tspan fill="#f5af02">a</tspan><tspan fill="#86b817">y</tspan></text></svg>',
    poshmark: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#7f0353"/><path d="M12 4.5c-3 0-5 2-5 4.8V19h3.2v-3.2h1.8c3 0 4.9-2.1 4.9-5.4S15 4.5 12 4.5zm.1 8.2h-1.9V9.4c0-1.1.7-1.9 1.9-1.9s1.8.8 1.8 2.5-.7 2.7-1.8 2.7z" fill="#fff"/></svg>',
    depop: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#ff2300"/><path d="M7 5.5h3.1v5.1c.6-.8 1.5-1.3 2.7-1.3 2.6 0 4.3 2 4.3 4.9s-1.7 4.9-4.3 4.9c-1.2 0-2.2-.5-2.8-1.4V19H7V5.5zm5 11c1.2 0 2-1 2-2.3s-.8-2.3-2-2.3-2 1-2 2.3.8 2.3 2 2.3z" fill="#fff"/></svg>',
    whatnot: '<svg viewBox="0 0 24 24" width="22" height="22"><rect width="24" height="24" rx="7" fill="#ffe600"/><path d="M4 7h2.6l1.4 6.4L9.6 7h2.3l1.6 6.4L14.9 7h2.6l-2.6 10h-2.6L10.7 11l-1.6 6H6.5L4 7zm14.2 7.4H21V17h-2.8v-2.6z" fill="#111"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#1877f2"/><path d="M13.4 19v-6.2h2.1l.3-2.4h-2.4V8.9c0-.7.2-1.2 1.2-1.2h1.3V5.6c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.6H8.7v2.4h2.1V19h2.6z" fill="#fff"/></svg>',
    offerup: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#00ab80"/><path d="M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0 2.6a3.9 3.9 0 1 1 0 7.8 3.9 3.9 0 0 1 0-7.8z" fill="#fff"/></svg>',
    grailed: '<svg viewBox="0 0 24 24" width="22" height="22"><rect width="24" height="24" rx="5" fill="#111"/><path d="M15.6 8.6A4.6 4.6 0 1 0 16.6 12H12.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M16.2 5.2h2.4v2.4h-2.4z" fill="#e5484d"/></svg>',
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
    var cta = $(".qv-cta", qv), list = it.mk ? it.mk : [["", it.m, it.u]];  /* an empty mk list means no live listing: show no buttons */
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
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-qv]"); if (!b) return;
    if (b.tagName === "A") { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); }  /* card Shop button opens quick view (all marketplaces) */
    open(b.dataset.qv, b);
  });
  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (!/^TRCG-/.test(h)) return;
    var c = d.getElementById(h);
    if (c && grid) { c.scrollIntoView({ block: "center" }); open(h); return; }
    function route(j) {
      var it = j && j[h]; if (!it) return;
      var dest = sectionPath(it, h);
      if (dest.replace(/\/$/, "") !== pathName().replace(/\/$/, "")) location.replace(dest + "#" + h);
      else if (grid) { var card = d.getElementById(h); if (card) { card.scrollIntoView({ block: "center" }); open(h); } }
    }
    if (data) route(data);
    else fetch("/data/items.json").then(function (r) { return r.json(); }).then(function (j) { data = j; route(j); }).catch(function () {});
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
