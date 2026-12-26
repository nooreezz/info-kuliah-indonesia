const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"public, max-age=60, s-maxage=300"}});
export async function onRequestGet({env}){
 const {results=[]}=await env.IK_DB.prepare(`SELECT a.title,a.slug,a.excerpt,a.category_id,c.name AS category_name,a.featured_image_url,a.author_name,a.published_at,a.updated_at,a.seo_title,a.seo_description
 FROM articles a LEFT JOIN categories c ON c.id=a.category_id WHERE a.status='published' ORDER BY COALESCE(a.published_at,a.updated_at) DESC LIMIT 200`).all();
 return json({ok:true,articles:results});
}