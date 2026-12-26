const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=$(".menu-btn"),nav=$(".nav");
if(menu&&nav)menu.addEventListener("click",()=>nav.classList.toggle("open"));
const search=$("#articleSearch"),cards=$$(".article-card"),filters=$$(".filter");
let active="Semua";
function filterCards(){const q=(search?.value||"").toLowerCase();let n=0;cards.forEach(c=>{const ok=(active==="Semua"||c.dataset.category===active)&&c.innerText.toLowerCase().includes(q);c.hidden=!ok;if(ok)n++});const empty=$("#noResults");if(empty)empty.hidden=n>0;}
filters.forEach(b=>b.addEventListener("click",()=>{filters.forEach(x=>x.classList.remove("active"));b.classList.add("active");active=b.dataset.filter;filterCards()}));
if(search)search.addEventListener("input",filterCards);
$$("[data-copy-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);b.textContent="Tautan disalin"}catch(e){b.textContent="Salin manual dari alamat browser"}}));