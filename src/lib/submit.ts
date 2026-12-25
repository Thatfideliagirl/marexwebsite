// Posts a form payload. In the static preview build (NEXT_PUBLIC_DEMO=1) there is no server,
// so it returns a sample reference instead; the production build always calls the API.
export async function submit(url: string, body: unknown | FormData): Promise<{ ok: boolean; ref?: string; error?: string }> {
  if (process.env.NEXT_PUBLIC_DEMO === "1") {
    await new Promise((r) => setTimeout(r, 700));
    return { ok: true, ref: `MRX-DEMO-${Math.random().toString(36).slice(2, 6).toUpperCase()}` };
  }
  // How long the page has been open, for the server's spam check (bots submit instantly).
  const t = String(Math.round(typeof performance !== "undefined" ? performance.now() : 0));
  if (body instanceof FormData) body.set("_t", t);
  else if (body && typeof body === "object") body = { ...(body as object), _t: t };
  try {
    const r = body instanceof FormData
      ? await fetch(url, { method: "POST", body })
      : await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, ref: j.ref, error: j.error };
  } catch {
    return { ok: false, error: "Check your connection and try again." };
  }
}
