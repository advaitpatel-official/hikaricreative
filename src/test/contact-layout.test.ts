import { describe, expect, it } from "vitest";
import { getContactLayout, getContactWidth } from "@/lib/contact-layout";

describe("contact bubble width limit", () => {
  it("expands strictly horizontally until reaching the grey message column's width, then wraps", () => {
    const measure = (line: string) => line.length * 8;
    const growing = getContactLayout("", "a".repeat(30), 360, measure);
    expect(growing).toEqual({
      width: 314,
      emailWraps: false,
      messageWraps: false,
    });

    const cappedMessage = getContactLayout("", "a".repeat(40), 360, measure);
    expect(cappedMessage).toEqual({
      width: 360,
      emailWraps: false,
      messageWraps: true,
    });

    const cappedEmail = getContactLayout("a".repeat(45), "", 360, measure);
    expect(cappedEmail).toEqual({
      width: 360,
      emailWraps: true,
      messageWraps: false,
    });

    expect(getContactWidth("", "a".repeat(100), 360)).toBe(360);
    expect(getContactWidth("", "a".repeat(100), 312)).toBe(312);
  });
});
