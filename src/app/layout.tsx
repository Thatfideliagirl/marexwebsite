import type { Metadata, Viewport } from "next";
import "@fontsource-variable/saira/wdth.css";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import { site } from "@/config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsApp } from "@/components/WhatsApp";

export const metadata: Metadata = {
  title: { default: `${site.brand} | Ship agency, crew and marine logistics`, template: `%s | ${site.brand}` },
  description: site.description,
};
export const viewport: Viewport = { themeColor: "#0a1a2f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsApp />
      </body>
    </html>
  );
}
