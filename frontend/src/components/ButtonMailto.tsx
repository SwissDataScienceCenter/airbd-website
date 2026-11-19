import { Link } from "react-router";

export default function ButtonMailto({
  label,
  email,
  className,
}: {
  label?: string;
  email: string;
  className?: string;
}) {
  return (
    <Link
      to="/"
      onClick={(e) => {
        window.location.href = `mailto:${email}`;
        e.preventDefault();
      }}
      className={className ?? "underline"}
    >
      {label ?? email}
    </Link>
  );
}
