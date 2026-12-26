const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=$(".menu-btn"),nav=$(".nav");
if(menu&&nav)menu.addEventListener("click",()=>nav.classList.toggle("open"));
$$("[data-copy-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);b.textContent="Tautan disalin"}catch(e){b.textContent="Salin manual dari alamat browser"}}));
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const categorySlugs={"kip-kuliah":"kip-kuliah","beasiswa":"beasiswa","snbp-snbt":"snbp-snbt","kampus":"kampus","tips-panduan":"tips-panduan"};
function cardMarkup(a){const image=a.featured_image_url?'<img src="'+escapeHtml(a.featured_image_url)+'" alt="" loading="lazy" style="width:100%;max-height:190px;object-fit:cover">':"";return '<article class="card article-card" data-category="'+escapeHtml(a.category_name||"")+'">'+image+'<div class="card-body"><span class="tag">'+escapeHtml(a.category_name||"Artikel")+'</span><h3>'+escapeHtml(a.title)+'</h3><p>'+escapeHtml(a.excerpt||"Baca panduan selengkapnya.")+'</p><div class="meta">Redaksi · '+(a.published_at?new Date(a.published_at).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"")+'</div><a class="card-link" href="/baca.html?slug='+encodeURIComponent(a.slug)+'">Baca panduan →</a></div></article>'}
async function loadPublishedArticles(){
 const path=location.pathname;
 const isCategory=path.startsWith("/kategori/");
 const slug=isCategory?path.split("/").pop().replace(/\.html$/,""):"";
 const categoryMap={"kip-kuliah":"KIP Kuliah","beasiswa":"Beasiswa","snbp-snbt":"SNBP & SNBT","kampus":"Kampus","tips-panduan":"Tips & Panduan"};
 const target=isCategory?$(".cards"):$(".cards .article-card")?.parentElement;
 if(!target)return;
 try{
  const response=await fetch("/api/articles",{headers:{"Accept":"application/json"},cache:"no-store"});
  if(!response.ok)return;
  const data=await response.json();
  let articles=data.articles||[];
  if(isCategory)articles=articles.filter(a=>a.category_id===categorySlugs[slug]);
  if(!articles.length){
   if(isCategory)target.innerHTML='<div class="empty">Belum ada artikel terbit pada kategori '+escapeHtml(categoryMap[slug]||"ini")+'.</div>';
   else target.innerHTML='<div class="empty">Artikel terbaru sedang disiapkan redaksi.</div>';
  }else target.innerHTML=articles.map(cardMarkup).join("");
  const filters=$$(".filter"),search=$("#articleSearch");
  let active="Semua";
  const apply=()=>{const q=(search?.value||"").toLowerCase();let count=0;$$(".article-card",target).forEach(card=>{const visible=(active==="Semua"||card.dataset.category===active)&&card.innerText.toLowerCase().includes(q);card.hidden=!visible;if(visible)count++});const empty=$("#noResults");if(empty)empty.hidden=count>0};
  filters.forEach(b=>b.addEventListener("click",()=>{filters.forEach(x=>x.classList.remove("active"));b.classList.add("active");active=b.dataset.filter;apply()}));
  if(search)search.addEventListener("input",apply);
 }catch(error){console.warn("CMS public articles unavailable",error)}
}
loadPublishedArticles();