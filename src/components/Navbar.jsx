import { useContext, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaSearch, FaTimes, FaMoon, FaSun } from "react-icons/fa";
import Drawer from "./Drawer";
import { ThemeContext } from "../context/theme-context";
import { SearchContext } from "../context/search-context";
import { motion } from "framer-motion";
import { useSiteContent } from "../context/siteContent-context";

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { theme, toggleTheme } = useContext(ThemeContext);
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const { content } = useSiteContent();
  const { site } = content;
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchChange = (event) => {
    const nextValue = event.target.value;

    setSearchTerm(nextValue);

    if (
      nextValue.trim() &&
      !location.pathname.startsWith("/projects")
    ) {
      navigate("/projects");
    }
  };

  const clearMobileSearch = () => {
    setSearchOpen(false);
  };

  return (
    <>
      <motion.nav
        className="sticky top-0 z-30 pt-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="page-shell">
          <div className="section-frame rounded-[1.75rem] px-4 py-3 md:px-6 md:py-4 flex items-center justify-between gap-4">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <NavLink to="/" className="flex items-center gap-3 min-w-0">
              <img
                className="h-12 w-12 rounded-2xl border border-(--line-soft) bg-white/40 p-2"
                src={site.logoImage}
                alt={`${site.name} logo`}
                width={48}
                height={48}
              />

              <div className="min-w-0">
                <p className="font-semibold truncate">{site.name}</p>
                <p className="text-xs uppercase tracking-[0.24em] text-(--text-2) truncate">
                  {site.brandLabel}
                </p>
              </div>
            </NavLink>
            </motion.div>

            <div className="hidden xl:flex items-center gap-5">
              <NavLink
                to="/"
                className="premium-nav-link"
                data-active={location.pathname === "/"}
              >
                Home
              </NavLink>
              <NavLink
                to="/services"
                className="premium-nav-link"
                data-active={location.pathname === "/services"}
              >
                Services
              </NavLink>
              <NavLink
                to="/projects"
                className="premium-nav-link"
                data-active={location.pathname.startsWith("/projects")}
              >
                Projects
              </NavLink>
              <NavLink
                to="/about"
                className="premium-nav-link"
                data-active={location.pathname === "/about"}
              >
                About
              </NavLink>
              <NavLink
                to="/resume"
                className="premium-nav-link"
                data-active={location.pathname === "/resume"}
              >
                Resume
              </NavLink>
              <NavLink
                to="/contact"
                className="premium-nav-link"
                data-active={location.pathname === "/contact"}
              >
                Hire Me
              </NavLink>

              <div className="flex items-center gap-3 pl-3">
                <label className="flex items-center gap-2 rounded-full border border-(--line-soft) bg-white/8 px-4 py-2 text-sm text-(--text-2)">
                  <FaSearch className="text-xs" />
                  <input
                    type="text"
                    placeholder="Search work"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  className="w-36 bg-transparent text-(--text-1) outline-none placeholder:text-(--text-2)"
                  />
                </label>

                <motion.button
                  whileHover={{ scale: 1.08, rotate: 8 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={toggleTheme}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--line-soft) bg-white/8"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? <FaSun /> : <FaMoon />}
                </motion.button>
              </div>
            </div>

            <div className="flex items-center gap-3 xl:hidden">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={toggleTheme}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--line-soft) bg-white/8"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <FaSun /> : <FaMoon />}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--line-soft) bg-white/8"
                aria-label="Open search"
              >
                <FaSearch />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--line-soft) bg-white/8"
                aria-label="Open menu"
              >
                <FaBars />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(10,12,14,0.45)] px-4 pt-4 backdrop-blur-sm"
        >
          <div className="page-shell">
            <div className="section-frame flex items-center rounded-[1.75rem] px-4 py-3">
              <FaSearch className="mr-3 text-(--text-2)" />
              <input
                autoFocus
                type="text"
                placeholder="Search projects"
                value={searchTerm}
                onChange={handleSearchChange}
                className="flex-1 bg-transparent text-lg outline-none placeholder:text-(--text-2)"
              />
              <button
                onClick={clearMobileSearch}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft)"
              >
                <FaTimes />
              </button>
            </div>
          </div>
        </div>
      )}

      <Drawer open={drawerOpen} setOpen={setDrawerOpen} />
    </>
  );
}
