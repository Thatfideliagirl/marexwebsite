"use client";
import { useState } from "react";
import { submit as post } from "@/lib/submit";

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("busy");
    const r = await post("/api/subscribe", { email });
    if (r.ok) { setState("done"); setMsg("You're on the list."); } else { setState("err"); setMsg(r.error ?? "Something went wrong. Try again."); }
  }
  if (state === "done") return <p className={dark ? "text-white" : "text-ink"}>✓ {msg}</p>;
  return (
    <div>
    <form onSubmit={submit} className={`flex max-w-md items-center rounded-full border p-1.5 ${dark ? "border-white/20" : "border-ink/15"}`}>
      <label htmlFor="nl" className="sr-only">Email address</label>
      <input id="nl" name="email" type="email" required placeholder="you@company.com" className={`min-h-11 min-w-0 flex-1 bg-transparent px-4 text-base outline-none ${dark ? "placeholder:text-fog" : "placeholder:text-slate"}`} />
      <button disabled={state === "busy"} className="btn btn-gold !min-h-11 !px-5">{state === "busy" ? "Joining…" : "Subscribe"}</button>
      </form>
    {state === "err" && <p role="alert" className={`mt-3 text-sm ${dark ? "text-[#ffb4a8]" : "text-red-700"}`}>{msg}</p>}
    </div>
  );
}
