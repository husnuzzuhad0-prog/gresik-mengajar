import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWidgets } from "@/components/layout/FloatingWidgets";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { getWebsiteSettings } from "@/lib/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: settings } = await getWebsiteSettings();

  return (
    <div className="min-h-screen flex flex-col">
      <AnnouncementBar
        enabled={settings.announcement_enabled}
        text={settings.announcement_text}
        link={settings.announcement_link}
      />
      <Navbar settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <FloatingWidgets whatsapp={settings.contact_whatsapp} />
    </div>
  );
}
