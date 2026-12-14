import { describe, expect, it } from "vitest";
import {
  artworks,
  getArtworkColumns,
  getArtworkRatio,
  getFolderArtworks,
  INITIAL_ARTWORK_COUNT,
} from "@/data/artworks";

describe("artwork gallery", () => {
  it("keeps left and right artwork counts within one for every total from 1 to 50", () => {
    for (let total = 1; total <= 50; total++) {
      const items = getFolderArtworks(
        Object.fromEntries(
          Array.from({ length: total }, (_, index) => [
            `art-${index}.png`,
            `/art-${index}.png`,
          ]),
        ),
      );
      for (const initialCount of [0, 1, 2, 3, 4, 5, Math.min(8, total)]) {
        const [left, right] = getArtworkColumns(items, initialCount);
        if (!left || !right) throw new Error("Both artwork columns must exist");
        expect(
          Math.abs(left.initial.length - right.initial.length),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(
            left.initial.length +
              left.additional.length -
              right.initial.length -
              right.additional.length,
          ),
        ).toBeLessThanOrEqual(1);
        const distributed = [
          ...left.initial,
          ...left.additional,
          ...right.initial,
          ...right.additional,
        ];
        expect(distributed).toHaveLength(total);
        expect(new Set(distributed.map((artwork) => artwork.id)).size).toBe(
          total,
        );
      }
    }
  });
  it("keeps both columns level in height, not only in count", () => {
    const height = (items: typeof artworks) =>
      items.reduce((sum, item) => sum + item.height / item.width, 0);
    const tallest = Math.max(
      ...artworks.map((item) => item.height / item.width),
    );
    for (const total of [4, 9, 17, 30, 40]) {
      const [left, right] = getArtworkColumns(artworks.slice(0, total));
      expect(
        Math.abs(height(left.initial) - height(right.initial)),
      ).toBeLessThanOrEqual(tallest);
      expect(
        Math.abs(
          height([...left.initial, ...left.additional]) -
            height([...right.initial, ...right.additional]),
        ),
      ).toBeLessThanOrEqual(tallest);
    }
  });
  it("starts with four works and expands to 40 mixed-size artwork slots", () => {
    expect(INITIAL_ARTWORK_COUNT).toBe(4);
    expect(artworks).toHaveLength(40);
    expect(new Set(artworks.map((artwork) => artwork.id)).size).toBe(40);
  });
  it("preserves the proportions of portrait, landscape, and square artwork", () => {
    expect(getArtworkRatio(800, 1200)).toBe(2 / 3);
    expect(getArtworkRatio(1600, 900)).toBe(16 / 9);
    expect(getArtworkRatio(1000, 1000)).toBe(1);
    expect(getArtworkRatio(0, 900)).toBe(1);
  });
  it("automatically uses every folder image in natural filename order", () => {
    const images = Object.fromEntries(
      Array.from({ length: 50 }, (_, index) => [
        `../assets/artwork/drawing-${50 - index}.png`,
        `/artwork/${50 - index}.png`,
      ]),
    );
    const entries = getFolderArtworks(images);
    expect(entries).toHaveLength(50);
    expect(entries[0]?.image).toBe("/artwork/1.png");
    expect(entries[49]?.image).toBe("/artwork/50.png");
    expect(entries[0]?.title).toBe("drawing 1");
    expect(getFolderArtworks({})).toEqual([]);
  });
});
