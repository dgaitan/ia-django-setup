import { useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

import { FieldError } from "@/components/atoms/FieldError";
import { SubmitButton } from "@/components/atoms/SubmitButton";
import { FormField } from "@/components/molecules/FormField";
import { SectionCard } from "@/components/molecules/SectionCard";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { nonFieldError } from "@/lib/forms";

export function NoteForm() {
  const form = useForm({ title: "", body: "" });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    form.post("/notes/create/", { onSuccess: () => form.reset() });
  }

  return (
    <SectionCard title="New note">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FieldError message={nonFieldError(form.errors)} />
        <FormField id="title" label="Title" error={form.errors.title}>
          {(control) => (
            <Input
              {...control}
              value={form.data.title}
              onChange={(e) => form.setData("title", e.target.value)}
            />
          )}
        </FormField>
        <FormField id="body" label="Content" error={form.errors.body}>
          {(control) => (
            <Textarea
              {...control}
              value={form.data.body}
              onChange={(e) => form.setData("body", e.target.value)}
            />
          )}
        </FormField>
        <div>
          <SubmitButton processing={form.processing}>Save</SubmitButton>
        </div>
      </form>
    </SectionCard>
  );
}
