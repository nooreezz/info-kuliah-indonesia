const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
const TYPES={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
export async function onRequestPost({request,env}){
  const type=request.headers.get("content-type")||"";
  if(!type.toLowerCase().startsWith("multipart/form-data;"))return json({ok:false,error:"Gunakan formulir upload gambar."},415);
  let form;
  try{form=await request.formData()}catch{return json({ok:false,error:"Form upload tidak valid."},400)}
  const file=form.get("file");
  if(!file||typeof file.arrayBuffer!=="function")return json({ok:false,error:"Pilih file gambar terlebih dahulu."},400);
  if(file.size<1||file.size>5*1024*1024)return json({ok:false,error:"Ukuran gambar maksimal 5 MB."},413);
  const ext=TYPES[file.type];
  if(!ext)return json({ok:false,error:"Format yang didukung hanya JPG, PNG, dan WebP."},415);
  const bytes=await file.arrayBuffer();
  const signature=new Uint8Array(bytes.slice(0,12));
  const valid=file.type==="image/jpeg"?signature[0]===0xff&&signature[1]===0xd8&&signature[2]===0xff:
    file.type==="image/png"?signature[0]===0x89&&signature[1]===0x50&&signature[2]===0x4e&&signature[3]===0x47:
    signature[0]===0x52&&signature[1]===0x49&&signature[2]===0x46&&signature[3]===0x46&&signature[8]===0x57&&signature[9]===0x45&&signature[10]===0x42&&signature[11]===0x50;
  if(!valid)return json({ok:false,error:"Isi file tidak sesuai dengan format gambar."},415);
  const key=crypto.randomUUID()+"."+ext;
  await env.IK_MEDIA.put(key,bytes,{httpMetadata:{contentType:file.type,cacheControl:"public, max-age=31536000, immutable"},customMetadata:{originalName:String(file.name||"image").slice(0,120)}});
  return json({ok:true,key,url:new URL("/api/media/"+key,request.url).toString(),name:String(file.name||"gambar").slice(0,120),size:file.size,type:file.type},201);
}