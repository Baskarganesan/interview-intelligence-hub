import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { BriefProvider } from "@/lib/brief-store";
import { AppShell } from "@/components/AppShell";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md">
        <div className="text-eyebrow mb-2">§ Not Found</div>
        <h1 className="font-serif text-5xl text-foreground mb-3">404 / no route</h1>
        <p className="text-sm text-muted-foreground mb-6">
          That module does not exist in this intelligence system.
        </p>
        <Link
          to="/"
          className="font-mono text-xs uppercase tracking-widest text-primary hover:underline"
        >
          → Return to Decode
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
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

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "The Decoder — Interview Intelligence System" },
      {
        name: "description",
        content:
          "Decode a job description into preparation priorities, interview risks, likely questions and a 48-hour study plan. Evidence-grounded, not generic.",
      },
      { name: "author", content: "The Decoder" },
      { property: "og:title", content: "The Decoder — Interview Intelligence System" },
      {
        property: "og:description",
        content:
          "Preparation operating system for senior PMs, designers, eng leaders and strategy roles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "The Decoder — Interview Intelligence System" },
      { name: "description", content: "Interview Intelligence Hub compresses interview preparation into high-leverage actions for experienced professionals." },
      { property: "og:description", content: "Interview Intelligence Hub compresses interview preparation into high-leverage actions for experienced professionals." },
      { name: "twitter:description", content: "Interview Intelligence Hub compresses interview preparation into high-leverage actions for experienced professionals." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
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
      <BriefProvider>
        <AppShell>
          <Outlet />
        </AppShell>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--surface-elevated)",
              color: "var(--foreground)",
              border: "1px solid var(--rule)",
              borderRadius: "2px",
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
            },
          }}
        />
      </BriefProvider>
    </QueryClientProvider>
  );
}
