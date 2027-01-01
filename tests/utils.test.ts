import { describe, expect, it } from "vitest";
import { clamp, formatMessage, generateId, getByPath, roundMoney, setByPath, slugify } from "@/lib/utils";

describe("utils", () => {
  it("slugifies names into url-safe ids", () => {
    expect(slugify("Bhimavaram Collection")).toBe("bhimavaram-collection");
    expect(slugify("  Tamil Nadu (Salem)!! ")).toBe("tamil-nadu-salem");
    expect(slugify("---")).toBe("");
  });

  it("generates the next sequential id", () => {
    expect(generateId("BRD", ["BRD-001", "BRD-007", "EGG-010"])).toBe("BRD-008");
    expect(generateId("BRD", [])).toBe("BRD-001");
    expect(generateId("KG", ["KG-003"])).toBe("KG-004");
  });

  it("rounds money to two decimals", () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(600 * 1.5)).toBe(900);
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });

  it("clamps values", () => {
    expect(clamp(5, 1, 3)).toBe(3);
    expect(clamp(-1, 0, 10)).toBe(0);
  });

  it("replaces message placeholders and keeps unknown ones", () => {
    expect(formatMessage("Hi {name}, total {total}", { name: "Ramu", total: 900 })).toBe("Hi Ramu, total 900");
    expect(formatMessage("Hi {missing}", {})).toBe("Hi {missing}");
  });

  it("reads and writes nested paths immutably", () => {
    const source = { name: { te: "కోడి", en: "Bird" }, age: { value: 1, unit: "months" } };
    const next = setByPath(source, "name.en", "Hen");
    expect(next.name.en).toBe("Hen");
    expect(source.name.en).toBe("Bird");
    expect(getByPath(next, "age.value")).toBe(1);
    expect(getByPath(next, "missing.path")).toBeUndefined();
  });
});
