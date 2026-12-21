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
    </form>
  );
}
