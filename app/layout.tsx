import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: {
    default: "0xismxil — Cybersecurity Portfolio",
    template: "%s | 0xismxil",
  },
  description:
    "Personal cybersecurity portfolio of 0xismxil — red team operator in training. Documenting certifications, CTF wins, writeups, and the journey to professional red teaming.",
  keywords: [
    "cybersecurity",
    "red team",
    "penetration testing",
    "CTF",
    "writeups",
    "portfolio",
    "hacking",
  ],
  authors: [{ name: "0xismxil" }],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "0xismxil",
    title: "0xismxil — Cybersecurity Portfolio",
    description:
      "Red team operator in training. Documenting the journey through certifications, CTFs, and security research.",
  },
  twitter: {
    card: "summary_large_image",
    title: "0xismxil — Cybersecurity Portfolio",
    description:
      "Red team operator in training. Documenting the journey through certifications, CTFs, and security research.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let openToWork = true;
  let footerTagline: string | null = null;
  
  try {
    const { db } = await import("@/lib/db");
    const settings = await db.siteSettings.findFirst();
    if (settings) {
      openToWork = settings.openToWork;
      footerTagline = settings.footerTagline;
    }
  } catch (e) {
    // Database might not be available during build
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap"
          rel="stylesheet"
        />
        <link rel="alternate" type="application/rss+xml" title="RSS" href="/rss.xml" />
      </head>
      <body className="bg-black text-[#DDDDDD] font-sans antialiased">
        <Navbar openToWork={openToWork} />
        <main>{children}</main>
        <Footer tagline={footerTagline} />
      </body>
    </html>
  );
}
