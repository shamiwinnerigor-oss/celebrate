"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Sparkles, Moon, Sun } from "lucide-react";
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

      supabase.auth.getSession()
        .then(({ data, error }) => {
          if (active && !error) setSignedIn(Boolean(data.session?.user));
        })
        .catch(() => {
          if (active) setSignedIn(false);
        });
    } catch {
      setSignedIn(false);
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("celebrate-theme", next ? "dark" : "light");
  }

  if (isCelebration) return null;

  return (
    <header className="site-header sticky top-0 z-50 border-b border-[#f1edf0]/90 bg-[#fffdfa]/90 backdrop-blur-xl">
      <div className="container flex h-[76px] items-center justify-between">
        <Link href={signedIn || isDashboard || isCreator ? "/dashboard" : "/"} className="flex items-center gap-2 text-[23px] font-black tracking-[-1.2px]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#292638] text-white"><Sparkles size={19} /></span>
          celebrate<span className="text-[#ff7185]">.</span>
        </Link>
        {isDashboard ? (
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#6f6b79] md:flex">
            <Link href="/dashboard">My celebrations</Link><Link href="/create">Create new</Link>
          </nav>
        ) : isCreator ? (
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#6f6b79] md:flex">
            <span className="text-[#e56b7e]">Celebration studio</span><Link href="/dashboard">My celebrations</Link>
          </nav>
        ) : (
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#6f6b79] md:flex">
            <a href="/#occasions">Occasions</a><a href="/#how-it-works">How it works</a><a href="/#inspiration">Inspiration</a>
          </nav>
        )}
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"} className="theme-toggle grid h-10 w-10 place-items-center rounded-full border border-[#e9e5e9] bg-white text-[#514b5b]">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="hidden items-center gap-3 md:flex">
            {signedIn ? (
              isDashboard ? <Link href="/create" className="btn-primary text-sm">Create a celebration ↗</Link> :
              isCreator ? <Link href="/dashboard" className="px-3 py-2 text-sm font-bold">Exit studio</Link> :
              <><Link href="/dashboard" className="px-3 py-2 text-sm font-bold">My dashboard</Link><Link href="/create" className="btn-primary text-sm">Create a celebration ↗</Link></>
            ) : <><Link href="/sign-in" className="px-3 py-2 text-sm font-bold">Log in</Link><Link href="/create" className="btn-primary text-sm">Create a celebration ↗</Link></>}
          </div>
          <button type="button" aria-label="Toggle navigation" onClick={() => setOpen(!open)} className="rounded-xl border p-2 md:hidden">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && <div className="container grid gap-4 border-t py-5 md:hidden">
        {isDashboard ? <><Link href="/dashboard" onClick={() => setOpen(false)}>My celebrations</Link><Link href="/create" onClick={() => setOpen(false)}>Create new</Link></> :
          isCreator ? <Link href="/dashboard" onClick={() => setOpen(false)}>Back to dashboard</Link> :
          <><a href="/#occasions" onClick={() => setOpen(false)}>Occasions</a><a href="/#how-it-works" onClick={() => setOpen(false)}>How it works</a>{signedIn ? <Link href="/dashboard" onClick={() => setOpen(false)}>My dashboard</Link> : <Link href="/sign-in" onClick={() => setOpen(false)}>Log in</Link>}<Link href="/create" className="btn-primary" onClick={() => setOpen(false)}>Create a celebration</Link></>}
      </div>}
    </header>
  );
}
