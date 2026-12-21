"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Sparkles } from "lucide-react";
export function SiteHeader(){
 const [open,setOpen]=useState(false);
 return <header className="sticky top-0 z-50 border-b border-[#f1edf0]/90 bg-[#fffdfa]/90 backdrop-blur-xl">
  <div className="container flex h-[76px] items-center justify-between">
   <Link href="/" className="flex items-center gap-2 text-[23px] font-black tracking-[-1.2px]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#292638] text-white"><Sparkles size={19}/></span>celebrate<span className="text-[#ff7185]">.</span></Link>
   <nav className="hidden items-center gap-8 text-sm font-semibold text-[#6f6b79] md:flex"><a href="/#occasions" className="hover:text-[#292638]">Occasions</a><a href="/#how-it-works" className="hover:text-[#292638]">How it works</a><a href="/#inspiration" className="hover:text-[#292638]">Inspiration</a></nav>
   <div className="hidden items-center gap-3 md:flex"><Link href="/sign-in" className="px-3 py-2 text-sm font-bold">Log in</Link><Link href="/create" className="btn-primary text-sm">Create a celebration <span>↗</span></Link></div>
   <button aria-label="Toggle navigation" onClick={()=>setOpen(!open)} className="rounded-xl border p-2 md:hidden">{open?<X size={20}/>:<Menu size={20}/>}</button>
  </div>
  {open&&<div className="container grid gap-4 border-t py-5 md:hidden"><a href="/#occasions" onClick={()=>setOpen(false)}>Occasions</a><a href="/#how-it-works" onClick={()=>setOpen(false)}>How it works</a><Link href="/sign-in">Log in</Link><Link href="/create" className="btn-primary">Create a celebration</Link></div>}
 </header>;
}