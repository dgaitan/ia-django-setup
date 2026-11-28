import { usePage } from "@inertiajs/react";
import type { ReactNode } from "react";

import { AppHeader } from "@/components/organisms/AppHeader";

export function AppLayout({ children }: { children: ReactNode }) {
  const { auth } = usePage().props;

  return (
    <div className="min-h-screen">
      <AppHeader user={auth.user} />
      <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
    </div>
  );
}
