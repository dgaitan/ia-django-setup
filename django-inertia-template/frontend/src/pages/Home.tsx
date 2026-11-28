import { Head } from "@inertiajs/react";

import { ButtonLink } from "@/components/atoms/ButtonLink";
import type { HomeProps } from "@/types/pages";

export default function Home({ app_name }: HomeProps) {
  return (
    <>
      <Head title={app_name} />
      <section className="grid gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{app_name}</h1>
        <p className="text-muted-foreground">
          Django + Inertia + React. This page comes from the view{" "}
          <code>apps.core.views.HomeView</code>.
        </p>
        <div>
          <ButtonLink href="/notes/">View notes</ButtonLink>
        </div>
      </section>
    </>
  );
}
