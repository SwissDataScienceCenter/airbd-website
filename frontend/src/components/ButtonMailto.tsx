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
    <a href={"mailto:" + email} className={className ?? "underline"}>
      {label ?? email}
    </a>
  );
}
