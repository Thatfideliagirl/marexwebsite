"use client";
import { useEffect, useRef, useState } from "react";

// Draws every page of a PDF (CV, certificate) as images, so it previews on phones too.
export function PdfView({ src }: { src: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  useEffect(() => {
    let dead = false;
    const el = box.current!;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const doc = await pdfjs.getDocument({ url: src }).promise;
        el.replaceChildren();
        const width = el.clientWidth - 32, ratio = Math.min(2, window.devicePixelRatio || 1);
        for (let i = 1; i <= Math.min(doc.numPages, 12) && !dead; i++) {
          const page = await doc.getPage(i);
          const base = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: (width / base.width) * ratio });
          const c = document.createElement("canvas");
          c.width = vp.width; c.height = vp.height; c.style.width = "100%"; c.className = "mx-auto block rounded-md bg-white shadow-[0_1px_3px_rgb(6_35_67/.12)]";
          el.appendChild(c);
          await page.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp }).promise;
        }
        if (!dead) setState("ok");
      } catch { if (!dead) setState("error"); }
    })();
    return () => { dead = true; };
  }, [src]);
  return (
    <div className="max-h-[680px] overflow-y-auto p-4">
      {state === "loading" && <div className="mx-auto aspect-[1/1.414] w-full animate-pulse rounded-md bg-white/70" />}
      {state === "error" && <p className="p-6 text-center text-sm text-slate">This file couldn&apos;t be shown. Use Download to open it.</p>}
      <div ref={box} className="space-y-4" />
    </div>
  );
}
