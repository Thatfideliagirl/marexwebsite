"use client";
import { useState } from "react";
import { fill } from "../../_ui/Composer";

export function TemplateCopy({ subject, body, sender }: { subject: string; body: string; sender: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="abtn abtn-primary !min-h-9 !px-3 !text-sm" onClick={() => { navigator.clipboard.writeText(`${subject}\n\n${fill(body, { sender })}`); setDone(true); setTimeout(() => setDone(false), 1800); }}>{done ? "Copied" : "Copy"}</button>;
}
