import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, getProfile } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    const profile = getProfile(user.id);
    redirect(profile?.onboarded ? "/dashboard" : "/onboarding");
  }
  return <AuthForm mode="login" />;
}
