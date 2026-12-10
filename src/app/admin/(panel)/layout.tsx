import Link from "next/link";
import { Suspense } from "react";
import { RubeeStoneLogo } from "@/components/brand/Logos";
import { Container } from "@/components/layout/Container";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { logout } from "../actions";

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link href="/admin" className="flex items-center gap-3" aria-label="Registrations">
            <RubeeStoneLogo className="h-10 w-auto" />
            <span className="eyebrow hidden text-muted sm:inline">Admin</span>
          </Link>
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
        </Container>
      </header>
      <main className="flex-1 py-8">
        <Container>{children}</Container>
      </main>
    </>
  );
}

async function SignedInAs() {
  const admin = await getCurrentAdmin();
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="hidden text-muted sm:inline">
        {admin.name}
        {admin.role === "viewer" ? " (view only)" : ""}
      </span>
      <form action={logout}>
        <button type="submit" className="font-semibold text-primary underline-offset-4 hover:underline">
          Sign out
        </button>
      </form>
    </div>
  );
}
