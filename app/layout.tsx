import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "K4os Portfolio",
    template: "%s | K4os",
  },
  description:
    "Personal cybersecurity portfolio of K4os — red team operator in training. Documenting certifications, CTF wins, writeups, and the journey to professional red teaming.",
  keywords: [
    "cybersecurity",
    "red team",
    "penetration testing",
    "CTF",
    "writeups",
    "portfolio",
    "hacking",
  ],
  authors: [{ name: "K4os" }],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "K4os",
    title: "K4os Portfolio",
    description:
      "Red team operator in training. Documenting the journey through certifications, CTFs, and security research.",
  },
  twitter: {
    card: "summary_large_image",
    title: "K4os Portfolio",
    description:
      "Red team operator in training. Documenting the journey through certifications, CTFs, and security research.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
