import { useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

import { FieldError } from "@/components/atoms/FieldError";
import { SubmitButton } from "@/components/atoms/SubmitButton";
import { FormField } from "@/components/molecules/FormField";
import { SectionCard } from "@/components/molecules/SectionCard";
import { Input } from "@/components/ui/input";
import { nonFieldError } from "@/lib/forms";

const FIELDS = [
  { name: "username", label: "Username", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
] as const;

export function LoginForm({ next }: { next: string }) {
  const form = useForm({ username: "", password: "", next });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    form.post("/login/", { onFinish: () => form.reset("password") });
  }

  return (
    <SectionCard
      title="Sign in"
      description="Use your username and password."
      className="mx-auto max-w-sm"
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FieldError message={nonFieldError(form.errors)} />
        {FIELDS.map(({ name, label, type, autoComplete }) => (
          <FormField key={name} id={name} label={label} error={form.errors[name]}>
            {(control) => (
              <Input
                {...control}
                type={type}
                autoComplete={autoComplete}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
              />
            )}
          </FormField>
        ))}
        <SubmitButton processing={form.processing}>Sign in</SubmitButton>
      </form>
    </SectionCard>
  );
}
