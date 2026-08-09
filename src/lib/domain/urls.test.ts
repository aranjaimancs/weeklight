import { describe, expect, it } from "vitest";
import { normalizeAssignmentUrl } from "./urls";

describe("assignment URL normalization", () => {
  it("adds https to a hostname without a scheme", () => {
    expect(normalizeAssignmentUrl("canvas.school.edu/assignment/4")).toBe(
      "https://canvas.school.edu/assignment/4",
    );
  });

  it("keeps safe http and https URLs", () => {
    expect(normalizeAssignmentUrl("https://gradescope.com/courses/1")).toBe(
      "https://gradescope.com/courses/1",
    );
    expect(normalizeAssignmentUrl("http://localhost:3000/assignment")).toBe(
      "http://localhost:3000/assignment",
    );
  });

  it("treats blank input as no link", () => {
    expect(normalizeAssignmentUrl("  ")).toBeNull();
    expect(normalizeAssignmentUrl(null)).toBeNull();
  });

  it.each(["javascript:alert(1)", "not a url", "ftp://school.edu/file"])(
    "rejects unsafe or malformed input: %s",
    (value) => expect(() => normalizeAssignmentUrl(value)).toThrow("Enter a valid assignment link"),
  );
});
