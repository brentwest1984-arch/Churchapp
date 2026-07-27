import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/sign-in");

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/weekly" className="font-bold text-brand-dark">
            Church Content Engine
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/weekly" className="hover:text-brand-dark">
              Weekly Content
            </Link>
            <Link href="/onboarding" className="hover:text-brand-dark">
              Brand Setup
            </Link>
            <Link href="/billing" className="hover:text-brand-dark">
              Billing
            </Link>
            <Link href="/tutorials" className="hover:text-brand-dark">
              Tutorials
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
    </div>
  );
}
