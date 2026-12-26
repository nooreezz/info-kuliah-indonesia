const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"public, max-age=60, s-maxage=300"}});
export async function onRequestGet({params,env}){
 const slug=String(params.slug||"").replace(/\.html$/i,"");
 const article=await env.IK_DB.prepare(`SELECT a.title,a.slug,a.excerpt,a.content,a.category_id,c.name AS category_name,a.featured_image_url,a.author_name,a.published_at,a.updated_at,a.seo_title,a.seo_description
 FROM articles a LEFT JOIN categories c ON c.id=a.category_id WHERE a.slug=? AND a.status='published' LIMIT 1`).bind(slug).first();
 if(!article)return json({ok:false,error:"Artikel tidak ditemukan."},404);
 return json({ok:true,article});
}