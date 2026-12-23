"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun, ArrowUpRight, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SiteHeader() {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");
  const isCreator = pathname.startsWith("/create");
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [accountEmail, setAccountEmail] = useState("");
  const [dark, setDark] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState("overview");

  useEffect(() => {
    const syncActiveTab = () => setActiveWorkspaceTab(new URLSearchParams(window.location.search).get("tab") || "overview");
    syncActiveTab();
    window.addEventListener("popstate", syncActiveTab);
    return () => window.removeEventListener("popstate", syncActiveTab);
  }, []);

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
        if (active) { setSignedIn(Boolean(session?.user)); setAccountEmail(session?.user?.email || ""); }
      });
      unsubscribe = () => subscription.unsubscribe();
      supabase.auth.getSession().then(({ data, error }) => {
        if (active && !error) { setSignedIn(Boolean(data.session?.user)); setAccountEmail(data.session?.user?.email || ""); }
      }).catch(() => { if (active) setSignedIn(false); });
    } catch { setSignedIn(false); }
    return () => { active = false; unsubscribe?.(); };
  }, []);

  async function signOut() { await createClient().auth.signOut(); window.location.assign("/"); }

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("celebrate-theme", next ? "dark" : "light");
  }

  const publicLinks = [{ href: "/#occasions", label: "Occasions" }, { href: "/#how-it-works", label: "How it works" }, { href: "/#inspiration", label: "Inspiration" }];
  const workspaceLinks = [{ href: "/dashboard", label: "Overview" }, { href: "/dashboard?tab=templates", label: "Templates" }, { href: "/dashboard?tab=celebrations", label: "Celebrations" }, { href: "/dashboard?tab=drafts", label: "Drafts" }, { href: "/dashboard?tab=shared", label: "Shared" }, { href: "/dashboard?tab=favorites", label: "Favorites" }, { href: "/dashboard?tab=settings", label: "Settings" }];

  // Shared celebration pages are standalone experiences, without platform navigation.
  if (pathname.startsWith("/c/")) return null;

  return (
    <header className="site-header floating-site-header">
      <div className="floating-nav-shell">
        <Link href={signedIn || isDashboard || isCreator ? "/dashboard" : "/"} className="floating-brand" aria-label="Celebrate home">
          <span className="celebrate-brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M34.7 13.2a16.2 16.2 0 1 0 0 21.6" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/><path d="M25.8 15.4c-5.5 0-9.1 3.6-9.1 8.6s3.6 8.6 9.1 8.6c3.3 0 5.8-1.4 7.2-3.7" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/><path d="M36.8 5.5v8.1m-4-4h8" stroke="#d8ad8e" strokeWidth="2.4" strokeLinecap="round"/></svg></span>
          <span className="floating-brand-word">celebrate<span className="floating-brand-dot">.</span></span>
        </Link>

        <nav className="floating-nav-links" aria-label="Main navigation">
          {isDashboard ? workspaceLinks.map(link => <a key={link.href} href={link.href} aria-current={activeWorkspaceTab === (link.href.split("tab=")[1] || "overview") ? "page" : undefined}>{link.label}</a>) :
            isCreator ? <><Link href="/dashboard">My celebrations</Link><span className="floating-nav-current">Create</span></> :
            <>{publicLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</>}
        </nav>

        <div className="floating-nav-actions">
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"} className="floating-theme-toggle">{dark ? <Sun size={16}/> : <Moon size={16}/>}</button>
          {signedIn ? <><Link href="/dashboard?tab=settings" className="floating-account-chip" title={accountEmail || "Account"}><span className="floating-account-avatar">{(accountEmail.split("@")[0] || "U").slice(0,2).toUpperCase()}</span><span className="floating-account-email">{accountEmail || "My account"}</span></Link><button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="floating-signout"><LogOut size={15}/></button><Link href={isCreator ? "/dashboard" : "/create"} className="floating-nav-cta">{isCreator ? "Dashboard" : "Create"} <ArrowUpRight size={14}/></Link></> : <Link href="/sign-in" className="floating-nav-login">Log in</Link>}
          <button type="button" aria-label="Toggle navigation" onClick={() => setOpen(!open)} className="floating-menu-toggle">{open ? <X size={18}/> : <Menu size={18}/>}</button>
        </div>
      </div>
      {open && <div className="floating-mobile-menu">
        {(isDashboard ? workspaceLinks : publicLinks).map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
        {isCreator && <Link href="/dashboard" onClick={() => setOpen(false)}>My celebrations</Link>}
        {signedIn ? <><Link href="/create" onClick={() => setOpen(false)}>Create a celebration</Link><Link href="/dashboard?tab=settings" onClick={() => setOpen(false)}>Account settings</Link><button type="button" onClick={signOut} className="floating-mobile-signout">Sign out</button></> : <Link href="/sign-in" onClick={() => setOpen(false)}>Log in</Link>}
      </div>}
    </header>
  );
}
