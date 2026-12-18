import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/Container";
import Link from "@/components/Link";
import TestInstanceBanner from "@/components/TestInstanceBanner";

import "./app.css";

declare global {
  interface Window {
    __AIRBD_TEST_INSTANCE_BANNER__?: boolean;
  }
}

// The flag is read from the environment at request time on the server (so it
// can be toggled per deployment, e.g. via the Helm values, without rebuilding
// the image) and handed to the client through an inline script. A loader is
// not used because it does not run for unmatched URLs (404 pages).
function useShowTestInstanceBanner(): boolean {
  if (typeof window === "undefined") {
    return process.env.AIRBD_TEST_INSTANCE_BANNER === "true";
  }
  return window.__AIRBD_TEST_INSTANCE_BANNER__ === true;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const showTestInstanceBanner = useShowTestInstanceBanner();
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__AIRBD_TEST_INSTANCE_BANNER__=${showTestInstanceBanner};`,
          }}
        />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col">
        {showTestInstanceBanner && <TestInstanceBanner />}
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return (
    <div>
      <h1>Loading...</h1>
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
