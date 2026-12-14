import { describe, expect, it } from "vitest";
import { isAdminSession } from "@/lib/admin-auth";

describe("isAdminSession", () => {
  it("returnerar true för ADMIN med id", () => {
    expect(isAdminSession({ user: { id: "u1", email: "a@b.c", role: "ADMIN" } })).toBe(true);
  });

  it("returnerar false för kund eller saknad session", () => {
    expect(isAdminSession(null)).toBe(false);
    expect(isAdminSession({ user: { id: "u1", role: "CUSTOMER" } })).toBe(false);
    expect(isAdminSession({ user: { role: "ADMIN" } })).toBe(false);
  });
});
