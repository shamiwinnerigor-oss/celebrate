import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
export const revalidate=0;
async function getCelebration(slug:string){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return null;
 const supabase=createClient(url,key);
 const {data,error}=await supabase.from("celebrations").select("title,recipient,message,occasion,theme_bg,theme_ink,theme_accent,photos,created_at").eq("slug",slug).eq("published",true).single();
 return error?null:data;
}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const data=await getCelebration(slug);
 if(!data)return {title:"Celebration not found | Celebrate"};
 const title=String(data.title||"A special celebration");
 const description=String(data.message||"A personal celebration made with love.").slice(0,155);
 const photos=Array.isArray(data.photos)?data.photos as string[]:[];
 const image=photos[0];
 return {title:`${title} | Celebrate`,description,openGraph:{title,description,type:"website",...(image?{images:[{url:image,alt:title}]}:{})},twitter:{card:image?"summary_large_image":"summary",title,description,...(image?{images:[image]}:{})}};
}
export default async function CelebrationPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const data=await getCelebration(slug);if(!data)notFound();
 const bg=data.theme_bg||"#fff0ed",ink=data.theme_ink||"#49333b",accent=data.theme_accent||"#e87989";const photos=Array.isArray(data.photos)?data.photos as string[]:[];
 return <main style={{background:bg,color:ink}}>
  <section className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden px-6 py-24 text-center" style={{background:`radial-gradient(circle at 15% 20%,${accent}33,transparent 35%),linear-gradient(135deg,${bg},${accent}22)`}}>
   <span className="text-5xl">✦</span><p className="mt-8 text-xs font-black uppercase tracking-[.28em]" style={{color:accent}}>{String(data.occasion).replaceAll("-"," ")} celebration</p>
   <h1 className="mt-5 max-w-4xl text-5xl font-black leading-[1.06] tracking-[-2px] sm:text-7xl">{data.title}</h1><p className="mt-6 text-xl opacity-70">Made especially for {data.recipient}</p>
   <div className="mt-12 animate-bounce text-2xl opacity-60">↓</div><p className="mt-2 text-xs font-bold uppercase tracking-[.18em] opacity-50">Scroll to explore</p>
  </section>
  <section className="mx-auto max-w-3xl px-6 py-24 text-center"><p className="text-xs font-black uppercase tracking-[.22em]" style={{color:accent}}>A message for you</p><p className="mt-8 whitespace-pre-wrap text-xl leading-[2] sm:text-2xl">{data.message}</p><div className="mt-10 text-3xl">♡</div></section>
  {photos.length>0&&<section className="mx-auto max-w-6xl px-5 pb-24"><p className="mb-10 text-center text-xs font-black uppercase tracking-[.22em]" style={{color:accent}}>Our little collection of memories</p><div className="columns-1 gap-5 sm:columns-2 lg:columns-3">{photos.map((photo,i)=><div key={photo+i} className="mb-5 break-inside-avoid overflow-hidden rounded-2xl"><img src={photo} alt={`Celebration memory ${i+1}`} className="h-auto w-full object-cover"/></div>)}</div></section>}
  <section className="px-6 pb-24 text-center"><div className="mx-auto max-w-2xl rounded-[28px] p-10" style={{background:`${accent}18`}}><span className="text-3xl">✨</span><h2 className="mt-5 text-3xl font-black">The best moments are the ones we share.</h2><p className="mt-4 text-sm opacity-60">Keep this link close. Come back whenever you want to relive this moment.</p></div><p className="mt-12 text-xs font-bold opacity-45">A celebration made with love on Celebrate.</p></section>
 </main>;
}