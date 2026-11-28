import { createInertiaApp } from "@inertiajs/react";
import type { ReactNode } from "react";

import "./index.css";
import { AppLayout } from "./layouts/AppLayout";

interface PageModule {
  default: {
    layout?: (page: ReactNode) => ReactNode;
  };
}

// Lazy glob: each page becomes its own chunk. The file path must match the string
// the Django view passes to `render(request, "<Component>", ...)`.
const pages = import.meta.glob<PageModule>("./pages/**/*.tsx");

void createInertiaApp({
  // Django's default CSRF cookie/header names (Inertia's default is Laravel's).
  http: { xsrfCookieName: "csrftoken", xsrfHeaderName: "X-CSRFToken" },

  resolve: async (name) => {
    const loader = pages[`./pages/${name}.tsx`];
    if (!loader) throw new Error(`Inertia page not found: ${name}`);

    const module = await loader();
    // Persistent layout by default; a page can opt out/override with `Page.layout = ...`.
    module.default.layout ??= (page) => <AppLayout>{page}</AppLayout>;
    return module as never;
  },
});
