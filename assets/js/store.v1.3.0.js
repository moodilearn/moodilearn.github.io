/* BYTE LAP interactions — v1.3.0 */
(()=>{
"use strict";
const products=window.BYTE_PRODUCTS||[];
const fa=value=>Number(value).toLocaleString("fa-IR");
const money=value=>fa(value)+" تومان";
const readCart=()=>{try{return JSON.parse(localStorage.getItem("bytelap-cart")||"[]")}catch{return []}};
const updateCartCount=()=>{const count=readCart().reduce((sum,item)=>sum+item.qty,0);document.querySelectorAll(".cart-count").forEach(el=>el.textContent=fa(count))};
const toast=message=>{const el=document.querySelector(".toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)};
const addToCart=id=>{const product=products.find(item=>item.id===id);if(!product)return;const cart=readCart();const existing=cart.find(item=>item.id===id);existing?existing.qty++:cart.push({id,qty:1});localStorage.setItem("bytelap-cart",JSON.stringify(cart));updateCartCount();toast("«"+product.name+"» به سبد خرید اضافه شد.")};
const productBase=document.body.dataset.page==="home"?"products/":"";
const imageBase=document.body.dataset.page==="home"?"assets/images/":"../assets/images/";
const productCard=product=>{
let oldPrice=product.oldPrice?'<del>'+money(product.oldPrice)+'</del>':'';
return '<article class="product-card"><a class="product-image" href="' + productBase + product.id+'.html"><img src="'+imageBase+product.image+'" alt="'+product.name+'" loading="lazy"><span class="product-tag">'+product.tag+'</span><span class="image-arrow">↙</span></a><div class="product-info"><div class="product-meta"><span>'+product.brand+'</span><span class="rating">★ '+product.rating+'</span></div><h3><a href="' + productBase + product.id+'.html">'+product.name+'</a></h3><p class="product-spec">'+product.processor+' · '+product.ram+'</p><div class="product-bottom"><div class="price-wrap">'+oldPrice+'<strong>'+money(product.price)+'</strong></div><a class="add-cart" href="' + productBase + product.id+'.html" aria-label="مشاهده '+product.name+'">←</a></div></div></article>';
};
const renderCards=(target,list)=>{if(target)target.innerHTML=list.map(productCard).join("")};
const storedTheme=localStorage.getItem("bytelap-theme");
document.documentElement.dataset.theme=storedTheme||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
document.querySelectorAll(".theme-toggle").forEach(button=>button.addEventListener("click",event=>{
const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
document.documentElement.dataset.theme=next;localStorage.setItem("bytelap-theme",next);
const ripple=document.createElement("span");ripple.className="theme-ripple";const rect=button.getBoundingClientRect();ripple.style.left=(event.clientX-rect.left)+"px";ripple.style.top=(event.clientY-rect.top)+"px";button.appendChild(ripple);setTimeout(()=>ripple.remove(),650);
}));
const menuButton=document.querySelector(".menu-toggle"),nav=document.querySelector(".main-nav");
if(menuButton&&nav)menuButton.addEventListener("click",()=>{const open=nav.classList.toggle("nav-open");menuButton.setAttribute("aria-expanded",String(open))});
updateCartCount();
if(document.body.dataset.page==="home")renderCards(document.getElementById("featured-products"),products.slice(0,4));
if(document.body.dataset.page==="listing"){
const grid=document.getElementById("all-products"),search=document.getElementById("product-search"),sort=document.getElementById("sort-products"),count=document.getElementById("result-count"),caption=document.getElementById("catalog-caption"),empty=document.getElementById("empty-state");
let category=new URLSearchParams(location.search).get("category")||"all";
if(search)search.value=new URLSearchParams(location.search).get("q")||"";
const categoryInput=document.querySelector('input[name="category"][value="'+category+'"]');if(categoryInput)categoryInput.checked=true;
const applyFilters=()=>{
const term=(search?.value||"").trim().toLocaleLowerCase("fa");
const brands=[...document.querySelectorAll('input[name="brand"]:checked')].map(input=>input.value);
let filtered=products.filter(product=>{
const matchCategory=category==="all"||product.category===category;
const matchBrand=brands.length===0||brands.includes(product.brand);
const content=(product.name+" "+product.brand+" "+product.processor+" "+product.categoryLabel).toLocaleLowerCase("fa");
return matchCategory&&matchBrand&&content.includes(term);
});
switch(sort?.value){case "price-low":filtered.sort((a,b)=>a.price-b.price);break;case "price-high":filtered.sort((a,b)=>b.price-a.price);break;case "name":filtered.sort((a,b)=>a.name.localeCompare(b.name));break;}
renderCards(grid,filtered);count.textContent=fa(filtered.length);caption.textContent=filtered.length?"نمایش "+fa(filtered.length)+" محصول":"نتیجه‌ای پیدا نشد";empty.hidden=filtered.length!==0;grid.hidden=filtered.length===0;
};
document.querySelectorAll('input[name="category"]').forEach(input=>input.addEventListener("change",()=>{category=input.value;applyFilters()}));
document.querySelectorAll('input[name="brand"]').forEach(input=>input.addEventListener("change",applyFilters));
search?.addEventListener("input",applyFilters);sort?.addEventListener("change",applyFilters);
const reset=()=>{category="all";document.querySelector('input[name="category"][value="all"]').checked=true;document.querySelectorAll('input[name="brand"]').forEach(input=>input.checked=false);if(search)search.value="";if(sort)sort.value="featured";applyFilters()};
document.getElementById("clear-filters")?.addEventListener("click",reset);document.getElementById("empty-reset")?.addEventListener("click",reset);applyFilters();
}
if(document.body.dataset.product){
const product=products.find(item=>item.id===document.body.dataset.product);
if(product){
document.title=product.name+" | بایت‌لپ";
const image=document.getElementById("detail-image");if(image){image.src="../assets/images/"+product.image;image.alt=product.name}
document.querySelectorAll("[data-field]").forEach(el=>{const key=el.dataset.field;if(key==="price")el.textContent=money(product.price);else if(key==="oldPrice")el.textContent=product.oldPrice?money(product.oldPrice):"";else if(product[key]!==undefined)el.textContent=product[key]});
document.getElementById("add-to-cart")?.addEventListener("click",()=>addToCart(product.id));
const similar=products.filter(item=>item.id!==product.id&&(item.category===product.category||item.brand===product.brand)).slice(0,3);renderCards(document.getElementById("similar-products"),similar);
}
}
})();