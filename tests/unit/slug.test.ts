import { describe, it, expect } from "vitest";
import { slugFromName } from "@/lib/slug";

describe("slugFromName", () => {
  it("gör små bokstäver och bindestreck av mellanslag", () => {
    expect(slugFromName("Abaya Malaysian")).toBe("abaya-malaysian");
  });

  it("hanterar svenska tecken", () => {
    expect(slugFromName("Klänning för högtid")).toBe("klanning-for-hogtid");
  });

  it("tar bort specialtecken och trimmar bindestreck", () => {
    expect(slugFromName("  Typ 1: Abaya!!!  ")).toBe("typ-1-abaya");
  });

  it("returnerar tom sträng för tomt namn", () => {
    expect(slugFromName("")).toBe("");
    expect(slugFromName("---")).toBe("");
  });
});
