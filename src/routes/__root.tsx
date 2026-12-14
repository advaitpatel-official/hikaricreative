import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SelectionHighlight } from "../components/site";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "Hikari | Freelance Artist, Video Editor & Photographer USA" },
        {
          name: "description",
          content:
            "USA-based freelance artist, video editor & photographer. View Hikari's digital artwork portfolio and book creative services. Open for new projects.",
        },
        { name: "robots", content: "index, follow" },
        { property: "og:type", content: "website" },
        {
          property: "og:title",
          content: "Hikari | Freelance Artist, Video Editor & Photographer USA",
        },
        {
          property: "og:description",
          content:
            "USA-based freelance artist, video editor & photographer portfolio.",
        },
        { property: "og:image", content: "/assets/logo.png" },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:title",
          content: "Hikari | Freelance Artist, Video Editor & Photographer USA",
        },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "canonical", href: "https://hikaridesign.vercel.app/" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono&family=Mrs+Saint+Delafield&display=swap",
        },
        { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        {
          rel: "stylesheet",
          href: "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css",
        },
        {
          rel: "preload",
          href: "/assets/logo.png",
          as: "image",
          fetchPriority: "high",
        },
        { rel: "preload", href: "/assets/signature.png", as: "image" },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              {
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "Person",
                    "@id": "https://hikaridesign.vercel.app/#person",
                    name: "Hikari",
                    jobTitle: "Freelance Artist, Video Editor & Photographer",
                    description:
                      "USA-based freelance creative specializing in digital artwork, video editing, and photography.",
                    url: "https://hikaridesign.vercel.app/",
                    image: "https://hikaridesign.vercel.app/assets/logo.png",
                    sameAs: [
                      "https://www.tiktok.com/@hikari_xyz",
                      "https://github.com/advaitpatel-official",
                      "mailto:advaitpatel05@gmail.com",
                    ],
                    knowsAbout: [
                      "digital artwork",
                      "video editing",
                      "photography",
                      "freelance creative",
                    ],
                    areaServed: "USA",
                  },
                  {
                    "@type": "WebPage",
                    "@id": "https://hikaridesign.vercel.app/#webpage",
                    url: "https://hikaridesign.vercel.app/",
                    name: "Hikari | Freelance Artist, Video Editor & Photographer USA",
                    description:
                      "USA-based freelance artist, video editor & photographer portfolio.",
                    isPartOf: {
                      "@type": "WebSite",
                      "@id": "https://hikaridesign.vercel.app/#website",
                    },
                    mainEntity: {
                      "@id": "https://hikaridesign.vercel.app/#person",
                    },
                  },
                  {
                    "@type": "WebSite",
                    "@id": "https://hikaridesign.vercel.app/#website",
                    url: "https://hikaridesign.vercel.app/",
                    name: "Hikari",
                    description:
                      "Portfolio and contact for Hikari, freelance artist and creative.",
                    publisher: {
                      "@id": "https://hikaridesign.vercel.app/#person",
                    },
                  },
                ],
              },
              null,
              2,
            ),
          }}
          type="application/ld+json"
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <SelectionHighlight />
      <Outlet />
    </QueryClientProvider>
  );
}
