import { NavLink } from "react-router-dom";
import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { motion } from "framer-motion";

export default function Drawer({ open, setOpen }) {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <motion.div
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setOpen(false)}
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      <motion.div
        className={`fixed top-3 right-3 bottom-3 z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-[2rem] border border-(--line-soft) bg-(--surface-2) shadow-2xl
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "translate-x-full"}`}
        initial={{ x: "100%" }}
        animate={{ x: open ? 0 : "100%" }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between border-b border-(--line-soft) px-5 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-(--text-2)">
              Navigation
            </p>
            <h2 className="font-semibold">Menu</h2>
          </div>
          <button
            onClick={close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft)"
          >
            <FaTimes />
          </button>
        </div>

        <div className="flex flex-col gap-2 p-6 text-lg">
          <NavLink
            to="/"
            onClick={close}
            className="rounded-2xl border border-transparent px-4 py-3 hover:border-(--line-soft)"
          >
            Home
          </NavLink>
          <NavLink
            to="/services"
            onClick={close}
            className="rounded-2xl border border-transparent px-4 py-3 hover:border-(--line-soft)"
          >
            Services
          </NavLink>
          <div className="rounded-2xl border border-transparent hover:border-(--line-soft)">
            <button
              type="button"
              aria-expanded={projectsOpen}
              onClick={() => setProjectsOpen((value) => !value)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <span>Projects</span>
              <span className={`text-sm transition-transform ${projectsOpen ? "rotate-180" : ""}`}>⌄</span>
            </button>
            {projectsOpen && (
              <div className="grid gap-1 px-3 pb-3 text-base text-(--text-2)">
                <NavLink to="/projects" onClick={close} className="rounded-xl px-3 py-2 hover:bg-white/8 hover:text-(--text-1)">All projects</NavLink>
                <NavLink to="/projects?tech=shopify" onClick={close} className="rounded-xl px-3 py-2 hover:bg-white/8 hover:text-(--text-1)">Shopify work</NavLink>
                <NavLink to="/projects?tech=react" onClick={close} className="rounded-xl px-3 py-2 hover:bg-white/8 hover:text-(--text-1)">React work</NavLink>
              </div>
            )}
          </div>
          <NavLink
            to="/about"
            onClick={close}
            className="rounded-2xl border border-transparent px-4 py-3 hover:border-(--line-soft)"
          >
            About
          </NavLink>
          <NavLink
            to="/resume"
            onClick={close}
            className="rounded-2xl border border-transparent px-4 py-3 hover:border-(--line-soft)"
          >
            Resume
          </NavLink>
          <NavLink
            to="/contact"
            onClick={close}
            className="rounded-2xl border border-transparent px-4 py-3 hover:border-(--line-soft)"
          >
            Hire Me
          </NavLink>
        </div>
      </motion.div>
    </>
  );
}
