import { describe, expect, it } from "vitest";
import { isReceipt, reviewReceipt } from "../src/receipt.js";

describe("isReceipt", () => {
  it("accepts receipt fields as strings or null", () => {
    expect(isReceipt({ merchant: "Cafe", date: null, total: "3.00" })).toBe(true);
  });

  it("rejects missing fields, wrong types, and non-objects", () => {
    expect(isReceipt({ merchant: "Cafe", date: null })).toBe(false);
    expect(isReceipt({ merchant: "Cafe", date: null, total: 3 })).toBe(false);
    expect(isReceipt(null)).toBe(false);
    expect(isReceipt([])).toBe(false);
  });
});

describe("reviewReceipt", () => {
  it("accepts complete fields in the expected formats", () => {
    expect(reviewReceipt({ merchant: "Cafe", date: "2024-02-29", total: "3.00" })).toEqual([]);
  });

  it("flags missing values and malformed dates and amounts", () => {
    expect(reviewReceipt({ merchant: " ", date: null, total: null })).toHaveLength(3);
    expect(reviewReceipt({ merchant: "Cafe", date: "2025-02-29", total: "$3.000" })).toHaveLength(2);
  });
});
