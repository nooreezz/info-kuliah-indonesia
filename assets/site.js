const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=$(".menu-btn"),nav=$(".nav");
if(menu&&nav)menu.addEventListener("click",()=>nav.classList.toggle("open"));
$$("[data-copy-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);b.textContent="Tautan disalin"}catch(e){b.textContent="Salin manual dari alamat browser"}}));
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function cardMarkup(a){const image=a.featured_image_url?'<img src="'+escapeHtml(a.featured_image_url)+'" alt="'+escapeHtml(a.title||"")+'" loading="lazy" style="width:100%;max-height:190px;object-fit:cover">':"";return '<article class="card article-card" data-category="'+escapeHtml(a.category_name||"")+'">'+image+'<div class="card-body"><span class="tag">'+escapeHtml(a.category_name||"Artikel")+'</span><h3>'+escapeHtml(a.title)+'</h3><p>'+escapeHtml(a.excerpt||"Baca panduan selengkapnya.")+'</p><div class="meta">Redaksi · '+(a.published_at?new Date(a.published_at).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"")+'</div><a class="card-link" href="/baca.html?slug='+encodeURIComponent(a.slug)+'">Baca panduan →</a></div></article>'}
async function loadHomepageArticles(){
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 const target=$(".cards");
 if(!target||!$(".hero-main"))return;
 try{
  const response=await fetch("/api/articles",{headers:{"Accept":"application/json"},cache:"no-store"});
  if(!response.ok)throw new Error("CMS belum tersedia");
  const data=await response.json();
  const articles=data.articles||[];
  if(!articles.length){target.innerHTML='<div class="empty">Artikel terbaru sedang disiapkan redaksi.</div>'}
  else target.innerHTML=articles.map(cardMarkup).join("");
  const featured=articles.find(a=>a.category_id==="kip-kuliah")||articles[0];
  const cta=$(".hero-main .btn");
  if(featured&&cta){cta.href="/baca.html?slug="+encodeURIComponent(featured.slug);cta.textContent="Baca "+(featured.category_name==="KIP Kuliah"?"panduan KIP Kuliah":"artikel terbaru")+" →"}
  const filters=$$(".filter"),search=$("#articleSearch");
  let active="Semua";
  const apply=()=>{const q=(search?.value||"").toLowerCase();let count=0;$$(".article-card",target).forEach(card=>{const visible=(active==="Semua"||card.dataset.category===active)&&card.innerText.toLowerCase().includes(q);card.hidden=!visible;if(visible)count++});const empty=$("#noResults");if(empty)empty.hidden=count>0};
  filters.forEach(b=>b.addEventListener("click",()=>{filters.forEach(x=>x.classList.remove("active"));b.classList.add("active");active=b.dataset.filter;apply()}));
  if(search)search.addEventListener("input",apply);
 }catch(error){console.warn("CMS public articles unavailable; static homepage content retained.",error)}
}
loadHomepageArticles();