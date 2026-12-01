import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getProfile, requireUser } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export const metadata: Metadata = { title: "Set up your plan" };

export default async function OnboardingPage() {
  const user = await requireUser();
  const profile = getProfile(user.id);
  if (profile?.onboarded) redirect("/dashboard");

  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-40 -top-32 h-96 w-96 rounded-full bg-brand-200/30 blur-[120px] dark:bg-brand-700/10" />
          <div className="absolute -right-24 top-1/2 h-80 w-80 rounded-full bg-sky-200/20 blur-[120px] dark:bg-sky-800/10" />
        </div>

        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <p className="hidden text-[12px] text-ink-500 dark:text-ink-300 sm:block">
              Signed in as <span className="font-semibold text-ink-800 dark:text-white">{user.email}</span>
            </p>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 pb-16 pt-4 sm:px-8 sm:pt-8">
          <OnboardingWizard name={user.name} />
        </main>
      </div>
    </ThemeProvider>
  );
}
