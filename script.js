
const FB = firebase.initializeApp({ databaseURL: "https://adrenaline-cafe-b2ef2-default-rtdb.firebaseio.com" });
const DB = FB.database();
const params = new URLSearchParams(location.search);
const TABLE = params.get("table") || "";
const tableEl = document.getElementById("table");
if (tableEl) {
  tableEl.textContent = TABLE ? "طاولة رقم: " + TABLE : "طاولة رقم: ؟";
}

const P = "https://images.pexels.com/photos/";
const U = "/pexels-photo-";
const Q = ".jpeg?auto=compress&cs=tinysrgb&w=300";
function img(id) { return P + id + U + id + Q; }

const named = {
  "قهوة تركي": 34379868,
  "قهوة فرنساوي": 9899785,
  "نسكافيه": 34269424,
  "إسبريسو": 11755450,
  "دبل إسبريسو": 20884081,
  "أمريكانو": 2133449,
  "كابتشينو": 19723751,
  "لاتيه": 11792923,
  "موكا": 24433379,
  "فلات وايت": 8395435,
  "شاي": 1417945,
  "يانسون": 33789289,
  "نعناع": 38958679,
  "كركديه": 32384778,
  "قرفة": 38958678,
  "جنزبيل": 38958415
};

const pools = {
  hot: [34379868, 9899785, 34269424, 11755450, 20884081, 2133449, 19723751, 11792923, 24433379, 8395435, 1417945, 33789289, 38958679, 32384778, 38958678, 38958415],
  cold: [1233528, 1600711, 236812, 2109099, 1132558, 103566, 1193335, 312418, 616401, 1194030],
  food: [96974, 1639557, 2074130, 461198, 1638280, 2983101, 3625371, 1546890, 4021994, 3026801],
  shisha: [8983874, 13688750, 14443349, 14443654, 16978580, 28589372, 18843833]
};

const sizes = [
  { name: "صغير", add: 0 },
  { name: "وسط", add: 10 },
  { name: "كبير", add: 20 }
];

let cart = [];
try { cart = JSON.parse(localStorage.getItem("adr_cart") || "[]"); } catch (e) { cart = []; }
if (!Array.isArray(cart)) cart = [];

function saveCart() {
  localStorage.setItem("adr_cart", JSON.stringify(cart));
  renderCart();
}

function addItem(name, size, price) {
  cart.push({ n: name, s: size, p: price });
  saveCart();
}

function openSizes(name, base) {
  const m = document.createElement("div");
  m.className = "sizesheet";
  let html = '<div class="shname">' + name + '</div>';
  sizes.forEach(function (s, i) {
    html += '<button class="sopt" type="button" data-i="' + i + '"><span>' + s.name + '</span><span class="op">' + (base + s.add) + ' ج</span></button>';
  });
  m.innerHTML = html;
  document.body.appendChild(m);
  setTimeout(function () { m.classList.add("on"); }, 20);
  m.querySelectorAll(".sopt").forEach(function (b) {
    b.onclick = function () {
      const i = parseInt(b.getAttribute("data-i"), 10);
      addItem(name, sizes[i].name, base + sizes[i].add);
      m.remove();
    };
  });
  m.onclick = function (e) { if (e.target === m) m.remove(); };
}

["hot", "cold", "food", "shisha"].forEach(function (id) {
  const sec = document.getElementById(id);
  if (!sec) return;
  const wrap = document.createElement("div");
  wrap.className = "items";
  const olds = Array.prototype.slice.call(sec.querySelectorAll(".item"));
  olds.forEach(function (item, i) {
    const nameEl = item.querySelector("span");
    const priceEl = item.querySelector("b");
    const name = nameEl.textContent.trim();
    const base = parseInt(priceEl.textContent);
    const pool = pools[id] || [];
    const pid = (id === "hot" && named[name]) || pool[i % pool.length];

    const card = document.createElement("div");
    card.className = "item";

    const im = document.createElement("img");
    im.src = img(pid);
    im.alt = name;
    im.onerror = function () { im.remove(); };
    card.appendChild(im);

    const info = document.createElement("div");
    info.className = "info";

    const nm = document.createElement("span");
    nm.className = "nm";
    nm.textContent = name;
    info.appendChild(nm);

    if (id === "hot" || id === "cold") {
      const box = document.createElement("div");
      box.className = "sizes";
      sizes.forEach(function (s) {
        const col = document.createElement("div");
        col.className = "szcol";
        const n = document.createElement("span");
        n.className = "sz";
        n.textContent = s.name;
        const p = document.createElement("span");
        p.className = "pr";
        p.textContent = (base + s.add) + " ج";
        col.appendChild(n);
        col.appendChild(p);
        box.appendChild(col);
      });
      info.appendChild(box);
      card.classList.add("tappable");
      card.onclick = function () { openSizes(name, base); };
    } else {
      const p = document.createElement("span");
      p.className = "pr";
      p.textContent = base + " ج";
      info.appendChild(p);
      card.classList.add("tappable");
      card.onclick = function () { addItem(name, "", base); };
    }

    card.appendChild(info);
    wrap.appendChild(card);
    item.remove();
  });
  sec.appendChild(wrap);
});

let bar = document.createElement("div");
bar.className = "cartbar";
bar.innerHTML = '<div class="csum"></div><button class="cgo" type="button">السلة</button>';
document.body.appendChild(bar);

let sheet = document.createElement("div");
sheet.className = "sheet";
sheet.innerHTML = '<div class="shead">طلبك</div><div class="slist"></div><textarea class="snote" placeholder="أي ملاحظة للباريستا؟ مثل سكر زيادة أو من غير تلج"></textarea><div class="sfoot"><span class="stot"></span><button class="sgo" type="button">تأكيد الطلب</button></div>';
document.body.appendChild(sheet);

function cartTotal() {
  let total = 0;
  cart.forEach(function (c) { total += c.p; });
  return total;
}

function renderSheet() {
  const list = sheet.querySelector(".slist");
  list.innerHTML = "";
  cart.forEach(function (c, i) {
    const row = document.createElement("div");
    row.className = "srow";
    const nm = document.createElement("span");
    nm.className = "snm";
    nm.textContent = c.n + (c.s ? " - " + c.s : "");
    const pr = document.createElement("span");
    pr.className = "spr";
    pr.textContent = c.p + " ج";
    const x = document.createElement("button");
    x.className = "sx";
    x.type = "button";
    x.textContent = "\u00d7";
    x.onclick = function () {
      cart.splice(i, 1);
      saveCart();
    };
    row.appendChild(nm);
    row.appendChild(pr);
    row.appendChild(x);
    list.appendChild(row);
  });
  sheet.querySelector(".stot").textContent = "الإجمالي: " + cartTotal() + " ج";
}

function renderCart() {
  const sum = bar.querySelector(".csum");
  if (!cart.length) {
    bar.classList.remove("on");
    sheet.classList.remove("on");
    return;
  }
  sum.textContent = cart.length + " صنف \u00b7 " + cartTotal() + " ج";
  bar.classList.add("on");
  renderSheet();
}

bar.querySelector(".csum").onclick = function () {
  if (!cart.length) return;
  sheet.classList.toggle("on");
};

bar.querySelector(".cgo").onclick = function () {
  if (!cart.length) return;
  sheet.classList.add("on");
};

sheet.querySelector(".sgo").onclick = function () {
  if (!cart.length) return;
  const total = cartTotal();
  const noteEl = sheet.querySelector(".snote");
  const note = noteEl ? noteEl.value.trim() : "";
  const order = {
    table: TABLE || "\u061f",
    items: cart.slice(),
    total: total,
    note: note,
    time: Date.now(),
    status: "new"
  };

  var newRef = DB.ref("orders").push(order);
localStorage.setItem("adr_last", newRef.key);
  
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem("adr_orders") || "[]"); } catch (e) { orders = []; }
  if (!Array.isArray(orders)) orders = [];
  orders.push(order);
  localStorage.setItem("adr_orders", JSON.stringify(orders));
  cart = [];
  saveCart();
  if (noteEl) noteEl.value = "";
  sheet.classList.remove("on");const ok = document.createElement("div");
  ok.className = "orderok";
  ok.innerHTML = "<b>تم إرسال طلبك</b><span>طاولة " + order.table + " \u00b7 " + total + " ج</span>";
  document.body.appendChild(ok);
  setTimeout(function () { ok.classList.add("in"); }, 30);
  setTimeout(function () {
    ok.classList.remove("in");
    setTimeout(function () { ok.remove(); }, 400);
  }, 2600);
};

renderCart();

(function () {
  var els = document.querySelectorAll("main section h2, main section .items");
  if (!("IntersectionObserver" in window)) return;
  els.forEach(function (el) { el.classList.add("reveal"); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.classList.add("in");
    });
  }, { threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();

(function () {
  var secs = Array.prototype.slice.call(document.querySelectorAll("main section"));
  function par() {
    var vh = window.innerHeight || 800;
    secs.forEach(function (s) {
      var bg = s.querySelector(".secbg");
      if (!bg) return;
      var r = s.getBoundingClientRect();
      var off = (r.top + r.height / 2 - vh / 2) * -0.12;
      bg.style.transform = "translateX(-50%) translateY(" + off + "px)";
    });
  }
  window.addEventListener("scroll", par, { passive: true });
  window.addEventListener("resize", par);
  par();
})();
(function () {
  var key = localStorage.getItem("adr_last");
  if (!key) return;
  var bar = document.createElement("div");
  bar.className = "statusbar";
  document.body.appendChild(bar);
  DB.ref("orders/" + key).on("value", function (snap) {
    var o = snap.val();
    if (!o) { bar.remove(); return; }
    if (o.status === "done") bar.textContent = "أوردرك تم وهيجيلك حالاً";
    else if (o.status === "cancel") bar.textContent = "الأوردر اتلغى، كلّم الباريستا";
    else bar.textContent = "أوردرك قيد التحضير";
    bar.classList.add("on");
  });
})();
function adrStatus(key) {
  var old = document.querySelector(".statusbar");
  if (old) old.remove();
  var bar = document.createElement("div");
  bar.className = "statusbar";
  document.body.appendChild(bar);
  DB.ref("orders/" + key).on("value", function (snap) {
    var o = snap.val();
    if (!o) { bar.remove(); return; }
    if (o.status === "done") bar.textContent = "أوردرك تم وهيجيلك حالاً";
    else if (o.status === "cancel") bar.textContent = "الأوردر اتلغى، كلّم الباريستا";
    else bar.textContent = "أوردرك قيد التحضير";
    bar.classList.add("on");
  });
}
(function () {
  var cur = localStorage.getItem("adr_last");
  if (cur) adrStatus(cur);
  setInterval(function () {
    var k = localStorage.getItem("adr_last");
    if (k && k !== cur) { cur = k; adrStatus(k); }
  }, 500);
})();
(function () {
  var old = document.querySelector(".statusbar");
  if (old) old.remove();
})();
function adrStatus(key) {
  var prev = document.querySelector(".statusbar");
  if (prev) prev.remove();
  var bar = document.createElement("div");
  bar.className = "statusbar";
  document.body.appendChild(bar);
  DB.ref("orders/" + key).on("value", function (snap) {
    var o = snap.val();
    if (!o) { bar.remove(); return; }
    if (o.status === "done") bar.textContent = "أوردرك تم وهيجيلك حالاً";
    else if (o.status === "cancel") bar.textContent = "الأوردر اتلغى، كلّم الباريستا";
    else bar.textContent = "أوردرك قيد التحضير";
    bar.classList.add("on");
  });
}
(function () {
  var cur = localStorage.getItem("adr_last");
  setInterval(function () {
    var k = localStorage.getItem("adr_last");
    if (k && k !== cur) { cur = k; adrStatus(k); }
  }, 400);
})();
function adrStatus(key) {
  var prev = document.querySelector(".statusbar");
  if (prev) prev.remove();
  var bar = document.createElement("div");
  bar.className = "statusbar";
  var txt = document.createElement("span");
  bar.appendChild(txt);
  var x = document.createElement("span");
  x.className = "xbtn";
  x.textContent = "✕";
  x.onclick = function () {
    bar.classList.remove("on");
    setTimeout(function () { bar.remove(); }, 350);
  };
  bar.appendChild(x);
  document.body.appendChild(bar);
  DB.ref("orders/" + key).on("value", function (snap) {
    var o = snap.val();
    if (!o) { bar.remove(); return; }
    if (o.status === "done") txt.textContent = "أوردرك تم وهيجيلك حالاً";
    else if (o.status === "cancel") txt.textContent = "الأوردر اتلغى، كلّم الباريستا";
    else txt.textContent = "أوردرك قيد التحضير";
    bar.classList.add("on");
  });
}