import type { Metadata } from "next";
import { RubeeStoneLogo } from "@/components/brand/Logos";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <RubeeStoneLogo className="h-20 w-auto" />
          <h1 className="font-serif text-3xl text-primary">Registrations admin</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
