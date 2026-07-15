import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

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
        <Footer />
      </body>
    </html>
  );
}
