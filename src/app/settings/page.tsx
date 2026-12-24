import { WebsiteSettingsCard } from "@/components/WebsiteSettingsCard";

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Website ki language aur theme yahan set karo.
        </p>
      </div>
      <WebsiteSettingsCard />
    </div>
  );
}
