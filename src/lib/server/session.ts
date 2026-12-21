import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { db } from "./supabase";

export type Admin = { id: string; email: string; name: string; title: string; role: "owner" | "editor" };

// Local preview only: with ADMIN_DEMO=1 and no Supabase keys, the admin shows sample data.
export const DEMO = process.env.ADMIN_DEMO === "1" && !process.env.SUPABASE_SECRET_KEY;
const DEMO_ADMIN: Admin = { id: "demo", email: "ops@marex.example", name: "Adaeze Okafor", title: "Operations Manager", role: "owner" };

export async function authClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* read-only during render */ } },
    },
  });
}

export async function currentAdmin(): Promise<Admin | null> {
  await connection();
  if (DEMO) return DEMO_ADMIN;
  const supa = db();
  if (!supa || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const { data: { user } } = await (await authClient()).auth.getUser();
  if (!user) return null;
  const { data } = await supa.from("admins").select("role,name,title,email").eq("user_id", user.id).maybeSingle();
  if (!data) return null;
  return { id: user.id, email: user.email ?? data.email ?? "", name: data.name || user.email || "Admin", title: data.title || "", role: data.role };
}

export async function requireAdmin(ownerOnly = false): Promise<Admin> {
  const a = await currentAdmin();
  if (!a) throw new Error("Please sign in again.");
  if (ownerOnly && a.role !== "owner") throw new Error("Only an owner can do that.");
  return a;
}

export async function logActivity(a: Admin, action: string, target = "") {
  if (DEMO) return;
  await db()?.from("activity_log").insert({ user_id: a.id, actor: a.name, action, target });
}
