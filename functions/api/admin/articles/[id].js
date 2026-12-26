const json = (data, status=200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const makeId = () => crypto.randomUUID();
const safeImageUrl = value => { const raw=String(value||"").trim(); if(!raw)return ""; try { const u=new URL(raw); return u.protocol==="https:" ? raw.slice(0,1000) : null; } catch { return null; } };
const slugify = value => String(value || "").normalize("NFKD").toLowerCase()
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);

export async function onRequestGet({ params, env }) {
  const article = await env.IK_DB.prepare(`SELECT a.*,c.name AS category_name FROM articles a
    LEFT JOIN categories c ON c.id=a.category_id WHERE a.id=?`).bind(params.id).first();
  if (!article) return json({ok:false,error:"Artikel tidak ditemukan."},404);
  const revisions = await env.IK_DB.prepare("SELECT id,title,saved_at FROM article_revisions WHERE article_id=? ORDER BY saved_at DESC LIMIT 20").bind(params.id).all();
  return json({ok:true,article,revisions:revisions.results || []});
}

export async function onRequestPatch({ request, params, env, data }) {
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ok:false,error:"Gunakan JSON."},415);
  const raw = await request.text();
  if (raw.length > 250000) return json({ok:false,error:"Konten terlalu besar."},413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ok:false,error:"JSON tidak valid."},400); }
  const current = await env.IK_DB.prepare("SELECT * FROM articles WHERE id=?").bind(params.id).first();
  if (!current) return json({ok:false,error:"Artikel tidak ditemukan."},404);

  const title = body.title === undefined ? current.title : String(body.title).trim();
  const slug = body.slug === undefined ? current.slug : slugify(body.slug);
  const excerpt = body.excerpt === undefined ? current.excerpt : String(body.excerpt).trim();
  const content = body.content === undefined ? current.content : String(body.content);
  const categoryId = body.category_id === undefined ? current.category_id : (body.category_id || null);
  const status = body.status === undefined ? current.status : body.status;
  const image = body.featured_image_url === undefined ? current.featured_image_url : safeImageUrl(body.featured_image_url);\n  if (image === null) return json({ok:false,error:"URL gambar harus menggunakan HTTPS yang valid."},400);
  const seoTitle = body.seo_title === undefined ? current.seo_title : String(body.seo_title).slice(0,180);
  const seoDescription = body.seo_description === undefined ? current.seo_description : String(body.seo_description).slice(0,320);

  if (title.length < 5 || title.length > 180 || !slug) return json({ok:false,error:"Judul atau slug tidak valid."},400);
  if (content.length > 200000 || excerpt.length > 500) return json({ok:false,error:"Ringkasan atau isi artikel terlalu panjang."},400);
  if (!["draft","review","published","archived"].includes(status)) return json({ok:false,error:"Status tidak valid."},400);
  if (categoryId) {
    const category = await env.IK_DB.prepare("SELECT id FROM categories WHERE id=?").bind(categoryId).first();
    if (!category) return json({ok:false,error:"Kategori tidak ditemukan."},400);
  }
  const now = new Date().toISOString();
  const publishedAt = status === "published" ? (current.published_at || now) : current.published_at;
  try {
    await env.IK_DB.batch([
      env.IK_DB.prepare(`UPDATE articles SET title=?,slug=?,excerpt=?,content=?,category_id=?,status=?,featured_image_url=?,seo_title=?,seo_description=?,published_at=?,updated_at=? WHERE id=?`)
        .bind(title,slug,excerpt,content,categoryId,status,image,seoTitle,seoDescription,publishedAt,now,params.id),
      env.IK_DB.prepare("INSERT INTO article_revisions(id,article_id,title,content,saved_at) VALUES(?,?,?,?,?)").bind(makeId(),params.id,title,content,now),
      env.IK_DB.prepare("INSERT INTO audit_logs(id,actor_email,action,entity_type,entity_id,details,created_at) VALUES(?,?,?,?,?,?,?)")
        .bind(makeId(),data.adminEmail,"article.update","article",params.id,JSON.stringify({status,slug}),now)
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes("unique")) return json({ok:false,error:"Slug sudah digunakan."},409);
    return json({ok:false,error:"Perubahan artikel gagal disimpan."},500);
  }
  return json({ok:true,id:params.id,status,slug,updated_at:now});
}
