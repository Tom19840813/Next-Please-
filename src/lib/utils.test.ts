import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    const isHidden = false;
    expect(cn("px-4", isHidden && "hidden", "text-white")).toBe(
      "px-4 text-white",
    );
  });

  it("resolves conflicting Tailwind classes with the last one winning", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });
});
