import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/Container";
import Link from "@/components/Link";
import TestInstanceBanner from "@/components/TestInstanceBanner";

import "./app.css";

// The flag is read from the environment at request time on the server (so it
// can be toggled per deployment, e.g. via the Helm values, without rebuilding
// the image) and handed to the client through a data attribute on <html>. A loader is
// not used because it does not run for unmatched URLs (404 pages).
function showTestInstanceBanner(): boolean {
  if (typeof window === "undefined") {
    return process.env.AIRBD_TEST_INSTANCE_BANNER === "true";
  }
  return document.documentElement.dataset.testInstanceBanner === "true";
}

export function Layout({ children }: { children: React.ReactNode }) {
  const showBanner = showTestInstanceBanner();
  return (
    <html lang="en" data-test-instance-banner={showBanner ? "true" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col">
        {showBanner && <TestInstanceBanner />}
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex grow items-center justify-center"
    >
      <Loader2
        aria-hidden="true"
        className="size-10 animate-spin text-primary motion-reduce:animate-none"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Error";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = `Error ${error.status}`;
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText ||
          (typeof error.data === "string" && error.data) ||
          details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main>
      <Container>
        <h1>{message}</h1>
        <p>{details}</p>
        {stack && (
          <pre className="overflow-x-auto">
            <code>{stack}</code>
          </pre>
        )}
        <Link
          to="/"
          className={cn(buttonVariants(), "mt-4 h-10 type-button no-underline")}
        >
          &larr; Back to home page
        </Link>
      </Container>
    </main>
  );
}
