"use client";
import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { Result } from "../actions";

// A form wired to a server action, with a saving state and a clear message after.
export function ActionForm({ action, children, className = "", noticeClass = "" }: { action: (p: Result | null, f: FormData) => Promise<Result>; children: ReactNode; className?: string; noticeClass?: string }) {
  const [res, run] = useActionState(action, null);
  return (
    <form action={run} className={className}>
      {children}
      {res && <div className={noticeClass}><Notice res={res} /></div>}
    </form>
  );
}

function Notice({ res }: { res: Result }) {
  const [copied, setCopied] = useState(false);
  return (
    <div role="status" className={`mt-4 rounded-xl px-4 py-3 text-sm ${res.ok ? "bg-[#e8f6ee] text-[#16572f]" : "bg-[#fdeceb] text-[#912018]"}`}>
      <p className="font-medium">{res.message}</p>
      {res.link && (
        <div className="mt-2 flex items-center gap-2">
          <input readOnly value={res.link} className="inp !min-h-9 flex-1 !text-xs" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="abtn abtn-line !min-h-9" onClick={() => { navigator.clipboard.writeText(res.link!); setCopied(true); }}>{copied ? "Copied" : "Copy link"}</button>
        </div>
      )}
    </div>
  );
}

export function Submit({ children = "Save changes", className = "abtn abtn-primary", name, value }: { children?: ReactNode; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className} name={name} value={value}>{pending ? "Saving…" : children}</button>;
}

const mb = (n: number) => `${(n / 1048576).toFixed(1)} MB`;
// Photo clean-up: big phone photos are resized (longest side 2000px) and re-saved as WebP in
// the browser before upload, so pages load fast and nothing hits the 4 MB limit.
async function shrink(f: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(f);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && f.size < 700 * 1024) return f;
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.82));
    if (!blob || blob.size >= f.size) return f;
    return new File([blob], f.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch { return f; }
}

// Shows a preview of the chosen photo before it is uploaded.
export function PhotoPick({ name, current, label = "Change photo", aspect = "aspect-[4/3]" }: { name: string; current: string | null; label?: string; aspect?: string }) {
  const [src, setSrc] = useState(current);
  const [note, setNote] = useState("");
  return (
    <label className={`group relative block overflow-hidden rounded-2xl bg-[#e9eef3] ${aspect}`}>
      {src ? <img src={src} alt="" className="size-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : <span className="grid size-full place-items-center text-sm text-slate">No photo yet</span>}
      <span className="absolute bottom-3 right-3 inline-flex items-center justify-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-ink shadow-sm backdrop-blur transition group-hover:bg-white">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4" /></svg>{label}
      </span>
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => {
        const input = e.currentTarget, f = input.files?.[0]; if (!f) return;
        setSrc(URL.createObjectURL(f)); setNote("");
        const small = await shrink(f);
        if (small !== f) { const dt = new DataTransfer(); dt.items.add(small); input.files = dt.files; setNote(`Photo optimised: ${mb(f.size)} → ${mb(small.size)}`); }
      }} />
      {note && <span className="absolute left-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white">{note}</span>}
    </label>
  );
}

export function Confirm({ children, message, className, name, value, formAction }: { children: ReactNode; message: string; className?: string; name?: string; value?: string; formAction?: (f: FormData) => Promise<void> }) {
  return <button type="submit" className={className} name={name} value={value} formAction={formAction} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}

export function CopyLink({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <input readOnly value={value} className="inp !min-h-10 flex-1 font-semibold" onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="abtn abtn-primary !min-h-10" onClick={() => { navigator.clipboard.writeText(value); setCopied(true); }}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}
