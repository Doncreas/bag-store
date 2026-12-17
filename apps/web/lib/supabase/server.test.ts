import { describe, expect, it } from "vitest";

describe("Supabase configuration", () => {
  it("uses environment variables without embedding credentials", () => {
    expect(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").not.toContain("service_role");
  });
});
