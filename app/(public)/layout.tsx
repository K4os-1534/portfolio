import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Inter, JetBrains_Mono, DM_Sans } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let openToWork = true;
  
  try {
    const { getCachedSiteSettings } = await import("@/lib/queries");
    const settings = await getCachedSiteSettings();
    if (settings) {
      openToWork = settings.openToWork ?? true;
    }
  } catch (e) {
    // Database might not be available during build
  }

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable} ${dmSans.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="RSS" href="/rss.xml" />
      </head>
      <body className="bg-black text-[#DDDDDD] font-sans antialiased">
        <Navbar openToWork={openToWork} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
