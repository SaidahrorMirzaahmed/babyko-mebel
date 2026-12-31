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

  /* Mahsulotlar */
  function card(p) {
    var on = state.picked.indexOf(p.id) > -1;
    var a = el("article", "item" + (on ? " on" : ""));
    a.dataset.id = p.id;
    var b = el("button", "", on ? "Ro‘yxatda" : "Ro‘yxatga");
    b.type = "button";
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", p.name + ": ro‘yxatga qo‘shish");
    b.addEventListener("click", function () { toggle(p.id); });
    a.append(img(p, p.name), el("h3", "", p.name), el("p", "price", price(p)), el("p", "info", p.info), el("p", "date", p.sana + "dagi narx"), b);
    return a;
  }
  function colCount() { var w = window.innerWidth; return w > 1080 ? 4 : w > 680 ? 3 : 2; }
  function askTile(span) {
    var a = el("a", "tile");
    a.href = "#savol"; a.style.gridColumn = "span " + span;
    a.append(el("strong", "", "Kerakligini topmadingizmi?"), el("span", "", "Menejerdan so‘rang"));
    return a;
  }
  function drawGrid() {
    var found = items.filter(function (p) { return (state.cat === "all" || p.cat === state.cat) && p.price <= state.max; });
    var part = found.slice(0, state.shown), n = colCount();
    var cards = part.map(card);
    /* oxirgi qatordagi bo‘sh joyni to‘ldiradi */
    if (part.length === found.length && part.length % n) cards.push(askTile(n - part.length % n));
    $("grid").replaceChildren.apply($("grid"), cards);
    $("grid").hidden = !found.length;
    $("empty").hidden = !!found.length;
    $("count").textContent = found.length + " ta mahsulot, narxlar 2026-yilniki";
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
    save(); marks(); drawList();
  }
  function marks() {
    document.querySelectorAll(".item").forEach(function (a) {
      var on = state.picked.indexOf(a.dataset.id) > -1, b = a.querySelector("button");
      a.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
      b.textContent = on ? "Ro‘yxatda" : "Ro‘yxatga";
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
    b.innerHTML = '<svg aria-hidden="true"><use href="#i-' + c[0] + '"/></svg>';
    b.append(el("span", "", c[1]));
    b.setAttribute("aria-pressed", c[0] === "all");
    b.addEventListener("click", function () {
      state.cat = c[0]; state.shown = STEP;
      document.querySelectorAll("#cats button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
      drawGrid();
    });
    $("cats").append(b);
  });
  var range = $("budget");
  function onBudget() {
    state.max = +range.value; state.shown = STEP;
    $("budget-out").textContent = som(state.max);
    range.setAttribute("aria-valuetext", som(state.max));
    range.style.setProperty("--p", (state.max - range.min) / (range.max - range.min) * 100 + "%");
    drawGrid();
  }
  range.addEventListener("input", onBudget);
  $("more").addEventListener("click", function () {
    var first = state.shown;
    state.shown = 999; drawGrid();
    var all = items.filter(function (p) { return (state.cat === "all" || p.cat === state.cat) && p.price <= state.max; });
    var next = all[first] && document.querySelector('[data-id="' + all[first].id + '"] button');
    if (next) next.focus({ preventScroll: true });
  });
  $("clear").addEventListener("click", function () { state.picked = []; save(); marks(); drawList(); });
  $("list-toggle").addEventListener("click", function () { openList(!$("list").classList.contains("open")); });
  var cols = colCount();
  window.addEventListener("resize", function () { if (colCount() !== cols) { cols = colCount(); drawGrid(); } });
  onBudget(); drawList();

  /* Menyu */
  var mb = document.querySelector(".menu-btn"), menu = $("menu");
  function setMenu(o) { menu.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Yopish" : "Menyu"; }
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
