"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { noteSignIn } from "../actions";

export function LoginForm() {
  const denied = useSearchParams().has("denied");
  const [err, setErr] = useState(denied ? "This account isn't on the MAREX team list. Ask an owner to add you from the Team page." : ""), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) { location.href = "/admin"; return; }
    const sb = createBrowserClient(url, key);
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) { setErr(error.message === "Invalid login credentials" ? "That email and password don't match." : error.message); setBusy(false); return; }
    await noteSignIn();
    location.href = "/admin";
  }
  const [mode, setMode] = useState<"in" | "forgot" | "sent">("in");
  async function forgot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const email = String(new FormData(e.currentTarget).get("email"));
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin/welcome` });
    setBusy(false);
    if (error) setErr(/rate|seconds/i.test(error.message) ? "Too many requests. Wait a few minutes and try again." : error.message); else setMode("sent");
  }
  if (mode === "sent") return <p className="mt-8 rounded-xl bg-[#e8f6ee] px-4 py-3 text-sm font-medium text-[#16572f]">If that email is on the team, a reset link is on its way. Open it on this device, in this browser.</p>;
  if (mode === "forgot") return (
    <form onSubmit={forgot} className="mt-8 space-y-5">
      <p className="text-sm text-slate">Enter your email and we&apos;ll send you a link to set a new password.</p>
      <div><label className="lbl" htmlFor="femail">Email</label><input id="femail" name="email" type="email" autoComplete="username" required className="inp" /></div>
      {err && <p role="alert" className="rounded-xl bg-[#fdeceb] px-4 py-3 text-sm font-medium text-[#912018]">{err}</p>}
      <button disabled={busy} className="abtn abtn-primary h-12 w-full">{busy ? "Sending…" : "Send reset link"}</button>
      <button type="button" onClick={() => { setMode("in"); setErr(""); }} className="w-full text-sm font-semibold text-slate hover:text-ink">Back to sign in</button>
    </form>
  );
  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div><label className="lbl" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required className="inp" /></div>
      <div>
        <label className="lbl" htmlFor="pw">Password</label>
        <div className="relative"><input id="pw" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="inp pr-16" />
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-xs font-semibold text-slate hover:text-ink">{show ? "Hide" : "Show"}</button></div>
      </div>
      {err && <p role="alert" className="rounded-xl bg-[#fdeceb] px-4 py-3 text-sm font-medium text-[#912018]">{err}</p>}
      <button disabled={busy} className="abtn abtn-primary h-12 w-full">{busy ? "Signing in…" : "Sign in"}</button>
      <button type="button" onClick={() => { setMode("forgot"); setErr(""); }} className="w-full text-sm font-semibold text-teal-700 hover:underline">Forgot password?</button>
    </form>
  );
}
