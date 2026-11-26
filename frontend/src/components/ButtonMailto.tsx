import { Mail } from "lucide-react";

export default function ButtonMailto({
  label,
  email,
  className,
  showIcon = false,
}: {
  label?: string;
  email: string;
  className?: string;
  showIcon?: boolean;
}) {
  return (
    <a href={"mailto:" + email} className={className ?? "underline"}>
      {showIcon && <Mail />}
      {label ?? email}
    </a>
  );
}
