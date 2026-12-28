import { expect, test } from "vitest";
import { ALLOCATOR_URL, allocatorUrl } from "./allocator";

test("passes the contribution in whole dollars", () => {
  expect(allocatorUrl(5000)).toBe(`${ALLOCATOR_URL}?amount=5000`);
  expect(allocatorUrl(1234.56)).toBe(`${ALLOCATOR_URL}?amount=1235`);
});

test("leaves the amount out when there is nothing to invest", () => {
  expect(allocatorUrl(0)).toBe(ALLOCATOR_URL);
});
