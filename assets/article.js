const root=document.querySelector("#articleContent");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const inlineMd=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
const paragraphs=s=>{const lines=String(s??"").trim().split(/\r?\n/);let out="",list=false,quote=false;const close=()=>{if(list){out+="</ul>";list=false}if(quote){out+="</blockquote>";quote=false}};for(const raw of lines){const line=raw.trim();if(!line){close();continue}if(line.startsWith("- ")){if(quote){out+="</blockquote>";quote=false}if(!list){out+="<ul>";list=true}out+="<li>"+inlineMd(line.slice(2))+"</li>";continue}close();if(line.startsWith("## ")){out+="<h2>"+inlineMd(line.slice(3))+"</h2>";continue}if(line.startsWith("> ")){if(!quote){out+="<blockquote>";quote=true}out+="<p>"+inlineMd(line.slice(2))+"</p>";continue}out+="<p>"+inlineMd(line)+"</p>"}close();return out};
const categoryPaths={"kip-kuliah":"/kategori/kip-kuliah.html","beasiswa":"/kategori/beasiswa.html","snbp-snbt":"/kategori/snbp-snbt.html","kampus":"/kategori/kampus.html","tips-panduan":"/kategori/tips-panduan.html"};
function setMeta(name,value,property=false){let el=document.querySelector((property?'meta[property="':'meta[name="')+name+'"]');if(!el){el=document.createElement("meta");el.setAttribute(property?"property":"name",name);document.head.appendChild(el)}el.content=value||""}
function setCanonical(url){let el=document.querySelector('link[rel="canonical"]');if(!el){el=document.createElement("link");el.rel="canonical";document.head.appendChild(el)}el.href=url}
function dateText(s){return s?new Date(s).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}):""}
function miniCard(a){return '<a class="related-item" href="/baca.html?slug='+encodeURIComponent(a.slug)+'">'+(a.featured_image_url?'<img src="'+esc(a.featured_image_url)+'" alt="" loading="lazy">':'')+'<span><strong>'+esc(a.title)+'</strong><small>'+esc(a.category_name||"Artikel")+'</small></span></a>'}
(async()=>{
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug){root.innerHTML='<div class="empty">Artikel tidak ditemukan. <a href="/">Kembali ke beranda</a></div>';return}
 try{
  const [r,listResponse]=await Promise.all([
   fetch("/api/articles/"+encodeURIComponent(slug),{headers:{"Accept":"application/json"},cache:"no-store"}),
   fetch("/api/articles",{headers:{"Accept":"application/json"},cache:"no-store"})
  ]);
  const d=await r.json();
  if(!r.ok||!d.article)throw new Error("Artikel tidak ditemukan atau belum diterbitkan.");
  const a=d.article;
  const listData=listResponse.ok?await listResponse.json():{articles:[]};
  const all=listData.articles||[];
  const title=a.seo_title||a.title;
  const description=a.seo_description||a.excerpt||"Panduan pendidikan dari Info Kuliah Indonesia.";
  const url=location.origin+"/baca.html?slug="+encodeURIComponent(a.slug);
  document.title=title+" | Info Kuliah Indonesia";
  setMeta("description",description);setMeta("og:type","article",true);setMeta("og:title",title,true);setMeta("og:description",description,true);setMeta("og:url",url,true);
  setMeta("twitter:card","summary_large_image");setMeta("twitter:title",title);setMeta("twitter:description",description);
  if(a.featured_image_url){setMeta("og:image",a.featured_image_url,true);setMeta("twitter:image",a.featured_image_url)}
  setCanonical(url);
  const categoryUrl=categoryPaths[a.category_id]||"/";
  const image=a.featured_image_url?'<img class="article-cover" src="'+esc(a.featured_image_url)+'" alt="'+esc(a.title)+'" loading="eager">':"";
  const date=dateText(a.published_at);
  const share="https://wa.me/?text="+encodeURIComponent(a.title+" "+url);
  const same=all.filter(x=>x.slug!==a.slug&&x.category_id===a.category_id);
  const related=(same.length?same:all.filter(x=>x.slug!==a.slug)).slice(0,3);
  const ordered=all.slice().sort((x,y)=>new Date(y.published_at||y.updated_at||0)-new Date(x.published_at||x.updated_at||0));
  const pos=ordered.findIndex(x=>x.slug===a.slug);
  const newer=pos>0?ordered[pos-1]:null,older=pos>=0?ordered[pos+1]:null;
  root.innerHTML='<a class="article-back" href="'+categoryUrl+'">← '+esc(a.category_name||"Artikel")+'</a><span class="tag">'+esc(a.category_name||"Artikel")+'</span><h1>'+esc(a.title)+'</h1><div class="meta">'+esc(a.author_name||"Redaksi Info Kuliah Indonesia")+(date?" · "+date:"")+'</div>'+(a.excerpt?'<p class="lead">'+esc(a.excerpt)+'</p>':"")+image+'<div class="article-content">'+paragraphs(a.content)+'</div><div class="share"><a href="'+esc(share)+'" target="_blank" rel="noopener noreferrer">Bagikan melalui WhatsApp</a><button type="button" id="copyArticleLink">Salin tautan</button></div><nav class="article-pagination" aria-label="Navigasi artikel">'+(older?'<a href="/baca.html?slug='+encodeURIComponent(older.slug)+'"><small>Artikel sebelumnya</small><strong>← '+esc(older.title)+'</strong></a>':'<span></span>')+(newer?'<a class="next" href="/baca.html?slug='+encodeURIComponent(newer.slug)+'"><small>Artikel berikutnya</small><strong>'+esc(newer.title)+' →</strong></a>':'<span></span>')+'</nav><p class="small">Periksa sumber resmi untuk informasi terbaru. <a href="/disclaimer.html">Baca disclaimer.</a></p>';
  const layout=root.closest(".article-layout");
  if(layout){let side=layout.querySelector(".sidebar");if(!side){side=document.createElement("aside");side.className="sidebar";layout.appendChild(side)}side.innerHTML='<section class="toc"><h3>Jelajahi</h3><a href="/">Beranda</a><a href="'+categoryUrl+'">Semua '+esc(a.category_name||"artikel")+'</a><a href="/tentang.html">Tentang redaksi</a></section><section class="toc"><h3>Artikel terkait</h3>'+(related.length?related.map(miniCard).join(""):'<p class="small">Belum ada artikel terkait.</p>')+'</section>'}
  document.querySelector("#copyArticleLink")?.addEventListener("click",async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(url);b.textContent="Tautan disalin"}catch{b.textContent="Salin dari alamat browser"}});
  const structured={"@context":"https://schema.org","@type":"Article","headline":a.title,"description":description,"datePublished":a.published_at||undefined,"dateModified":a.updated_at||a.published_at||undefined,"author":{"@type":"Organization","name":a.author_name||"Redaksi Info Kuliah Indonesia"},"publisher":{"@type":"Organization","name":"Info Kuliah Indonesia"},"mainEntityOfPage":url};
  if(a.featured_image_url)structured.image=[a.featured_image_url];
  const ld=document.createElement("script");ld.type="application/ld+json";ld.textContent=JSON.stringify(structured);document.head.appendChild(ld);
 }catch(e){root.innerHTML='<div class="empty">'+esc(e.message)+' <a href="/">Kembali ke beranda</a></div>'}
})();