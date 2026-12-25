import { Link } from "react-router-dom";

export default function TextLink({
  to,
  href,
  children,
  className = "",
  external = false,
}) {
  const baseClass = `group inline-flex items-center gap-2 text-sm font-medium text-(--text-1) hover:text-(--brand-1) ${className}`.trim();

  if (href || external) {
    return (
      <a
        href={href || to}
        target="_blank"
        rel="noreferrer"
        className={baseClass}
      >
        <span>{children}</span>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-1"
        >
          ↗
        </span>
      </a>
    );
  }

  return (
    <Link to={to} className={baseClass}>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}
