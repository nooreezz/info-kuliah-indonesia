const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function safeContent(input){
 let s=String(input||"").replace(/<\s*(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,"");
 s=s.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,"").replace(/javascript\s*:/gi,"");
 const allowed=new Set(["p","h2","h3","h4","ul","ol","li","strong","b","em","i","blockquote","br","hr","a"]);
 return s.replace(/<\/?([a-z0-9-]+)\b([^>]*)>/gi,(whole,tag,attrs)=>{
  tag=tag.toLowerCase();if(!allowed.has(tag))return "";
  if(whole.startsWith("</"))return tag==="br"||tag==="hr"?"":"</"+tag+">";
  if(tag==="a"){const m=attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);const href=(m?.[1]||m?.[2]||m?.[3]||"").trim();if(href && /^(https?:\/\/|\/|#)/i.test(href))return '<a href="'+esc(href)+'" rel="nofollow noopener">';return "<a>";}
  return tag==="br"||tag==="hr"?"<"+tag+">":"<"+tag+">";
 });
}
function shell({title,description,body,slug,category,date,image,excerpt,url}){
 const canonical=new URL("/artikel/"+encodeURIComponent(slug)+".html",url).href;
 return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Info Kuliah Indonesia</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="article"><link rel="canonical" href="${esc(canonical)}"><link rel="stylesheet" href="/assets/style.css"></head><body><header class="site-header"><div class="container header-inner"><a class="brand" href="/"><span class="brand-mark">✦</span><span>INFO KULIAH INDONESIA<small>Informasi Beasiswa • Kuliah • Masa Depan</small></span></a><nav class="nav"><a href="/">Beranda</a><a href="/kategori/kip-kuliah.html">KIP Kuliah</a><a href="/kategori/beasiswa.html">Beasiswa</a><a href="/kategori/snbp-snbt.html">SNBP & SNBT</a><a href="/kategori/kampus.html">Kampus</a><a href="/kategori/tips-panduan.html">Tips & Panduan</a></nav></div></header><main class="container"><div class="article-layout"><article class="article"><span class="tag">${esc(category)}</span><h1>${esc(title)}</h1><div class="meta">Redaksi Info Kuliah Indonesia · ${esc(date)}</div>${image?'<img src="'+esc(image)+'" alt="" style="width:100%;height:auto;border-radius:14px;margin:20px 0">':""}<p class="lead">${esc(excerpt)}</p>${body}<p class="small">Informasi dapat berubah. Periksa sumber resmi dan baca <a href="/disclaimer.html">disclaimer</a>.</p><div class="share"><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Bagikan Facebook</a><a href="https://wa.me/?text=${encodeURIComponent(title+" "+url)}" target="_blank" rel="noopener">Bagikan WhatsApp</a></div></article></div></main><footer class="footer"><div class="container"><p>© 2026 Info Kuliah Indonesia. Informasi dapat berubah; periksa sumber resmi.</p><a href="/tentang.html">Tentang</a><a href="/kontak.html">Kontak</a><a href="/privasi.html">Privasi</a><a href="/disclaimer.html">Disclaimer</a></div></footer></body></html>`;
}
export async function onRequestGet({params,env,request}){
 const slug=String(params.slug||"").replace(/\.html$/,"");
 const a=await env.IK_DB.prepare(`SELECT a.*,c.name AS category_name FROM articles a LEFT JOIN categories c ON c.id=a.category_id WHERE a.slug=? AND a.status='published'`).bind(slug).first();
 if(!a)return new Response("Artikel tidak ditemukan.",{status:404,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
 const title=a.seo_title||a.title,description=a.seo_description||a.excerpt||a.title;
 const date=a.published_at?new Date(a.published_at).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}):"";
 const html=shell({title,description,body:safeContent(a.content),slug:a.slug,category:a.category_name||"Artikel",date,image:a.featured_image_url||"",excerpt:a.excerpt||"",url:request.url});
 return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=60, s-maxage=300"}});
}