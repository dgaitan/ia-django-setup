import { Link } from "@inertiajs/react";
import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface ButtonLinkProps extends Pick<ComponentProps<typeof Button>, "variant" | "size"> {
  href: string;
  children: ReactNode;
}

/** An Inertia link that looks like a button. */
export function ButtonLink({ href, children, ...buttonProps }: ButtonLinkProps) {
  return (
    <Button asChild {...buttonProps}>
      <Link href={href}>{children}</Link>
    </Button>
  );
}
