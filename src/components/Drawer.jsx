import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";

export default function Drawer({ open, setOpen }) {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={close}
      />

      <aside
        aria-label="Mobile navigation"
        className={`fixed top-0 right-0 bottom-0 z-50 flex w-[min(22rem,100vw)] flex-col border-l border-(--line-soft) bg-(--surface-0) transition-transform duration-250 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-(--line-soft) px-6 py-5">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.2em] text-(--text-2)">
              Navigation
            </p>
            <h2 className="font-(--font-display) text-xl font-semibold">
              Menu
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft) text-(--text-1)"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-6 text-lg">
          <NavLink
            to="/"
            onClick={close}
            className="border-b border-(--line-soft) py-3.5 font-medium text-(--text-1) hover:text-(--brand-1)"
          >
            Home
          </NavLink>

          <div className="border-b border-(--line-soft) py-2">
            <button
              type="button"
              aria-expanded={projectsOpen}
              onClick={() => setProjectsOpen((value) => !value)}
              className="flex w-full items-center justify-between py-2 text-left font-medium text-(--text-1)"
            >
              <span>Work</span>
              <span
                aria-hidden="true"
                className={`text-sm transition-transform duration-200 ${
                  projectsOpen ? "rotate-180" : ""
                }`}
              >
                ⌄
              </span>
            </button>
            {projectsOpen && (
              <div className="grid gap-1 pb-2 pl-3 text-base text-(--text-2)">
                <NavLink
                  to="/projects"
                  onClick={close}
                  className="py-1.5 hover:text-(--text-1)"
                >
                  All projects
                </NavLink>
                <NavLink
                  to="/projects/shopify"
                  onClick={close}
                  className="py-1.5 hover:text-(--text-1)"
                >
                  Shopify work
                </NavLink>
                <NavLink
                  to="/projects/react"
                  onClick={close}
                  className="py-1.5 hover:text-(--text-1)"
                >
                  React work
                </NavLink>
              </div>
            )}
          </div>

          <NavLink
            to="/services"
            onClick={close}
            className="border-b border-(--line-soft) py-3.5 font-medium text-(--text-1) hover:text-(--brand-1)"
          >
            Services
          </NavLink>
          <NavLink
            to="/about"
            onClick={close}
            className="border-b border-(--line-soft) py-3.5 font-medium text-(--text-1) hover:text-(--brand-1)"
          >
            About
          </NavLink>
          <NavLink
            to="/resume"
            onClick={close}
            className="border-b border-(--line-soft) py-3.5 font-medium text-(--text-1) hover:text-(--brand-1)"
          >
            Resume
          </NavLink>
          <NavLink
            to="/contact"
            onClick={close}
            className="mt-6 premium-button premium-button--solid"
          >
            Discuss a project
          </NavLink>
        </nav>
      </aside>
    </>
  );
}
