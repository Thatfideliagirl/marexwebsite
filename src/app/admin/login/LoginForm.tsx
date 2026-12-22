"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createBrowserClient } from "@supabase/ssr";
import { checkAccess } from "../actions";
import mark from "../../../../public/brand/marex-mark-light.png";

export function LoginForm() {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const [loading, setLoading] = useState<null | "wait" | "done">(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      if (process.env.NODE_ENV !== "production") { setLoading("wait"); setTimeout(() => setLoading("done"), 900); return; }
      setErr("Sign-in isn't connected yet: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing in Vercel. Add them, then redeploy.");
      return;
    }
    setBusy(true); setLoading("wait");
    const sb = createBrowserClient(url, key);
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("password")) });
    if (error) { setLoading(null); setBusy(false); setErr(error.message === "Invalid login credentials" ? "That email and password don't match." : error.message === "Email not confirmed" ? "This account isn't confirmed yet. In Supabase, open the user and confirm it." : error.message); return; }
    const access = await checkAccess();
    if (!access.ok) { await sb.auth.signOut(); setLoading(null); setBusy(false); setErr(access.reason ?? "No access."); return; }
    setLoading("done");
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
    <>
    {loading && <Loader done={loading === "done"} />}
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
    </>
  );
}

// Full-screen loader: counts up while signing in, reaches 100% once access is confirmed.
function Loader({ done }: { done: boolean }) {
  const [pct, setPct] = useState(0);
  const doneRef = useRef(done);
  useEffect(() => { doneRef.current = done; }, [done]);
  useEffect(() => {
    let raf = 0, last = performance.now(), p = 0, left = false;
    const tick = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      p = doneRef.current ? Math.min(100, p + dt * 0.12) : p + (88 - p) * dt * 0.0022;
      setPct(p);
      if (p >= 100 && !left) { left = true; setTimeout(() => { location.href = "/admin"; }, 380); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const n = Math.floor(pct);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-brand text-white" role="status" aria-live="polite">
      <div className="w-[min(320px,80vw)] text-center">
        <Image src={mark} alt="" className="mx-auto h-14 w-auto animate-[bob_3s_ease-in-out_infinite]" sizes="96px" priority />
        <p className="mt-8 font-display text-[4.5rem] font-semibold leading-none tracking-tight tabular-nums">{n}<span className="text-3xl text-white/50">%</span></p>
        <div className="mt-6 h-[3px] overflow-hidden rounded-full bg-white/12"><div className="h-full rounded-full bg-gold-400" style={{ width: `${pct}%` }} /></div>
        <p className="mt-4 text-sm text-white/65">{n >= 100 ? "Welcome aboard" : done ? "Opening your dashboard…" : "Signing you in…"}</p>
      </div>
    </div>
  );
}
