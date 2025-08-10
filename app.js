
const $$ = (sel, ctx=document) => ctx.querySelector(sel);
const $$$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

const Storage = {
  get(k, def){ try{ return JSON.parse(localStorage.getItem(k)) ?? def }catch{ return def } },
  set(k, v){ localStorage.setItem(k, JSON.stringify(v)) }
};

const State = {
  cart: Storage.get('ml_cart', []),
  wishlist: Storage.get('ml_wishlist', []),
  currency: Storage.get('ml_currency', 'USD'),
  rate: 1, // could be dynamic; keep 1 for now
  products: []
};

function money(n){ const rate = State.rate || 1; const v = n*rate; const cur = State.currency; return new Intl.NumberFormat('es-SV',{style:'currency',currency:cur}).format(v) }

async function loadProducts(){
  if(State.products.length) return State.products;
  const res = await fetch('/data/products.json'); 
  State.products = await res.json();
  return State.products;
}

function saveState(){
  Storage.set('ml_cart', State.cart);
  Storage.set('ml_wishlist', State.wishlist);
  Storage.set('ml_currency', State.currency);
}

function addToCart(id, qty=1, size=null){
  const p = State.products.find(x=>x.id===id);
  if(!p) return;
  const line = State.cart.find(x=>x.id===id && x.size===size);
  if(line){ line.qty += qty } else { State.cart.push({id, title:p.title, price:p.price, img:p.images[0], qty, size}) }
  saveState(); renderCartDrawer(); toast(`${p.title} agregado`);
}

function changeQty(index, delta){
  const line = State.cart[index]; if(!line) return;
  line.qty += delta; if(line.qty<=0) State.cart.splice(index,1);
  saveState(); renderCartDrawer();
}

function addToWishlist(id){
  if(!State.wishlist.includes(id)) State.wishlist.push(id);
  saveState(); toast('Añadido a favoritos');
}

function removeFromWishlist(id){
  State.wishlist = State.wishlist.filter(x=>x!==id);
  saveState();
}

function cartTotal(){
  return State.cart.reduce((s,l)=> s + l.price*l.qty, 0);
}

function openDrawer(sel='.drawer'){ $$(sel).classList.add('open') }
function closeDrawer(sel='.drawer'){ $$(sel).classList.remove('open') }

function renderCartDrawer(){
  const drawer = $$('.drawer');
  if(!drawer) return;
  const body = $$('.drawer .body');
  body.innerHTML = '';
  State.cart.forEach((l,i)=>{
    const row = document.createElement('div'); row.className = 'line';
    row.innerHTML = `<img src="${l.img}" alt=""><div style="flex:1">
      <div><strong>${l.title}</strong>${l.size? ' · '+l.size:''}</div>
      <div class="qty"><button class="icon-btn" data-q="${i}" data-d="-1">-</button> x${l.qty} <button class="icon-btn" data-q="${i}" data-d="1">+</button></div>
      <div>${money(l.price*l.qty)}</div></div>`;
    body.appendChild(row);
  });
  $$('.drawer .total .v').textContent = money(cartTotal());
  saveState();
}

document.addEventListener('click', (e)=>{
  const q = e.target.dataset.q;
  const d = e.target.dataset.d;
  if(q!==undefined && d!==undefined){
    changeQty(Number(q), Number(d));
  }
  if(e.target.matches('[data-open-cart]')){ openDrawer() }
  if(e.target.matches('[data-close-drawer]')){ closeDrawer() }
});

function toast(msg){
  let t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#111;border:1px solid #333;color:#fff;padding:10px 14px;border-radius:10px;z-index:80';
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),1500);
}

// PWA
if('serviceWorker' in navigator){ window.addEventListener('load', ()=> navigator.serviceWorker.register('/sw.js').catch(console.error) ) }


// Load site settings and hydrate
async function loadSettings(){
  try{
    const s = await fetch('/data/site.json').then(r=>r.json());
    // Set brand name in any [data-setting="brand_name"]
    $$$('[data-setting]').forEach(el=>{
      const key = el.getAttribute('data-setting');
      if(s[key]!==undefined){
        if(el.tagName==='A' && el.href?.startsWith('mailto:')){
          el.href = 'mailto:'+s[key];
          el.textContent = s[key];
        }else{
          el.textContent = s[key];
        }
      }
    });
    // Update hero
    const hc = $$('[data-setting="hero_claim"]'); if(hc) hc.textContent = s.hero_claim;
    const ht = $$('[data-setting="hero_text"]'); if(ht) ht.textContent = s.hero_text;
    // Update announcement bar threshold if present
    $$$('[data-setting="free_shipping_threshold"]').forEach(el=> el.textContent = s.free_shipping_threshold);
  }catch(e){ console.warn('Settings not loaded', e) }
}
document.addEventListener('DOMContentLoaded', loadSettings);
