const notFound=()=>new Response("Gambar tidak ditemukan.",{status:404,headers:{"Cache-Control":"no-store"}});
export async function onRequestGet({params,env}){
  const key=String(params.key||"");
  if(!/^articles\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(key))return notFound();
  const object=await env.IK_MEDIA.get(key);
  if(!object)return notFound();
  const headers=new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag",object.httpEtag);
  headers.set("X-Content-Type-Options","nosniff");
  headers.set("Content-Security-Policy","default-src 'none'; sandbox");
  headers.set("Cache-Control","public, max-age=31536000, immutable");
  return new Response(object.body,{headers});
}