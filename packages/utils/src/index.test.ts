import { describe, expect, it } from "vitest";
import { formatTzs, slugify } from "./index";

describe("formatTzs", () => {
  it("formats Tanzanian shillings", () => {
    expect(formatTzs(125000)).toContain("125");
  });
});

describe("slugify", () => {
  it("creates a URL-safe slug", () => {
    expect(slugify("  Dar es Salaam Bag!  ")).toBe("dar-es-salaam-bag");
  });
});
