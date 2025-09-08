/* KadMart 4.0 app.js
   - offline-only (localStorage)
   - products, sellers, riders, cart, orders in localStorage
   - simple auth for sellers (local)
*/

// ---------- Storage helpers ----------
function lsGet(key, fallback){ try{ const s = localStorage.getItem(key); return s? JSON.parse(s): fallback; }catch(e){ return fallback; } }
function lsSet(key, val){ localStorage.setItem(key, JSON.stringify(val)); }

// ---------- Seed demo data if missing ----------
function seedData(){
  if(!lsGet('kadmartProducts', null)){
    lsSet('kadmartProducts', [
      {id:1, name:"Fresh Tomatoes", price:500, img:"images/sample-product1.jpg", category:"Groceries", seller:"GreenGrocers"},
      {id:2, name:"Smartphone X", price:120000, img:"images/sample-product2.jpg", category:"Electronics", seller:"TechHub"},
      {id:3, name:"Casual T-Shirt", price:3000, img:"images/sample-product3.jpg", category:"Fashion", seller:"FashionLane"},
      {id:4, name:"Blender 2L", price:15000, img:"images/sample-product4.jpg", category:"Home & Living", seller:"HomeEssentials"}
    ]);
  }
  if(!lsGet('kadmartSellers', null)){
    lsSet('kadmartSellers', [
      {shop:"GreenGrocers", username:"greengrocer", password:"1234", phone:"+2347011111111", location:"Unguwar Rimi", logo:"images/seller-placeholder.jpg"},
      {shop:"TechHub", username:"techhub", password:"5678", phone:"+2347022222222", location:"Unguwan Dosa", logo:"images/seller-placeholder.jpg"}
    ]);
  }
  if(!lsGet('kadmartRiders', null)){
    lsSet('kadmartRiders', [
      {name:"Rider One", phone:"+2347012345678", area:"Kaduna Central"},
      {name:"Rider Two", phone:"+2347012345679", area:"Barnawa"}
    ]);
  }
  if(!lsGet('kadmartOrders', null)) lsSet('kadmartOrders', []);
  if(!lsGet('kadmartCart', null)) lsSet('kadmartCart', []);
}
seedData();

// ---------- Cart functions ----------
function getCart(){ return lsGet('kadmartCart', []); }
function saveCart(c){ lsSet('kadmartCart', c); updateCartCount(); }
function updateCartCount(){
  const total = getCart().reduce((s,i)=> s + (i.quantity || 1), 0);
  document.querySelectorAll('.cart-count').forEach(n => n.textContent = total);
}
function addToCartById(id){
  const prods = lsGet('kadmartProducts', []);
  const p = prods.find(x => x.id === id);
  if(!p){ alert("Product not found"); return; }
  addToCart(p);
}
function addToCart(product){
  const cart = getCart();
  const found = cart.find(i => i.id === product.id);
  if(found) found.quantity = (found.quantity||1) + 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, quantity:1, seller: product.seller, delivery:0 });
  saveCart(cart);
  openCartSidebar();
}

// ---------- Cart Sidebar UI ----------
const cartSidebar = () => document.getElementById('cartSidebar');
function openCartSidebar(){ const cs = cartSidebar(); if(!cs) return; renderCartSidebar(); cs.classList.add('open'); }
function closeCartSidebar(){ const cs = cartSidebar(); if(!cs) return; cs.classList.remove('open'); }
document.addEventListener('click', (e)=>{
  if(e.target.matches('.cart-toggle')) { e.preventDefault(); openCartSidebar(); }
  if(e.target.matches('#closeCart')) closeCartSidebar();
  if(e.target.matches('.lb-close')) closeLightbox();
});

// render cart sidebar items
function renderCartSidebar(){
  const container = document.getElementById('cartItems');
  const subtotalNode = document.getElementById('sidebarSubtotal');
  if(!container) return;
  const cart = getCart();
  container.innerHTML = cart.map((it, idx) => `
    <div class="cart-item">
      <img src="${it.img}" alt="${it.name}"/>
      <div>
        <h4>${it.name}</h4>
        <p>₦${Number(it.price).toLocaleString()}</p>
        <label>Qty: <input type="number" data-idx="${idx}" class="cart-qty" value="${it.quantity}"></label>
      </div>
      <div><button class="btn remove" data-idx="${idx}">Remove</button></div>
    </div>
  `).join('');
  // attach events
  container.querySelectorAll('.cart-qty').forEach(inp=>{
    inp.addEventListener('change', e=>{
      const idx = parseInt(e.target.dataset.idx); const val = parseInt(e.target.value) || 1;
      const cart = getCart(); cart[idx].quantity = val; saveCart(cart); renderCartSidebar(); renderCartSummary();
    });
  });
  container.querySelectorAll('.remove').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const idx = parseInt(btn.dataset.idx); const cart = getCart(); cart.splice(idx,1); saveCart(cart); renderCartSidebar(); renderCartSummary();
    });
  });
  const subtotal = cart.reduce((s,i)=> s + (i.price * (i.quantity||1)), 0);
  if(subtotalNode) subtotalNode.textContent = subtotal.toLocaleString();
  updateCartCount();
}

// ---------- Shop rendering ----------
function renderProducts(products){
  const out = document.getElementById('products') || document.getElementById('shopProducts') || document.getElementById('productList') || document.getElementById('productList');
  // prefer 'products' id; shop.html uses #products; index uses #shopProducts? - we used 'products' on shop.html
  const target = document.getElementById('products') || document.getElementById('shopProducts') || document.getElementById('productList') || document.getElementById('productList');
  const container = document.getElementById('products') || document.getElementById('shopProducts') || document.getElementById('productList') || document.getElementById('productList');
  const outNode = document.getElementById('products') || document.getElementById('shopProducts') || document.getElementById('productList') || document.getElementById('productList');
  if(!outNode) return;
  outNode.innerHTML = products.map(p=>`
    <div class="product-card" data-id="${p.id}">
      <img src="${p.img}" alt="${p.name}" data-name="${p.name}" data-price="${p.price}">
      <h3>${p.name}</h3>
      <p class="meta">₦${Number(p.price).toLocaleString()}</p>
      <p class="meta">Seller: ${p.seller || 'Marketplace'}</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:8px">
        <button class="btn" data-add="${p.id}">Add to cart</button>
        <a class="btn ghost" href="shop-profile.html?seller=${encodeURIComponent(p.seller||'Marketplace')}">Visit Shop</a>
      </div>
    </div>
  `).join('');
  // attach events
  outNode.querySelectorAll('[data-add]').forEach(btn=> btn.addEventListener('click', ()=> addToCartById(parseInt(btn.dataset.add))));
  outNode.querySelectorAll('img').forEach(img=> img.addEventListener('click', ()=>openLightbox(img.src, img.dataset.name)));
}

// init shop page (filters, search)
function initShopPage(){
  const prods = lsGet('kadmartProducts', []);
  renderProducts(prods);
  document.querySelectorAll('.filter-buttons button').forEach(b=>{
    b.addEventListener('click', ()=>{
      document.querySelectorAll('.filter-buttons button').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      const cat = b.dataset.cat;
      renderProducts(cat==='All' ? lsGet('kadmartProducts', []) : lsGet('kadmartProducts', []).filter(p=>p.category === cat));
    });
  });
  const search = document.getElementById('searchInput');
  if(search) search.addEventListener('input', ()=> {
    const q = search.value.trim().toLowerCase();
    renderProducts(lsGet('kadmartProducts', []).filter(p=> p.name.toLowerCase().includes(q)));
  });
}

// ---------- Lightbox ----------
function openLightbox(src, caption){
  const lb = document.getElementById('lightbox');
  if(!lb) return;
  document.getElementById('lb-img').src = src;
  document.getElementById('lb-caption').textContent = caption || '';
  lb.style.display = 'flex';
}
function closeLightbox(){ const lb = document.getElementById('lightbox'); if(lb) lb.style.display = 'none'; }
document.addEventListener('click', e=>{
  if(e.target.classList.contains('lb-close') || e.target.id === 'lightbox') closeLightbox();
});

// ---------- Sellers rendering ----------
function renderSellers(){
  const grid = document.getElementById('sellerGrid');
  if(!grid) return;
  const sellers = lsGet('kadmartSellers', []);
  grid.innerHTML = sellers.map(s=>`
    <div class="seller-card">
      <img src="${s.logo || 'images/seller-placeholder.jpg'}" alt="${s.shop}">
      <div>
        <h3>${s.shop}</h3>
        <p class="meta">Location: ${s.location || '—'}</p>
        <p class="meta">Contact: ${s.phone || '—'}</p>
        <a class="btn" href="shop-profile.html?seller=${encodeURIComponent(s.shop)}">Open shop</a>
      </div>
    </div>
  `).join('');
}

// ---------- Seller profile page ----------
function renderSellerProfile(){
  const params = new URLSearchParams(window.location.search);
  const sellerName = params.get('seller');
  const sellers = lsGet('kadmartSellers', []);
  const seller = sellers.find(s => s.shop === sellerName);
  const meta = document.getElementById('profileMeta');
  const title = document.getElementById('shopTitle');
  if(title) title.textContent = (sellerName || 'Shop') + ' • Shop';
  if(!seller){ if(meta) meta.innerHTML = '<p>Seller not found</p>'; return; }
  if(meta) meta.innerHTML = `
    <div style="display:flex;gap:12px;align-items:center">
      <img src="${seller.logo||'images/seller-placeholder.jpg'}" style="width:120px;height:120px;object-fit:cover;border-radius:8px">
      <div>
        <h3>${seller.shop}</h3>
        <p class="meta">Location: ${seller.location}</p>
        <p class="meta">Contact: ${seller.phone}</p>
      </div>
    </div>
  `;
  const products = lsGet('kadmartProducts', []).filter(p => p.seller === seller.shop);
  const out = document.getElementById('profileProducts');
  if(out) renderProducts(products);
}

// ---------- Riders (apply + list) ----------
function initRiders(){
  const form = document.getElementById('riderApplyForm');
  const list = document.getElementById('ridersList');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const name = document.getElementById('riderName').value.trim();
      const phone = document.getElementById('riderPhone').value.trim();
      const area = document.getElementById('riderLocation').value.trim();
      if(!name||!phone) return alert('Fill required fields');
      const riders = lsGet('kadmartRiders', []);
      riders.push({name, phone, area});
      lsSet('kadmartRiders', riders);
      alert('Applied! You will be contacted.');
      form.reset();
      renderRiders();
    });
  }
  renderRiders();
}
function renderRiders(){
  const list = document.getElementById('ridersList') || document.getElementById('adminRiders');
  if(!list) return;
  const riders = lsGet('kadmartRiders', []);
  list.innerHTML = riders.map(r => `
    <div class="feature-card">
      <h4>${r.name}</h4>
      <p>${r.area}</p>
      <p>📞 ${r.phone}</p>
    </div>
  `).join('');
}

// ---------- Register / Login for sellers ----------
function initRegisterForm(){
  const form = document.getElementById('registerForm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const shop = document.getElementById('regShopName').value.trim();
    const loc = document.getElementById('regShopLocation').value.trim();
    const phone = document.getElementById('regShopPhone').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const logo = document.getElementById('regLogo').value.trim() || 'images/seller-placeholder.jpg';
    if(!shop || !username || !password) return alert('Please fill required fields');
    const sellers = lsGet('kadmartSellers', []);
    if(sellers.some(s => s.username === username)) return alert('Username taken');
    sellers.push({shop, username, password, phone, location: loc, logo});
    lsSet('kadmartSellers', sellers);
    alert('Account created. Login now.');
    window.location.href = 'seller-login.html';
  });
}

function initLoginForm(){
  const form = document.getElementById('loginForm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const sellers = lsGet('kadmartSellers', []);
    const found = sellers.find(s => s.username === username && s.password === password);
    if(!found) return alert('Wrong credentials');
    lsSet('loggedSeller', found);
    window.location.href = 'seller-dashboard.html';
  });
}

// ---------- Seller dashboard ----------
function initSellerDashboard(){
  const seller = lsGet('loggedSeller', null);
  if(!seller) { alert('Please login.'); window.location.href = 'seller-login.html'; return; }
  document.getElementById('dashboardShopName').textContent = seller.shop;
  document.getElementById('dashboardShopMeta').textContent = `Location: ${seller.location || '—'} • Phone: ${seller.phone || '—'}`;

  // render seller's products
  function refreshProducts(){
    const all = lsGet('kadmartProducts', []);
    const mine = all.filter(p => p.seller === seller.shop);
    const out = document.getElementById('sellerProducts');
    out.innerHTML = mine.map(p=>`
      <div class="product-card">
        <img src="${p.img}">
        <h3>${p.name}</h3>
        <p class="meta">₦${Number(p.price).toLocaleString()}</p>
        <button class="btn remove" data-id="${p.id}">Remove</button>
      </div>
    `).join('');
    out.querySelectorAll('.remove').forEach(b=> b.addEventListener('click', ()=>{
      const id = parseInt(b.dataset.id);
      let all = lsGet('kadmartProducts', []);
      all = all.filter(x => x.id !== id);
      lsSet('kadmartProducts', all);
      refreshProducts();
    }));
  }
  refreshProducts();

  // add product handler
  const form = document.getElementById('addProductForm');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const name = document.getElementById('prodName').value.trim();
      const price = parseFloat(document.getElementById('prodPrice').value) || 0;
      const img = document.getElementById('prodImg').value.trim() || 'images/sample-product1.jpg';
      const category = document.getElementById('prodCategory').value;
      const all = lsGet('kadmartProducts', []);
      const id = Date.now();
      all.push({id, name, price, img, category, seller: seller.shop});
      lsSet('kadmartProducts', all);
      alert('Product added');
      form.reset();
      refreshProducts();
    });
  }

  // render orders for this seller
  function renderOrders(){
    const orders = lsGet('kadmartOrders', []);
    const myOrders = orders.filter(o => o.items.some(it => it.seller === seller.shop));
    const out = document.getElementById('sellerOrders');
    if(!out) return;
    out.innerHTML = myOrders.map(o => `
      <div class="feature-card">
        <p>Order #${o.id} • ${new Date(o.created).toLocaleString()}</p>
        <p>Items: ${o.items.length} • Total: ₦${o.total.toLocaleString()}</p>
        <p>Buyer phone: ${o.buyerPhone} • Zone: ${o.zone}</p>
      </div>
    `).join('') || '<p>No orders yet</p>';
  }
  renderOrders();

  // logout
  const logout = document.getElementById('logoutBtn');
  if(logout) logout.addEventListener('click', ()=> { localStorage.removeItem('loggedSeller'); window.location.href = 'seller-login.html'; });
}

// ---------- Cart page init (checkout) ----------
function initCartPage(){
  renderCartList();
  updateCartCount();
  const placeBtn = document.getElementById('placeOrder') || document.getElementById('placeOrderBtn');
  const deliveryZone = document.getElementById('deliveryZone');
  if(deliveryZone) deliveryZone.addEventListener('change', renderCartSummary);
  const method = document.getElementById('deliveryMethod');
  if(method) method.addEventListener('change', renderCartSummary);
  if(placeBtn) placeBtn.addEventListener('click', placeOrder);
  renderCartSummary();
}

// render full cart list (used on cart.html)
function renderCartList(){
  const container = document.getElementById('cartList') || document.getElementById('cartItems') || document.getElementById('cartItems');
  if(!container) return;
  const cart = getCart();
  container.innerHTML = cart.map((it, idx) => `
    <div class="cart-item">
      <img src="${it.img}" alt="${it.name}">
      <div>
        <h4>${it.name}</h4>
        <p>₦${Number(it.price).toLocaleString()}</p>
        <label>Qty: <input type="number" value="${it.quantity}" min="1" data-idx="${idx}" class="cart-qty"></label>
        <label>Delivery:
          <select data-idx="${idx}" class="cart-delivery">
            <option value="0" ${(it.delivery===0)?'selected':''}>Pickup (Free)</option>
            <option value="500" ${(it.delivery===500)?'selected':''}>Bike (₦500)</option>
          </select>
        </label>
      </div>
      <div><button class="btn remove" data-idx="${idx}">Remove</button></div>
    </div>
  `).join('');
  // events
  container.querySelectorAll('.cart-qty').forEach(inp=>{
    inp.addEventListener('change', e=> {
      const idx = parseInt(e.target.dataset.idx); const v = parseInt(e.target.value)||1;
      const cart = getCart(); cart[idx].quantity = v; saveCart(cart); renderCartList(); renderCartSummary();
    });
  });
  container.querySelectorAll('.cart-delivery').forEach(sel=>{
    sel.addEventListener('change', e=> {
      const idx = parseInt(e.target.dataset.idx); const v = parseInt(e.target.value)||0;
      const cart = getCart(); cart[idx].delivery = v; saveCart(cart); renderCartSummary();
    });
  });
  container.querySelectorAll('.remove').forEach(btn=>{
    btn.addEventListener('click', ()=> { const idx = parseInt(btn.dataset.idx); const cart = getCart(); cart.splice(idx,1); saveCart(cart); renderCartList(); renderCartSummary(); });
  });
}

// summary on cart page + sidebar totals
function renderCartSummary(){
  const subtotalEl = document.getElementById('subtotal') || document.getElementById('sidebarSubtotal') || document.getElementById('sidebarSubtotal');
  const feeEl = document.getElementById('deliveryFee') || document.getElementById('deliveryFee');
  const grandEl = document.getElementById('grandTotal') || document.getElementById('grandTotal');
  const cart = getCart();
  let subtotal = 0, perItemDelivery = 0;
  cart.forEach(i=> subtotal += Number(i.price) * (i.quantity||1));
  cart.forEach(i=> perItemDelivery += (Number(i.delivery)||0) * (i.quantity||1));
  // zone
  const zoneSelect = document.getElementById('deliveryZone');
  const zoneFee = zoneSelect ? parseInt(zoneSelect.selectedOptions[0].dataset.fee || 0) : 0;
  const totalDelivery = perItemDelivery + zoneFee;
  const grand = subtotal + totalDelivery;
  if(subtotalEl) subtotalEl.textContent = subtotal.toLocaleString();
  if(feeEl) feeEl.textContent = totalDelivery.toLocaleString();
  if(grandEl) grandEl.textContent = grand.toLocaleString();
  // also update sidebar if present
  const sidebarSubtotal = document.getElementById('sidebarSubtotal');
  if(sidebarSubtotal) sidebarSubtotal.textContent = subtotal.toLocaleString();
}

// place order (demo: save order in localStorage)
function placeOrder(){
  const cart = getCart();
  if(!cart.length) return alert('Cart empty');
  const buyerPhone = document.getElementById('buyerPhone') ? document.getElementById('buyerPhone').value.trim() : '';
  const zoneSelect = document.getElementById('deliveryZone');
  const zone = zoneSelect ? zoneSelect.value : '';
  const riders = lsGet('kadmartRiders', []);
  const rider = riders[0] || {name:'Sample Rider', phone:'+2347012345678'};
  // compute totals
  let subtotal = 0, perItemDelivery = 0;
  cart.forEach(i=> subtotal += Number(i.price) * (i.quantity||1));
  cart.forEach(i=> perItemDelivery += (Number(i.delivery)||0) * (i.quantity||1));
  const zoneFee = zoneSelect ? parseInt(zoneSelect.selectedOptions[0].dataset.fee || 0) : 0;
  const deliveryFee = perItemDelivery + zoneFee;
  const total = subtotal + deliveryFee;
  // create order
  const orders = lsGet('kadmartOrders', []);
  const order = { id: Date.now(), created: new Date().toISOString(), items: cart, subtotal, deliveryFee, total, buyerPhone, zone, riderPhone: rider.phone };
  orders.push(order);
  lsSet('kadmartOrders', orders);
  // clear cart
  saveCart([]);
  alert(`Order placed! Rider: ${rider.name} (${rider.phone}) will contact you.`);
  // redirect home
  window.location.href = 'index.html';
}

// ---------- Admin view ----------
function renderAdmin(){
  const sellersOut = document.getElementById('adminSellers');
  const ridersOut = document.getElementById('adminRiders');
  const ordersOut = document.getElementById('adminOrders');
  const sellers = lsGet('kadmartSellers', []);
  const riders = lsGet('kadmartRiders', []);
  const orders = lsGet('kadmartOrders', []);
  if(sellersOut) sellersOut.innerHTML = sellers.map(s=>`<div class="feature-card"><h4>${s.shop}</h4><p>${s.location}</p><p>${s.phone}</p></div>`).join('');
  if(ridersOut) ridersOut.innerHTML = riders.map(r=>`<div class="feature-card"><h4>${r.name}</h4><p>${r.area}</p><p>${r.phone}</p></div>`).join('');
  if(ordersOut) ordersOut.innerHTML = orders.map(o=>`<div class="feature-card"><p>Order #${o.id} • ${new Date(o.created).toLocaleString()}</p><p>Items:${o.items.length} Total:₦${o.total}</p></div>`).join('');
}

// ---------- Expose init functions ----------
window.initShopPage = initShopPage;
window.renderSellers = renderSellers;
window.renderSellerProfile = renderSellerProfile;
window.initRiders = initRiders;
window.initRegisterForm = initRegisterForm;
window.initLoginForm = initLoginForm;
window.initSellerDashboard = initSellerDashboard;
window.renderAdmin = renderAdmin;
window.openCartSidebar = openCartSidebar;
window.renderCartList = renderCartList;
window.renderCartSummary = renderCartSummary;
window.placeOrder = placeOrder;
window.addToCartById = addToCartById;
window.addToCart = addToCart;
window.openLightbox = openLightbox;
