import type { Metadata } from "next";
import { getWebsiteSettings } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ApkDownloadClient } from "@/components/download/ApkDownloadClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Download APK Gresik Mengajar",
  description:
    "Unduh aplikasi mobile Android APK atau install Web App Gresik Mengajar langsung ke ponsel Anda.",
};

export default async function DownloadApkPage() {
  const { data: settings } = await getWebsiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Download APK" }]} />
      <ApkDownloadClient settings={settings} />
    </div>
  );
}
