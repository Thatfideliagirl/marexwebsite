import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/session";
import { getSettings } from "@/lib/server/admin-data";
import { PageHead } from "../../_ui/ui";
import { ActionForm, Submit } from "../../_ui/forms";
import { saveSettings } from "../../actions";

export const metadata: Metadata = { title: "Site settings" };

export default async function Settings() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <>
      <PageHead kicker="Website" title="Site settings" sub="Change these once and they update everywhere on the website: header, footer, contact page and the WhatsApp button." />
      <ActionForm action={saveSettings} className="space-y-4">
        <Group title="Contact details" sub="What visitors see and tap to reach you.">
          <F s={s} k="phone" label="Phone number" hint="As it should appear, e.g. +234 815 867 8204" />
          <F s={s} k="whatsapp" label="WhatsApp number" hint="Digits with country code, no plus: 2348158678204" />
          <F s={s} k="email" label="Public email" type="email" />
          <F s={s} k="hours" label="Opening hours" />
          <F s={s} k="address" label="Office address" type="area" wide />
        </Group>
        <Group title="Where enquiries go" sub="Every quote, message and crew application is emailed here.">
          <F s={s} k="notify_email" label="Notification email" type="email" hint="Use a company inbox several people can read." wide />
        </Group>
        <Group title="Social links" sub="Leave empty to hide the icon.">
          <F s={s} k="instagram" label="Instagram" type="url" /><F s={s} k="linkedin" label="LinkedIn" type="url" /><F s={s} k="facebook" label="Facebook" type="url" />
        </Group>
        <Group title="Announcement bar" sub="A thin strip at the top of every page for holiday hours or urgent notices. Leave empty to hide it.">
          <F s={s} k="announcement" label="Message" wide /><F s={s} k="announcement_link" label="Link (optional)" hint="e.g. /news or /careers" />
        </Group>
        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-4 border-t border-[#e3e9ef] bg-[#f3f6f9]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8"><p className="hidden text-sm text-slate sm:block">Changes show on the website as soon as you save.</p><Submit /></div>
      </ActionForm>
    </>
  );
}

function F({ s, k, label, hint, type = "text", wide }: { s: Record<string, string>; k: string; label: string; hint?: string; type?: string; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}><label className="lbl" htmlFor={k}>{label}</label>
      {type === "area" ? <textarea id={k} name={k} defaultValue={s[k]} className="inp !min-h-[84px]" /> : <input id={k} name={k} type={type} defaultValue={s[k]} className="inp" />}
      {hint && <p className="mt-1.5 text-xs text-slate">{hint}</p>}</div>
  );
}
function Group({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="card grid gap-6 p-5 sm:p-7 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-slate">{sub}</p></div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
