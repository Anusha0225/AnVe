const products = [
 {id:1,name:"The Classic Smash",category:"Burgers",description:"Double smashed patty, cheddar, pickles & house sauce.",price:249,rating:4.9,time:20,veg:false,tag:"BESTSELLER",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85"},
 {id:2,name:"Margherita Magic",category:"Pizza",description:"San Marzano tomato, fresh mozzarella & basil.",price:299,rating:4.8,time:25,veg:true,tag:"VEG FAVOURITE",image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=85"},
 {id:3,name:"Spicy Ramen Bowl",category:"Asian",description:"Rich miso broth, noodles, greens & chilli oil.",price:279,rating:4.9,time:25,veg:false,tag:"CHEF'S PICK",image:"https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=85"},
 {id:4,name:"Green Goddess Bowl",category:"Healthy",description:"Avocado, quinoa, crunchy greens & tahini.",price:229,rating:4.7,time:15,veg:true,tag:"FRESH & LIGHT",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85"},
 {id:5,name:"Truffle Mushroom",category:"Pizza",description:"Roasted mushrooms, truffle cream & parmesan.",price:349,rating:4.8,time:28,veg:true,tag:"NEW",image:"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=85"},
 {id:6,name:"Chocolate Lava",category:"Desserts",description:"Warm chocolate cake with a molten centre.",price:159,rating:4.9,time:12,veg:true,tag:"SWEET TOOTH",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=85"},
 {id:7,name:"Crispy Chicken Burger",category:"Burgers",description:"Buttermilk fried chicken, slaw & spicy mayo.",price:269,rating:4.8,time:22,veg:false,tag:"CROWD PLEASER",image:"https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=85"},
 {id:8,name:"Chilli Garlic Noodles",category:"Asian",description:"Wok-tossed noodles, vegetables & sesame.",price:199,rating:4.6,time:18,veg:true,tag:"QUICK BITE",image:"https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=85"},
 {id:9,name:"Berry Cheesecake",category:"Desserts",description:"Creamy baked cheesecake with berry compote.",price:189,rating:4.8,time:10,veg:true,tag:"POPULAR",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=85"}
];
let cart = JSON.parse(localStorage.getItem("bitedash-cart") || "[]");
let activeCategory = "All", activeFilter = "all", searchTerm = "", couponApplied = false;
const $ = id => document.getElementById(id);
const money = n => "₹" + Math.round(n).toLocaleString("en-IN");

function renderProducts(){
 const filtered = products.filter(p => {
  const matchesCategory = activeCategory === "All" || p.category === activeCategory;
  const matchesFilter = activeFilter === "all" || (activeFilter === "veg" ? p.veg : p.time < 30);
  const matchesSearch = (p.name+" "+p.category+" "+p.description).toLowerCase().includes(searchTerm);
  return matchesCategory && matchesFilter && matchesSearch;
 });
 $("productGrid").innerHTML = filtered.map(p => `<article class="product-card">
  <div class="product-image-wrap"><img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag ${p.tag==='NEW'?'orange':''}">${p.tag}</span><button class="heart-btn" data-heart="${p.id}" aria-label="Add ${p.name} to favourites">♡</button></div>
  <div class="product-info"><div class="product-title-row"><h3>${p.name}</h3><span class="rating">★ ${p.rating}</span></div><p class="product-description">${p.description}</p><div class="product-bottom"><span class="product-price">${money(p.price)} <small>· ${p.time} min</small></span><button class="add-btn" data-add="${p.id}">＋ Add</button></div></div></article>`).join("");
 $("emptyState").hidden = filtered.length !== 0;
}
function saveCart(){localStorage.setItem("bitedash-cart",JSON.stringify(cart));renderCart()}
function addToCart(id){const item=cart.find(x=>x.id===id);item?item.qty++:cart.push({id,qty:1});saveCart();toast("Added to your cart ✨")}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart()}
function totals(){const subtotal=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.qty,0);const fee=subtotal===0?0:(subtotal>=499?0:35);const discount=couponApplied?Math.round(subtotal*.2):0;return{subtotal,fee,discount,total:Math.max(0,subtotal+fee-discount)}}
function renderCart(){
 const count=cart.reduce((s,i)=>s+i.qty,0);$("cartCount").textContent=count;$("drawerCount").textContent=`(${count})`;
 if(!count){$("cartItems").innerHTML=`<div class="cart-empty"><span>🛍️</span><h3>Your cart is hungry</h3><p>Add something delicious to get started.</p><button class="dark-btn" id="startShopping">Explore the menu →</button></div>`;$("cartBottom").hidden=true;return}
 $("cartItems").innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><p>${money(p.price)} each</p><div class="qty-control"><button data-qty="${p.id}" data-delta="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div><span class="cart-item-price">${money(p.price*item.qty)}</span></div>`}).join("");
 $("cartBottom").hidden=false;const t=totals();$("subtotal").textContent=money(t.subtotal);$("deliveryFee").textContent=t.fee===0?"FREE":money(t.fee);$("discount").textContent="−"+money(t.discount);$("discountRow").hidden=!couponApplied;$("total").textContent=money(t.total);
}
function openCart(){$("overlay").classList.add("open");$("cartDrawer").classList.add("open");$("cartDrawer").setAttribute("aria-hidden","false")}
function closeCart(){$("overlay").classList.remove("open");$("cartDrawer").classList.remove("open");$("cartDrawer").setAttribute("aria-hidden","true")}
let toastTimer;function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
$("productGrid").addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add)addToCart(Number(add.dataset.add));const heart=e.target.closest("[data-heart]");if(heart){heart.classList.toggle("liked");heart.textContent=heart.classList.contains("liked")?"♥":"♡";toast(heart.classList.contains("liked")?"Saved to favourites":"Removed from favourites")}});
$("cartItems").addEventListener("click",e=>{const qty=e.target.closest("[data-qty]");if(qty)changeQty(Number(qty.dataset.qty),Number(qty.dataset.delta));if(e.target.id==="startShopping")closeCart()});
$("categories").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;activeCategory=btn.dataset.category;document.querySelectorAll(".category-card").forEach(x=>x.classList.toggle("selected",x===btn));renderProducts()});
document.querySelectorAll("[data-filter]").forEach(btn=>btn.addEventListener("click",()=>{activeFilter=btn.dataset.filter;document.querySelectorAll(".filter-pill").forEach(x=>x.classList.toggle("active",x===btn));renderProducts()}));
function doSearch(){searchTerm=$("searchInput").value.trim().toLowerCase();activeCategory="All";document.querySelectorAll(".category-card").forEach(x=>x.classList.toggle("selected",x.dataset.category==="All"));renderProducts();$("popular").scrollIntoView({behavior:"smooth"})}
$("searchBtn").addEventListener("click",doSearch);$("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
$("resetFilters").addEventListener("click",()=>{searchTerm="";activeCategory="All";activeFilter="all";$("searchInput").value="";document.querySelectorAll(".category-card").forEach(x=>x.classList.toggle("selected",x.dataset.category==="All"));document.querySelectorAll(".filter-pill").forEach(x=>x.classList.toggle("active",x.dataset.filter==="all"));renderProducts()});
$("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("overlay").addEventListener("click",closeCart);
$("applyCoupon").addEventListener("click",()=>{if($("couponInput").value.trim().toUpperCase()==="FIRSTBITE"){couponApplied=true;$("couponMessage").textContent="Nice! 20% discount applied.";renderCart()}else{$("couponMessage").textContent="Try code FIRSTBITE for 20% off.";couponApplied=false;renderCart()}});
$("checkoutBtn").addEventListener("click",()=>{if(cart.length){closeCart();$("modalBackdrop").classList.add("open")}});
$("closeModal").addEventListener("click",()=>$("modalBackdrop").classList.remove("open"));
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))$("modalBackdrop").classList.remove("open")});
$("checkoutForm").addEventListener("submit",e=>{e.preventDefault();const name=$("customerName").value.trim();$("modalBackdrop").classList.remove("open");toast(`Thanks ${name}! Your demo order is confirmed 🎉`);cart=[];couponApplied=false;saveCart();e.target.reset()});
$("claimOffer").addEventListener("click",()=>{openCart();$("couponInput").value="FIRSTBITE";$("couponMessage").textContent="Add items, then apply FIRSTBITE for 20% off."});
$("scrollToFood").addEventListener("click",()=>$("popular").scrollIntoView({behavior:"smooth"}));
// $("locationBtn").addEventListener("click",()=>toast("Delivery location: Hyderabad, India"));
// Change delivery location

$("deliveryLocation").addEventListener("change", function() {

    const selectedCity = this.value;

    toast("Delivery location set to " + selectedCity);

    localStorage.setItem("bitedash-location", selectedCity);

});

// Remember previously selected city
const savedLocation = localStorage.getItem("bitedash-location");

if (savedLocation) {
    $("deliveryLocation").value = savedLocation;
}

$("mobileMenu").addEventListener("click",()=>document.querySelector(".desktop-nav").classList.toggle("mobile-visible"));
renderProducts();renderCart();

