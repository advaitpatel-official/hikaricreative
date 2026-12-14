import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minus,
  Plus,
  X,
} from "lucide-react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";
import { Placeholder } from "@/components/site";
import { getArtworkRatio, type Artwork } from "@/data/artworks";

const ZOOM_STEP = 0.2;
const MIN_SCALE = 0.25;
const MAX_SCALE = 8;

export function ArtworkViewer({
  initial,
  items,
  onClose,
}: {
  initial: Artwork;
  items: Artwork[];
  onClose: () => void;
}) {
  const [active, setActive] = useState(initial);
  const [fading, setFading] = useState(false);
  const [scale, setScale] = useState(1);
  const [failed, setFailed] = useState(false);
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const transformRef = useRef<ReactZoomPanPinchRef>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollPosition = useRef({ left: 0, top: 0 });
  const closeStarted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const index = items.findIndex((item) => item.id === active.id);
  const move = (direction: number) => {
    if (closing || timer.current || items.length < 2) return;
    const next = items[(index + direction + items.length) % items.length];
    if (!next) return;
    setFading(true);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 180;
    timer.current = setTimeout(() => {
      setActive(next);
      setFailed(false);
      setScale(1);
      setFading(false);
      timer.current = null;
    }, delay);
  };
  const restoreGalleryPosition = useCallback(() => {
    const { left, top } = scrollPosition.current;
    window.scrollTo(left, top);
    if (openerRef.current?.isConnected)
      openerRef.current.focus({ preventScroll: true });
    window.scrollTo(left, top);
  }, []);
  useEffect(() => {
    const dialog = dialogRef.current;
    const overflow = document.body.style.overflow;
    scrollPosition.current = { left: window.scrollX, top: window.scrollY };
    openerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    if (dialog && !dialog.open) dialog.showModal();
    restoreGalleryPosition();
    return () => {
      document.body.style.overflow = overflow;
      if (timer.current) clearTimeout(timer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [restoreGalleryPosition]);
  const finishClose = () => {
    if (closeStarted.current) return;
    closeStarted.current = true;
    dialogRef.current?.close();
    // Native dialogs refocus their opener while closing. Restore without scrolling both
    // immediately and in onClose so that automatic focus can never jerk the gallery away.
    restoreGalleryPosition();
  };
  const close = () => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishClose();
      return;
    }
    setClosing(true);
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    // Keep the native modal and scroll lock until the fade has completed.
    closeTimer.current = setTimeout(finishClose, 400);
  };
  const zoomIn = () => transformRef.current?.zoomIn(ZOOM_STEP);
  const zoomOut = () => transformRef.current?.zoomOut(ZOOM_STEP);
  return (
    <dialog
      ref={dialogRef}
      className="artwork-viewer"
      data-closing={closing}
      aria-label={active.title}
      onClose={() => {
        restoreGalleryPosition();
        onClose();
        // React's cleanup releases the body scroll lock after this event.
        requestAnimationFrame(restoreGalleryPosition);
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onTransitionEnd={(event) => {
        if (
          closing &&
          event.target === event.currentTarget &&
          event.propertyName === "opacity"
        )
          finishClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          zoomIn();
        }
        if (event.key === "-") {
          event.preventDefault();
          zoomOut();
        }
      }}
    >
      <div className="artwork-viewport">
        <TransformWrapper
          key={active.id}
          ref={transformRef}
          initialScale={1}
          minScale={MIN_SCALE}
          maxScale={MAX_SCALE}
          centerOnInit
          limitToBounds={false}
          smooth={false}
          wheel={{ step: ZOOM_STEP }}
          doubleClick={{ mode: "toggle", step: 1 }}
          onTransform={(_, state) => setScale(state.scale)}
        >
          <TransformComponent
            wrapperClass="artwork-zoom-wrapper"
            contentClass="artwork-zoom-content"
          >
            <div className="artwork-frame" data-fading={fading}>
              {active.image && !failed ? (
                <img
                  src={active.image}
                  alt={active.title}
                  draggable={false}
                  className="artwork-full-image"
                  onError={() => setFailed(true)}
                />
              ) : (
                <div
                  className="artwork-full-placeholder bg-card"
                  style={{
                    aspectRatio: getArtworkRatio(active.width, active.height),
                  }}
                >
                  <Placeholder label={active.title} />
                </div>
              )}
            </div>
          </TransformComponent>
        </TransformWrapper>
      </div>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Close artwork"
        title="Close artwork"
        className="artwork-close shadow-none"
        onClick={close}
      >
        <X />
      </Button>
      <div
        className="artwork-controls artwork-zoom-controls"
        role="group"
        aria-label="Image zoom"
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={scale <= MIN_SCALE + 0.001}
          onClick={zoomOut}
        >
          <Minus />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Fit whole image"
          title="Fit whole image"
          onClick={() => transformRef.current?.resetTransform()}
        >
          <Maximize />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={scale >= MAX_SCALE - 0.001}
          onClick={zoomIn}
        >
          <Plus />
        </Button>
      </div>
      <div
        className="artwork-controls artwork-navigation-controls"
        role="group"
        aria-label="Artwork navigation"
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous artwork"
          title="Previous artwork"
          disabled={items.length < 2}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </Button>
        <span className="artwork-counter font-mono text-xs" aria-live="polite">
          {index + 1} / {items.length}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next artwork"
          title="Next artwork"
          disabled={items.length < 2}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </dialog>
  );
}
