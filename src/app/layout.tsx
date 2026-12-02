import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getWebsiteSettings } from "@/lib/data";
import { FloatingChatPopup } from "@/components/chat/FloatingChatPopup";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await getWebsiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo_title || "Gresik Mengajar | Komunitas Sosial & Pendidikan",
      template: `%s | ${settings.site_name || "Gresik Mengajar"}`,
    },
    description: settings.seo_description,
    keywords: [
      "Gresik Mengajar",
      "Komunitas Pendidikan Gresik",
      "Relawan Pendidikan Jawa Timur",
      "Sosial Pendidikan Gresik",
      "Literasi Gresik",
    ],
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: siteUrl,
      siteName: settings.site_name,
      title: settings.seo_title,
      description: settings.seo_description,
    },
    icons: settings.favicon_url
      ? { icon: settings.favicon_url }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: settings } = await getWebsiteSettings();

  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-[#1E88E5]/20 selection:text-[#0F294A]">
        {settings.google_analytics_id ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${settings.google_analytics_id}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${settings.google_analytics_id}');
              `}
            </Script>
          </>
        ) : null}
        {children}
        <FloatingChatPopup />
      </body>
    </html>
  );
}
