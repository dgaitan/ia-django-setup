import { Link, router } from "@inertiajs/react";

import { ButtonLink } from "@/components/atoms/ButtonLink";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/types";

export function AppHeader({ user }: { user: AuthUser | null }) {
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold">
          Project
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <ButtonLink href="/notes/" variant="ghost" size="sm">
                Notes
              </ButtonLink>
              <span className="text-sm text-muted-foreground">{user.username}</span>
              <Button variant="outline" size="sm" onClick={() => router.post("/logout/")}>
                Sign out
              </Button>
            </>
          ) : (
            <ButtonLink href="/login/" size="sm">
              Sign in
            </ButtonLink>
          )}
        </div>
      </nav>
    </header>
  );
}
