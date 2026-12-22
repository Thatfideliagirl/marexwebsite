"use client";
import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

const sb = () => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);

// Opened from an invite or reset link. The link puts a one-time session in the address bar.
export function WelcomeForm() {
  const [state, setState] = useState<"checking" | "ready" | "bad">("checking");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    const h = new URLSearchParams(location.hash.slice(1));
    const access_token = h.get("access_token"), refresh_token = h.get("refresh_token");
    const client = sb();
    const code = new URLSearchParams(location.search).get("code");
    (access_token && refresh_token ? client.auth.setSession({ access_token, refresh_token })
      : code ? client.auth.exchangeCodeForSession(code) : client.auth.getSession())
      .then(({ data }) => { history.replaceState(null, "", location.pathname); setState(data.session ? "ready" : "bad"); });
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget), pw = String(f.get("pw")), pw2 = String(f.get("pw2"));
    if (pw.length < 10) return setErr("Use at least 10 characters.");
    if (pw !== pw2) return setErr("The two passwords don't match.");
    setBusy(true);
    const { error } = await sb().auth.updateUser({ password: pw });
    if (error) { setErr(error.message); setBusy(false); return; }
    location.href = "/admin";
  }
  if (state === "checking") return <p className="mt-8 text-slate">Checking your link…</p>;
  if (state === "bad") return <p className="mt-8 rounded-xl bg-[#fdeceb] px-4 py-3 text-sm font-medium text-[#912018]">This link has expired or was already used. Ask an owner to send you a new one from the Team page.</p>;
  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div><label className="lbl" htmlFor="pw">New password</label><input id="pw" name="pw" type="password" autoComplete="new-password" required className="inp" /><p className="mt-1.5 text-xs text-slate">At least 10 characters.</p></div>
      <div><label className="lbl" htmlFor="pw2">Type it again</label><input id="pw2" name="pw2" type="password" autoComplete="new-password" required className="inp" /></div>
      {err && <p role="alert" className="rounded-xl bg-[#fdeceb] px-4 py-3 text-sm font-medium text-[#912018]">{err}</p>}
      <button disabled={busy} className="abtn abtn-primary h-12 w-full">{busy ? "Saving…" : "Save and continue"}</button>
    </form>
  );
}
