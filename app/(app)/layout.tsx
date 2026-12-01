import { requireProfile } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Topbar } from "@/components/layout/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireProfile();

  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-brand-200/25 blur-[120px] dark:bg-brand-700/10" />
          <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-sky-200/20 blur-[120px] dark:bg-sky-800/10" />
        </div>

        <Sidebar user={user} profile={profile} />

        <div className="lg:pl-[256px]">
          <Topbar user={user} />
          <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pb-14 lg:pt-7">
            {children}
          </main>
        </div>

        <MobileNav />
      </div>
    </ThemeProvider>
  );
}
