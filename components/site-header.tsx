"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SiteHeader() {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");
  const isCreator = pathname.startsWith("/create");
  const isCelebration = pathname.startsWith("/c/");
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    try {
      const stored = localStorage.getItem("celebrate-theme");
      const enabled = stored ? stored === "dark" : Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
      setDark(enabled);
      document.documentElement.classList.toggle("dark", enabled);
      const supabase = createClient();
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setSignedIn(Boolean(session?.user));
      });
      unsubscribe = () => subscription.unsubscribe();
      supabase.auth.getSession().then(({ data, error }) => {
        if (active && !error) setSignedIn(Boolean(data.session?.user));
      }).catch(() => { if (active) setSignedIn(false); });
    } catch { setSignedIn(false); }
    return () => { active = false; unsubscribe?.(); };
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("celebrate-theme", next ? "dark" : "light");
  }

  if (isCelebration) return null;
  const publicLinks = [{ href: "/#occasions", label: "Occasions" }, { href: "/#how-it-works", label: "How it works" }, { href: "/#inspiration", label: "Inspiration" }];
  return (
    <header className={`site-header public-site-header sticky top-0 z-50 ${isDashboard ? "workspace-site-header" : ""}`}>
      <div className="container flex h-[78px] items-center justify-between">
        <Link href={signedIn || isDashboard || isCreator ? "/dashboard" : "/"} className="flex items-center gap-2 text-[23px] font-black tracking-[-1.2px]">
          <span className="celebrate-brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M34.7 13.2a16.2 16.2 0 1 0 0 21.6" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/><path d="M25.8 15.4c-5.5 0-9.1 3.6-9.1 8.6s3.6 8.6 9.1 8.6c3.3 0 5.8-1.4 7.2-3.7" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/><path d="M36.8 5.5v8.1m-4-4h8" stroke="#d8ad8e" strokeWidth="2.4" strokeLinecap="round"/></svg></span>
          celebrate<span className="text-[#d77d80]">.</span>
        </Link>
        {isDashboard ? null : isCreator ? (
          <nav className="hidden items-center gap-8 text-sm font-semibold md:flex"><span className="text-[#a66e56]">Create your celebration</span><Link href="/dashboard">My celebrations</Link></nav>
        ) : (
          <nav className="hidden items-center gap-9 text-[13px] font-semibold md:flex">{publicLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>
        )}
        <div className="flex items-center gap-3">
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"} className="theme-toggle grid h-10 w-10 place-items-center rounded-full border"><>{dark ? <Sun size={17}/> : <Moon size={17}/>}</></button>
          {!isDashboard && <div className="hidden items-center gap-5 md:flex">
            {signedIn ? <><Link href="/dashboard" className="text-sm font-semibold">My dashboard</Link>{!isCreator && <Link href="/create" className="public-nav-cta">Create <ArrowUpRight size={15}/></Link>}</> :
              <><Link href="/sign-in" className="text-sm font-semibold">Log in</Link><Link href="/create" className="public-nav-cta">Start creating <ArrowUpRight size={15}/></Link></>}
          </div>}
          {!isDashboard && <button type="button" aria-label="Toggle navigation" onClick={() => setOpen(!open)} className="rounded-full border p-2 md:hidden">{open ? <X size={19}/> : <Menu size={19}/>}</button>}
        </div>
      </div>
      {!isDashboard && open && <div className="container mobile-public-menu grid gap-4 border-t py-5 md:hidden">
        {isCreator ? <Link href="/dashboard" onClick={() => setOpen(false)}>Back to dashboard</Link> : <>{publicLinks.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}{signedIn ? <Link href="/dashboard" onClick={() => setOpen(false)}>My dashboard</Link> : <Link href="/sign-in" onClick={() => setOpen(false)}>Log in</Link>}<Link href="/create" className="public-nav-cta w-fit" onClick={() => setOpen(false)}>Start creating <ArrowUpRight size={15}/></Link></>}
      </div>}
    </header>
  );
}
