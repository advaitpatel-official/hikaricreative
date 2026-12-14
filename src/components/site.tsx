import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const Ico = ({ d, size = 19 }: { d: ReactNode; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
    className="mix-blend-difference"
  >
    {d}
  </svg>
);

export function useInView<T extends HTMLElement>(threshold = 0.6) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

export function Placeholder({
  label,
  image,
  className = "",
}: {
  label: string;
  image?: string | undefined;
  className?: string;
}) {
  if (image)
    return (
      <img
        src={image}
        alt={label}
        className={`size-full object-cover ${className}`}
      />
    );
  return (
    <div
      className={`flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-icon ${className}`}
    >
      <Ico
        size={20}
        d={
          <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 12.5V18h14v-3l-4-4-5 5-2-2Zm3.5-5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
        }
      />
      <span className="font-mono text-[10px] uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

function Tip({ t }: { t: string }) {
  return (
    <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap text-[12px] text-muted-foreground opacity-0 transition-all duration-200 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 mix-blend-difference">
      {t}
    </span>
  );
}

export function BottomBlur() {
  return (
    <>
      <div
        aria-hidden
        className="blur-layer-1 pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32"
      />
      <div
        aria-hidden
        className="blur-layer-2 pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32"
      />
      <div
        aria-hidden
        className="blur-layer-3 pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32"
      />
      <div
        aria-hidden
        className="blur-layer-4 pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32"
      />
    </>
  );
}

type Box = { left: number; top: number; right: number; bottom: number };

export function SelectionHighlight() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  useEffect(() => {
    document.documentElement.classList.add("custom-sel");
    const update = () => {
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement
      ) {
        setBoxes([]);
        return;
      }
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setBoxes([]);
        return;
      }
      const raw: Box[] = [];
      const sx = window.scrollX;
      const sy = window.scrollY;
      for (let i = 0; i < sel.rangeCount; i++) {
        for (const r of Array.from(sel.getRangeAt(i).getClientRects())) {
          if (r.width >= 2 && r.height >= 2 && r.height < 96) {
            raw.push({
              left: r.left + sx,
              top: r.top + sy,
              right: r.right + sx,
              bottom: r.bottom + sy,
            });
          }
        }
      }
      raw.sort((a, b) =>
        Math.abs(a.top - b.top) < 6 ? a.left - b.left : a.top - b.top,
      );
      const merged: Box[] = [];
      for (const r of raw) {
        const prev = merged[merged.length - 1];
        if (
          prev &&
          Math.abs(r.top - prev.top) < 6 &&
          Math.abs(r.bottom - prev.bottom) < 6 &&
          r.left <= prev.right + 6
        ) {
          prev.right = Math.max(prev.right, r.right);
          prev.top = Math.min(prev.top, r.top);
          prev.bottom = Math.max(prev.bottom, r.bottom);
        } else {
          merged.push({ ...r });
        }
      }
      setBoxes(merged);
    };
    const deferred = () => requestAnimationFrame(update);
    document.addEventListener("selectionchange", update);
    document.addEventListener("mouseup", deferred);
    document.addEventListener("keyup", deferred);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      document.documentElement.classList.remove("custom-sel");
      document.removeEventListener("selectionchange", update);
      document.removeEventListener("mouseup", deferred);
      document.removeEventListener("keyup", deferred);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (boxes.length === 0) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-[5] h-0 w-0"
    >
      {boxes.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-[6px] bg-highlight"
          style={{
            left: Math.max(0, b.left - 3),
            top: b.top - 1,
            width: b.right - b.left + 6,
            height: b.bottom - b.top + 2,
          }}
        />
      ))}
    </div>
  );
}

export function Dock() {
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const go = (id?: string) => {
    if (path !== "/") {
      navigate(id ? { to: "/", hash: id } : { to: "/" });
      return;
    }
    if (!id) window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const btn =
    "group/tip relative flex size-9 items-center justify-center text-icon transition-colors hover:text-heading mix-blend-difference";
  return (
    <>
      <BottomBlur />
      <nav className="fixed inset-x-0 bottom-5 z-20 flex justify-center">
        <div className="flex items-center gap-0.5 px-2 py-1">
          <button className={btn} aria-label="Home" onClick={() => go()}>
            <Ico
              d={
                <>
                  <rect x="3" y="3" width="8" height="8" rx="4" />
                  <rect x="13" y="3" width="8" height="8" rx="4" />
                  <rect x="3" y="13" width="8" height="8" rx="4" />
                  <rect x="13" y="13" width="8" height="8" rx="4" />
                </>
              }
            />
            <Tip t="Home" />
          </button>
          <button
            className={btn}
            aria-label="Projects"
            onClick={() => go("work")}
          >
            <Ico
              d={
                <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2h7A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
              }
            />
            <Tip t="Projects" />
          </button>
          <button
            className={btn}
            aria-label="Contact"
            onClick={() => go("contact")}
          >
            <Ico
              d={
                <path d="M21.5 2.5 2.8 9.6c-.8.3-.8 1.4 0 1.7l7 2.9 2.9 7c.3.8 1.4.8 1.7 0Z" />
              }
            />
            <Tip t="Contact" />
          </button>
        </div>
      </nav>
    </>
  );
}

export { Link };
