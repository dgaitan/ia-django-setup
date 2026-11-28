import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

interface SubmitButtonProps extends Omit<ComponentProps<typeof Button>, "type" | "disabled"> {
  processing: boolean;
}

/** Submit button that is disabled while the form request is in flight. */
export function SubmitButton({ processing, ...props }: SubmitButtonProps) {
  return <Button type="submit" disabled={processing} {...props} />;
}
