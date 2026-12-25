import { Link } from "react-router-dom";
import SocialLinks from "./SocialLinks";
import { useSiteContent } from "../context/siteContent-context";

export default function Footer() {
  const { content } = useSiteContent();
  const { personal, site } = content;

  return (
    <footer className="border-t border-(--line-soft) bg-(--surface-0) pt-14 pb-10 md:pt-20">
      <div className="page-shell">
        <div className="grid gap-10 pb-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <span className="eyebrow">Available for freelance & product roles</span>
            <h2 className="section-title mt-4 max-w-2xl">
              Let’s build something clear, fast, and maintainable.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link to="/contact" className="premium-button premium-button--solid">
              Discuss a project
            </Link>
            <Link to="/resume" className="premium-button premium-button--ghost">
              View Resume
            </Link>
          </div>
        </div>

        <div className="grid gap-10 border-t border-(--line-soft) py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={site.logoImage}
                alt={`${site.name} logo`}
                width="36"
                height="36"
                className="h-9 w-9 rounded-lg border border-(--line-soft) bg-(--surface-2) p-1.5 object-contain"
              />
              <div>
                <p className="font-semibold text-(--text-1)">{site.name}</p>
                <p className="text-xs uppercase tracking-[0.16em] text-(--text-2)">
                  {site.role}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-(--text-2)">
              {site.footerDescription}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
              Navigation
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-(--text-1)">
              <li>
                <Link to="/" className="footer-link hover:text-(--brand-1)">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/projects" className="footer-link hover:text-(--brand-1)">
                  Work
                </Link>
              </li>
              <li>
                <Link to="/services" className="footer-link hover:text-(--brand-1)">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer-link hover:text-(--brand-1)">
                  About
                </Link>
              </li>
              <li>
                <Link to="/resume" className="footer-link hover:text-(--brand-1)">
                  Resume
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link hover:text-(--brand-1)">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={personal.resumeUrl}
                  download
                  className="footer-link hover:text-(--brand-1)"
                >
                  Download CV
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
              Connect
            </h3>
            <div className="mt-4">
              <SocialLinks />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-(--line-soft) pt-6 text-xs text-(--text-2) sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Shopify Developer & React Frontend Developer · {personal.location}</p>
        </div>
      </div>
    </footer>
  );
}
