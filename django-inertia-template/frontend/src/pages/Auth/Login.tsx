import { Head } from "@inertiajs/react";

import { LoginForm } from "@/components/organisms/LoginForm";
import type { LoginProps } from "@/types/pages";

export default function Login({ next }: LoginProps) {
  return (
    <>
      <Head title="Sign in" />
      <LoginForm next={next} />
    </>
  );
}
