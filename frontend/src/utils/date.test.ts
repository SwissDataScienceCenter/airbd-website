import { describe, expect, it } from "vitest";
import { formatDate } from "./date.utils";

describe("date utils", () => {
  it("should format a date correctly", () => {
    const date = new Date(2024, 5, 1);
    const formattedDate = formatDate(date, "en-US");
    expect(formattedDate).toBe("Jun 1, 2024");
  });
});
