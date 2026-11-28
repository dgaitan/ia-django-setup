import "@inertiajs/core";

import type { AuthUser } from "./index";

declare module "@inertiajs/core" {
  export interface InertiaConfig {
    // Django sends one message per field, not an array.
    errorValueType: string;
    sharedPageProps: {
      auth: { user: AuthUser | null };
    };
  }
}
