export type Artwork = {
  id: string;
  title: string;
  /** Add the uploaded image URL here. The gallery uses its natural dimensions. */
  image?: string;
  /** Reserve space before an image loads; these never crop the actual artwork. */
  width: number;
  height: number;
};

const formats = [
  [4, 5],
  [3, 2],
  [1, 1],
  [2, 3],
  [16, 9],
  [3, 4],
  [5, 4],
  [9, 16],
] as const;

export function getFolderArtworks(images: Record<string, string>): Artwork[] {
  return Object.entries(images)
    .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([path, image]) => {
      const name = path.split("/").at(-1) ?? "Artwork";
      const title = name
        .replace(/(?:\.asset\.json|\.[^.]+)$/, "")
        .replace(/[-_]/g, " ");
      return { id: path, title, image, width: 1, height: 1 };
    });
}

// Image imports stay browser-safe; no file-system access is needed at runtime.
const imageFiles = import.meta.glob<string>(
  "../assets/artwork/**/*.{png,jpg,jpeg,webp,avif,gif,svg,PNG,JPG,JPEG,WEBP}",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);
const pointers = import.meta.glob<{ url: string }>(
  "../assets/artwork/**/*.asset.json",
  {
    eager: true,
    import: "default",
  },
);
const folderArtworks = getFolderArtworks({
  ...imageFiles,
  ...Object.fromEntries(
    Object.entries(pointers).map(([path, pointer]) => [path, pointer.url]),
  ),
});

// Keep 40 varied placeholders only while the artwork folder is empty.
const placeholders: Artwork[] = Array.from({ length: 40 }, (_, index) => {
  const format = formats[index % formats.length] ?? [1, 1];
  return {
    id: `artwork-${index + 1}`,
    title: `Artwork ${String(index + 1).padStart(2, "0")}`,
    width: format[0],
    height: format[1],
  };
});

export const artworks: Artwork[] =
  folderArtworks.length > 0 ? folderArtworks : placeholders;

export const INITIAL_ARTWORK_COUNT = 4;

type ArtworkColumn = { initial: Artwork[]; additional: Artwork[] };

/**
 * Split artworks into two columns that stay level: counts never differ by more than one,
 * and within each pair the taller work goes to whichever column is currently shorter.
 */
export function getArtworkColumns(
  items: Artwork[],
  initialCount = INITIAL_ARTWORK_COUNT,
) {
  const columns: [ArtworkColumn, ArtworkColumn] = [
    { initial: [], additional: [] },
    { initial: [], additional: [] },
  ];
  const heights: [number, number] = [0, 0];
  const counts: [number, number] = [0, 0];
  const tall = (artwork: Artwork) =>
    1 / getArtworkRatio(artwork.width, artwork.height);
  const place = (artwork: Artwork, side: 0 | 1, part: keyof ArtworkColumn) => {
    columns[side][part].push(artwork);
    heights[side] += tall(artwork);
    counts[side] += 1;
  };
  const segments: [keyof ArtworkColumn, Artwork[]][] = [
    ["initial", items.slice(0, initialCount)],
    ["additional", items.slice(initialCount)],
  ];
  for (const [part, segment] of segments) {
    for (let index = 0; index < segment.length; index += 2) {
      const first = segment[index];
      const second = segment[index + 1];
      if (!first) continue;
      const shorter: 0 | 1 = heights[0] <= heights[1] ? 0 : 1;
      const other: 0 | 1 = shorter === 0 ? 1 : 0;
      if (!second) {
        const side =
          counts[0] === counts[1] ? shorter : counts[0] < counts[1] ? 0 : 1;
        place(first, side, part);
      } else if (tall(first) >= tall(second)) {
        place(first, shorter, part);
        place(second, other, part);
      } else {
        place(second, shorter, part);
        place(first, other, part);
      }
    }
  }
  return columns;
}

export function getArtworkRatio(width: number, height: number): number {
  return Number.isFinite(width) &&
    Number.isFinite(height) &&
    width > 0 &&
    height > 0
    ? width / height
    : 1;
}
