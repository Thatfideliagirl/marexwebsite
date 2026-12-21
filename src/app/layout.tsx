import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import { site } from "@/config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsApp } from "@/components/WhatsApp";

const url = process.env.NEXT_PUBLIC_SITE_URL || "https://marexwebsite.vercel.app";
const title = "MAREX | Shipping Agency, Manning & Marine Logistics in Port Harcourt";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s | MAREX Port Harcourt` },
  description: "Marine Experts Shipping Company Ltd (MAREX): ship agency, port clearance, crew manning and marine logistics for vessels calling at Port Harcourt, Onne and offshore Nigeria.",
  keywords: ["ship agency Port Harcourt", "shipping agency Nigeria", "manning agency Nigeria", "marine logistics Port Harcourt", "Onne port agency", "crew change Nigeria", "ship chandler Port Harcourt", "MAREX"],
  openGraph: { type: "website", siteName: "MAREX", title, url, locale: "en_NG",
    description: "Ship agency, crew manning and marine logistics for vessels calling at Port Harcourt and offshore Nigeria." },
  twitter: { card: "summary_large_image", title },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: "#062343" };

// Picks day or night before paint: the visitor's saved choice, else their local time.
const themeScript = `try{var t=localStorage.getItem("marex-theme");if(!t){var h=new Date().getHours();t=h>=6&&h<18?"day":"night"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="day"}`;

const jsonLd = {
  "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${url}/#org`,
  name: site.legalName, alternateName: "MAREX", url, logo: `${url}/brand/marex-logo.png`, image: `${url}/brand/marex-logo.png`,
  description: site.description, telephone: site.phone, email: site.email,
  address: { "@type": "PostalAddress", streetAddress: "Km 10 Eleme-Akpajo Expressway", addressLocality: "Port Harcourt", addressRegion: "Rivers State", addressCountry: "NG" },
  areaServed: ["Port Harcourt", "Onne", "Rivers State", "Nigeria"],
  sameAs: [site.instagram].filter(Boolean),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="day" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsApp />
      </body>
    </html>
  );
}
