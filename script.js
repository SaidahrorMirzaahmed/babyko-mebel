(function () {
  "use strict";
  var MANAGER = "https://t.me/babyko_adm";
  var CATS = [["all", "Hammasi"], ["kolyaska", "Kolyaska"], ["mebel", "Mebel"], ["mashina", "Elektromobil"], ["stulcha", "Stulcha va belanchak"], ["velosiped", "Velosiped"], ["parvarish", "Vanna va matras"]];
  var STEP = 12;
  var items = window.PRODUCTS;
  var $ = function (id) { return document.getElementById(id); };
  var state = { cat: "all", max: 5500000, shown: STEP, picked: load() };

  function load() {
    try {
      var ids = JSON.parse(localStorage.getItem("babyko-royxat")) || [];
      return ids.filter(function (id) { return items.some(function (p) { return p.id === id; }); });
    } catch (e) { return []; }
  }
  function save() { try { localStorage.setItem("babyko-royxat", JSON.stringify(state.picked)); } catch (e) {} }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
  function som(n) { return num(n) + "\u00a0so‘m"; }
  function price(p) {
    if (p.max) return num(p.price) + "–" + som(p.max);
    return som(p.price) + (p.from ? "dan" : "");
  }
  function tg(text) { return MANAGER + "?text=" + encodeURIComponent(text.replace(/\u00a0/g, " ")); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function img(p, alt) {
    var i = el("img");
    i.width = p.w; i.height = p.h; i.loading = "lazy"; i.alt = alt; i.src = "assets/img/" + p.id + ".webp";
    if (p.pos) i.style.objectPosition = p.pos;
    return i;
  }

  function icon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    s.setAttribute("class", "ic"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#" + name); s.append(u);
    return s;
  }

  /* Harakat: telefonda yoki kompyuterda "harakatni kamaytirish" yoqilgan bo‘lsa, ishlamaydi */
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)");
  var seen = "IntersectionObserver" in window && new IntersectionObserver(function (es) {
    es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      var n = e.target;
      seen.unobserve(n);
      n.style.setProperty("--d", Math.min(i, 5) * 0.07 + "s");
      n.classList.add("chiq"); n.classList.remove("kut");
      setTimeout(function () { n.classList.remove("chiq"); }, 1200);
    });
  }, { rootMargin: "0px 0px -6% 0px" });
  function reveal(nodes) {
    if (!seen || calm.matches) return;
    nodes.forEach(function (n) { n.classList.add("kut"); seen.observe(n); });
  }
  function fly(from) {
    if (calm.matches || !from.animate) return;
    var r = from.getBoundingClientRect(), c = from.cloneNode();
    c.className = "uchar"; c.alt = "";
    c.style.cssText += ";left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
    document.body.append(c);
    var x = 60 - r.left - r.width / 2, y = window.innerHeight - 50 - r.top - r.height / 2;
    c.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + x + "px," + y + "px) scale(.15)", opacity: .5 }], { duration: 550, easing: "cubic-bezier(.5,0,.3,1)" });
    setTimeout(function () { c.remove(); }, 540);
  }
  /* Birinchi ekran: brauzer surishga bog‘langan animatsiyani bilmasa, shu yerda yumshoq yuritiladi */
  if (!CSS.supports("animation-timeline", "scroll()") && !calm.matches) (function () {
    var hero = $("hero"), q = function (s) { return hero.querySelector(s); };
    var mid = q(".mid"), left = q(".left"), right = q(".right"), text = q(".hero-text");
    var size, zoom, now = -1, busy = false;
    function measure() { size = hero.offsetHeight; zoom = parseFloat(getComputedStyle(hero).getPropertyValue("--z")) - 1; go(); }
    function go() { if (!busy) { busy = true; requestAnimationFrame(step); } }
    function step() {
      var to = Math.min(1, Math.max(0, window.scrollY / size)), d = to - now;
      if (now < 0 || Math.abs(d) < .001) now = to; else now += d * .3;
      mid.style.transform = "scale(" + (1 + now * zoom) + ")";
      left.style.transform = "translate3d(" + now * -45 + "%,0,0)";
      right.style.transform = "translate3d(" + now * 45 + "%,0,0)";
      text.style.transform = "translate3d(0," + now * -90 + "px,0)";
      text.style.opacity = Math.max(0, 1 - now * 2.8);
      if (now !== to) requestAnimationFrame(step); else busy = false;
    }
    window.addEventListener("scroll", go, { passive: true });
    window.addEventListener("resize", measure);
    measure();
  })();

  /* Sichqoncha yoki trekpad bilan tez tepaga surilsa, mahsulotlar boshida to‘xtaydi.
     Rasmga o‘tish uchun yana bir marta suriladi. */
  var root = document.documentElement, wall = null;
  function wallY() { return Math.round($("narxlar").getBoundingClientRect().top + window.scrollY - document.querySelector(".top").offsetHeight + 1); }
  function jump(y) { window.scrollTo({ top: y, behavior: "instant" }); }
  function free() { if (wall) { clearTimeout(wall.quiet); wall = null; start = window.scrollY; root.classList.remove("tur"); } }
  function hold(to) {
    var from = window.scrollY, t0 = performance.now(), me = wall = { t: t0, last: t0, low: Infinity, quiet: 0 };
    root.classList.add("tur");
    me.quiet = setTimeout(free, 300);
    (function glide(now) {
      if (wall !== me) return;
      var k = calm.matches ? 1 : Math.min(1, Math.max(0, now - t0) / 260);
      jump(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(glide);
    })(t0);
  }
  /* Barmoq mahsulotlar boshidan o‘tib ketsa, qo‘yib yuborilganda o‘sha yerga qaytadi */
  var low = false;
  window.addEventListener("touchstart", function (e) {
    if (e.touches.length > 1) return;
    root.classList.remove("qayt");
    low = window.scrollY > wallY() + 40;
  }, { passive: true });
  var lastY = window.scrollY, lastUp = 0, start = lastY, lastWheel = 0;
  window.addEventListener("wheel", function (e) {
    if (e.ctrlKey) return;
    var size = Math.abs(e.deltaY), now = performance.now();
    if (e.deltaY > 0 || now - lastWheel > 150) start = window.scrollY;
    lastWheel = now;
    lastUp = e.deltaY < 0 ? now : 0;
    if (!wall) return;
    /* Inersiya kamayib boradi: tanaffus bo‘lsa yoki kuch yana oshsa, bu yangi surish */
    if (e.deltaY > 0 || (now - wall.t > 260 && (now - wall.last > 80 || size > wall.low * 1.5 + 4))) { free(); return; }
    wall.low = Math.min(wall.low, size); wall.last = now;
    clearTimeout(wall.quiet);
    wall.quiet = setTimeout(free, Math.max(90, 280 - (now - wall.t)));
  }, { passive: true });
  window.addEventListener("scroll", function () {
    var y = window.scrollY, step = lastY - y;
    lastY = y;
    if (low && y < wallY()) { low = false; root.classList.add("qayt"); }
    if (wall || step <= 0 || performance.now() - lastUp > 250) return;
    var w = wallY();
    if (start > w + 40 && y - step < w) hold(w);
  }, { passive: true });

  /* Mahsulotlar */
  function card(p) {
    var on = state.picked.indexOf(p.id) > -1;
    var a = el("article", "item" + (on ? " on" : ""));
    a.dataset.id = p.id;
    var o = el("button", "photo" + (p.id === "belanchak" || p.id === "shezlong" ? " tebranadi" : /^(kolyaska|mashina|velosiped)$/.test(p.cat) ? " yuradi" : ""));
    o.type = "button"; o.setAttribute("aria-label", p.name + ": rasmni kattalashtirish");
    var z = el("span", "zoom", "Kattaroq ko‘rish");
    o.append(img(p, p.name), z);
    o.addEventListener("click", function () { view(p); });
    var b = el("button", "add");
    b.type = "button";
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", p.name + ": ro‘yxatga qo‘shish");
    b.append(icon("u-plus"), icon("u-check"));
    b.addEventListener("click", function () { if (state.picked.indexOf(p.id) < 0) fly(o.firstChild); toggle(p.id); });
    var f = el("div", "row");
    f.append(el("p", "date", p.sana + "dagi narx"), b);
    a.append(o, el("h3", "", p.name), el("p", "price", som(p.price) + (p.max || p.from ? "dan" : "")), f);
    return a;
  }

  /* Katta rasm */
  var shownP = null;
  function view(p) {
    shownP = p;
    var i = $("v-img");
    i.width = p.w; i.height = p.h; i.src = "assets/img/" + p.id + ".webp"; i.alt = p.name;
    $("v-name").textContent = p.name; $("v-price").textContent = price(p);
    $("v-info").textContent = p.info; $("v-date").textContent = "2026-yil " + p.sana + "dagi narx";
    $("v-tg").href = tg("Assalomu alaykum! Babyko saytidan yozyapman. " + p.name + " hozir bormi? Saytda narxi " + price(p) + " (" + p.sana + "dagi narx).");
    viewWord();
    if (!$("view").open) $("view").showModal();
    $("view").scrollTop = 0;
  }
  function viewWord() {
    if (shownP) $("v-add").textContent = state.picked.indexOf(shownP.id) > -1 ? "Ro‘yxatdan olish" : "Ro‘yxatga qo‘shish";
  }
  $("v-close").addEventListener("click", function () { $("view").close(); });
  $("view").addEventListener("click", function (e) { if (e.target === this) this.close(); });
  $("v-add").addEventListener("click", function () { toggle(shownP.id); $("view").close(); });

  function drawGrid(from) {
    var found = items.filter(function (p) { return (state.cat === "all" || p.cat === state.cat) && p.price <= state.max; });
    var part = found.slice(0, state.shown);
    $("grid").replaceChildren.apply($("grid"), part.map(card));
    $("grid").hidden = !found.length;
    if (from >= 0) reveal([].slice.call($("grid").children, from));
    $("empty").hidden = !!found.length;
    $("count").textContent = found.length + " ta mahsulot";
    var rest = found.length - part.length;
    $("more").hidden = rest < 1;
    $("more").textContent = "Yana " + rest + " tasini ko‘rsatish";
    var cat = CATS.filter(function (c) { return c[0] === state.cat; })[0][1];
    $("empty-tg").href = tg("Assalomu alaykum! Babyko saytidan yozyapman. " + (state.cat === "all" ? "" : cat + " kerak. ") + "Byudjetim " + som(state.max) + "gacha. Nima taklif qilasiz?");
  }

  /* Ro‘yxat */
  function toggle(id) {
    var i = state.picked.indexOf(id);
    if (i > -1) state.picked.splice(i, 1); else state.picked.push(id);
    save(); marks(); drawList(); viewWord();
  }
  function marks() {
    document.querySelectorAll(".item").forEach(function (a) {
      var on = state.picked.indexOf(a.dataset.id) > -1, b = a.querySelector(".add");
      a.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
  }
  function openList(open) {
    $("list").classList.toggle("open", open);
    $("list-toggle").setAttribute("aria-expanded", open);
    $("toggle-word").textContent = open ? "Yopish" : "Ro‘yxatni ochish";
  }
  function drawList() {
    var ps = state.picked.map(function (id) { return items.filter(function (p) { return p.id === id; })[0]; });
    var sum = ps.reduce(function (s, p) { return s + p.price; }, 0);
    var least = ps.some(function (p) { return p.max || p.from; });
    $("list-ul").replaceChildren.apply($("list-ul"), ps.map(function (p) {
      var li = el("li"), d = el("div"), x = el("button", "", "×");
      d.append(p.name, el("strong", "", price(p)));
      x.type = "button"; x.setAttribute("aria-label", p.name + ": ro‘yxatdan olib tashlash");
      x.addEventListener("click", function () { toggle(p.id); $("h-list").focus({ preventScroll: true }); });
      li.append(img(p, ""), d, x);
      return li;
    }));
    $("list").classList.toggle("has", !!ps.length);
    document.body.classList.toggle("has-list", !!ps.length);
    if (!ps.length) openList(false);
    $("toggle-sum").textContent = ps.length + " ta, " + (least ? "kamida " : "") + som(sum);
    $("list-tg").href = tg("Assalomu alaykum! Babyko saytidan yozyapman. Shular hozir bormi va narxi o‘zgarmaganmi?\n\n" +
      ps.map(function (p, i) { return (i + 1) + ". " + p.name + ", " + price(p) + " (" + p.sana + "dagi narx)"; }).join("\n") +
      "\n\n" + (least ? "Kamida: " : "Jami: ") + som(sum));
  }

  CATS.forEach(function (c) {
    var b = el("button");
    b.type = "button";
    b.innerHTML = '<svg aria-hidden="true"><use href="#c-' + c[0] + '"/></svg>';
    b.append(el("span", "", c[1]));
    b.setAttribute("aria-pressed", c[0] === "all");
    b.addEventListener("click", function () {
      state.cat = c[0]; state.shown = STEP;
      document.querySelectorAll("#cats button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
      drawGrid(0);
      b.scrollIntoView({ block: "nearest", inline: "center" });
      if ($("narxlar").getBoundingClientRect().top < 0) $("narxlar").scrollIntoView();
    });
    $("cats").append(b);
  });
  var range = $("budget");
  function onBudget() {
    state.max = +range.value; state.shown = STEP;
    $("budget-out").textContent = som(state.max);
    $("narx-word").textContent = state.max < +range.max ? num(state.max) + " gacha" : "Narx";
    $("narx-btn").classList.toggle("set", state.max < +range.max);
    range.setAttribute("aria-valuetext", som(state.max));
    range.style.setProperty("--p", (state.max - range.min) / (range.max - range.min) * 100 + "%");
    drawGrid();
  }
  range.addEventListener("input", onBudget);
  $("narx-btn").addEventListener("click", function () {
    var box = $("budget-box");
    box.hidden = !box.hidden;
    this.setAttribute("aria-expanded", !box.hidden);
    if (!box.hidden) range.focus({ preventScroll: true });
  });
  $("more").addEventListener("click", function () {
    var first = state.shown;
    state.shown = 999; drawGrid(first);
    var all = items.filter(function (p) { return (state.cat === "all" || p.cat === state.cat) && p.price <= state.max; });
    var next = all[first] && document.querySelector('[data-id="' + all[first].id + '"] .photo');
    if (next) next.focus({ preventScroll: true });
  });
  $("clear").addEventListener("click", function () { state.picked = []; save(); marks(); drawList(); });
  $("list-toggle").addEventListener("click", function () { openList(!$("list").classList.contains("open")); });
  onBudget(); drawList();
  reveal([].slice.call(document.querySelectorAll(".item, .info > .card")));

  /* Menyu */
  var mb = document.querySelector(".menu-btn"), menu = $("menu");
  function setMenu(o) { menu.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Menyuni yopish" : "Menyu"); $("menu-ic").setAttribute("href", o ? "#u-x" : "#u-menu"); }
  mb.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (menu.classList.contains("open")) { setMenu(false); mb.focus(); }
    openList(false);
  });

  document.querySelectorAll("[data-tg]").forEach(function (a) { a.href = tg(a.dataset.tg); });

  /* Forma */
  var form = $("form");
  var rules = {
    name: function (v) { return v.length < 2 ? "Ismingizni yozing" : ""; },
    tel: function (v) {
      if (!v) return "Telefon raqamingizni yozing";
      return phone(v) ? "" : "Raqam 9 ta raqamdan iborat bo‘lsin, masalan 90 123 45 67";
    },
    msg: function (v) { return v.length < 3 ? "Nima kerakligini yozing" : ""; }
  };
  function phone(v) {
    if (/[^\d\s()+-]/.test(v)) return "";
    var d = v.replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("998") === 0) d = d.slice(3);
    return d.length === 9 ? "+998 " + d.replace(/(\d\d)(\d{3})(\d\d)(\d\d)/, "$1 $2 $3 $4") : "";
  }
  function check(k) {
    var f = form.elements[k], m = rules[k](f.value.trim());
    $("e-" + k).textContent = m;
    if (m) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid");
    return !m;
  }
  Object.keys(rules).forEach(function (k) {
    form.elements[k].addEventListener("input", function () { if (this.hasAttribute("aria-invalid")) check(k); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    var url = tg("Assalomu alaykum! Babyko saytidan yozyapman.\n\nIsm: " + form.elements.name.value.trim() + "\nTelefon: " + phone(form.elements.tel.value.trim()) + "\nKerak: " + form.elements.msg.value.trim());
    var w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
  });
})();
