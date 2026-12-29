import { describe, expect, it } from "vitest";
import { initialProvince, locate } from "./province";

describe("locate", () => {
  it("selects the province the visitor is in", () => {
    expect(locate(initialProvince, { country: "CA", regionCode: "AB" }).province).toBe("AB");
  });

  it("stays on Ontario in Quebec, and says so", () => {
    expect(locate(initialProvince, { country: "CA", regionCode: "QC" })).toEqual({
      province: "ON",
      picked: false,
      inQuebec: true,
    });
  });

  it.each([
    [{ country: "US", regionCode: "NT" }],
    [{ country: "CA", regionCode: null }],
    [{ country: "CA", regionCode: "toString" }],
    [{ country: null, regionCode: null }],
    [{}],
    [null],
    ["<!doctype html>"],
  ])("ignores %j", (reply) => {
    expect(locate(initialProvince, reply)).toBe(initialProvince);
  });

  it("doesn't override a province they already picked", () => {
    const picked = { province: "NS", picked: true, inQuebec: false } as const;
    expect(locate(picked, { country: "CA", regionCode: "AB" })).toBe(picked);
    expect(locate(picked, { country: "CA", regionCode: "QC" })).toBe(picked);
  });
});
