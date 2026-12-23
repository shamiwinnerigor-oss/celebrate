"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Check, Loader2, Moon, Sun, UserRound, Mail, ShieldCheck, Palette } from "lucide-react";

type Notice = { kind: "success" | "error"; text: string } | null;

export default function AccountSettings() {
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dark, setDark] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [emailNotice, setEmailNotice] = useState<Notice>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    const storedTheme = localStorage.getItem("celebrate-theme");
    const enabled = storedTheme ? storedTheme === "dark" : document.documentElement.classList.contains("dark");
    setDark(enabled);
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.user) {
        setProfileNotice({ kind: "error", text: "Your account details could not be loaded. Please sign in again." });
      } else {
        setEmail(data.user.email || "");
        setNewEmail(data.user.email || "");
        setDisplayName(String(data.user.user_metadata?.display_name || data.user.user_metadata?.full_name || ""));
      }
      setLoading(false);
    }).catch(() => {
      if (active) {
        setProfileNotice({ kind: "error", text: "Your account details could not be loaded. Please try again." });
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("celebrate-theme", next ? "dark" : "light");
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true); setProfileNotice(null);
    const { error } = await createClient().auth.updateUser({ data: { display_name: displayName.trim() } });
    setSavingProfile(false);
    setProfileNotice(error ? { kind: "error", text: error.message } : { kind: "success", text: "Your profile name has been saved." });
  }

  async function changeEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = newEmail.trim();
    if (!target || target.toLowerCase() === email.toLowerCase()) {
      setEmailNotice({ kind: "error", text: "Enter a different email address." });
      return;
    }
    setSavingEmail(true); setEmailNotice(null);
    const { error } = await createClient().auth.updateUser({ email: target });
    setSavingEmail(false);
    setEmailNotice(error ? { kind: "error", text: error.message } : { kind: "success", text: "Check your inbox to confirm the email change. Your current email remains active until confirmation." });
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordNotice(null);
    if (password.length < 8) {
      setPasswordNotice({ kind: "error", text: "Use at least 8 characters for your new password." });
      return;
    }
    if (password !== confirmPassword) {
      setPasswordNotice({ kind: "error", text: "The passwords do not match." });
      return;
    }
    setSavingPassword(true);
    const { error } = await createClient().auth.updateUser({ password });
    setSavingPassword(false);
    if (error) setPasswordNotice({ kind: "error", text: error.message });
    else {
      setPassword(""); setConfirmPassword("");
      setPasswordNotice({ kind: "success", text: "Your password has been updated." });
    }
  }

  if (loading) return <div className="settings-loading"><Loader2 className="animate-spin" size={20}/> Loading your account settings…</div>;

  const notice = (value: Notice) => value && <p role="status" className={`settings-notice ${value.kind}`}>{value.kind === "success" && <Check size={15}/>} {value.text}</p>;

  return <div className="account-settings">
    <div className="settings-intro"><p className="eyebrow">ACCOUNT & PREFERENCES</p><h2 className="mt-2 text-3xl font-black">Settings</h2><p className="mt-2">Manage your profile, sign-in details and workspace appearance.</p></div>
    <section className="settings-card">
      <div className="settings-card-heading"><span className="settings-icon"><UserRound size={19}/></span><div><h3>Profile</h3><p>Your name shown across your Celebrate workspace.</p></div></div>
      <form onSubmit={saveProfile} className="settings-form">
        <label htmlFor="celebrate-display-name">Display name</label>
        <input id="celebrate-display-name" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Your name" maxLength={60}/>
        {notice(profileNotice)}
        <button className="settings-save" type="submit" disabled={savingProfile}>{savingProfile ? <><Loader2 size={15} className="animate-spin"/> Saving…</> : "Save profile"}</button>
      </form>
    </section>
    <section className="settings-card">
      <div className="settings-card-heading"><span className="settings-icon"><Mail size={19}/></span><div><h3>Email address</h3><p>Change the email address you use to sign in.</p></div></div>
      <div className="settings-current-email"><span>Current email</span><strong>{email || "Not available"}</strong></div>
      <form onSubmit={changeEmail} className="settings-form">
        <label htmlFor="celebrate-new-email">New email address</label>
        <input id="celebrate-new-email" type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)} placeholder="name@example.com" required/>
        {notice(emailNotice)}
        <button className="settings-save secondary" type="submit" disabled={savingEmail}>{savingEmail ? <><Loader2 size={15} className="animate-spin"/> Sending…</> : "Request email change"}</button>
      </form>
    </section>
    <section className="settings-card">
      <div className="settings-card-heading"><span className="settings-icon"><ShieldCheck size={19}/></span><div><h3>Password & security</h3><p>Choose a new password for your account.</p></div></div>
      <form onSubmit={changePassword} className="settings-form">
        <label htmlFor="celebrate-new-password">New password</label>
        <input id="celebrate-new-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" required/>
        <label htmlFor="celebrate-confirm-password">Confirm new password</label>
        <input id="celebrate-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Enter it again" required/>
        {notice(passwordNotice)}
        <button className="settings-save secondary" type="submit" disabled={savingPassword}>{savingPassword ? <><Loader2 size={15} className="animate-spin"/> Updating…</> : "Update password"}</button>
      </form>
    </section>
    <section className="settings-card settings-appearance">
      <div className="settings-card-heading"><span className="settings-icon"><Palette size={19}/></span><div><h3>Appearance</h3><p>Choose the look of your Celebrate workspace on this device.</p></div></div>
      <div className="settings-theme-row"><div className="settings-theme-copy">{dark ? <Moon size={18}/> : <Sun size={18}/>}<div><strong>{dark ? "Dark mode" : "Light mode"}</strong><span>{dark ? "A darker, low-glare workspace." : "A bright, clean workspace."}</span></div></div><button type="button" className="settings-theme-toggle" onClick={toggleTheme} aria-pressed={dark}>{dark ? "Switch to light" : "Switch to dark"}</button></div>
      <p className="settings-footnote">Appearance is saved on this device and applies across Celebrate pages.</p>
    </section>
  </div>;
}
