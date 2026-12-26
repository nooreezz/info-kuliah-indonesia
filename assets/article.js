const root=document.querySelector("#articleContent");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paragraphs=s=>String(s??"").trim().split(/\n\s*\n/).filter(Boolean).map(p=>"<p>"+esc(p).replace(/\n/g,"<br>")+"</p>").join("");
function setMeta(name,value,property=false){let el=document.querySelector((property?'meta[property="':'meta[name="')+name+'"]');if(!el){el=document.createElement("meta");el.setAttribute(property?"property":"name",name);document.head.appendChild(el)}el.content=value||""}
function setCanonical(url){let el=document.querySelector('link[rel="canonical"]');if(!el){el=document.createElement("link");el.rel="canonical";document.head.appendChild(el)}el.href=url}
(async()=>{
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug){root.innerHTML='<div class="empty">Artikel tidak ditemukan. <a href="/">Kembali ke beranda</a></div>';return}
 try{
  const r=await fetch("/api/articles/"+encodeURIComponent(slug),{headers:{"Accept":"application/json"},cache:"no-store"});
  const d=await r.json();
  if(!r.ok||!d.article)throw new Error("Artikel tidak ditemukan atau belum diterbitkan.");
  const a=d.article;
  const title=a.seo_title||a.title;
  const description=a.seo_description||a.excerpt||"Panduan pendidikan dari Info Kuliah Indonesia.";
  const url=location.origin+"/baca.html?slug="+encodeURIComponent(a.slug);
  document.title=title+" | Info Kuliah Indonesia";
  setMeta("description",description);
  setMeta("og:type","article",true);setMeta("og:title",title,true);setMeta("og:description",description,true);setMeta("og:url",url,true);
  setMeta("twitter:card","summary_large_image");setMeta("twitter:title",title);setMeta("twitter:description",description);
  if(a.featured_image_url){setMeta("og:image",a.featured_image_url,true);setMeta("twitter:image",a.featured_image_url)}
  setCanonical(url);
  const image=a.featured_image_url?'<img class="article-cover" src="'+esc(a.featured_image_url)+'" alt="'+esc(a.title)+'" loading="lazy">':"";
  const date=a.published_at?new Date(a.published_at).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}):"";
  const share="https://wa.me/?text="+encodeURIComponent(a.title+" "+url);
  root.innerHTML='<span class="tag">'+esc(a.category_name||"Artikel")+'</span><h1>'+esc(a.title)+'</h1><div class="meta">'+esc(a.author_name||"Redaksi Info Kuliah Indonesia")+(date?" · "+date:"")+'</div>'+(a.excerpt?'<p class="lead">'+esc(a.excerpt)+'</p>':"")+image+'<div class="article-content">'+paragraphs(a.content)+'</div><div class="share"><a href="/">← Kembali ke beranda</a> · <a href="'+esc(share)+'" target="_blank" rel="noopener noreferrer">Bagikan melalui WhatsApp</a></div><p class="small">Periksa sumber resmi untuk informasi terbaru. <a href="/disclaimer.html">Baca disclaimer.</a></p>';
  const structured={"@context":"https://schema.org","@type":"Article","headline":a.title,"description":description,"datePublished":a.published_at||undefined,"dateModified":a.updated_at||a.published_at||undefined,"author":{"@type":"Organization","name":a.author_name||"Redaksi Info Kuliah Indonesia"},"publisher":{"@type":"Organization","name":"Info Kuliah Indonesia"},"mainEntityOfPage":url};
  if(a.featured_image_url)structured.image=[a.featured_image_url];
  const ld=document.createElement("script");ld.type="application/ld+json";ld.textContent=JSON.stringify(structured);document.head.appendChild(ld);
 }catch(e){root.innerHTML='<div class="empty">'+esc(e.message)+' <a href="/">Kembali ke beranda</a></div>'}
})();