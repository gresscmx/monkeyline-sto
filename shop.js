
// Collections page
async function initCollections(){
  const listEl = $$('#products-grid'); if(!listEl) return;
  const products = await loadProducts();
  const q = $$('#q'); const cat = $$('#cat'); const sort = $$('#sort');
  function apply(){
    const term = (q?.value||'').toLowerCase();
    const c = cat?.value || 'all';
    const s = sort?.value || 'featured';
    let arr = products.filter(p => (c==='all' || p.category===c) && p.title.toLowerCase().includes(term));
    if(s==='price-asc') arr.sort((a,b)=>a.price-b.price);
    if(s==='price-desc') arr.sort((a,b)=>b.price-a.price);
    if(s==='rating') arr.sort((a,b)=>b.rating-a.rating);
    render(arr);
  }
  function render(arr){
    listEl.innerHTML = '';
    arr.forEach(p=>{
      const card = document.createElement('article'); card.className='card';
      card.innerHTML = `
        <img src="${p.images[0]}" alt="${p.title}" loading="lazy">
        <div class="pad">
          ${p.badge? `<div class="badge">${p.badge}</div>`:''}
          <h3>${p.title}</h3>
          <div class="kv">
            <span class="rating">★ ${p.rating.toFixed(1)}</span> · <span>${p.reviews} reseñas</span>
          </div>
          <div class="price">${money(p.price)} ${p.compare_at? `<span class="compare">${money(p.compare_at)}</span>`:''}</div>
          <div class="actions">
            <a class="button" href="/product.html?id=${p.id}">Ver</a>
            <button class="button secondary" data-add="${p.id}">Agregar</button>
          </div>
        </div>`;
      listEl.appendChild(card);
    });
  }
  [q,cat,sort].forEach(el=> el && el.addEventListener('input', apply));
  listEl.addEventListener('click', (e)=>{
    const id = e.target.dataset.add;
    if(id){ addToCart(id,1,null); }
  });
  apply();
}

// Product page
async function initProduct(){
  const wrap = $$('#product-wrap'); if(!wrap) return;
  const url = new URL(location.href);
  const id = url.searchParams.get('id');
  const products = await loadProducts();
  const p = products.find(x=>x.id===id) || products[0];
  document.title = `${p.title} – Monkeyline`;
  wrap.innerHTML = `
    <div class="product container">
      <div><img src="${p.images[0]}" alt="${p.title}"></div>
      <div>
        <div class="badge">${p.badge||'Monkeyline'}</div>
        <h1>${p.title}</h1>
        <div class="kv"><span class="rating">★ ${p.rating.toFixed(1)}</span> · ${p.reviews} reseñas</div>
        <div class="price" style="margin:8px 0">${money(p.price)} ${p.compare_at? `<span class="compare">${money(p.compare_at)}</span>`:''}</div>
        <div style="margin:10px 0">
          <label>Talla:</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
            ${p.sizes.map(s=>`<button class="icon-btn" data-size="${s}">${s}</button>`).join('')}
          </div>
        </div>
        <div class="kv"><strong>Stock:</strong> ${p.stock>0? 'Disponible':'Agotado'}</div>
        <div class="actions" style="margin-top:12px">
          <button class="button" id="btn-add">Agregar al carrito</button>
          <button class="button secondary" id="btn-fav">Favorito</button>
        </div>
        <ul style="color:var(--muted);margin-top:14px">
          <li>Envío 24–72 h en El Salvador</li>
          <li>Cambios en 7 días (prenda sin uso)</li>
          <li>Pagos con tarjeta o transferencia</li>
        </ul>
      </div>
    </div>
  `;
  let picked = null;
  document.addEventListener('click', (e)=>{
    const s = e.target.dataset.size;
    if(s){ picked=s; $$$('[data-size]').forEach(b=>b.style.borderColor='#2a2a2a'); e.target.style.borderColor='var(--brand)'; }
  });
  $$('#btn-add').addEventListener('click', ()=> addToCart(p.id,1,picked));
  $$('#btn-fav').addEventListener('click', ()=> addToWishlist(p.id));
}

// Cart page
function initCartPage(){
  const wrap = $$('#cart-page'); if(!wrap) return;
  function render(){
    wrap.innerHTML = '';
    if(State.cart.length===0){ wrap.innerHTML='<p>Tu carrito está vacío.</p>'; return; }
    State.cart.forEach((l,i)=>{
      const row = document.createElement('div'); row.className='line';
      row.innerHTML = `<img src="${l.img}" alt=""><div style="flex:1">
        <div><strong>${l.title}</strong> ${l.size? '· '+l.size:''}</div>
        <div class="qty"><button class="icon-btn" data-q="${i}" data-d="-1">-</button> x${l.qty} <button class="icon-btn" data-q="${i}" data-d="1">+</button></div>
        <div>${money(l.price*l.qty)}</div></div>`;
      wrap.appendChild(row);
    });
    const t = document.createElement('div'); t.className='total'; t.innerHTML = `<div>Total</div><div class="v">${money(cartTotal())}</div>`;
    wrap.appendChild(t);
    const c = document.createElement('div'); c.style.marginTop='10px';
    c.innerHTML = `<a class="button" href="#">Pagar (demo)</a>`;
    wrap.appendChild(c);
  }
  document.addEventListener('click', (e)=>{
    const q = e.target.dataset.q; const d = e.target.dataset.d;
    if(q!==undefined && d!==undefined){ changeQty(Number(q), Number(d)); render(); }
  });
  render();
}

document.addEventListener('DOMContentLoaded', ()=>{
  initCollections();
  initProduct();
  initCartPage();
  renderCartDrawer();
});
