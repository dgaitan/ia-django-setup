import { describe, expect, it } from "vitest";

import { nonFieldError } from "./forms";

describe("nonFieldError", () => {
  it("returns the __all__ message when present", () => {
    expect(nonFieldError({ __all__: "Invalid credentials." })).toBe("Invalid credentials.");
  });

  it("returns undefined when there is none", () => {
    expect(nonFieldError({ title: "Required" })).toBeUndefined();
  });
});
