import { getWebsiteSettings } from "@/lib/data";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  const { data: settings } = await getWebsiteSettings();
  return <SettingsManager initialSettings={settings} />;
}
