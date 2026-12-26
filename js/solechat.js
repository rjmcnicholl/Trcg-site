/* TRCG Collective: "Chat with Sole" FAQ bubble. Free, fully client-side, scripted answers only.
   No external services, no tracking, no cookies, no storage. Vanilla JS. */
(function () {
  "use strict";
  var d = document, w = window;
  if (w.__soleChat) return; w.__soleChat = true;

  var SOLE = "/img/sole.webp";
  var EMAIL = "Support@trcgcollective.com";
  var YT = "https://www.youtube.com/@TRCGCOLLECTIVE", TT = "https://www.tiktok.com/@trcgcollective", LINKS = "https://linktr.ee/trcgcollective";
  var TAGS = ["Heat on your feet. Peace in your mind.", "Kicks up. Stress down.", "Lace up. Let it go.", "Good soles. Good souls."];
  var tag = TAGS[Math.floor(Date.now() / 864e5) % TAGS.length]; /* rotates once a day */
  var CATS = { sneakers: "Sneakers", "trading-cards": "Cards", hats: "Hats", streetwear: "Streetwear", collectibles: "Collectibles", rugs: "Rugs" };

  function el(t, cls, text) { var e = d.createElement(t); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(href, text, ext) { var a = el("a", "sc-link", text); a.href = href; if (ext) { a.target = "_blank"; a.rel = "noopener"; } return a; }

  /* ---------- FAQ answers ---------- */
  var FAQ = {
    sizing: { a: function () { return ["Easy one! The size is in each listing's title or details, and on the quick view. Or type something like \"size 10\" and I'll pull up what's in that size."]; } },
    condition: { a: function () { return ["What you see is what you get. Every listing shows real photos of the actual item and discloses any defects, so check the photos and condition notes before you buy."]; } },
    authentic: { a: function () { return ["Every listing shows real photos of the exact item we have, plus honest condition notes. The full details are on the marketplace listing, so give them a look, and message us there with any questions."]; } },
    shipping: { a: function () { return ["Checkout, shipping and returns are handled by whichever marketplace you buy on, under that marketplace's own buyer protection and policies. The listing page shows the shipping and return details for that item."]; } },
    offers: { a: function () { return ["Love a deal? Make an offer right on the marketplace listing. We'll see it there and get back to you."]; } },
    where: { a: function () { return ["Tap any item to open its quick view. You'll see buttons for the marketplaces it's listed on, like eBay, Poshmark, Depop and Whatnot. Pick one and check out there."]; } },
    bundles: { a: function () { return ["Buying more than one thing? Grab 2 or more from the same marketplace, then message us there and ask about a bundle deal."]; } },
    socials: { a: function () {
      var p = el("p"); p.append("Come hang out! ", link(YT, "YouTube @TRCGCOLLECTIVE", 1), ", ", link(TT, "TikTok @trcgcollective", 1), ", plus Instagram and Facebook over at ", link(LINKS, "linktr.ee/trcgcollective", 1), ".");
      return [p]; } },
    contact: { a: function () { var p = el("p"); p.append("Questions about a pair, a size or a card? Email us at ", link("mailto:" + EMAIL, EMAIL), ". About an order? Messaging us on the marketplace where you bought it is fastest."); return [p]; } },
    drops: { a: function () { var p = el("p"); p.append("New heat lands all the time. Follow ", link(YT, "YouTube @TRCGCOLLECTIVE", 1), " and ", link(TT, "TikTok @trcgcollective", 1), ", plus the rest at ", link(LINKS, "linktr.ee/trcgcollective", 1), ", to catch drops first."); return [p]; } },
    about: { a: function () { return ["I'm Sole, the TRCG Collective mascot! I help you find kicks, cards, hats, streetwear and rugs.", "Mental health matters. Take care of your mind like you take care of your kicks."]; } },
    pickup: { a: function () {
      var p = el("p"); p.append("A few items are local pickup only, in Mahomet, IL: two canvas art sets and some furniture. You buy or message us through the Facebook Marketplace or OfferUp listing. See them in ", link("/local-pickup/", "Local Pickup, Mahomet IL"), ".");
      return [p]; } },
    kids: { a: function () {
      var p = el("p"); p.append("Toddler, preschool and grade-school shoes live in ", link("/kids/", "Kids"), ", separate from adult pairs.");
      return [p]; } },
    clearance: { a: function () {
      var p = el("p"); p.append("Blowfish pairs and other markdowns live in ", link("/clearance/", "Clearance"), ". Same real photos, same marketplace checkout.");
      return [p]; } },
    cats: { a: function () {
      var ks = Object.keys(CATS), p = el("p"); p.append("Sneakers first, plus kids' shoes, trading cards, hats, streetwear, collectibles and hype rugs. Browse ");
      p.append(link("/shop/sneakers/", "Sneakers"), ", ", link("/kids/", "Kids"));
      ks.forEach(function (k) { if (k !== "sneakers") { p.append(", "); p.append(link("/shop/" + k + "/", CATS[k])); } });
      p.append(", and ", link("/clearance/", "Clearance"), "."); return [p]; } }
  };
  var RULES = [
    ["pickup", /\b(local pick ?-?ups?|pick ?-?up|pick it up|pickup only)\b/],
    ["kids", /\b(kids section|kids'? shoes|children'?s (shoes|sneakers)|toddler shoes|youth shoes)\b/],
    ["clearance", /\b(clearance|markdowns?)\b/],
    ["bundles", /\b(bundles?|bundling|multiple items|more than one|2 or more|two or more)\b/],
    ["offers", /\b(offers?|negotiate|best price|lower (the )?price|discount|make a deal)\b/],
    ["shipping", /\b(ship|ships|shipping|shipped|delivery|deliver|returns?|refunds?|exchanges?|tracking|arrive|return policy|policies)\b/],
    ["sizing", /\b(sizes?|sizing|fit|fits|true to size|measurements?)\b/],
    ["condition", /\b(condition|flaws?|defects?|damaged?|worn|wear|used|pre-owned|preowned|deadstock|stains?|creas(e|ing))\b/],
    ["authentic", /\b(authentic|authenticity|legit|legitimate|real|fakes?|replica|reps)\b/],
    ["socials", /\b(socials?|instagram|insta|facebook|tiktok|tik tok|youtube|linktree)\b/],
    ["contact", /\b(contact|e-?mail|reach you|talk to (a|someone)|human|support|phone)\b/],
    ["drops", /\b(new drops?|drops|restocks?|new arrivals|coming soon|upcoming)\b/],
    ["about", /\b(who are you|who is sole|who's sole|about sole|what is sole|mental health|your name)\b/],
    ["where", /\b(where (can|do) i buy|where to buy|how (do|can) i buy|buy|purchase|check ?out|ebay|poshmark|depop|whatnot|mercari|payment)\b/],
    ["cats", /\b(what do you sell|categories|what else)\b/]
  ];

  /* ---------- product search over /data/items.json (only items on the site) ---------- */
  var items = null, loading = null;
  function loadItems() {
    if (items) return Promise.resolve(items);
    if (!loading) loading = fetch("/data/items.json").then(function (r) { return r.json(); }).then(function (j) {
      items = Object.keys(j).map(function (sku) { var it = j[sku]; it.sku = sku; it._h = norm([it.n, it.t, it.b, it.s, it.cat].join(" ")); return it; });
      return items;
    }).catch(function () { loading = null; return null; });
    return loading;
  }
  function norm(s) {
    s = " " + String(s || "").toLowerCase().replace(/[\u2019']/g, "") + " ";
    s = s.replace(/\baj ?(\d{1,2})\b/g, "air jordan $1").replace(/\baf ?1s?\b/g, "air force 1").replace(/\bair force ones?\b/g, "air force 1")
         .replace(/\b(\d{1,2})\s*1\/2\b/g, "$1.5");
    var rom = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14 };
    s = s.replace(/\b(jordan) (xiv|xiii|xii|xi|ix|viii|vii|vi|iv|iii|ii|x|v|i)\b/g, function (m, a, r) { return a + " " + rom[r]; });
    s = s.replace(/[^a-z0-9.\s-]/g, " ").replace(/(^|[^\d])\.|\.(?![\d])/g, "$1 ");
    return s.replace(/-/g, " ").replace(/\s+/g, " ");
  }
  var STOP = /^(do|does|you|your|yall|have|has|any|got|a|an|the|i|im|looking|look|for|want|find|me|show|some|pair|pairs|of|in|stock|please|hi|hey|yo|there|is|are|can|get|need|whats|what|with|and|on|kicks|shoes|sneakers|shoe|sneaker|sell|available|u|carry|search|about|like|my)$/;
  function parseQuery(q) {
    var s = norm(q), size = null, gender = null, m;
    m = s.match(/\b(?:size|sz) (\d{1,2}(?:\.\d)?)\b/) || s.match(/\b(\d{1,2}(?:\.\d)?) ?(w|y|c)\b/);
    if (m) { size = m[1]; if (m[2] === "w") gender = "women"; if (m[2] === "y" || m[2] === "c") gender = "youth"; s = s.replace(m[0], " "); }
    if (/\b(women|womens|wmns|ladies)\b/.test(s)) gender = "women";
    else if (/\b(men|mens)\b/.test(s)) gender = "men";
    else if (/\b(youth|kids|kid|gs|boys|girls)\b/.test(s)) gender = "youth";
    s = s.replace(/\b(women|womens|wmns|ladies|men|mens|sz|size)\b/g, " ");
    var words = s.split(" ").filter(function (x) { return x && !STOP.test(x); });
    return { words: words, size: size, gender: gender, find: /\b(find|looking for|look for|search|got any|have any|do you have|show me|in stock|any)\b/.test(norm(q)) };
  }
  function sizeMatch(it, size, gender) {
    var s = String(it.s || "").toLowerCase(), t = norm(it.t), n = size.replace(".", "\\.");
    var end = "(?![\\d]|\\.\\d)"; /* "10" must not match 10.5 */
    var ok = new RegExp("(^|\\s)" + n + end + "(?!y|c)").test(s) ||
             (!/\d/.test(s) && new RegExp("\\b(size|sz) " + n + end).test(t));
    if (!ok) return false;
    var all = s + " " + t;
    if (gender === "women") return /women|wmns|\d(\.\d)?w\b/.test(all);
    if (gender === "men") return !/women|wmns|\d(\.\d)?[wyc]\b|youth|kids|toddler/.test(all);
    if (gender === "youth") return /\d(\.\d)?[yc]\b|youth|kids|gs|toddler/.test(all);
    return true;
  }
  function wordRe(wd) {
    var e = wd.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (/^\d/.test(wd)) return new RegExp("(^|\\s)" + e + "(?=\\s|$)");
    var sing = wd.length > 3 && /s$/.test(wd) && !/ss$/.test(wd) ? e.replace(/s$/, "") : e;
    return new RegExp("(^|\\s)(" + e + "|" + sing + ")(s|es)?(?=\\s|$)");
  }
  function search(q) {
    var p = parseQuery(q), res = [];
    if (!p.words.length && !p.size) return res;
    items.forEach(function (it) {
      for (var i = 0; i < p.words.length; i++) if (!wordRe(p.words[i]).test(it._h)) return;
      if (p.size && !sizeMatch(it, p.size, p.gender)) return;
      if (!p.size && p.gender === "women" && !/women|wmns/.test((it.s + " " + it.t).toLowerCase())) return;
      if (!p.size && p.gender === "youth" && !/\d(\.\d)?[yc]\b|youth|kids|gs|toddler/.test((it.s + " " + it.t).toLowerCase())) return;
      res.push(it);
    });
    return res;
  }
  function money(p) { return (p === null || p === undefined) ? "Ask us" : "$" + (p % 1 ? p.toFixed(2) : p); }
  function itemIsClearance(it) {
    if (it && it.clearance === true) return true;
    return /blowfish/i.test([it && it.sku, it && it.b, it && it.n, it && it.t].join(" "));
  }
  function itemIsKids(it) {
    if (!it || (it.cat && it.cat !== "sneakers")) return false;
    if (it.kids === true) return true;
    var size = String(it.s || ""), blob = [it.n, it.t, it.s, it.b].join(" ").replace(/billionaire boys club/ig, " ");
    return /(?:^|\s)(?:size\s+)?\d+(?:\.\d+)?\s*(?:C|Y|PS|TD|GS)\b/i.test(size)
      || /\b(youth|kids?|toddler|preschool|grade[\s-]?school|infant|crib|little kids?|big kids?)\b/i.test(blob)
      || /\b(GS|TD|PS)\b/.test(blob)
      || /\b\d+(?:\.\d+)?\s*[CYcy]\b/.test(blob);
  }
  function itemPath(it) {
    if (itemIsClearance(it)) return "/clearance/";
    if (itemIsKids(it)) return "/kids/";
    return "/shop/" + (it.cat || "sneakers") + "/";
  }

  /* ---------- tawk.to live chat ("Message the shop") ----------
     Loaded lazily (after window load, in idle time, or right away when the visitor taps "Message the shop").
     tawk.to's own launcher (and its greeting preview) stay hidden unless a chat is ongoing, so the Sole bubble is the
     only floating chat button. Once a chat is ongoing and tawk is minimized, tawk's launcher shows and Sole steps aside.
     Note: tawk fires onChatHidden whenever hideWidget() runs and onUnreadCountChanged for greeting previews,
     so "chat ongoing" comes from isChatOngoing() / isVisitorEngaged() / onChatStarted, not from those events. */
  var TAWK_SRC = "https://embed.tawk.to/6b1ef766840b5c4409e5906a/1k9ofcqla";
  var tw = { loading: false, loaded: false, started: false, wantOpen: false, syncing: false };
  function twCall(fn) { try { var T = w.Tawk_API; if (T && typeof T[fn] === "function") return T[fn](); } catch (e) {} }
  function twBool(fn) { var v = twCall(fn); return v === true; }
  function twSync() {
    if (tw.syncing) return; tw.syncing = true;
    try {
      var ongoing = tw.started;
      if (tw.loaded && (twBool("isChatOngoing") || twBool("isVisitorEngaged"))) ongoing = true;
      if (!ongoing) tw.started = false; else tw.started = true;
      var max = tw.loaded ? twBool("isChatMaximized") : tw.wantOpen;
      var launcher = ongoing && !max;           /* tawk's own bubble is the way back into an ongoing chat */
      if (root) {
        root.classList.toggle("sc-tawk", !!max);
        root.classList.toggle("sc-tawk-live", launcher);
      }
      d.documentElement.classList.toggle("trcg-tawk-on", launcher);
      if (tw.loaded) {
        if (ongoing || max) { if (twBool("isChatHidden")) twCall("showWidget"); }
        else if (!twBool("isChatHidden")) twCall("hideWidget");
      }
    } finally { tw.syncing = false; }
  }
  function twOpen() {
    tw.wantOpen = false;
    close(true);
    if (twBool("isChatHidden")) twCall("showWidget");
    twCall("maximize");
    twSync();
  }
  function twUnavailable() {
    tw.wantOpen = false; twSync(); open();
    var p = el("p"); p.append("Sorry, live chat isn't available right now. Email us at ", link("mailto:" + EMAIL, EMAIL), " and we'll get back to you.");
    botSay([p]);
  }
  function twLoad() {
    if (tw.loading) return; tw.loading = true;
    var T = w.Tawk_API = w.Tawk_API || {}; w.Tawk_LoadStart = new Date();
    T.onLoad = function () {
      tw.loaded = true;
      if (tw.wantOpen) twOpen(); else twSync();
      /* catch anything tawk renders a moment later (greeting preview, restored session) */
      setTimeout(twSync, 800); setTimeout(twSync, 3000);
    };
    T.onChatMaximized = function () { twSync(); };
    T.onChatMinimized = function () { twSync(); };
    T.onChatHidden = function () { twSync(); };
    T.onChatStarted = function () { tw.started = true; twSync(); };
    T.onChatMessageVisitor = function () { tw.started = true; twSync(); };
    T.onChatMessageAgent = function () { if (twBool("isChatOngoing") || twBool("isVisitorEngaged")) { tw.started = true; } twSync(); };
    T.onUnreadCountChanged = function () { twSync(); };
    T.onChatEnded = function () { tw.started = false; twSync(); };
    var s1 = d.createElement("script"), s0 = d.getElementsByTagName("script")[0];
    s1.async = true; s1.src = TAWK_SRC; s1.charset = "UTF-8"; s1.setAttribute("crossorigin", "*");
    s1.onerror = function () { if (tw.wantOpen) twUnavailable(); };
    if (s0 && s0.parentNode) s0.parentNode.insertBefore(s1, s0); else d.head.appendChild(s1);
  }
  function twSchedule() {
    var go = function () { if (w.requestIdleCallback) w.requestIdleCallback(twLoad, { timeout: 5000 }); else setTimeout(twLoad, 1500); };
    if (d.readyState === "complete") go(); else w.addEventListener("load", go);
  }
  function messageShop() {
    tw.wantOpen = true;
    close(true);
    if (tw.loaded) twOpen(); else twLoad();
    setTimeout(function () { if (tw.wantOpen && !tw.loaded) twUnavailable(); }, 12000);
  }

  /* ---------- UI ---------- */
  var root, panel, log, input, launcher, opened = false, greeted = false;
  function buildUI() {
    root = el("div", "sc-root");
    launcher = el("button", "sc-bubble"); launcher.type = "button";
    launcher.setAttribute("aria-label", "Chat with Sole"); launcher.setAttribute("aria-expanded", "false"); launcher.setAttribute("aria-controls", "sc-panel");
    var bi = el("img"); bi.src = SOLE; bi.alt = ""; bi.width = 56; bi.height = 56; bi.loading = "lazy"; bi.decoding = "async";
    launcher.appendChild(bi);
    panel = el("div", "sc-panel"); panel.id = "sc-panel"; panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat with Sole"); panel.hidden = true;
    var hd = el("div", "sc-hd");
    var hi = el("img", "sc-hd-img"); hi.src = SOLE; hi.alt = ""; hi.width = 44; hi.height = 44; hi.loading = "lazy";
    var ht = el("div", "sc-hd-t"); ht.append(el("b", "", "Sole"), el("span", "", "TRCG Collective helper"));
    var x = el("button", "sc-x", "\u2715"); x.type = "button"; x.setAttribute("aria-label", "Close chat");
    hd.append(hi, ht, x);
    log = el("div", "sc-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
    var chips = el("div", "sc-chips"); chips.setAttribute("aria-label", "Quick questions");
    var f = el("button", "sc-chip sc-chip-find", "Find a pair"); f.type = "button"; f.dataset.find = "1"; chips.appendChild(f);
    var fsz = el("button", "sc-chip sc-chip-size", "Find my size"); fsz.type = "button"; fsz.dataset.findsize = "1"; chips.appendChild(fsz);
    [["sizing", "Sizing"], ["condition", "Condition"], ["shipping", "Shipping & returns"], ["offers", "Offers"], ["where", "Where to buy"],
     ["bundles", "Bundles"], ["pickup", "Local pickup"], ["drops", "New drops"], ["socials", "Socials"], ["contact", "Contact"]].forEach(function (c) {
      var b = el("button", "sc-chip", c[1]); b.type = "button"; b.dataset.faq = c[0]; chips.appendChild(b);
    });
    var shop = el("button", "sc-shop"); shop.type = "button";
    shop.append(el("b", "", "Message the shop"), el("span", "", "A real person replies, usually within minutes."));
    var form = el("form", "sc-form");
    input = el("input"); input.type = "text"; input.placeholder = "Ask Sole or type \"jordan 4\"\u2026"; input.autocomplete = "off"; input.maxLength = 120;
    input.setAttribute("aria-label", "Type a question or a shoe to find");
    var send = el("button", "sc-send", "Send"); send.type = "submit";
    form.append(input, send);
    panel.append(hd, log, chips, shop, form);
    root.append(panel, launcher);
    d.body.appendChild(root);

    launcher.addEventListener("click", function () { opened ? close() : open(); });
    x.addEventListener("click", function () { close(); });
    function sizeSlug(s) {
      return String(s || "").toLowerCase().replace(/['’]/g, "").replace(/^size\s+/i, "").replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
    }
    function sizeOrder(lbl) {
      var m = String(lbl || "").match(/([0-9]+(?:\.[0-9]+)?)/);
      var g = /^Men/i.test(lbl) ? 0 : /^Women/i.test(lbl) ? 1 : 2;
      return [g, m ? parseFloat(m[1]) : 999, lbl];
    }
    function showSizePicker() {
      userSay("Find my size");
      loadItems().then(function (list) {
        var counts = {};
        (list || []).forEach(function (it) {
          if (it.cat === "sneakers" && it.s) counts[it.s] = (counts[it.s] || 0) + 1;
        });
        var sizes = Object.keys(counts).sort(function (a, b) {
          var ka = sizeOrder(a), kb = sizeOrder(b);
          return (ka[0] - kb[0]) || (ka[1] - kb[1]) || ka[2].localeCompare(kb[2]);
        });
        if (!sizes.length) { botSay(["Tap Sneakers in the menu to filter by size!"]); return; }
        var b = botSay(["Pick your sneaker size and I'll pull up every live pair we have right now:"]);
        var wrap = el("div", "sc-sizes");
        sizes.forEach(function (sz) {
          var btn = el("button", "sc-sz-btn", sz + " (" + counts[sz] + ")");
          btn.type = "button"; btn.dataset.picksize = sz;
          wrap.appendChild(btn);
        });
        b.appendChild(wrap);
      });
    }
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.findsize) { showSizePicker(); return; }
      if (b.dataset.find) { userSay("Find a pair"); botSay(["Tell me a brand, model or size, like \"jordan 4\", \"dunk\" or \"size 10\", and I'll show you what's in stock."]); input.focus({ preventScroll: true }); return; }
      userSay(b.textContent); answerFaq(b.dataset.faq);
    });
    shop.addEventListener("click", messageShop);
    form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ""; userSay(v); handle(v); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) close(); });
    if (w.visualViewport) { w.visualViewport.addEventListener("resize", fitViewport); w.visualViewport.addEventListener("scroll", fitViewport); }
    log.addEventListener("click", function (e) {
      var sb = e.target.closest("[data-picksize]");
      if (sb) {
        var sz = sb.dataset.picksize;
        userSay(sz);
        loadItems().then(function (list) {
          var matches = (list || []).filter(function (it) { return it.cat === "sneakers" && it.s === sz; });
          if (matches.length) {
            showResults(matches);
            var kidsSize = /(?:^|\s)(?:size\s+)?\d+(?:\.\d+)?\s*(?:C|Y|PS|TD|GS)\b/i.test(sz);
            var url = (kidsSize ? "/kids/?size=" : "/shop/sneakers/?size=") + encodeURIComponent(sizeSlug(sz));
            var p = el("p", "sc-sz-go");
            var a = el("a", "sc-sz-link", "Shop all " + matches.length + " " + sz + " kicks →");
            a.href = url;
            p.appendChild(a);
            var last = log.lastElementChild && log.lastElementChild.querySelector(".sc-b");
            if (last) last.appendChild(p);
          } else {
            botSay(["No pairs left in " + sz + " right now—check back soon or join VIP Drop Alerts on the homepage!"]);
          }
        });
        return;
      }
      var b = e.target.closest("[data-qv]"); if (!b) return;
      var sku = b.dataset.qv, it = null;
      (items || []).forEach(function (y) { if (y.sku === sku) it = y; }); if (!it) return;
      var path = itemPath(it);
      close(true);
      if (location.pathname === path && d.getElementById(sku)) {
        if (location.hash !== "#" + sku) location.hash = sku; else w.dispatchEvent(new HashChangeEvent("hashchange"));
      } else location.href = path + "#" + sku;
    });
  }
  function fitViewport() {
    if (!opened || !w.visualViewport || w.innerWidth > 640) return;
    var vv = w.visualViewport, kb = Math.max(0, w.innerHeight - vv.height - vv.offsetTop);
    panel.style.bottom = kb ? kb + 6 + "px" : "";
    panel.style.maxHeight = kb ? vv.height - 12 + "px" : "";
  }
  function greet() {
    if (greeted) return; greeted = true;
    botSay(["Hey, I'm Sole! " + tag, "Ask me about sizing, condition, shipping, offers and more, or type a shoe like \"jordan 4\" to find a pair."]);
  }
  function open() {
    opened = true; panel.hidden = false; root.classList.add("sc-open");
    launcher.setAttribute("aria-expanded", "true"); greet(); fitViewport();
    if (w.innerWidth > 640) input.focus({ preventScroll: true });
  }
  function close(silent) {
    if (!opened) return; opened = false; panel.hidden = true; root.classList.remove("sc-open");
    launcher.setAttribute("aria-expanded", "false"); panel.style.bottom = ""; panel.style.maxHeight = "";
    if (!silent) launcher.focus({ preventScroll: true });
  }
  function scrollTo(m) {
    if (!m) { log.scrollTop = log.scrollHeight; return; }
    var prev = m.previousElementSibling;
    if (m.classList.contains("sc-bot") && prev && prev.classList.contains("sc-user")) m = prev;
    log.scrollTop = m.offsetTop - log.offsetTop - 6;
  }
  function userSay(t) { var m = el("div", "sc-msg sc-user"); m.appendChild(el("div", "sc-b", t)); log.appendChild(m); scrollTo(m); }
  function botSay(parts) {
    var m = el("div", "sc-msg sc-bot"), b = el("div", "sc-b");
    parts.forEach(function (p) { if (typeof p === "string") b.appendChild(el("p", "", p)); else b.appendChild(p); });
    m.appendChild(b); log.appendChild(m); scrollTo(m); return b;
  }
  function answerFaq(k) { botSay(FAQ[k].a()); }
  function showResults(list) {
    var top = list.slice(0, 5);
    var b = botSay([list.length > 5 ? "Found " + list.length + " in stock. Here are 5:" : list.length === 1 ? "Found 1 in stock:" : "Found " + list.length + " in stock:"]);
    var ul = el("ul", "sc-res");
    top.forEach(function (it) {
      var li = el("li"), btn = el("button", "sc-res-b"); btn.type = "button"; btn.dataset.qv = it.sku;
      btn.setAttribute("aria-label", "Quick view: " + (it.n || it.t));
      var im = el("img"); im.src = (it.i && it.i[0]) || ""; im.alt = ""; im.loading = "lazy"; im.width = 56; im.height = 56;
      var tx = el("span", "sc-res-t"); tx.appendChild(el("b", "", it.n || it.t));
      var meta = [it.s, it.c].filter(Boolean).join(" \u00b7 ");
      tx.appendChild(el("span", "", (meta ? meta + " \u00b7 " : "") + money(it.p)));
      btn.append(im, tx); li.appendChild(btn); ul.appendChild(li);
    });
    b.appendChild(ul);
    var p = el("p", "sc-small");
    p.textContent = "Tap one to open its quick view and marketplace buttons.";
    if (list.length > 5 && list.every(function (x) { return itemPath(x) === itemPath(list[0]); })) { p.append(" Or see all in "); p.append(link(itemPath(list[0]), itemIsClearance(list[0]) ? "Clearance" : itemIsKids(list[0]) ? "Kids" : (CATS[list[0].cat] || "the shop"))); p.append("."); }
    b.appendChild(p);
  }
  function shopLinks(b) {
    var p = el("p"); p.append(link("/shop/sneakers/", "Shop sneakers"), " \u00b7 ", link("/kids/", "Kids"), " \u00b7 ", link("/clearance/", "Clearance"), " \u00b7 ", link("/shop/trading-cards/", "Cards"), " \u00b7 ", link("/shop/streetwear/", "Streetwear")); b.appendChild(p);
  }
  function handle(q) {
    var n = norm(q), best = null, bestLen = 0;
    RULES.forEach(function (r) { var m = n.match(r[1]); if (m && m[0].length > bestLen) { best = r[0]; bestLen = m[0].length; } });
    var pq = parseQuery(q);
    var faqWords = /^(sizes?|sizing|fit|fits|condition|flaws?|defects?|shipping|returns?|refunds?|offers?|bundles?|drops?|socials?|contact|email|buy|authentic|legit|real)$/;
    var topicWords = pq.words.filter(function (x) { return !faqWords.test(x) && !/^(mixed|question|questions|info|details)$/.test(x); });
    var productCue = !!pq.size || (pq.find && topicWords.length > 0);
    if (best === "sizing" && !pq.size) productCue = false;
    if (best && !productCue) { answerFaq(best); return; }
    loadItems().then(function (list) {
      var res = list ? search(q) : [];
      if (res.length) { showResults(res); return; }
      if (best) { answerFaq(best); return; }
      var b = botSay([(pq.find || pq.size || pq.words.length <= 3) ? "Hmm, I couldn't find that one in stock right now. Try a shorter search like \"jordan\" or \"dunk\", or browse the shop."
        : "Good question! I only know the basics, but tap a topic below, or email " + EMAIL + " and we'll help."]);
      if (pq.find || pq.size || pq.words.length <= 3) shopLinks(b);
    });
  }
  function init() {
    buildUI();
    twSchedule();
    /* hide the bubble while the quick view is open so it never covers its marketplace buttons */
    if (w.MutationObserver) new MutationObserver(function () { root.classList.toggle("sc-qv", !!d.querySelector("dialog[open]")); })
      .observe(d.body, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
  w.SoleChat = { messageShop: messageShop, search: function (q) { return loadItems().then(function () { return search(q).map(function (i) { return i.sku; }); }); } };
})();
