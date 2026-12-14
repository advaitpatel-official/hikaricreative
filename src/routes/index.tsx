import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Dock, Ico, useInView } from "../components/site";
import { ArtworkGallery } from "../components/artwork-gallery";
import {
  consumeHomeReturn,
  type HomeReturnPosition,
} from "../lib/project-view";
import {
  getContactLayout,
  MIN_CONTACT_WIDTH,
  type ContactLayout,
} from "../lib/contact-layout";
import { getPillLayout } from "../lib/preloader-pills";
import logoImg from "../assets/logo.png";
import signatureImg from "../assets/signature.png";
import emailjs from "@emailjs/browser";

const EMAIL = "advaitpatel05@gmail.com";
const WELCOMES = [
  "welcome.",
  "willkommen.",
  "स्वागत है.",
  "ようこそ.",
  "bienvenue.",
  "欢迎.",
  "bienvenido.",
  "مرحباً.",
  "bem-vindo.",
  "환영합니다.",
  "benvenuto.",
  "hoş geldiniz.",
];

let preloaderShown = false;
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Bubble({
  children,
  delay,
  on,
  className = "",
}: {
  children: ReactNode;
  delay: number;
  on: boolean;
  className?: string;
}) {
  return (
    <div
      data-on={on}
      style={{ animationDelay: `${delay}ms` }}
      className={`pop-in rounded-[18px] rounded-bl-[6px] bg-secondary px-3.5 py-2 leading-relaxed text-secondary-foreground ${className}`}
    >
      {children}
    </div>
  );
}

function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    let v = 0;
    const t = setInterval(() => {
      v = Math.min(100, v + Math.ceil(Math.random() * 6));
      setN(v);
      if (v >= 100) {
        clearInterval(t);
        setTimeout(() => {
          setOut(true);
          setTimeout(onDone, 700);
        }, 250);
      }
    }, 45);
    return () => clearInterval(t);
  }, [onDone]);
  const bars = 20;
  const exact = (n / 100) * bars;
  const filled = Math.round(exact);
  const [dpr, setDpr] = useState(1);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layout = getPillLayout(dpr, bars);
  const labelGap = 8;
  const labelHeight = 10;
  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const ratio = window.devicePixelRatio || 1;
      const l = getPillLayout(ratio, bars);
      const viewW = Math.round(window.innerWidth * ratio);
      const viewH = Math.round(window.innerHeight * ratio);
      const blockH = l.height + Math.round((labelGap + labelHeight) * ratio);
      setDpr(ratio);
      setPos({
        left: Math.floor((viewW - l.width) / 2) / ratio,
        top: Math.floor((viewH - blockH) / 2) / ratio,
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);
  useIsomorphicLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (canvas.width !== layout.width) canvas.width = layout.width;
    if (canvas.height !== layout.height) canvas.height = layout.height;
    const styles = getComputedStyle(canvas);
    const empty = styles.getPropertyValue("--border").trim();
    const full = styles.getPropertyValue("--primary").trim();
    const pill = (x: number) => {
      ctx.beginPath();
      ctx.roundRect(x, 0, layout.pillWidth, layout.height, layout.radius);
      ctx.fill();
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    layout.xs.forEach((x, i) => {
      ctx.globalAlpha = 1;
      ctx.fillStyle = empty;
      pill(x);
      const alpha =
        i < filled - 2 ? 1 : Math.max(0, Math.min(1, (exact - i + 1) / 3));
      if (alpha > 0) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = full;
        pill(x);
      }
    });
    ctx.globalAlpha = 1;
  }, [layout.width, layout.height, layout.pillWidth, filled, exact]);
  const cssW = layout.width / dpr;
  return (
    <div
      className={`fixed inset-0 z-50 bg-background ${out ? "preloader-out" : ""}`}
    >
      <div
        className="absolute"
        style={{
          left: pos?.left ?? 0,
          top: pos?.top ?? 0,
          width: cssW,
          visibility: pos ? "visible" : "hidden",
        }}
      >
        <canvas
          ref={canvasRef}
          data-testid="loading-pills"
          aria-hidden
          className="block"
          style={{ width: `${cssW}px`, height: `${layout.height / dpr}px` }}
        />
        <div
          className="flex justify-between font-mono text-[7px] leading-2.5 text-muted-foreground"
          style={{ marginTop: labelGap }}
        >
          <span>LOADING</span>
          <span>{n}</span>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hikari" },
      {
        name: "description",
        content: "A gallery of digital artwork by Hikari.",
      },
      { property: "og:title", content: "Hikari" },
      {
        property: "og:description",
        content: "Explore digital artwork by Hikari.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function WelcomeWord() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % WELCOMES.length), 2400);
    return () => clearInterval(t);
  }, []);
  const word = WELCOMES[idx] ?? "welcome.";
  return (
    <p className="mt-1 min-h-5 text-[13px] text-muted-foreground">
      <span key={idx} className="word-in inline-block">
        {word}
      </span>
    </p>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const time = now
    ? now.toLocaleTimeString("en-US", {
        timeZone: "America/New_York",
        hour12: false,
      })
    : "--:--:--";
  const utcString = now ? now.toLocaleString("en-US", { timeZone: "UTC" }) : "";
  const nyString = now
    ? now.toLocaleString("en-US", { timeZone: "America/New_York" })
    : "";
  const offsetHours = now
    ? Math.round(
        (new Date(nyString).getTime() - new Date(utcString).getTime()) /
          3600000,
      )
    : 0;
  const sign = offsetHours >= 0 ? "+" : "-";
  return (
    <div className="flex gap-8 font-mono text-[10px] text-muted-foreground">
      <span>{time}</span>
      <span>
        GMT{sign}
        {Math.abs(offsetHours)}
      </span>
    </div>
  );
}

function CopyMail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(EMAIL);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="group relative inline-flex items-center rounded-lg bg-secondary px-2 py-0.5 align-middle text-heading transition-all duration-300 hover:bg-border active:scale-95"
    >
      <span>{EMAIL}</span>
      <span
        className={`relative inline-flex h-3.5 items-center overflow-hidden text-muted-foreground transition-all duration-300 ease-out group-hover:ml-1.5 group-hover:w-3.5 group-hover:text-heading group-hover:opacity-100 group-focus-visible:ml-1.5 group-focus-visible:w-3.5 group-focus-visible:opacity-100 ${copied ? "ml-1.5 w-3.5 opacity-100" : "ml-0 w-0 opacity-0"}`}
      >
        <svg
          className={`absolute inset-0 size-3.5 transition-all duration-300 ${copied ? "scale-0 opacity-0" : "scale-100"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="8" y="8" width="13" height="13" rx="3" />
          <path d="M16 8V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h2" />
        </svg>
        <svg
          className={`absolute inset-0 size-3.5 transition-all duration-300 ${copied ? "scale-100" : "scale-0 opacity-0"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="m5 12 5 5 9-10" />
        </svg>
      </span>
      <span
        className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-heading px-2 py-0.5 text-[11px] text-background transition-all ${copied ? "opacity-100" : "translate-y-1 opacity-0"}`}
      >
        Copied
      </span>
    </button>
  );
}

function MailForm({ on }: { on: boolean }) {
  const [v, setV] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sendPressed, setSendPressed] = useState(false);
  const [layout, setLayout] = useState<ContactLayout>({
    width: MIN_CONTACT_WIDTH,
    emailWraps: false,
    messageWraps: false,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const emailRef = useRef<HTMLTextAreaElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const syncHeights = useCallback(() => {
    for (const field of [emailRef.current, messageRef.current]) {
      if (!field) continue;
      field.style.height = "auto";
      field.style.height = `${field.scrollHeight}px`;
    }
  }, []);
  useIsomorphicLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const update = () => {
      const bubble = bubbleRef.current;
      const measureEl = measureRef.current;
      const emailEl = emailRef.current;
      const messageEl = messageRef.current;
      const chrome =
        bubble && emailEl && messageEl
          ? {
              email: Math.max(30, bubble.clientWidth - emailEl.clientWidth) + 6,
              message:
                Math.max(66, bubble.clientWidth - messageEl.clientWidth) + 6,
            }
          : undefined;
      const measure = measureEl
        ? (line: string) => {
            measureEl.textContent = line;
            const width = measureEl.getBoundingClientRect().width;
            measureEl.textContent = "";
            return width;
          }
        : undefined;
      const next = getContactLayout(
        v,
        message,
        form.clientWidth,
        measure,
        chrome,
      );
      setLayout((prev) =>
        prev.width === next.width &&
        prev.emailWraps === next.emailWraps &&
        prev.messageWraps === next.messageWraps
          ? prev
          : next,
      );
      syncHeights();
    };
    const observer = new ResizeObserver(update);
    observer.observe(form);
    if (bubbleRef.current) observer.observe(bubbleRef.current);
    update();
    return () => observer.disconnect();
  }, [v, message, syncHeights]);
  useIsomorphicLayoutEffect(() => {
    syncHeights();
  }, [
    layout.width,
    layout.emailWraps,
    layout.messageWraps,
    v,
    message,
    syncHeights,
  ]);
  return (
    <form
      ref={formRef}
      data-on={on}
      style={{ animationDelay: "1200ms" }}
      onSubmit={(e) => {
        e.preventDefault();
        if (typeof window === "undefined") return;
        setSent(true);
        setTimeout(() => {
          setV("");
          setMessage("");
        }, 400);
        setTimeout(() => setSent(false), 2000);
        emailjs.init(import.meta.env["VITE_EMAILJS_PUBLIC_KEY"]);
        emailjs
          .send(
            "service_5q9mo5t",
            import.meta.env["VITE_EMAILJS_TEMPLATE_ID"],
            {
              from_email: v,
              message: message,
              reply_to: v,
            },
          )
          .catch((error) => {
            console.error("EmailJS error:", error);
            setSent(false);
          });
      }}
      className="pop-in mt-8 relative flex flex-wrap w-full origin-bottom-right justify-end sm:mt-10"
    >
      <div
        ref={bubbleRef}
        className="relative mail-bubble shrink-0 rounded-[18px] rounded-br-[6px] bg-primary px-4 py-1.5 text-primary-foreground"
        style={{ width: layout.width }}
      >
        <span
          ref={measureRef}
          aria-hidden
          className="pointer-events-none invisible fixed -top-96 left-0 whitespace-pre text-[13.5px] leading-5"
        />
        <textarea
          ref={emailRef}
          value={v}
          onChange={(e) => {
            const value = e.target.value.replace(/\r?\n/g, "");
            setV(value);
            const validator = document.createElement("input");
            validator.type = "email";
            validator.value = value;
            e.currentTarget.setCustomValidity(
              validator.validity.typeMismatch
                ? "Please enter a valid email address."
                : "",
            );
          }}
          rows={1}
          inputMode="email"
          autoComplete="email"
          required
          aria-label="Email"
          placeholder="Enter your email here"
          className={`${layout.emailWraps ? "mail-field whitespace-pre-wrap" : "whitespace-pre"} block w-full min-w-0 resize-none overflow-hidden bg-transparent py-1 text-[13.5px] leading-5 outline-none placeholder:text-primary-foreground/80`}
        />
        <div className="flex items-end gap-2 border-t border-primary-foreground/25 pt-1">
          <textarea
            ref={messageRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={1}
            required
            aria-label="Message"
            placeholder="Enter your message here"
            className={`${layout.messageWraps ? "mail-field whitespace-pre-wrap" : "whitespace-pre"} min-w-0 flex-1 resize-none overflow-hidden bg-transparent py-1 text-[13.5px] leading-5 outline-none placeholder:text-primary-foreground/80`}
          />
          <button
            type="submit"
            aria-label="Send"
            className="mb-0.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 outline-none"
            onMouseDown={() => setSendPressed(true)}
            onMouseUp={() => setSendPressed(false)}
            onMouseLeave={() => setSendPressed(false)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden
              className={`block transition-transform duration-150 ${sendPressed ? "scale-90" : "scale-100"} ${v ? "opacity-100" : "opacity-60"}`}
            >
              <circle
                cx="10"
                cy="10"
                r="10"
                className="fill-primary-foreground"
              />
              <g
                className="stroke-primary"
                fill="none"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13.25V6.75" />
                <path d="M7.2 9.55 10 6.75l2.8 2.8" />
              </g>
            </svg>
          </button>
        </div>
        <span
          className={`absolute left-0 bottom-[-20px] text-[10px] text-muted-foreground transition-opacity duration-300 ease-in-out ${sent ? "opacity-100" : "opacity-0"}`}
        >
          Sent
        </span>
      </div>
    </form>
  );
}

function Index() {
  const [loading, setLoading] = useState(!preloaderShown);
  const [ready, setReady] = useState(preloaderShown);
  useEffect(() => {
    if (preloaderShown) return;
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload") {
      preloaderShown = true;
      setLoading(false);
    }
    setReady(true);
  }, []);
  const done = useCallback(() => {
    preloaderShown = true;
    setLoading(false);
  }, []);
  if (!ready || loading)
    return (
      <>
        {ready ? (
          <Preloader onDone={done} />
        ) : (
          <div className="fixed inset-0 bg-background" />
        )}
      </>
    );
  return <Page />;
}

function Page() {
  const d = (ms: number) => ({ animationDelay: `${ms}ms` });
  const [contactRef, contactOn] = useInView<HTMLDivElement>(0.3);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [restoringProjects, setRestoringProjects] = useState(false);
  const homeReturn = useRef<HomeReturnPosition | null | undefined>(undefined);
  useEffect(() => {
    if (homeReturn.current === undefined)
      homeReturn.current = consumeHomeReturn();
    const returnPosition = homeReturn.current;
    if (returnPosition) {
      setRestoringProjects(true);
      setShowAllProjects(returnPosition.projectsExpanded);
      const restore = window.setTimeout(
        () => window.scrollTo(0, returnPosition.scrollY),
        80,
      );
      return () => window.clearTimeout(restore);
    }
    const id = window.location.hash.slice(1);
    if (id) {
      const jump = window.setTimeout(
        () =>
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
        80,
      );
      return () => window.clearTimeout(jump);
    }
    return undefined;
  }, []);
  return (
    <main className="min-h-screen pb-40 pt-20 sm:pb-44 sm:pt-24">
      <section className="mx-auto max-w-160 px-6">
        <div className="reveal flex items-start justify-between" style={d(0)}>
          <div>
            <img
              src={logoImg}
              alt="Hikari logo"
              width={2480}
              height={2480}
              className="h-6 w-auto"
              fetchPriority="high"
              decoding="async"
            />
            <WelcomeWord />
          </div>
        </div>
        <div className="reveal mt-10" style={d(200)}>
          <h1 className="font-medium text-heading">Hikari</h1>
          <p className="text-muted-foreground">
            Artist, Video Editor, & Photographer
          </p>
        </div>
        <p className="reveal mt-6 leading-relaxed" style={d(400)}>
          Hello, I am an independent creative that works on digital artwork,
          video editing, and photography. Currently, I am open for new projects
          and collaborations. If you want to view my photography and art, you
          can scroll down to the gallery on this website. Additionally, you can
          find my edits on{" "}
          <a
            href="https://www.tiktok.com/@hikari_xyz?is_from_webapp=1&sender_device=pc"
            className="text-heading underline decoration-border underline-offset-4 hover:decoration-heading"
          >
            TikTok
          </a>
          .
        </p>
        <p className="reveal mt-4 leading-relaxed" style={d(500)}>
          If you like what you see and want to get in contact with me, feel free
          to shoot me an email at <CopyMail /> or use the contact form at the
          bottom of this website.
        </p>
         <p className="reveal mt-4 leading-relaxed" style={{ ...d(500), fontSize: "10px" }}>In addition some of my work has a watermark at the bottom that copyrights an artist named "Ecofreeze Design". Don't worry, I didn't steal work from another artist, instead that was the old artist name that I used to go by.</p>
      </section>

      <section
        id="work"
        className="reveal mx-auto mt-16 max-w-190 px-6"
        style={d(700)}
        aria-labelledby="work-heading"
      >
        <h2 id="work-heading" className="sr-only">
          Portfolio & Selected Work
        </h2>
        <ArtworkGallery
          expanded={showAllProjects}
          restoring={restoringProjects}
          onToggle={() => {
            setRestoringProjects(false);
            setShowAllProjects((expanded) => !expanded);
          }}
        />
      </section>

      <section
        id="contact"
        className="mx-auto mt-20 max-w-[640px] px-6"
        aria-labelledby="contact-heading"
      >
        <h2 id="contact-heading" className="sr-only">
          Contact Hikari for Freelance Projects
        </h2>
        <div ref={contactRef}>
          <div className="mx-auto flex w-full max-w-90 flex-col items-start gap-2">
            <Bubble on={contactOn} delay={0}>
              I am currently open for new projects
            </Bubble>
            <Bubble on={contactOn} delay={650} className="max-w-[360px]">
              Just leave me a message if you have an upcoming project in mind.{" "}
              <span className="text-muted-foreground">
                Your details are only used to reply to you.
              </span>
            </Bubble>
            <MailForm on={contactOn} />
          </div>
        </div>
        <img src={signatureImg} alt="Signature" className="mt-12 h-20 mb-4" />
        <div className="flex items-center gap-0.5 text-icon">
          <a
            href={`mailto:${EMAIL}`}
            aria-label="Email"
            className="group/tip relative flex size-9 items-center justify-center text-icon transition-colors hover:text-heading"
          >
            <i className="bi bi-envelope-fill text-[19px]" />
          </a>
          <a
            href="https://www.tiktok.com/@hikari_xyz?is_from_webapp=1&sender_device=pc"
            aria-label="TikTok"
            className="group/tip relative flex size-9 items-center justify-center text-icon transition-colors hover:text-heading"
          >
            <i className="bi bi-tiktok text-[19px]" />
          </a>
          <a
            href="https://github.com/advaitpatel-official"
            aria-label="GitHub"
            className="group/tip relative flex size-9 items-center justify-center text-icon transition-colors hover:text-heading"
          >
            <i className="bi bi-github text-[19px]" />
          </a>
        </div>
        <div className="mt-4">
          <Clock />
        </div>
      </section>

      <Dock />
    </main>
  );
}


