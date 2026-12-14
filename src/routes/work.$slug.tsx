import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Dock, Link, Placeholder } from "../components/site";
import { projects } from "../data/projects";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.title} — Luis László Kántor`
          : "Project — Luis László Kántor",
      },
      {
        name: "description",
        content: loaderData?.overview ?? "Project case study.",
      },
      {
        property: "og:title",
        content: loaderData
          ? `${loaderData.title} — Luis László Kántor`
          : "Project — Luis László Kántor",
      },
      {
        property: "og:description",
        content: loaderData?.overview ?? "Project case study.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectPage,
});

function ScrollTicks() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const count = 32;
  const active = Math.round(progress * (count - 1));
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-6 top-16 z-10 hidden flex-col items-end gap-1.5 lg:flex"
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`h-px transition-all duration-150 ${i === active ? "w-3 bg-primary" : i < active ? "w-1.5 bg-primary/50" : "w-1.5 bg-border"}`}
        />
      ))}
    </div>
  );
}

function ProjectPage() {
  const project = Route.useLoaderData();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [project.slug]);

  return (
    <main className="min-h-screen pb-40 pt-20 sm:pb-44 sm:pt-24">
      <ScrollTicks />
      <header className="reveal mx-auto max-w-[640px] px-6">
        <Link
          to="/"
          resetScroll={false}
          className="group inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-heading"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden
          >
            <path d="M19 12H5" />
            <path d="m11 18-6-6 6-6" />
          </svg>
          <span>Back</span>
        </Link>
        <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <Link to="/" className="transition-colors hover:text-heading">
            Work
          </Link>
          <span>/</span>
          <span>{project.year}</span>
        </div>
        <h1 className="mt-1.5 text-[1.1em] font-medium text-heading">
          {project.title}
        </h1>

        <div className="mt-8">
          <p className="text-[12px] text-muted-foreground">Overview</p>
          <p className="mt-1.5 leading-relaxed">{project.overview}</p>
        </div>
      </header>

      <section
        className="reveal mx-auto mt-10 max-w-[640px] px-6"
        style={{ animationDelay: "150ms" }}
      >
        <div className="aspect-[3/2] overflow-hidden rounded-xl bg-card">
          <Placeholder label={`${project.title} cover`} image={project.image} />
        </div>
      </section>

      <section
        className="reveal mx-auto mt-12 max-w-[640px] space-y-5 px-6 leading-relaxed"
        style={{ animationDelay: "250ms" }}
      >
        {project.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </section>

      <section
        className="reveal mx-auto mt-14 grid max-w-[640px] gap-4 px-6 sm:grid-cols-2"
        style={{ animationDelay: "350ms" }}
      >
        {project.gallery.map((item) => (
          <div
            key={item.label}
            className={`aspect-[3/2] overflow-hidden rounded-xl bg-card ${item.wide ? "sm:col-span-2" : ""}`}
          >
            <Placeholder label={item.label} image={item.image} />
          </div>
        ))}
      </section>

      <footer className="mx-auto mt-24 max-w-[640px] px-6 text-center">
        <p className="text-[12px] text-muted-foreground">Project by</p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-heading">
          Luis Kántor
        </p>
      </footer>

      <Dock />
    </main>
  );
}
