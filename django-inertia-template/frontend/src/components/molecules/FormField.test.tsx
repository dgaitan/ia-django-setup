import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormField } from "./FormField";

function renderField(error?: string) {
  render(
    <FormField id="title" label="Title" error={error}>
      {(control) => <input {...control} />}
    </FormField>,
  );
  return screen.getByLabelText("Title");
}

describe("FormField", () => {
  it("links the error message to the control", () => {
    const input = renderField("Required");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Required");
  });

  it("marks the control as valid without an error", () => {
    const input = renderField();

    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).not.toHaveAttribute("aria-describedby");
  });
});
