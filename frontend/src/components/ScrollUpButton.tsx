"use client";

import { useSyncExternalStore } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export default function ScrollUpButton({
  threshold = 300,
}: {
  threshold?: number;
}) {
  const visible = useSyncExternalStore(
    subscribe,
    () => window.scrollY > threshold,
    () => false,
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Button
      type="button"
      size="icon-lg"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={cn(
        "fixed right-6 bottom-6 z-50 size-11 cursor-pointer rounded-full border-none bg-brand shadow-md transition-all duration-200",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <ArrowUp className="size-6" />
    </Button>
  );
}
