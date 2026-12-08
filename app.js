const API = "http://127.0.0.1:8000";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rs = n => "Rs. " + Number(n).toLocaleString("en-IN", {maximumFractionDigits: 2});

let cart = {items: [], subtotal: 0, discount: 0, total: 0, coupon: null};
let state = {page: 1, category: "", categories: [], view: "shop"};
let t;

async function api(path, opts = {}) {
  const res = await fetch(API + path, {headers: {"Content-Type": "application/json"}, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map(e => (e.loc?.slice(-1)[0] || "") + ": " + e.msg).join(", ") : d || "Something went wrong");
  }
  return data;
}
function toast(msg, err) {
  const el = $("#toast"); el.textContent = msg; el.className = "toast on" + (err ? " err" : "");
  clearTimeout(t); t = setTimeout(() => el.className = "toast", 2600);
}
const fail = e => toast(e.message === "Failed to fetch" ? "Can't reach the server. Start the API on port 8000." : e.message, true);

const EMO = [["watermelon","🍉"],["pineapple","🍍"],["strawberry","🍓"],["blueberry","🫐"],["blackberry","🫐"],["berry","🫐"],["jamun","🫐"],["mulberry","🫐"],["prune","🫐"],["cherry","🍒"],["lychee","🍒"],["rambutan","🍒"],["peach","🍑"],["apricot","🍑"],["plum","🍑"],["pear","🍐"],["lemon","🍋"],["lime","🍋"],["coconut","🥥"],["kiwi","🥝"],["avocado","🥑"],["mango","🥭"],["papaya","🥭"],["banana","🍌"],["grape","🍇"],["orange","🍊"],["kinnow","🍊"],["mandarin","🍊"],["persimmon","🍊"],["melon","🍈"],["jackfruit","🍈"],["passion","🍈"],["dragon","🐉"],["pomegranate","🍎"],["apple","🍎"],["guava","🍏"],["amla","🍏"],["gooseberry","🍏"],["fig","🫒"],["dates","🌴"],["tamarind","🌰"],["star","⭐"]];
const emoji = n => (EMO.find(([k]) => n.toLowerCase().includes(k)) || [0, "🍏"])[1];
const COL = [["green","#D9F2BF"],["raw","#D9F2BF"],["black","#DDD5F5"],["watermelon","#FFD0DA"],["pineapple","#FFF0A6"],["strawberry","#FFCCD5"],["berry","#DCD6F7"],["jamun","#DCD6F7"],["prune","#DCD6F7"],["cherry","#FFC6D0"],["lychee","#FFD9DE"],["peach","#FFDAC8"],["apricot","#FFE0BF"],["plum","#E8D2F2"],["pear","#EAF5C9"],["lemon","#FFF6B3"],["lime","#FFF6B3"],["coconut","#EDE3D6"],["kiwi","#D9F2BF"],["avocado","#D6EBBB"],["mango","#FFE79A"],["papaya","#FFDDBA"],["banana","#FFF2A8"],["grape","#E6D8FA"],["orange","#FFDFB0"],["kinnow","#FFDFB0"],["mandarin","#FFDFB0"],["persimmon","#FFD9A8"],["melon","#FFF0C4"],["dragon","#FFCDE6"],["pomegranate","#FFC9D2"],["apple","#FFD6D6"],["guava","#DFF5CB"],["amla","#E2F3C6"],["fig","#EBD6E6"],["dates","#F0DDC2"]];
const tint = n => { const c = (COL.find(([k]) => n.toLowerCase().includes(k)) || [0, `hsl(${[...n].reduce((a, ch) => a + ch.charCodeAt(0), 0) * 7 % 360} 70% 92%)`])[1]; return `radial-gradient(circle at 30% 22%,#fff 0,${c} 62%)`; };
const RAIL = [["All","🍎",""],["Apples","🍎","apple"],["Mangoes","🥭","mango"],["Bananas","🍌","banana"],["Grapes","🍇","grape"],["Berries","🫐","berry"],["Citrus","🍊","orange"],["Melons","🍉","melon"],["Exotic","🐉","dragon"]];
function renderRail() {
  const cur = $("#q").value.trim().toLowerCase();
  $("#rail").innerHTML = RAIL.map(([l, e, k]) => `<button class="rb ${cur === k ? "on" : ""}" data-k="${k}"><span>${fruitSVG(RAILFRUIT[k])}</span>${l}</button>`).join("");
  document.querySelectorAll(".rb").forEach(b => b.onclick = () => { $("#q").value = b.dataset.k; state.page = 1; loadProducts(); });
}

/* ---------- navigation ---------- */
function go(v) {
  state.view = v;
  ["shop", "orders", "admin"].forEach(s => $("#" + s).hidden = s !== v);
  document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  if (v === "orders") loadOrders();
  if (v === "admin") loadAdmin();
  renderBottom();
}
document.querySelectorAll(".nav button").forEach(b => b.onclick = () => go(b.dataset.v));

/* ---------- products ---------- */
async function loadProducts() {
  $("#grid").innerHTML = '<div class="skel"></div>'.repeat(8);
  const [sort_by, order] = $("#sort").value.split("|");
  const p = new URLSearchParams({page: state.page, page_size: 100, sort_by, order});
  if ($("#q").value.trim()) p.set("search", $("#q").value.trim());
  if (state.category) p.set("category", state.category);
  if ($("#minp").value) p.set("min_price", $("#minp").value);
  if ($("#maxp").value) p.set("max_price", $("#maxp").value);
  if ($("#stock").checked) p.set("in_stock", "true");
  try {
    const d = await api("/products?" + p);
    window._raw = d.products; showList();
    renderRail();
    const q = $("#q").value.trim();
    $("#sec").textContent = (state.category || (q ? "Results" : "All fruits")) + (q ? ` for "${q}"` : "") + " · " + d.total_items + " items";
    $("#pager").innerHTML = d.total_pages > 1
      ? `<button ${d.page <= 1 ? "disabled" : ""} onclick="pg(-1)">‹ Prev</button><span>Page ${d.page} of ${d.total_pages}</span><button ${d.page >= d.total_pages ? "disabled" : ""} onclick="pg(1)">Next ›</button>` : "";
  } catch (e) {
    $("#grid").innerHTML = `<div class="empty" style="grid-column:1/-1">😴<b>Can't load products</b>${esc(e.message)}</div>`;
    fail(e);
  }
}
function pg(n) { state.page += n; loadProducts(); scrollTo({top: 0, behavior: "smooth"}); }

function qtyOf(id) { return (cart.items.find(i => String(i.product_id) === String(id)) || {}).quantity || 0; }
function control(p) {
  const q = qtyOf(p.id);
  if (p.stock < 1) return `<button class="add" disabled>Sold out</button>`;
  return q ? `<div class="step"><button onclick="setQty('${p.id}',${q - 1})" aria-label="Remove one">−</button><span>${q}</span><button onclick="setQty('${p.id}',${q + 1})" aria-label="Add one">+</button></div>`
           : `<button class="add" onclick="addItem('${p.id}')">ADD</button>`;
}
function renderGrid(list) {
  if (!list.length) { $("#grid").innerHTML = '<div class="empty" style="grid-column:1/-1">🥲<b>Nothing matched</b>Try a different search or clear the filters.</div>'; return; }
  const cats = new Set(state.categories); list.forEach(p => cats.add(p.category)); state.categories = [...cats];
  renderChips();
  $("#grid").innerHTML = list.map(p => `
    <article class="card"><button class="heart ${state.fav.has(String(p.id)) ? "on" : ""}" onclick="toggleFav('${p.id}')" aria-label="Save ${esc(p.name)}">♥</button>
      ${p.stock > 0 && p.stock <= 10 ? `<span class="tag low">Only ${p.stock} left</span>` : p.stock > 0 ? `<span class="tag">In stock</span>` : ""}
      <div class="img" role="button" tabindex="0" aria-label="View ${esc(p.name)}" onclick="quickView('${p.id}')" style="background:${tint(p.name)}">${fruitSVG(p.name)}${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" onerror="this.remove()">` : ""}</div>
      <h3>${esc(p.name)}</h3><div class="unit">${esc(p.unit)}</div>
      <div class="row"><span class="price">${rs(p.price)}</span>${control(p)}</div>
    </article>`).join("");
  window._list = list;
}
function renderChips() {
  $("#chips").innerHTML = ["", ...state.categories].map(c => `<button class="chip ${c === state.category ? "on" : ""}" data-c="${esc(c)}">${c || "All"}</button>`).join("");
  document.querySelectorAll(".chip").forEach(b => b.onclick = () => { state.category = b.dataset.c; state.page = 1; loadProducts(); });
}
let debounce;
$("#q").oninput = () => { clearTimeout(debounce); debounce = setTimeout(() => { state.page = 1; if (state.view !== "shop") go("shop"); loadProducts(); }, 300); };
["sort", "minp", "maxp", "stock"].forEach(id => $("#" + id).onchange = () => { state.page = 1; loadProducts(); });

function quickView(id) {
  const p = (window._list || []).find(x => String(x.id) === String(id)); if (!p) return;
  modal(`<div class="qv"><div class="img" style="background:${tint(p.name)}">${fruitSVG(p.name)}${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" onerror="this.remove()">` : ""}</div>
    <h2>${esc(p.name)}</h2><p>${esc(p.unit)} · ${esc(p.category)} · ${p.stock > 0 ? p.stock + " in stock" : "Sold out"}<br>${esc(p.description)}</p>
    <div class="pr">${rs(p.price)}</div>
    <button class="btn pink" style="width:100%;padding:14px" ${p.stock < 1 ? "disabled" : ""} onclick="addItem('${p.id}');closeModal()">Add to cart</button>
    <button class="btn ghost" style="width:100%;margin-top:8px" onclick="closeModal()">Close</button></div>`);
}
function timeline(st) {
  const steps = ["placed", "confirmed", "packed", "out_for_delivery", "delivered"], at = steps.indexOf(st);
  return `<div class="tl">${steps.map((x, i) => `<div class="${i <= at ? "d" : ""}">${x.replaceAll("_", " ")}</div>`).join("")}</div>`;
}

/* ---------- upgrades ---------- */
function showList() { let l = window._raw || []; if (state.favOnly) l = l.filter(p => state.fav.has(String(p.id))); renderGrid(l); }
function toggleFav(id) {
  id = String(id); state.fav.has(id) ? state.fav.delete(id) : state.fav.add(id);
  try { localStorage.setItem("fm_fav", JSON.stringify([...state.fav])); } catch (e) {}
  showList();
}
const SL = [
  {t: "Fresh fruits at your door in minutes", s: "Handpicked daily from local farms and delivered cold.", f: ["Mango", "Apple", "Grapes"], g: "linear-gradient(120deg,#2A0660,#5B21B6 70%,#7C3AED)", k: ""},
  {t: "Mango season is here", s: "Alphonso, Kesar and Banganapalli, sweet and ripe.", f: ["Alphonso Mango", "Kesar Mango", "Mango"], g: "linear-gradient(120deg,#B45309,#F59E0B)", k: "mango"},
  {t: "Berry good deals", s: "Use FRESH10 for 10% off your basket.", f: ["Strawberry", "Blueberry", "Cherry"], g: "linear-gradient(120deg,#9D174D,#E11D48)", k: "berry"},
  {t: "Go exotic", s: "Dragon fruit, kiwi, avocado and more.", f: ["Dragon Fruit", "Kiwi", "Avocado"], g: "linear-gradient(120deg,#065F46,#10B981)", k: "dragon"}
];
let slide = 0;
function renderHero() {
  const x = SL[slide], el = $("#hero");
  el.style.background = x.g;
  el.innerHTML = `<div class="hin"><h1>${x.t}</h1><p>${x.s}</p><button class="btn pink" style="margin-top:16px" onclick="heroGo(${slide})">Shop now</button></div><div class="hf">${x.f.map(n => fruitSVG(n)).join("")}</div>`;
  $("#dots").innerHTML = SL.map((_, i) => `<button class="${i === slide ? "on" : ""}" onclick="slide=${i};renderHero()" aria-label="Slide ${i + 1}"></button>`).join("");
}
function heroGo(i) { $("#q").value = SL[i].k; state.page = 1; loadProducts(); $("#rail").scrollIntoView({behavior: "smooth"}); }
function cartNudge() {
  const need = 300 - cart.subtotal;
  return `<div class="box nudge">${need > 0 ? `Add <b>${rs(need)}</b> more to unlock <b>WELCOME20</b>` : `You've unlocked <b>WELCOME20</b> for 20% off`}<div class="pb"><i style="width:${Math.min(100, cart.subtotal / 3)}%"></i></div></div>`;
}
function confetti() {
  const f = ["🎉", "🍓", "🥭", "🍇", "🍊", "✨"];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement("span"); s.className = "cf"; s.textContent = f[i % f.length];
    s.style.cssText = `left:${Math.random() * 100}vw;animation-delay:${Math.random() * .6}s;font-size:${18 + Math.random() * 18}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 3200);
  }
}
function filterAdmin(v) { document.querySelectorAll("#admin tbody tr").forEach(r => r.hidden = !r.textContent.toLowerCase().includes(v.toLowerCase())); }

/* ---------- cart ---------- */
async function loadCart() { try { cart = await api("/cart"); } catch (e) {} syncCart(); }
function syncCart() {
  const n = cart.items.reduce((a, i) => a + i.quantity, 0);
  $("#cc").textContent = n; renderBottom();
  const cb = $("#cartBtn"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
  if (window._raw && state.view === "shop") showList();
  renderCart();
}
function renderBottom() {
  const n = cart.items.reduce((a, i) => a + i.quantity, 0);
  $("#bottom").hidden = !n || state.view !== "shop";
  $("#bi").textContent = `${n} item${n > 1 ? "s" : ""} · ${rs(cart.total)}`;
}
async function addItem(id) {
  try { const d = await api("/cart/items", {method: "POST", body: {product_id: String(id), quantity: 1}}); cart = d.cart; syncCart(); } catch (e) { fail(e); }
}
async function setQty(id, q) {
  try {
    const d = q < 1 ? await api("/cart/items/" + id, {method: "DELETE"}) : await api("/cart/items/" + id, {method: "PUT", body: {quantity: q}});
    cart = d.cart; syncCart();
  } catch (e) { fail(e); }
}
function renderCart() {
  const body = $("#cartBody"), foot = $("#cartFoot");
  if (!cart.items.length) {
    body.innerHTML = '<div class="empty">🛒<b>Your cart is empty</b>Add something fresh to get started.</div>'; foot.innerHTML = ""; return;
  }
  body.innerHTML = `
    <div class="box">${cart.items.map(i => `
      <div class="item"><div class="ic" style="background:${tint(i.name)}">${fruitSVG(i.name)}</div>
        <div>${esc(i.name)}<small>${rs(i.price)} each</small></div>
        <div class="step"><button onclick="setQty('${i.product_id}',${i.quantity - 1})" aria-label="Remove one">−</button><span>${i.quantity}</span><button onclick="setQty('${i.product_id}',${i.quantity + 1})" aria-label="Add one">+</button></div>
        <b style="min-width:62px;text-align:right;font-size:13px">${rs(i.subtotal)}</b></div>`).join("")}</div>
    <div class="box">
      ${cart.coupon ? `<div style="display:flex;justify-content:space-between;align-items:center"><b>🏷️ ${esc(cart.coupon)} applied</b><button class="btn red sm" onclick="removeCoupon()">Remove</button></div>`
      : `<div class="cpn"><input id="cp" placeholder="Coupon code" style="text-transform:uppercase"><button onclick="applyCoupon()">Apply</button></div>
         <div class="hint">Try <b onclick="$('#cp').value='FRESH10'">FRESH10</b> or <b onclick="$('#cp').value='WELCOME20'">WELCOME20</b></div>`}
    </div>
    ${cartNudge()}
    <div class="box bill">
      <div><span>Item total</span><span>${rs(cart.subtotal)}</span></div>
      ${cart.discount ? `<div class="disc"><span>Coupon discount</span><span>− ${rs(cart.discount)}</span></div>` : ""}
      <div><span>Delivery</span><span style="color:var(--ok);font-weight:700">Free</span></div>
      <div class="tot"><span>To pay</span><span>${rs(cart.total)}</span></div>
    </div>
    <button class="btn ghost" onclick="clearCart()">Clear cart</button>`;
  foot.innerHTML = `<button class="btn pink" onclick="openCheckout()">Checkout · ${rs(cart.total)}</button>`;
}
async function applyCoupon() {
  const code = $("#cp").value.trim(); if (!code) return toast("Enter a coupon code", true);
  try { const d = await api("/cart/coupon", {method: "POST", body: {code}}); cart = d.cart; syncCart(); toast("Coupon applied"); } catch (e) { fail(e); }
}
async function removeCoupon() { try { const d = await api("/cart/coupon", {method: "DELETE"}); cart = d.cart; syncCart(); } catch (e) { fail(e); } }
async function clearCart() { try { await api("/cart", {method: "DELETE"}); await loadCart(); toast("Cart cleared"); } catch (e) { fail(e); } }
function drawer(open) { $("#drawer").classList.toggle("on", open); $("#scrim").classList.toggle("on", open); }
$("#cartBtn").onclick = $("#bv").onclick = () => drawer(true);
$("#closeCart").onclick = $("#scrim").onclick = () => drawer(false);

/* ---------- checkout ---------- */
function modal(html) { $("#mbox").innerHTML = html; $("#modal").classList.add("on"); }
function closeModal() { $("#modal").classList.remove("on"); }
$("#modal").onclick = e => { if (e.target.id === "modal") closeModal(); };
function openCheckout() {
  modal(`<h2>Delivery details</h2>
  <form class="f" onsubmit="placeOrder(event)">
    <div><label>Full name</label><input name="customer_name" required minlength="2" placeholder="Anita Rao"></div>
    <div><label>Phone</label><input name="phone" required minlength="10" maxlength="15" inputmode="tel" placeholder="9876543210"></div>
    <div><label>Delivery address</label><textarea name="delivery_address" required minlength="5" rows="3" placeholder="Flat, street, area, city"></textarea></div>
    <div class="box bill" style="background:var(--bg)"><div class="tot" style="border:0;margin:0;padding:0"><span>To pay</span><span>${rs(cart.total)}</span></div></div>
    <button class="btn pink" style="padding:14px">Place order</button>
    <button type="button" class="btn ghost" onclick="closeModal()">Back</button>
  </form>`);
}
async function placeOrder(e) {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    const d = await api("/orders/checkout", {method: "POST", body});
    drawer(false); await loadCart(); loadProducts();
    modal(`<div class="ok"><div class="big">🎉</div><h2>Order placed</h2>
      <p class="hint" style="font-size:14px;margin:6px 0 16px">Order ${esc(d.order.order_id.slice(0, 8))} · ${rs(d.order.total)}<br>Arriving in about 10 minutes.</p>
      <button class="btn" onclick="closeModal();go('orders')">Track order</button></div>`);
    confetti();
  } catch (err) { fail(err); }
}

/* ---------- orders ---------- */
const STATUS = ["placed", "confirmed", "packed", "out_for_delivery", "delivered", "cancelled"];
async function loadOrders() {
  const el = $("#orders"); el.innerHTML = '<div class="skel"></div>';
  try {
    const list = (await api("/orders")).reverse();
    el.innerHTML = `<h2 style="margin-bottom:14px">Your orders</h2>` + (list.length ? list.map(o => `
      <div class="box ord">
        <div class="top"><div><b>Order ${esc(o.order_id.slice(0, 8))}</b><div class="hint">${new Date(o.created_at).toLocaleString()}</div></div>
          <span class="st ${o.status}">${o.status.replaceAll("_", " ")}</span></div>
        ${o.status === "cancelled" ? "" : timeline(o.status)}<div class="hint" style="margin:10px 0">${o.items.map(i => `${esc(i.name)} × ${i.quantity}`).join(", ")}</div>
        <div class="hint">${esc(o.customer_name)} · ${esc(o.phone)} · ${esc(o.delivery_address)}</div>
        <div class="top" style="margin-top:12px"><b>${rs(o.total)}${o.discount ? ` <small style="color:var(--ok)">(saved ${rs(o.discount)})</small>` : ""}</b>
          <select style="width:auto;padding:6px 10px;font-size:12px" onchange="setStatus('${o.order_id}',this.value)" aria-label="Update status">
            ${STATUS.map(s => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s.replaceAll("_", " ")}</option>`).join("")}</select></div>
      </div>`).join("") : '<div class="empty">📦<b>No orders yet</b>Your orders will show up here.</div>');
  } catch (e) { el.innerHTML = ""; fail(e); }
}
async function setStatus(id, status) { try { await api(`/orders/${id}/status?status=${status}`, {method: "PATCH"}); toast("Status updated"); loadOrders(); } catch (e) { fail(e); } }

/* ---------- admin ---------- */
async function loadAdmin() {
  const el = $("#admin"); el.innerHTML = '<div class="skel"></div>';
  try {
    const d = await api("/products?page_size=100&sort_by=name");
    window._admin = d.products;
    el.innerHTML = `<div class="stats">${[["Products", d.total_items], ["Low stock", d.products.filter(p => p.stock > 0 && p.stock <= 10).length], ["Out of stock", d.products.filter(p => !p.stock).length], ["Inventory value", rs(d.products.reduce((a, p) => a + p.price * p.stock, 0))]].map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><h2>Products (${d.total_items})</h2><button class="btn" onclick="productForm()">+ Add product</button></div>
    <input placeholder="Filter products" oninput="filterAdmin(this.value)" style="margin-bottom:12px;max-width:320px" aria-label="Filter products"><div class="tw"><table><thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Unit</th><th></th></tr></thead><tbody>
    ${d.products.map(p => `<tr><td><b>${emoji(p.name)} ${esc(p.name)}</b></td><td>${esc(p.category)}</td><td>${rs(p.price)}</td><td><span class="${p.stock <= 10 ? "low" : ""}">${p.stock}</span></td><td>${esc(p.unit)}</td>
      <td style="white-space:nowrap"><button class="btn ghost sm" onclick="productForm('${p.id}')">Edit</button> <button class="btn red sm" onclick="delProduct('${p.id}','${esc(p.name)}')">Delete</button></td></tr>`).join("")}
    </tbody></table></div>${d.total_pages > 1 ? '<p class="hint">Showing the first 100 products.</p>' : ""}`;
  } catch (e) { el.innerHTML = ""; fail(e); }
}
function productForm(id) {
  const p = id ? window._admin.find(x => String(x.id) === String(id)) : {name: "", category: "Fruits", price: "", stock: "", unit: "1 kg", description: "", image_url: ""};
  modal(`<h2>${id ? "Edit product" : "Add product"}</h2>
  <form class="f" onsubmit="saveProduct(event,'${id || ""}')">
    <div><label>Name</label><input name="name" required minlength="2" maxlength="80" value="${esc(p.name)}"></div>
    <div class="two"><div><label>Price (Rs.)</label><input name="price" type="number" step="0.01" min="0.01" required value="${esc(p.price)}"></div>
    <div><label>Stock</label><input name="stock" type="number" min="0" required value="${esc(p.stock)}"></div></div>
    <div class="two"><div><label>Category</label><input name="category" required minlength="2" value="${esc(p.category)}"></div>
    <div><label>Unit</label><input name="unit" required value="${esc(p.unit)}"></div></div>
    <div><label>Description</label><textarea name="description" rows="2">${esc(p.description)}</textarea></div>
    <div><label>Image URL (optional)</label><input name="image_url" type="url" value="${esc(p.image_url)}"></div>
    <button class="btn pink" style="padding:14px">${id ? "Save changes" : "Add product"}</button>
    <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
  </form>`);
}
async function saveProduct(e, id) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const body = {...f, price: parseFloat(f.price), stock: parseInt(f.stock, 10), image_url: f.image_url || null};
  try {
    await api(id ? "/products/" + id : "/products", {method: id ? "PUT" : "POST", body});
    closeModal(); toast(id ? "Product updated" : "Product added"); loadAdmin(); loadProducts();
  } catch (err) { fail(err); }
}
async function delProduct(id, name) {
  if (!confirm(`Delete ${name}?`)) return;
  try { await api("/products/" + id, {method: "DELETE"}); toast("Product deleted"); loadAdmin(); loadProducts(); } catch (e) { fail(e); }
}

/* ---------- start ---------- */
try { state.fav = new Set(JSON.parse(localStorage.getItem("fm_fav") || "[]")); } catch (e) { state.fav = new Set(); }
function setTheme(t) { document.documentElement.dataset.theme = t; $("#theme").textContent = t === "dark" ? "☀️" : "🌙"; try { localStorage.setItem("fm_theme", t); } catch (e) {} }
$("#theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
let savedTheme = "light"; try { savedTheme = localStorage.getItem("fm_theme") || "light"; } catch (e) {}
setTheme(savedTheme);
$("#favonly").onchange = () => { state.favOnly = $("#favonly").checked; showList(); };
renderHero(); setInterval(() => { slide = (slide + 1) % SL.length; renderHero(); }, 5500);
loadProducts(); loadCart();