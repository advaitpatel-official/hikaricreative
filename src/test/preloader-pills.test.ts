import { describe, expect, it } from "vitest";
import { getPillLayout } from "@/lib/preloader-pills";

describe("loading pills", () => {
  for (const dpr of [1, 1.25, 1.5, 1.75, 2, 2.625, 3]) {
    it(`gives all 20 pills the same whole-pixel size and spacing at ${dpr}x`, () => {
      const l = getPillLayout(dpr);
      expect(l.xs).toHaveLength(20);
      expect(Number.isInteger(l.pillWidth)).toBe(true);
      expect(Number.isInteger(l.height)).toBe(true);
      for (let i = 0; i < l.xs.length; i++) {
        expect(Number.isInteger(l.xs[i])).toBe(true);
        const current = l.xs[i];
        const previous = l.xs[i - 1];
        if (current !== undefined && previous !== undefined)
          expect(current - previous).toBe(l.pillWidth + l.gap);
      }
      expect((l.xs[19] ?? 0) + l.pillWidth).toBe(l.width);
      expect(l.radius).toBe(l.pillWidth / 2);
    });
  }
  it("matches the reference's thin 20-pixel-tall capsules at 1.25x", () => {
    const layout = getPillLayout(1.25);
    expect(layout.pillWidth).toBe(2);
    expect(layout.height).toBe(20);
    expect(layout.radius).toBe(1);
    expect(layout.gap).toBe(3);
    expect(layout.width).toBe(97);
  });
});
