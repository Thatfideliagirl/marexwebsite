import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const base = "mt-2 w-full rounded-[3px] border border-ink/15 bg-white px-4 py-3.5 text-[15px] outline-none transition focus:border-navy-700 focus:ring-4 focus:ring-teal-400/25 user-invalid:border-red-600";
export function Label({ children, label, opt }: { children: ReactNode; label: string; opt?: boolean }) {
  return <label className="block"><span className="text-sm font-medium text-ink">{label}{opt && <span className="font-normal text-slate"> (optional)</span>}</span>{children}</label>;
}
export const Input = ({ label, opt, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; opt?: boolean }) =>
  <Label label={label} opt={opt}><input {...p} required={!opt && p.required !== false} className={base} /></Label>;
export const Area = ({ label, opt, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; opt?: boolean }) =>
  <Label label={label} opt={opt}><textarea rows={4} {...p} required={!opt} className={base + " resize-y"} /></Label>;
export const Select = ({ label, opt, options, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; opt?: boolean; options: string[] }) =>
  <Label label={label} opt={opt}><select {...p} required={!opt} defaultValue="" className={base + " appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%230a1a2f%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10"}>
    <option value="" disabled>Select…</option>{options.map((o) => <option key={o}>{o}</option>)}</select></Label>;

export function Chips({ name, options }: { name: string; options: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className="cursor-pointer">
          <input type="checkbox" name={name} value={o} className="peer sr-only" />
          <span className="inline-flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-sm text-ink transition peer-checked:border-navy-900 peer-checked:bg-navy-900 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-teal-400/30">{o}</span>
        </label>
      ))}
    </div>
  );
}
