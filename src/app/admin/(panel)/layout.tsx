import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin, DEMO } from "@/lib/server/session";
import { countNew } from "@/lib/server/admin-data";
import { db } from "@/lib/server/supabase";
import { Nav, type NavItem } from "../_ui/Nav";
import { Avatar } from "../_ui/ui";
import { Icon } from "../_ui/icons";
import { signOut } from "../actions";
import { Tour, TourButton } from "../_ui/Tour";
import mark from "../../../../public/brand/marex-mark-light.png";
import word from "../../../../public/brand/marex-wordmark-light.png";

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await currentAdmin();
  if (!me) redirect("/admin/login");
  const n = await countNew();
  if (!DEMO) db()?.from("admins").update({ last_seen: new Date().toISOString() }).eq("user_id", me.id).then(() => {});
  const main: NavItem[] = [
    { href: "/admin", label: "Overview", icon: "overview" },
    { href: "/admin/enquiries", label: "Enquiries", icon: "enquiries", badge: n.enquiries },
    { href: "/admin/applications", label: "Crew applications", icon: "crew", badge: n.crew },
    { href: "/admin/subscribers", label: "Subscribers", icon: "subscribers" },
    { href: "/admin/templates", label: "Email templates", icon: "mail" },
  ];
  const manage: NavItem[] = [
    { href: "/admin/news", label: "News", icon: "news" },
    { href: "/admin/fleet", label: "Fleet", icon: "fleet" },
    { href: "/admin/faqs", label: "FAQs", icon: "faqs" },
    { href: "/admin/settings", label: "Site settings", icon: "settings" },
    ...(me.role === "owner" ? [{ href: "/admin/team", label: "Team", icon: "team" } as NavItem] : []),
  ];
  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5">
      <Image src={mark} alt="" className="h-9 w-auto" sizes="64px" priority />
      <span className="flex flex-col"><Image src={word} alt="MAREX" className="h-4 w-auto" sizes="120px" priority /><span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/45">Admin</span></span>
    </Link>
  );
  const footer = (
    <div className="border-t border-white/10 p-3">
      <TourButton />
      <a href="/" target="_blank" className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-white/60 hover:bg-white/5 hover:text-white"><Icon name="site" className="size-[18px]" />View website</a>
      <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/[0.05] p-2.5">
        <Avatar name={me.name} size={36} tone={2} />
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{me.name}</p><p className="truncate text-xs text-white/50">{me.title || me.email} · {me.role === "owner" ? "Owner" : "Editor"}</p></div>
        <form action={signOut}><button className="grid size-9 place-items-center rounded-lg text-white/55 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out"><Icon name="out" className="size-[18px]" /></button></form>
      </div>
    </div>
  );
  return (
    <>
      <Nav main={main} manage={manage} brand={brand} footer={footer} />
      <Tour userId={me.id} name={me.name} owner={me.role === "owner"} />
      <div className="lg:pl-[264px]">
        {DEMO && <p className="bg-[#fbf1d9] px-6 py-2 text-center text-xs font-medium text-[#6b4a00]">Preview with sample data. Nothing here is real or saved.</p>}
        <main className="mx-auto max-w-[1240px] px-4 py-7 sm:px-8 sm:py-10">{children}</main>
      </div>
    </>
  );
}

function Skeleton() {
  return (
    <div className="lg:pl-[264px]"><aside className="fixed inset-y-0 left-0 hidden w-[264px] bg-brand lg:block" /><div className="h-16 bg-brand lg:hidden" />
      <div className="mx-auto max-w-[1240px] animate-pulse px-4 py-10 sm:px-8"><div className="h-8 w-64 rounded-lg bg-[#e3e9ef]" /><div className="mt-8 grid gap-4 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-[#e9eef3]" />)}</div></div></div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Skeleton />}><Shell>{children}</Shell></Suspense>;
}
