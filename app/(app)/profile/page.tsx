import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata: Metadata = { title: "Profile & goals" };

export default async function ProfilePage() {
  const { user, profile } = await requireProfile();
  return <ProfileForm user={user} profile={profile} />;
}
