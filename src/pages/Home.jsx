import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import PageTransition from "../components/PageTransition";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { motion } from "framer-motion";
import { useSiteContent } from "../context/siteContent-context";
import ThreeOrbit from "../components/ThreeOrbit";

export default function Home() {
  const { content } = useSiteContent();
  const { home, personal, projects, site } = content;
  const sectionsRef = useRef([]);
  const featuredProjects = projects.filter((project) => project.featured);

  usePageSeo({
    title: "Uttam Marakana | Shopify & React Developer",
    description: personal.summary,
    path: "/",
    image: site.profileImage,
    keywords: [
      "Shopify developer",
      "React developer",
      "frontend developer",
      "portfolio",
      "ecommerce developer",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "Person",
      name: personal.name,
      jobTitle: personal.role,
      email: personal.email,
      telephone: personal.phone,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Rajkot",
        addressRegion: "Gujarat",
        addressCountry: "India",
      },
      url: getAbsoluteUrl("/"),
      image: getAbsoluteUrl(site.profileImage),
      sameAs: [
        "https://github.com/uttam-marakana",
        "https://www.linkedin.com/in/uttam-marakana-b65938244",
      ],
    },
  });

  /* ================= SCROLL REVEAL ================= */
  useEffect(() => {
    const revealSection = (section) => {
      section.classList.remove("translate-y-10");
      section.classList.add("translate-y-0");
    };

    if (!("IntersectionObserver" in window)) {
      sectionsRef.current.forEach((section) => section && revealSection(section));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealSection(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );

    sectionsRef.current.forEach((el) => el && observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const revealClass =
    "home-reveal translate-y-10 transition-all duration-700 ease-out";

  return (
    <PageTransition>
      <section className="pt-6">
        <div className="page-shell premium-panel relative overflow-hidden px-6 py-8 md:px-10 md:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-(--brand-1)/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-(--brand-2)/8 blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65 }}>
              <span className="eyebrow">{home.hero.eyebrow}</span>
              <h1 className="display-title mt-6 max-w-4xl bg-linear-to-r from-(--text-1) via-(--text-1) to-(--brand-2) bg-clip-text text-transparent">{home.hero.title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-(--text-2)">
                {personal.summary} {home.hero.description}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/projects"
                  className="premium-button premium-button--solid"
                >
                  {home.hero.primaryAction}
                </Link>
                <Link
                  to="/contact"
                  className="premium-button premium-button--ghost"
                >
                  {home.hero.secondaryAction}
                </Link>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {home.metrics.map((metric) => (
                  <motion.div key={metric.label} className="metric-card border-(--line-soft) bg-white/4" whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                    <p className="metric-value">{metric.value}</p>
                    <p className="metric-label mt-3">{metric.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div className="premium-panel relative mx-auto max-w-md p-5 md:p-7" initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.12 }}>
              <motion.div className="absolute right-4 top-4 z-10 rounded-full border border-(--line-soft) bg-(--surface-2)/80 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-(--brand-2) backdrop-blur" animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>Available for select work</motion.div>
              <div className="mb-5 overflow-hidden rounded-[1.75rem] border border-(--line-soft) bg-[radial-gradient(circle_at_center,rgba(142,231,198,.12),transparent_65%)]">
                <ThreeOrbit projects={featuredProjects} />
              </div>
              <div className="rounded-[1.75rem] border border-(--line-soft) bg-[rgba(255,255,255,0.04)] p-4">
                <img
                  src={site.profileImage}
                  alt={`${site.name} profile`}
                  fetchPriority="high"
                  width="320"
                  height="400"
                  className="aspect-4/5 w-full rounded-3xl object-cover"
                />
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between border-b border-(--line-soft) pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-(--text-2)">
                      Based in
                    </p>
                    <p className="mt-2 text-lg font-medium">
                      {personal.location}
                    </p>
                  </div>
                  <div className="h-14 w-14 rounded-full bg-[radial-gradient(circle,var(--brand-2),transparent_70%)] opacity-70" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.25rem] border border-(--line-soft) p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-(--text-2)">
                      Focus
                    </p>
                    <p className="mt-2 font-medium">
                      React systems, storefront UX, implementation quality
                    </p>
                  </div>
                  <div className="rounded-[1.25rem] border border-(--line-soft) p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-(--text-2)">
                      Working style
                    </p>
                    <p className="mt-2 font-medium">
                      Calm delivery, practical scope, detail-heavy frontend
                      execution
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section
        ref={(el) => (sectionsRef.current[0] = el)}
        className={`pt-8 ${revealClass}`}
      >
        <div className="page-shell premium-panel px-6 py-8 md:px-10 md:py-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow">{home.selectedWork.eyebrow}</span>
              <h2 className="section-title mt-5">
                {home.selectedWork.title}
              </h2>
            </div>
            <p className="section-copy md:max-w-md">
              {home.selectedWork.description}
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      <section
        ref={(el) => (sectionsRef.current[1] = el)}
        className={`pt-8 ${revealClass}`}
      >
        <div className="page-shell">
          <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
            <div className="premium-panel p-6 md:p-8">
              <span className="eyebrow">{home.capabilities.eyebrow}</span>
              <h2 className="section-title mt-5">
                {home.capabilities.title}
              </h2>
              <p className="section-copy mt-5">
                {home.capabilities.description}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {home.capabilities.items.map((item) => (
                <article key={item.title} className="premium-panel p-6">
                  <p className="text-xs uppercase tracking-[0.22em] text-(--brand-2)">
                    {item.accent}
                  </p>
                  <h3 className="mt-4 font-(--font-display) text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-(--text-2)">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        ref={(el) => (sectionsRef.current[2] = el)}
        className={`pt-8 ${revealClass}`}
      >
        <div className="page-shell premium-panel px-6 py-8 md:px-10">
          <span className="eyebrow">{home.approach.eyebrow}</span>
          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="section-title max-w-2xl">
              {home.approach.title}
            </h2>
            <p className="section-copy md:max-w-md">
              {home.approach.description}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {home.approach.steps.map((step) => (
              <article key={step.step} className="premium-panel p-6">
                <p className="font-(--font-display) text-4xl text-(--brand-1)">
                  {step.step}
                </p>
                <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-(--text-2)">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        ref={(el) => (sectionsRef.current[3] = el)}
        className={`py-8 ${revealClass}`}
      >
        <div className="page-shell premium-panel px-6 py-10 md:px-10 md:py-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <span className="eyebrow">{home.contact.eyebrow}</span>
              <h2 className="section-title mt-5">
                {home.contact.title}
              </h2>
              <p className="section-copy mt-5">
                {home.contact.description}
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row lg:flex-col">
              <Link
                to="/contact"
                className="premium-button premium-button--solid"
              >
                {home.contact.primaryAction}
              </Link>
              <Link
                to="/projects"
                className="premium-button premium-button--ghost"
              >
                {home.contact.secondaryAction}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
