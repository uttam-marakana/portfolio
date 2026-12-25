import { useContext, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaSearch, FaTimes, FaMoon, FaSun } from "react-icons/fa";
import Drawer from "./Drawer";
import { ThemeContext } from "../context/theme-context";
import { SearchContext } from "../context/search-context";
import { useSiteContent } from "../context/siteContent-context";
import { ScrollProgress } from "./ui";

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

    if (nextValue.trim() && !location.pathname.startsWith("/projects")) {
      navigate("/projects");
    }
  };

  const clearMobileSearch = () => {
    setSearchOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-(--line-soft) bg-(--surface-0)/90 backdrop-blur-md">
        <div className="page-shell flex h-16 items-center justify-between gap-4 md:h-18">
          <NavLink to="/" className="flex items-center gap-3 min-w-0">
            <img
              className="h-9 w-9 rounded-lg border border-(--line-soft) bg-(--surface-2) p-1.5 object-contain"
              src={site.logoImage}
              alt={`${site.name} logo`}
              width={36}
              height={36}
            />
            <div className="min-w-0">
              <p className="font-semibold tracking-tight text-(--text-1) truncate">
                {site.name}
              </p>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-(--text-2) truncate">
                {site.brandLabel}
              </p>
            </div>
          </NavLink>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7"
          >
            <NavLink
              to="/projects"
              className="premium-nav-link"
              data-active={location.pathname.startsWith("/projects")}
            >
              Work
            </NavLink>
            <NavLink
              to="/services"
              className="premium-nav-link"
              data-active={location.pathname === "/services"}
            >
              Services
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
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <label className="flex items-center gap-2 rounded-full border border-(--line-soft) bg-(--surface-1) px-3.5 py-1.5 text-sm text-(--text-2) focus-within:border-(--line-strong)">
              <FaSearch className="text-xs shrink-0" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search work"
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-28 bg-transparent text-sm text-(--text-1) outline-none placeholder:text-(--text-2) focus:w-36 transition-[width] duration-200"
              />
            </label>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft) text-(--text-1) hover:border-(--line-strong) hover:bg-(--surface-1)"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <FaSun className="text-sm" /> : <FaMoon className="text-sm" />}
            </button>

            <NavLink
              to="/contact"
              className="premium-button premium-button--solid min-h-10 px-5 text-sm"
            >
              Contact
            </NavLink>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft) text-(--text-1)"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <FaSun className="text-sm" /> : <FaMoon className="text-sm" />}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft) text-(--text-1)"
              aria-label="Open project search"
              aria-expanded={searchOpen}
            >
              <FaSearch className="text-sm" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft) text-(--text-1)"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <FaBars className="text-sm" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-(--line-soft) bg-(--surface-0) py-3 lg:hidden">
            <div className="page-shell flex items-center gap-3">
              <label className="flex flex-1 items-center gap-2 rounded-full border border-(--line-soft) bg-(--surface-1) px-4 py-2 text-sm text-(--text-2)">
                <FaSearch className="text-xs shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search work"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  autoFocus
                  className="w-full bg-transparent text-(--text-1) outline-none placeholder:text-(--text-2)"
                />
              </label>
              <button
                type="button"
                onClick={clearMobileSearch}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--line-soft)"
                aria-label="Close search"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>
          </div>
        )}
        <ScrollProgress />
      </header>

      <Drawer open={drawerOpen} setOpen={setDrawerOpen} />
    </>
  );
}
