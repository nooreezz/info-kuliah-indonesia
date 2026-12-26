const root=document.querySelector("#articleContent");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paragraphs=s=>String(s??"").trim().split(/\n\s*\n/).filter(Boolean).map(p=>"<p>"+esc(p).replace(/\n/g,"<br>")+"</p>").join("");
(async()=>{
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug){root.innerHTML='<div class="empty">Artikel tidak ditemukan. <a href="/">Kembali ke beranda</a></div>';return}
 try{
  const r=await fetch("/api/articles/"+encodeURIComponent(slug),{headers:{"Accept":"application/json"},cache:"no-store"});
  const d=await r.json();
  if(!r.ok||!d.article)throw new Error("Artikel tidak ditemukan atau belum diterbitkan.");
  const a=d.article;
  document.title=(a.seo_title||a.title)+" | Info Kuliah Indonesia";
  const desc=document.querySelector('meta[name="description"]');if(desc)desc.content=a.seo_description||a.excerpt||"Panduan pendidikan dari Info Kuliah Indonesia.";
  const image=a.featured_image_url?'<img class="article-cover" src="'+esc(a.featured_image_url)+'" alt="'+esc(a.title)+'">':"";
  root.innerHTML='<span class="tag">'+esc(a.category_name||"Artikel")+'</span><h1>'+esc(a.title)+'</h1><div class="meta">'+esc(a.author_name||"Redaksi Info Kuliah Indonesia")+' · '+(a.published_at?new Date(a.published_at).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}):"")+'</div>'+(a.excerpt?'<p class="lead">'+esc(a.excerpt)+'</p>':"")+image+'<div class="article-content">'+paragraphs(a.content)+'</div><div class="share"><a href="/">← Kembali ke beranda</a></div><p class="small">Periksa sumber resmi untuk informasi terbaru. <a href="/disclaimer.html">Baca disclaimer.</a></p>';
 }catch(e){root.innerHTML='<div class="empty">'+esc(e.message)+' <a href="/">Kembali ke beranda</a></div>'}
})();