export default function Section({
  children,
  className = "",
  surface = "default",
  borderTop = false,
  id,
}) {
  const surfaceClass =
    surface === "muted"
      ? "bg-(--surface-1)"
      : surface === "elevated"
        ? "bg-(--surface-2)"
        : "";

  return (
    <section
      id={id}
      className={`py-14 md:py-20 lg:py-24 ${borderTop ? "border-t border-(--line-soft)" : ""} ${surfaceClass} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
