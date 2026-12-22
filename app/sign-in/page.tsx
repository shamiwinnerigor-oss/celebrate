"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, ArrowLeft } from "lucide-react";

function safeNextPath() {
  const requested = new URLSearchParams(window.location.search).get("next");
  return requested && requested.startsWith("/") && !requested.startsWith("//")
    ? requested
    : "/dashboard";
}

export default function SignIn() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const confirmationError = new URLSearchParams(window.location.search).get("error");
    if (confirmationError === "confirmation") {
      setError(true);
      setMessage("That confirmation link could not be completed. Please request a new sign-up email and try again.");
    }

    try {
      const supabase = createClient();
      supabase.auth.getSession()
        .then(({ data, error: sessionError }) => {
          if (active && !sessionError && data.session) {
            window.location.replace(safeNextPath());
          }
        })
        .catch(() => {
          if (active) {
            setError(true);
            setMessage("We couldn't check your sign-in session. Please refresh and try again.");
          }
        });
    } catch (err) {
      setError(true);
      setMessage(err instanceof Error ? err.message : "Authentication is not configured yet.");
    }

    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError(false);

    try {
      const supabase = createClient();
      const nextPath = safeNextPath();

      if (mode === "signup") {
        const redirectTo = new URL("/auth/callback", window.location.origin);
        redirectTo.searchParams.set("next", nextPath);
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: redirectTo.toString() },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          setMessage("Your account is ready. Redirecting…");
          window.location.assign(nextPath);
        } else {
          setMessage("Account created. Check your email and confirm your address before logging in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        window.location.assign(nextPath);
      }
    } catch (err) {
      setError(true);
      setMessage(err instanceof Error ? err.message : "We couldn't complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page min-h-[calc(100vh-76px)] px-5 py-14">
      <div className="auth-shell mx-auto grid max-w-[960px] overflow-hidden rounded-[30px] bg-white shadow-soft md:grid-cols-2">
        <div className="auth-art relative hidden min-h-[600px] overflow-hidden bg-[#292638] p-10 text-white md:flex md:flex-col md:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#f47c8d55,transparent_40%),radial-gradient(circle_at_80%_80%,#9a83e855,transparent_45%)]" />
          <div className="relative">
            <Link href="/" className="text-2xl font-black">celebrate<span className="text-[#ff8295]">.</span></Link>
            <div className="mt-24">
              <Sparkles size={30} className="text-[#ff9baa]" />
              <h1 className="mt-6 text-5xl font-black leading-tight">Good things are better when shared.</h1>
              <p className="mt-5 leading-7 text-white/65">Keep your celebrations, photos and favorite moments together.</p>
            </div>
          </div>
          <p className="relative text-sm text-white/50">A little more personal. A lot more memorable.</p>
        </div>

        <div className="auth-form p-8 sm:p-12">
          <Link href="/" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-[#817c8b]">
            <ArrowLeft size={16} /> Back home
          </Link>
          <p className="eyebrow">{mode === "signup" ? "Start making memories" : "Welcome back"}</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight">{mode === "signup" ? "Create your account" : "Log in to Celebrate"}</h2>
          <p className="mt-3 text-sm leading-6 text-[#817c8b]">{mode === "signup" ? "Create one account to save, edit and manage all your celebration websites." : "Sign in to return to your saved celebrations and continue creating."}</p>

          <div className="mt-5 rounded-xl border border-[#eee8ee] bg-[#fffaf8] p-4 text-xs leading-5 text-[#756d7b]">
            {mode === "signup" ? <><strong className="block text-[#443b49]">What happens next?</strong>Enter your email and create a password. If email confirmation is enabled, check your inbox and open the confirmation link. Then log in to reach your dashboard.</> : <><strong className="block text-[#443b49]">After you log in</strong>You will go to your dashboard, where you can find saved celebrations, explore mini website templates, create new pages and manage share links.</>}
          </div>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block text-sm font-bold">Email address
              <input autoComplete="email" required type="email" value={email} onChange={event => setEmail(event.target.value)} className="auth-input mt-2 w-full rounded-xl border border-[#e9e5e9] px-4 py-3.5 outline-none focus:border-[#ff7185]" placeholder="you@example.com" />
            </label>
            <label className="block text-sm font-bold">Password
              <input autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={6} type="password" value={password} onChange={event => setPassword(event.target.value)} className="auth-input mt-2 w-full rounded-xl border border-[#e9e5e9] px-4 py-3.5 outline-none focus:border-[#ff7185]" placeholder="At least 6 characters" />
            </label>
            <button disabled={busy} className="btn-primary w-full disabled:opacity-60">
              {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
            </button>
          </form>

          {message && <p role="status" aria-live="polite" className={`mt-4 rounded-xl p-3 text-sm ${error ? "bg-red-50 text-red-700" : "bg-[#fff0e9] text-[#79515b]"}`}>{message}</p>}
          <p className="mt-7 text-center text-sm text-[#817c8b]">
            {mode === "signup" ? "Already have an account?" : "New to Celebrate?"}{" "}
            <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setMessage(""); setError(false); }} className="font-bold text-[#e56b7e]">
              {mode === "signup" ? "Log in" : "Create an account"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
