"use client";
import { useState } from "react";

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("busy");
    const r = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok) { setState("done"); setMsg("You're on the list."); } else { setState("err"); setMsg(j?.error ?? "Something went wrong. Try again."); }
  }
  if (state === "done") return <p className={`label ${dark ? "text-gold-400" : "text-teal-500"}`}>✓ {msg}</p>;
  return (
    <form onSubmit={submit} className={`flex max-w-md items-center rounded-full border p-1.5 ${dark ? "border-white/20" : "border-ink/15"}`}>
      <label htmlFor="nl" className="sr-only">Email address</label>
      <input id="nl" name="email" type="email" required placeholder="you@company.com" className={`min-w-0 flex-1 bg-transparent px-4 text-sm outline-none ${dark ? "placeholder:text-white/35" : "placeholder:text-ink/35"}`} />
      <button disabled={state === "busy"} className="label rounded-full bg-gold-400 px-5 py-3 font-medium text-navy-950 transition hover:bg-white disabled:opacity-60">{state === "busy" ? "…" : "Subscribe"}</button>
      {state === "err" && <span className="sr-only" role="alert">{msg}</span>}
    </form>
  );
}
