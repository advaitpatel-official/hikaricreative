import { useEffect, useMemo, useRef, useState } from "react";
import {
  artworks,
  getArtworkColumns,
  getArtworkRatio,
  type Artwork,
} from "@/data/artworks";
import { Button } from "@/components/ui/button";
import { Placeholder } from "@/components/site";
import { ArtworkViewer } from "@/components/artwork-viewer";

function ArtworkTile({
  artwork,
  onOpen,
}: {
  artwork: Artwork;
  onOpen: () => void;
}) {
  const [ratio, setRatio] = useState(
    getArtworkRatio(artwork.width, artwork.height),
  );
  const [failed, setFailed] = useState(false);
  const content =
    artwork.image && !failed ? (
      <img
        src={artwork.image}
        alt={artwork.title}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
        onLoad={(event) =>
          setRatio(
            getArtworkRatio(
              event.currentTarget.naturalWidth,
              event.currentTarget.naturalHeight,
            ),
          )
        }
        onError={() => setFailed(true)}
      />
    ) : (
      <Placeholder label={artwork.title} />
    );
  const style = { aspectRatio: ratio };
  return (
    <div className="artwork-tile" data-artwork={artwork.id}>
      <Button
        variant="ghost"
        onClick={onOpen}
        aria-label={`View ${artwork.title}`}
        className="artwork-image h-auto w-full overflow-hidden rounded-md bg-card p-0 hover:bg-card"
        style={style}
      >
        {content}
      </Button>
    </div>
  );
}

// Must match the .gallery-reveal collapse transition in styles.css.
const COLLAPSE_DELAY = 460;
const COLLAPSE_DURATION = 520;
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function ArtworkGallery({
  expanded,
  restoring,
  onToggle,
}: {
  expanded: boolean;
  restoring: boolean;
  onToggle: () => void;
}) {
  const [active, setActive] = useState<Artwork | null>(null);
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const galleryRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const expandScroll = useRef<number | null>(null);
  const stopScroll = useRef<(() => void) | null>(null);

  // Real images only reveal their proportions once loaded; measure them all so the
  // columns can be levelled by height instead of guessing.
  useEffect(() => {
    let cancelled = false;
    const withImages = artworks.filter((artwork) => artwork.image);
    if (withImages.length === 0) return undefined;
    void Promise.all(
      withImages.map(
        (artwork) =>
          new Promise<[string, number] | null>((resolve) => {
            const image = new Image();
            image.onload = () =>
              resolve([
                artwork.id,
                getArtworkRatio(image.naturalWidth, image.naturalHeight),
              ]);
            image.onerror = () => resolve(null);
            image.src = artwork.image ?? "";
          }),
      ),
    ).then((entries) => {
      if (!cancelled)
        setMeasured(
          Object.fromEntries(entries.filter((entry) => entry !== null)),
        );
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const columns = useMemo(
    () =>
      getArtworkColumns(
        artworks.map((artwork) => {
          const ratio = measured[artwork.id];
          return ratio ? { ...artwork, width: ratio, height: 1 } : artwork;
        }),
      ),
    [measured],
  );

  useEffect(() => () => stopScroll.current?.(), []);

  // While the extra rows fold away, glide the page back to where it was before expanding,
  // steering by the toggle's on-screen position so the page never jumps.
  const glideBack = () => {
    const button = toggleRef.current;
    const gallery = galleryRef.current;
    if (!button || !gallery) return;
    const collapsedHeight = Math.max(
      0,
      ...Array.from(
        gallery.querySelectorAll<HTMLElement>(
          "[data-artwork-column] > .artwork-masonry",
        ),
        (node) => node.offsetHeight,
      ),
    );
    const shrink = Math.max(0, gallery.offsetHeight - collapsedHeight);
    const startY = button.getBoundingClientRect().top;
    const collapsedTop = startY + window.scrollY - shrink;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight - shrink,
    );
    const target = Math.min(
      maxScroll,
      Math.max(0, expandScroll.current ?? collapsedTop - startY),
    );
    const endY = collapsedTop - target;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const delay = reduced ? 0 : COLLAPSE_DELAY;
    const duration = reduced ? 0 : COLLAPSE_DURATION;
    const root = document.documentElement;
    const anchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";
    const began = performance.now();
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      root.style.overflowAnchor = anchor;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      stopScroll.current = null;
    };
    const step = (now: number) => {
      const elapsed = now - began - delay;
      const progress =
        duration === 0
          ? elapsed >= 0
            ? 1
            : 0
          : Math.min(1, Math.max(0, elapsed / duration));
      const wanted = startY + (endY - startY) * ease(progress);
      const offset = button.getBoundingClientRect().top - wanted;
      if (Math.abs(offset) > 0.25)
        window.scrollBy({ top: offset, behavior: "instant" });
      // Keep steering briefly after the end so the last layout frames cannot nudge the page.
      if (elapsed > duration + 200) stop();
      else frame = requestAnimationFrame(step);
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    stopScroll.current = stop;
    frame = requestAnimationFrame(step);
  };
  const toggle = () => {
    stopScroll.current?.();
    if (expanded) glideBack();
    else expandScroll.current = window.scrollY;
    onToggle();
  };

  return (
    <>
      <div
        ref={galleryRef}
        id="artwork-gallery"
        aria-label="Artwork gallery"
        className="grid grid-cols-2 items-start gap-3 sm:gap-4"
      >
        {columns.map((column, index) => (
          <div key={index} className="min-w-0" data-artwork-column={index}>
            <div className="artwork-masonry">
              {column.initial.map((artwork) => (
                <ArtworkTile
                  key={artwork.id}
                  artwork={artwork}
                  onOpen={() => setActive(artwork)}
                />
              ))}
            </div>
            <div
              className="gallery-reveal"
              data-expanded={expanded}
              data-restoring={restoring}
              inert={!expanded}
              aria-hidden={!expanded}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="gallery-content artwork-masonry">
                  {column.additional.map((artwork) => (
                    <ArtworkTile
                      key={artwork.id}
                      artwork={artwork}
                      onOpen={() => setActive(artwork)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button
        ref={toggleRef}
        variant="ghost"
        type="button"
        aria-label={expanded ? "Show fewer artworks" : "Show all artworks"}
        aria-expanded={expanded}
        aria-controls="artwork-gallery"
        onClick={toggle}
        className="mx-auto mt-8 flex h-9 w-16 items-center justify-center p-0 text-icon hover:bg-transparent hover:text-heading"
      >
        <span
          className="gallery-toggle-icon"
          data-expanded={expanded}
          data-restoring={restoring}
          aria-hidden
        >
          <svg
            className="gallery-toggle-down"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
            />
          </svg>
          <svg
            className="gallery-toggle-line"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M2 8a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11A.5.5 0 0 1 2 8"
            />
          </svg>
        </span>
      </Button>
      {active && (
        <ArtworkViewer
          initial={active}
          items={artworks}
          onClose={() => setActive(null)}
        />
      )}
    </>
  );
}
