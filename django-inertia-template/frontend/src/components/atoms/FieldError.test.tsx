import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldError } from "./FieldError";

describe("FieldError", () => {
  it("renders the message as an alert", () => {
    render(<FieldError message="The title cannot be empty." />);

    expect(screen.getByRole("alert")).toHaveTextContent("The title cannot be empty.");
  });

  it("renders nothing without a message", () => {
    const { container } = render(<FieldError />);

    expect(container).toBeEmptyDOMElement();
  });
});
