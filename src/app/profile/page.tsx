import { ProfileSetupCard } from "@/components/ProfileSetupCard";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">My Profile</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Apna naam, bio aur skills yahan mukammal karein.
        </p>
      </div>

      <ProfileSetupCard />
    </div>
  );
}
