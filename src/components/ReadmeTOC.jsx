import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

export default function ReadmeTOC({ content }) {
  const [active, setActive] = useState("");

  const headings = useMemo(() => {
    if (!content) return [];
    const lines = content.split("\n");

    return lines
      .filter((l) => l.startsWith("## "))
      .map((l) => {
        const text = l.replace("## ", "").trim();
        return {
          id: text.toLowerCase().replace(/\s+/g, "-"),
          text,
        };
      });
  }, [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <motion.nav
      aria-label="README table of contents"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-w-0 max-w-full border-t border-(--line-soft) pt-6 xl:sticky xl:top-24 xl:w-60 xl:self-start xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
        On this README
      </p>
      <ul className="space-y-2 text-sm">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={`block wrap-break-word transition-colors hover:text-(--brand-1) ${
                active === h.id
                  ? "font-medium text-(--brand-1)"
                  : "text-(--text-2)"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </motion.nav>
  );
}
