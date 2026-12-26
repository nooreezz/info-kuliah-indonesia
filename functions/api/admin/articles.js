const json = (data, status=200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const id = () => crypto.randomUUID();
const safeImageUrl = value => { const raw=String(value||"").trim(); if(!raw)return ""; try { const u=new URL(raw); return u.protocol==="https:" ? raw.slice(0,1000) : null; } catch { return null; } };
const slugify = value => String(value || "").normalize("NFKD").toLowerCase()
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  if (status && !["draft", "review", "published", "archived"].includes(status)) return json({ ok:false, error:"Status tidak valid." }, 400);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
  let query = `SELECT a.id,a.title,a.slug,a.excerpt,a.category_id,c.name AS category_name,a.status,a.featured_image_url,a.author_name,a.published_at,a.created_at,a.updated_at
    FROM articles a LEFT JOIN categories c ON c.id=a.category_id`;
  const params = [];
  if (status) { query += " WHERE a.status=?"; params.push(status); }
  query += " ORDER BY a.updated_at DESC LIMIT ?";
  params.push(limit);
  const [articles, categories] = await Promise.all([
    env.IK_DB.prepare(query).bind(...params).all(),
    env.IK_DB.prepare("SELECT id,name,slug,description,sort_order FROM categories ORDER BY sort_order").all()
  ]);
  return json({ ok:true, articles:articles.results || [], categories:categories.results || [] });
}

export async function onRequestPost({ request, env, data }) {
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ok:false,error:"Gunakan JSON."},415);
  const raw = await request.text();
  if (raw.length > 250000) return json({ok:false,error:"Konten terlalu besar."},413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ok:false,error:"JSON tidak valid."},400); }
  const title = String(body.title || "").trim();
  const content = String(body.content || "");
  const excerpt = String(body.excerpt || "").trim();
  const categoryId = body.category_id ? String(body.category_id) : null;
  const status = ["draft","review","published"].includes(body.status) ? body.status : "draft";
  const slug = slugify(body.slug || title);
  if (title.length < 5 || title.length > 180) return json({ok:false,error:"Judul harus 5–180 karakter."},400);
  if (!slug) return json({ok:false,error:"Slug tidak valid."},400);
  if (content.length > 200000 || excerpt.length > 500) return json({ok:false,error:"Ringkasan atau isi artikel terlalu panjang."},400);
  if (categoryId) {
    const category = await env.IK_DB.prepare("SELECT id FROM categories WHERE id=?").bind(categoryId).first();
    if (!category) return json({ok:false,error:"Kategori tidak ditemukan."},400);
  }
  const articleId = id();
  const now = new Date().toISOString();
  const image = safeImageUrl(body.featured_image_url);\n  if (image === null) return json({ok:false,error:"URL gambar harus menggunakan HTTPS yang valid."},400);
  const seoTitle = String(body.seo_title || "").slice(0,180);
  const seoDescription = String(body.seo_description || "").slice(0,320);
  try {
    await env.IK_DB.batch([
      env.IK_DB.prepare(`INSERT INTO articles(id,title,slug,excerpt,content,category_id,status,featured_image_url,author_name,seo_title,seo_description,published_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(articleId,title,slug,excerpt,content,categoryId,status,image,"Redaksi",seoTitle,seoDescription,status==="published"?now:null,now,now),
      env.IK_DB.prepare("INSERT INTO article_revisions(id,article_id,title,content,saved_at) VALUES(?,?,?,?,?)").bind(id(),articleId,title,content,now),
      env.IK_DB.prepare("INSERT INTO audit_logs(id,actor_email,action,entity_type,entity_id,details,created_at) VALUES(?,?,?,?,?,?,?)")
        .bind(id(),data.adminEmail,"article.create","article",articleId,JSON.stringify({status,slug}),now)
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes("unique")) return json({ok:false,error:"Slug sudah digunakan. Ubah slug artikel."},409);
    return json({ok:false,error:"Artikel gagal disimpan."},500);
  }
  return json({ok:true,id:articleId,status,slug},201);
}
