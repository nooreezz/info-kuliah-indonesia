export async function onRequestGet({env,request}){
 const {results=[]}=await env.IK_DB.prepare("SELECT slug,updated_at FROM articles WHERE status='published' ORDER BY updated_at DESC").all();
 const base=new URL(request.url).origin;
 const urls=[{loc:base+"/",lastmod:new Date().toISOString()},...results.map(a=>({loc:base+"/artikel/"+encodeURIComponent(a.slug)+".html",lastmod:a.updated_at||new Date().toISOString()}))];
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(x=>'<url><loc>'+x.loc.replace(/&/g,"&amp;")+'</loc><lastmod>'+new Date(x.lastmod).toISOString().slice(0,10)+'</lastmod></url>').join("")+'</urlset>';
 return new Response(xml,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=300"}});
}