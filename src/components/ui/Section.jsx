export default function Section({
  children,
  className = "",
  surface = "default",
  borderTop = false,
  id,
}) {
  const surfaceClass =
    surface === "muted"
      ? "bg-(--surface-1)/65"
      : surface === "elevated"
        ? "bg-(--surface-2)/75"
        : "";

  return (
    <section
      id={id}
      className={`py-7 md:py-10 ${borderTop ? "border-t border-(--line-soft)" : ""} ${surfaceClass} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
