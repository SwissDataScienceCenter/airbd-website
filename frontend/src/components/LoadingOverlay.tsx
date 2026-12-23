import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingOverlayProps {
  show: boolean;
  /** Milliseconds to wait before showing, to avoid flicker on fast loads. */
  delay?: number;
  className?: string;
}

export default function LoadingOverlay({
  show,
  delay = 100,
  className,
}: LoadingOverlayProps) {
  const [delayElapsed, setDelayElapsed] = useState(false);

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => setDelayElapsed(true), delay);
    return () => {
      clearTimeout(timer);
      setDelayElapsed(false);
    };
  }, [show, delay]);

  if (!show || !delayElapsed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="loading-overlay"
      className={cn(
        "absolute inset-0 z-40 animate-in bg-background/70 backdrop-blur-[1px] fade-in",
        className,
      )}
    >
      <div className="sticky top-1/2 flex h-0 justify-center">
        <Loader2
          aria-hidden="true"
          className="size-10 -translate-y-1/2 animate-spin text-primary motion-reduce:animate-none"
        />
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
