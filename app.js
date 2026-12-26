const $ = s => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = () => { try { localStorage.setItem("bh2", JSON.stringify(S)); } catch {} };
const S = load("bh2", { products: DEMO, cart: {}, orders: [], shop: "", wish: [], mute: false });
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rs = n => "₹" + n.toLocaleString("en-IN");
const find = id => S.products.find(p => p.id == id);
const cats = () => ["All", ...new Set(S.products.map(p => p.cat))];
const F = { cat: "All", sort: "pop", max: "", rate: "0" };
const TABS = [["home","Home","M3 11l9-8 9 8v10h-6v-6H9v6H3z"],["shop","Categories","M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],["cart","Cart","M3 4h3l2 12h10l3-9H7M9 20h.01M17 20h.01"],["orders","Orders","M5 7l7-4 7 4v10l-7 4-7-4zM5 7l7 4 7-4M12 11v10"],["profile","Profile","M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0"]];
let tab = "home", editing = null;

$("#nav").innerHTML += TABS.map(([id, t, d]) => `<button data-a="tab" data-id="${id}"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>${t}</button>`).join("");

const price = p => `<div class="price">${rs(p.price)}<s>${rs(p.mrp)}</s><em>${Math.max(0, Math.round(100 - p.price / p.mrp * 100))}% off</em></div>`;
const off = p => Math.max(0, Math.round(100 - p.price / p.mrp * 100));
const card = (p, i) => `<div class="card" data-a="open" data-id="${p.id}" tabindex="0" style="animation-delay:${Math.min(i, 7) * 40}ms">
<div class="pic"><img src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy">${off(p) >= 35 ? `<span class="tag">-${off(p)}%</span>` : ""}<button class="heart ${S.wish.includes(p.id) ? "on" : ""}" data-a="wish" data-id="${p.id}" aria-label="Wishlist">♥</button><span class="quick">Quick view</span></div>
<small>${esc(p.shop)}</small><div class="name">${esc(p.name)}</div>${price(p)}<div class="row foot"><small>★ ${p.rating || "New"} · ${p.stock ? "In stock" : "Sold out"}</small><button class="plus" data-a="add" data-id="${p.id}" aria-label="Add to cart">+</button></div></div>`;
const grid = list => list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="box">No products match. Try another filter.</div>`;
const chips = (action, on) => `<i></i>` + cats().map(c => `<button data-a="${action}" data-id="${esc(c)}" class="${c === on ? "on" : ""}">${esc(c)}</button>`).join("");
const slide = el => { const b = el.querySelector(".on"), i = el.querySelector("i"); if (!b) return void (i.style.width = 0); i.style.width = b.offsetWidth + "px"; i.style.transform = `translateX(${b.offsetLeft}px)`; };

function filtered() {
  const l = S.products.filter(p => (F.cat === "All" || p.cat === F.cat) && (!F.max || p.price <= F.max) && p.rating >= F.rate);
  return l.sort((a, b) => F.sort === "low" ? a.price - b.price : F.sort === "new" ? b.id - a.id : b.rating - a.rating);
}
const opts = (key, list) => `<select data-f="${key}" aria-label="${key}">${list.map(([v, t]) => `<option value="${v}" ${F[key] == v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
const total = () => Object.entries(S.cart).reduce((t, [id, q]) => t + (find(id)?.price || 0) * q, 0);
const STATUS = ["Placed", "Packed", "Shipped", "Delivered"];
const input = (n, label, extra = "", val = "") => `<label>${label}<input name="${n}" required ${extra} value="${esc(val)}"></label>`;

const VIEWS = {
  home: () => {
    const first = c => S.products.find(p => p.cat === c);
    const sec = (t, l) => `<div class="row head"><h2>${t}</h2><button data-a="gocat" data-id="All">View all</button></div>${grid(l)}`;
    return `<div class="hero-wrap"><aside><b>Browse categories</b>${cats().slice(1).map(c => `<button data-a="gocat" data-id="${esc(c)}">${esc(c)}<span>›</span></button>`).join("")}</aside>
    <div class="banner"><div><small>Welcome to BazaarHub</small><h1>Discover. Shop. Enjoy.</h1><p>Good products from independent sellers, delivered to your door.</p><button class="btn" data-a="gocat" data-id="All">Shop now</button></div><img src="${DEMO[0].imgs[0]}" alt=""></div></div>
    <div class="trust">${[["Cash on Delivery","Pay when it arrives"],["Easy returns","7-day policy (demo)"],["Order tracking","No account needed"],["Independent sellers","Shop small businesses"]].map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>
    <h2>Shop by category</h2><div class="cats">${cats().slice(1).map(c => `<button data-a="gocat" data-id="${esc(c)}"><img src="${first(c).imgs[0]}" alt="">${esc(c)}</button>`).join("")}</div>
    ${sec("Best sellers", S.products.filter(p => p.rating >= 4.6).slice(0, 8))}${sec("Deals for you", S.products.filter(p => off(p) >= 35))}${sec("All products", S.products)}`;
  },
  wish: () => `<h2>Wishlist</h2>${grid(S.products.filter(p => S.wish.includes(p.id)))}`,
  shop: () => `<h2>Categories</h2><div class="chips" id="cchips">${chips("cat", F.cat)}</div><div class="filters">
    ${opts("sort", [["pop","Popular"],["low","Price: low"],["new","Newest"]])}${opts("max", [["","Any price"],[500,"Under ₹500"],[1000,"Under ₹1,000"],[2000,"Under ₹2,000"]])}${opts("rate", [[0,"Any rating"],[4,"4★ and up"]])}</div><div id="list">${grid(filtered())}</div>`,
  cart: () => {
    const items = Object.entries(S.cart).filter(([id]) => find(id));
    if (!items.length) return `<h2>Your cart</h2><div class="box">Your cart is empty.<br><button class="btn" data-a="tab" data-id="shop">Browse products</button></div>`;
    return `<h2>Your cart</h2>` + items.map(([id, q]) => `<div class="box row"><div><b>${esc(find(id).name)}</b><br>${rs(find(id).price)}</div><div><button class="btn dark" data-a="qty" data-id="${id}" data-d="-1" aria-label="Less">−</button> ${q} <button class="btn dark" data-a="qty" data-id="${id}" data-d="1" aria-label="More">+</button></div></div>`).join("") +
      `<form class="box" id="checkout"><h2>Delivery details · ${rs(total())}</h2>${input("name","Name")}${input("phone","Phone (10 digits)",'inputmode="numeric" pattern="[0-9]{10}"')}${input("address","Address")}<button class="btn">Place order (Cash on Delivery)</button></form>`;
  },
  orders: () => `<h2>Track order</h2><form class="box" id="track">${input("ref","Order reference")}${input("phone","Phone number")}<button class="btn">Track</button><div id="found"></div></form>`,
  profile: () => S.shop ? dashboard() : `<h2>Account</h2><div class="box">You can shop and order without signing in.<br><button class="btn" data-a="sell">Become a seller</button></div>`
};

function dashboard() {
  const mine = S.products.filter(p => p.shop === S.shop), e = find(editing) || {};
  const sales = S.orders.flatMap(o => o.items).filter(i => i.shop === S.shop);
  return `<h2>${esc(S.shop)}</h2><div class="box row"><span><b data-count="${mine.length}">0</b> products</span><span><b data-count="${sales.length}">0</b> order items</span><span><b>${rs(sales.reduce((t, i) => t + i.price * i.q, 0))}</b> sales</span></div>
  <form class="box" id="product"><h2>${e.id ? "Edit" : "Add"} product</h2>${input("name","Product name","",e.name)}${input("cat","Category","",e.cat)}${input("price","Selling price",'type="number" min="1"',e.price)}${input("mrp","Original price",'type="number" min="1"',e.mrp)}${input("stock","Quantity",'type="number" min="0"',e.stock)}${input("desc","Description","",e.desc)}<button class="btn">${e.id ? "Save changes" : "Add product"}</button></form>
  ${mine.map(p => `<div class="box row"><b>${esc(p.name)}</b><span><button class="btn dark" data-a="edit" data-id="${p.id}">Edit</button> <button class="btn dark" data-a="del" data-id="${p.id}">Delete</button></span></div>`).join("")}
  <h2>Orders received</h2>${S.orders.map(o => o.items.map((i, n) => i.shop !== S.shop ? "" : `<div class="box">${o.ref}: ${esc(i.name)} × ${i.q}<br>${esc(o.name)}, ${esc(o.phone)}, ${esc(o.address)}<select data-o="${o.ref}" data-n="${n}" aria-label="Status">${STATUS.map(s => `<option ${s === i.status ? "selected" : ""}>${s}</option>`).join("")}</select></div>`).join("")).join("") || '<div class="box">No orders yet.</div>'}
  <button class="btn dark" data-a="logout">Close seller view</button>`;
}

function render(animate = true) {
  const v = $("#view");
  v.innerHTML = VIEWS[tab]();
  if (animate) { v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); }
  const n = TABS.findIndex(t => t[0] === tab);
  $("#ind").style.transform = `translateX(${n * 100}%)`;
  document.querySelectorAll("#nav button").forEach((b, i) => b.classList.toggle("on", i === n));
  if (tab === "shop") slide($("#cchips"));
  $("#ind").style.opacity = n < 0 ? 0 : 1;
  $("#topnav").innerHTML = `<i></i>` + [["home","","Discover"], ...cats().slice(1).map(c => ["shop",c,c]), ["orders","","Track order"]].map(([t,c,l]) => `<button data-a="${c ? "gocat" : "tab"}" data-id="${esc(c || t)}" class="${tab === t && (!c || F.cat === c) ? "on" : ""}">${esc(l)}</button>`).join("");
  if ($("#topnav").offsetWidth) slide($("#topnav"));
  v.querySelectorAll("[data-count]").forEach(el => { let k = 0; const step = () => { el.textContent = k; if (k++ < el.dataset.count) setTimeout(step, 40); }; step(); });
  badge();
}
function badge() {
  const n = Object.values(S.cart).reduce((a, c) => a + c, 0);
  document.querySelectorAll('[data-id="cart"]').forEach(b => {
    const old = b.querySelector(".badge");
    if (old && old.textContent == n) return;
    old?.remove();
    if (n) b.insertAdjacentHTML("beforeend", `<span class="badge">${n}</span>`);
  });
}
/* sound effects, generated in the browser (no audio files) */
let ac;
function sfx(type) {
  if (S.mute) return;
  try {
    ac ||= new AudioContext(); ac.resume();
    const notes = { tap: [520], add: [660, 990], open: [380, 570], close: [520, 340], ok: [523, 659, 784], error: [220, 180] }[type];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .07;
      o.frequency.value = f; g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + .11);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .12);
    });
  } catch {}
}
function go(id) {
  const at = t => TABS.findIndex(x => x[0] === t);
  $("#view").style.setProperty("--dx", at(id) > at(tab) ? "24px" : at(id) < at(tab) ? "-24px" : "0px");
  tab = id; scrollTo({ top: 0, behavior: "instant" }); closeSheet(); render(); sfx("tap");
}
function toast(msg) {
  const t = $("#toast"); t.textContent = "✓ " + msg; t.classList.add("open");
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove("open"), 2500);
}
function add(id, from) {
  const p = find(id);
  if ((S.cart[id] || 0) >= p.stock) return sfx("error"), toast("No more stock");
  S.cart[id] = (S.cart[id] || 0) + 1; save(); toast("Added to cart"); sfx("add");
  const a = from.getBoundingClientRect(), b = [...document.querySelectorAll('[data-id="cart"]')].find(e => e.offsetWidth).getBoundingClientRect();
  const img = new Image(); img.src = p.imgs[0]; img.className = "fly"; img.style.left = a.x + "px"; img.style.top = a.y + "px";
  document.body.append(img);
  const x = b.x - a.x, y = b.y - a.y;
  img.animate([{ transform: "none" }, { transform: `translate(${x / 2}px,${y / 2 - 100}px) scale(.8)` }, { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: .4 }], { duration: 600, easing: "cubic-bezier(.32,.72,0,1)" }).onfinish = () => { img.remove(); tab === "cart" ? render(false) : badge(); };
}

/* Reference animation: search pill morphs into the search panel */
const palette = $("#palette");
const fromPill = () => { const a = $("#searchPill").getBoundingClientRect(), b = palette.getBoundingClientRect(); return `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width},${a.height / b.height})`; };
const motion = () => matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 340;
let qcat = "All", isOpen = false;
function results() {
  const q = $("#q").value.trim().toLowerCase();
  const l = S.products.filter(p => (qcat === "All" || p.cat === qcat) && (p.name + p.shop + p.cat).toLowerCase().includes(q));
  $("#results").innerHTML = l.map(p => `<button class="hit" data-a="open" data-id="${p.id}"><img src="${p.imgs[0]}" alt=""><span><b>${esc(p.name)}</b><br><small>${esc(p.shop)} · ${rs(p.price)}</small></span></button>`).join("") || "<p>No products found. Try another word.</p>";
}
function openSearch() {
  if (isOpen) return; isOpen = true;
  palette.getAnimations().forEach(a => a.cancel());
  palette.style.visibility = "visible"; $("#dim").classList.add("open");
  $("#qchips").innerHTML = chips("qcat", qcat); slide($("#qchips")); results();
  const o = { duration: motion(), easing: "cubic-bezier(.32,.72,0,1)" };
  palette.animate([{ transform: fromPill(), opacity: .3 }, { transform: "none", opacity: 1 }], o);
  palette.firstElementChild.animate([{ opacity: 0 }, { opacity: 0, offset: .2 }, { opacity: 1 }], o);
  $("#q").focus({ preventScroll: true }); sfx("open");
}
function closeSearch() {
  if (!isOpen) return; isOpen = false; sfx("close"); $("#q").blur();
  const a = palette.animate([{ transform: "none", opacity: 1 }, { transform: fromPill(), opacity: 0 }], { duration: motion() * .8, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
  a.onfinish = () => { palette.style.visibility = "hidden"; a.cancel(); };
  $("#dim").classList.remove("open");
}

function showSheet(html) {
  closeSearch(); $("#sheetBody").innerHTML = html; $("#sheet").scrollTop = 0;
  $("#sheet").classList.add("open"); $("#dim").classList.add("open"); sfx("open");
}
function openSheet(id) {
  const p = find(id);
  showSheet(`<button class="x" data-a="close" aria-label="Close">✕</button><div class="detail"><div class="gallery">${p.imgs.map(s => `<img src="${s}" alt="${esc(p.name)}" onerror="this.remove()">`).join("")}</div>
  <div><small>${esc(p.shop)} · ${esc(p.cat)}</small><h2>${esc(p.name)}</h2><small>★ ${p.rating || "New"}</small>${price(p)}<p>${esc(p.desc)}</p>
  <p class="pills"><span>${p.stock} in stock</span><span>7-day returns</span><span>Delivery in 3–5 days</span></p><p><small>${p.rating ? "Sample review: “Good value for the price.”" : "No reviews yet"}</small></p>
  <div class="actions"><button class="btn" data-a="add" data-id="${p.id}">Add to cart</button><button class="btn line" data-a="buy" data-id="${p.id}">Buy now</button></div></div></div>`);
}
const openSeller = () => S.shop ? go("profile") : showSheet(`<button class="x" data-a="close" aria-label="Close">✕</button><h2>Start selling on BazaarHub</h2><p><small>Set up your shop and reach more people.</small></p>
  <p class="note">Preview mode: Google sign-in will work after Firebase is connected.</p><button class="btn line wide" disabled>Continue with Google (coming soon)</button>
  <p class="pills"><span>Your storefront</span><span>Product catalogue</span><span>Order management</span><span>Sales overview</span></p>
  <form id="seller">${input("shop", "Demo shop name")}<button class="btn wide">Explore demo seller dashboard</button></form>`);
function closeSheet() { $("#sheet").classList.remove("open"); $("#dim").classList.remove("open"); }
const closeAll = () => { if ($("#sheet").classList.contains("open")) sfx("close"); closeSearch(); closeSheet(); };

document.addEventListener("click", ev => {
  if (ev.target.id === "dim") return closeAll();
  if (ev.target.closest("#searchPill")) return openSearch();
  const el = ev.target.closest("[data-a]"); if (!el) return;
  const { a, id, d } = el.dataset;
  if (a === "tab") go(id);
  if (a === "gocat") { F.cat = id; go("shop"); }
  if (a === "sell") openSeller();
  if (a === "mute") { S.mute = !S.mute; save(); el.classList.toggle("off", S.mute); sfx("tap"); }
  if (a === "wish") { const i = S.wish.indexOf(+id); i < 0 ? S.wish.push(+id) : S.wish.splice(i, 1); save(); sfx("tap"); el.classList.toggle("on"); if (tab === "wish") render(false); }
  if (["qty","cat","qcat","edit","del","logout"].includes(a)) sfx("tap");
  if (a === "open") openSheet(id);
  if (a === "close") closeAll();
  if (a === "add") add(id, el);
  if (a === "buy") { if (!S.cart[id]) S.cart[id] = 1; save(); closeSheet(); go("cart"); }
  if (a === "qty") { S.cart[id] = Math.min(S.cart[id] + +d, find(id).stock); if (S.cart[id] < 1) delete S.cart[id]; save(); render(false); }
  if (a === "cat") { F.cat = id; $("#cchips .on").classList.remove("on"); el.classList.add("on"); slide($("#cchips")); $("#list").innerHTML = grid(filtered()); }
  if (a === "qcat") { qcat = id; $("#qchips .on").classList.remove("on"); el.classList.add("on"); slide($("#qchips")); results(); }
  if (a === "edit") { editing = id; render(false); $("#product").scrollIntoView(); }
  if (a === "del" && find(id).shop === S.shop) { S.products = S.products.filter(p => p.id != id); delete S.cart[id]; editing = null; save(); render(false); toast("Product deleted"); }
  if (a === "logout") { S.shop = ""; editing = null; save(); render(); }
});
document.addEventListener("change", ev => {
  const { f, o, n } = ev.target.dataset;
  if (f) { F[f] = ev.target.value; $("#list").innerHTML = grid(filtered()); }
  if (o) { S.orders.find(x => x.ref === o).items[n].status = ev.target.value; save(); toast("Status updated"); }
});
document.addEventListener("submit", ev => {
  ev.preventDefault();
  const form = ev.target, v = Object.fromEntries(new FormData(form));
  for (const k in v) v[k] = v[k].trim();
  if (Object.values(v).some(x => !x)) return toast("Fill in every field");
  if (form.id === "checkout") {
    const ref = "BH" + Date.now().toString(36).toUpperCase();
    const items = Object.entries(S.cart).filter(([id]) => find(id)).map(([id, q]) => { const p = find(id); p.stock -= q; return { name: p.name, shop: p.shop, price: p.price, q, status: "Placed" }; });
    S.orders.push({ ref, ...v, items }); S.cart = {}; save(); render(); sfx("ok");
    $("#view").innerHTML = `<div class="box"><h2>Order placed</h2>Your reference is <b>${ref}</b>. Save it to track your order.</div>`;
  }
  if (form.id === "track") {
    const o = S.orders.find(x => x.ref === v.ref.toUpperCase() && x.phone === v.phone);
    $("#found").innerHTML = o ? o.items.map(i => `<p>${esc(i.name)} × ${i.q}: <b>${i.status}</b></p>`).join("") : "<p>No order found. Check the reference and phone number.</p>";
  }
  if (form.id === "seller") { S.shop = v.shop; save(); go("profile"); sfx("ok"); }
  if (form.id === "product") {
    const data = { ...v, price: +v.price, mrp: +v.mrp, stock: +v.stock };
    if (data.price > data.mrp) return toast("Selling price is above original price");
    const old = find(editing);
    if (old) Object.assign(old, data);
    else S.products.push({ id: Date.now(), shop: S.shop, rating: 0, imgs: [art("📦", "#e8ecf5")], ...data });
    editing = null; save(); render(false); toast(old ? "Changes saved" : "Product added");
  }
});

$("#q").addEventListener("input", results);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); if (e.key === "Enter" && e.target.matches(".card")) openSheet(e.target.dataset.id); });
addEventListener("scroll", () => $("#top").classList.toggle("scrolled", scrollY > 10), { passive: true });
let startY = null;
$("#sheet").addEventListener("touchstart", e => startY = $("#sheet").scrollTop ? null : e.touches[0].clientY, { passive: true });
$("#sheet").addEventListener("touchend", e => { if (startY !== null && e.changedTouches[0].clientY - startY > 90) closeSheet(); });
$("#mute").classList.toggle("off", S.mute);
render();
