/* ===== Settings ===== */
var PHONE = "918369412425";            // WhatsApp number (country code + number, no +)
var STEP = 0.5;                        // kg step in cart

/* ===== Menu data. Product photos: put images/products/<id>.jpg ===== */
var CATS = [
  { id: "all",     name: "All",              g: ["#8a3fb0", "#c0397a"] },
  { id: "ladoo",   name: "Ladoos",           g: ["#d9822b", "#a8480f"] },
  { id: "wellness",name: "Wellness ladoos",  g: ["#6b8e23", "#3d5a14"] },
  { id: "festive", name: "Mithai & festive",g: ["#e0562f", "#a82a14"] },
  { id: "snacks",  name: "Snacks",           g: ["#c9892b", "#7d4a0e"] }
];
var P = [
  { id: "rava-ladoo",        n: "Rava ladoo",            p: 620,  c: "ladoo" },
  { id: "besan-ladoo",       n: "Besan ladoo",           p: 850,  c: "ladoo", pop: 1 },
  { id: "moogdal-ladoo",     n: "Moogdal ladoo",         p: 850,  c: "ladoo" },
  { id: "raagi-ladoo",       n: "Raagi ladoo",           p: 850,  c: "ladoo" },
  { id: "green-moong-ladoo", n: "Green moong ladoo",     p: 850,  c: "ladoo" },
  { id: "methi-ladoo",       n: "Methi ladoo",           p: 1150, c: "wellness" },
  { id: "dink-ladoo",        n: "Dink ladoo",            p: 1300, c: "wellness" },
  { id: "dryfruit-ladoo",    n: "Dryfruit ladoo",        p: 1600, c: "wellness" },
  { id: "sweet-shankarpali", n: "Sweet Shankarpali",     p: 850,  c: "festive" },
  { id: "ghee-mysore-pak",   n: "Ghee Mysore Pak",       p: 1000, c: "festive", pop: 1 },
  { id: "rava-karanji",      n: "Rava Karanji",          p: 800,  c: "festive" },
  { id: "besan-karanji",     n: "Besan Karanji",         p: 820,  c: "festive" },
  { id: "shev",              n: "Shev",                  p: 550,  c: "snacks" },
  { id: "pohe-chivda",       n: "Pohe chivda",           p: 550,  c: "snacks" },
  { id: "maka-chivda",       n: "Maka Chivda",           p: 550,  c: "snacks" },
  { id: "laxminarayan-chivda",n: "Laxminarayan Chivda",  p: 580,  c: "snacks" },
  { id: "peri-peri-shankarpali",n: "Peri peri shankarpali",p: 550, c: "snacks" },
  { id: "chakli",            n: "Chakli",                p: 720,  c: "snacks" }
];
var REVIEWS = [
  ["mr", "मराठी",   "रवा लाडू आणि चकली अगदी घरच्यासारखी चव! दिवाळीसाठी पुन्हा ऑर्डर करणार."],
  ["mr", "मराठी",   "करंजी खुसखुशीत आणि सारण भरपूर. घरच्या फराळाची आठवण झाली."],
  ["hi", "हिंदी",   "बेसन लड्डू बहुत ताज़े और घी की खुशबू वाले थे। पैकिंग भी बढ़िया थी।"],
  ["hi", "हिंदी",   "पोहे का चिवड़ा हल्का और कुरकुरा था। पूरे परिवार को पसंद आया।"],
  ["en", "English", "The besan ladoo was soft and full of ghee aroma, and the chivda stayed crisp till the last bite."],
  ["en", "English", "Ordered for festive gifting and everyone asked where it came from. Will order again!"]
];

/* ===== Helpers ===== */
var $ = function (id) { return document.getElementById(id); };
var byId = {}; P.forEach(function (x) { byId[x.id] = x; });
var catOf = {}; CATS.forEach(function (x) { catOf[x.id] = x; });
var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
var kg = function (q) { return (q % 1 ? q.toFixed(1) : q) + " kg"; };
var wa = function (m) { return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(m); };
var state = { cat: "all", q: "", sort: "feat" }, cart = {};
try { cart = JSON.parse(localStorage.getItem("tt_cart") || "{}") || {}; } catch (e) { cart = {}; }
Object.keys(cart).forEach(function (k) { if (!byId[k] || !(cart[k] > 0)) delete cart[k]; });
function save() { try { localStorage.setItem("tt_cart", JSON.stringify(cart)); } catch (e) {} }
function toast(t) { var e = $("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("on"); }, 1800); }
function photo(x, cls) {
  var g = catOf[x.c].g;
  return '<div class="ph ' + (cls || "") + '" style="--g1:' + g[0] + ';--g2:' + g[1] + '"><i>' + x.n.charAt(0) + '</i><img src="images/products/' + x.id + '.jpg" alt="' + (cls ? "" : x.n) + '" loading="lazy"></div>';
}
/* hide a photo if the file is not uploaded yet, so the coloured placeholder shows */
document.addEventListener("error", function (e) { if (e.target.tagName === "IMG" && e.target.closest(".ph,.hero-img,.tile")) e.target.style.display = "none"; }, true);

/* ===== Category nav + tiles ===== */
function renderCats() {
  $("catNav").innerHTML = CATS.map(function (c) { return '<button type="button" data-c="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '">' + c.name + "</button>"; }).join("");
  $("tiles").innerHTML = CATS.slice(1).map(function (c) {
    var n = P.filter(function (x) { return x.c === c.id; }).length;
    return '<button class="tile" type="button" data-c="' + c.id + '"><div class="bg" style="background:linear-gradient(135deg,' + c.g[0] + ',' + c.g[1] + ')"></div><img src="images/categories/' + c.id + '.jpg" alt=""><span>' + c.name + "<small>" + n + " items</small></span></button>";
  }).join("");
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-c]"); if (!b) return;
  state.cat = b.dataset.c; renderCats(); renderGrid();
  if (b.classList.contains("tile")) $("shop").scrollIntoView();
});

/* ===== Product grid ===== */
function renderGrid() {
  var q = state.q.toLowerCase(), list = P.filter(function (x) {
    return (state.cat === "all" || x.c === state.cat) && (!q || x.n.toLowerCase().indexOf(q) > -1);
  });
  if (state.sort === "plow") list.sort(function (a, b) { return a.p - b.p; });
  if (state.sort === "phigh") list.sort(function (a, b) { return b.p - a.p; });
  if (state.sort === "az") list.sort(function (a, b) { return a.n.localeCompare(b.n); });
  $("shopTitle").textContent = state.cat === "all" ? "All sweets & snacks" : catOf[state.cat].name;
  $("resCount").textContent = list.length + (list.length === 1 ? " item" : " items");
  $("empty").hidden = list.length > 0;
  $("grid").innerHTML = list.map(function (x) {
    return '<article class="card">' + (x.pop ? '<span class="badge">Popular</span>' : "") + photo(x) +
      '<div class="cb"><h3>' + x.n + '</h3><div class="price">' + inr(x.p) + "<small> / kg</small></div>" +
      '<div class="buy"><select aria-label="Weight for ' + x.n + '" id="w-' + x.id + '"><option value="0.5">0.5 kg</option><option value="1" selected>1 kg</option><option value="2">2 kg</option><option value="3">3 kg</option></select>' +
      '<button type="button" data-add="' + x.id + '">Add to cart</button></div></div></article>';
  }).join("");
}
$("grid").addEventListener("click", function (e) {
  var b = e.target.closest("[data-add]"); if (!b) return;
  var id = b.dataset.add, w = parseFloat($("w-" + id).value);
  cart[id] = (cart[id] || 0) + w; save(); renderCart(); toast(byId[id].n + " added to cart");
});
$("sort").onchange = function () { state.sort = this.value; renderGrid(); };
$("searchForm").onsubmit = function (e) { e.preventDefault(); $("shop").scrollIntoView(); };
$("q").oninput = function () { state.q = this.value.trim(); renderGrid(); };

/* ===== Cart ===== */
function totals() {
  var t = 0, L = [];
  Object.keys(cart).forEach(function (id) { var x = byId[id], q = cart[id]; t += x.p * q; L.push([x.n, q, x.p * q, id]); });
  return { t: t, L: L };
}
function renderCart() {
  var T = totals(), n = T.L.length;
  $("cartCount").textContent = n; $("cartCount").hidden = !n;
  $("cartTotal").textContent = inr(T.t); $("checkout").disabled = !n;
  $("cartBody").innerHTML = n ? T.L.map(function (r) {
    var x = byId[r[3]];
    return '<div class="ci">' + photo(x, "mini") + '<div><b>' + x.n + "</b><small>" + inr(x.p) + " / kg</small>" +
      '<button class="rm" type="button" data-rm="' + x.id + '">Remove</button></div>' +
      '<div><div class="qty"><button type="button" aria-label="Less" data-d="-1" data-id="' + x.id + '">−</button><output>' + kg(r[1]) + '</output><button type="button" aria-label="More" data-d="1" data-id="' + x.id + '">+</button></div><div class="price" style="text-align:right;margin-top:4px">' + inr(r[2]) + "</div></div></div>";
  }).join("") : '<p class="cempty">Your cart is empty.<br>Add some sweets and snacks!</p>';
}
$("cartBody").addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.rm) delete cart[b.dataset.rm];
  else if (b.dataset.id) { var id = b.dataset.id, q = Math.round((cart[id] + STEP * +b.dataset.d) * 2) / 2; if (q <= 0) delete cart[id]; else cart[id] = q; }
  save(); renderCart();
});
function openCart() { $("drawer").classList.add("open"); $("drawer").setAttribute("aria-hidden", "false"); $("scrim").hidden = false; $("closeCart").focus(); }
function closeCart() { $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden", "true"); $("scrim").hidden = true; }
$("openCart").onclick = openCart; $("closeCart").onclick = closeCart; $("scrim").onclick = closeCart;
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });

/* ===== Checkout form -> WhatsApp ===== */
var dlg = $("dlg");
$("checkout").onclick = function () {
  var T = totals(); if (!T.L.length) return;
  $("sum2").innerHTML = T.L.map(function (x) { return "<div><span>" + x[0] + " × " + kg(x[1]) + "</span><span>" + inr(x[2]) + "</span></div>"; }).join("") +
    '<div class="tt"><span>Estimated total</span><span>' + inr(T.t) + "</span></div>";
  $("wl").hidden = true; closeCart(); dlg.showModal();
};
$("cx").onclick = function () { dlg.close(); };
dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
var d = new Date(); $("dd").min = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
$("of").onsubmit = function (e) {
  e.preventDefault();
  var f = e.target, T = totals(), v = function (n) { return f.elements[n].value.trim() || "-"; };
  var m = "*New Order – Taste Tales by Reshma*\n\n*Items*\n" +
    T.L.map(function (x) { return "• " + x[0] + " – " + kg(x[1]) + " (" + inr(x[2]) + ")"; }).join("\n") +
    "\n\n*Estimated total:* " + inr(T.t) + " (delivery charges extra)\n\n*Customer details*\nName: " + v("name") + "\nMobile: " + v("mob") +
    "\nAddress: " + v("a1") + ", " + v("a2") + "\nCity: " + v("city") + " – " + v("pin") + "\nState: " + v("state") +
    "\nLandmark: " + v("lm") + "\nNeeded by: " + v("dt") + "\nNotes: " + v("nt");
  var a = $("wl"); a.href = wa(m); a.hidden = false; a.click();
};

/* ===== Reviews, footer links ===== */
$("rev").innerHTML = REVIEWS.map(function (r) {
  return '<div class="rc" lang="' + r[0] + '"><span class="sm">Sample</span><span class="st5" aria-label="5 stars">★★★★★</span><span class="lg">' + r[1] + "</span><p>“" + r[2] + '”</p><div class="by2">— Customer name</div></div>';
}).join("");
$("wr").href = wa("Hi Reshma, here is my review of Taste Tales: ");
$("fw").href = wa("Hi Reshma, I'd like to place an order from your Taste Tales menu.");
$("yr").textContent = new Date().getFullYear();

renderCats(); renderGrid(); renderCart();
