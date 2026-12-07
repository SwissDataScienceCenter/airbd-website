import { Link as RouterLink, type LinkProps } from "react-router";
import { cn } from "@/lib/utils";

export default function Link({
  className,
  ...props
}: { className?: string } & LinkProps) {
  return <RouterLink className={cn("underline", className)} {...props} />;
}
