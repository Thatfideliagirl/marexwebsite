import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · MAREX admin" }, robots: { index: false, follow: false } };

// The admin has no website header or footer, and is always the light workspace.
export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="admin min-h-screen">{children}</div>;
}
