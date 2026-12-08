import { Link } from "react-router-dom";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { useSiteContent } from "../context/siteContent-context";

export default function Services() {
  const { content } = useSiteContent();
  const services = content.services;

  usePageSeo({
    title: "Services",
    description: services.hero.description,
    path: "/services",
    image: "/portfolio.webp",
    keywords: [
      "Shopify services",
      "React development services",
      "frontend freelancer",
      "UI refactor services",
      "responsive frontend fixes",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "Service",
      provider: {
        "@type": "Person",
        name: "Uttam Marakana",
        url: getAbsoluteUrl("/"),
      },
      areaServed: "Remote",
      serviceType: "Shopify and React frontend development",
      url: getAbsoluteUrl("/services"),
    },
  });

  return (
    <PageTransition>
      <section className="pt-6 pb-8">
        <div className="page-shell space-y-8">
          <BackButton fallback="/" />

          <div className="premium-panel overflow-hidden px-6 py-8 md:px-10 md:py-10">
            <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-end">
              <div>
                <span className="eyebrow">Services</span>
                <h1 className="section-title mt-5">
                  {services.hero.title}
                </h1>
                <p className="section-copy mt-5">{services.hero.description}</p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <Link
                    to="/contact"
                    className="premium-button premium-button--solid"
                  >
                    {services.hero.primaryAction}
                  </Link>
                  <Link
                    to="/projects"
                    className="premium-button premium-button--ghost"
                  >
                    {services.hero.secondaryAction}
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {services.metrics.map((metric) => (
                  <div key={metric.value} className="metric-card">
                    <p className="metric-value">{metric.value}</p>
                    <p className="metric-label mt-3">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            {services.tracks.map((service) => (
              <article key={service.title} className="premium-panel p-6 md:p-8">
                <span className="eyebrow">{service.eyebrow}</span>
                <h2 className="section-title mt-5">{service.title}</h2>
                <p className="mt-5 text-sm leading-8 text-(--text-2) md:text-base">
                  {service.body}
                </p>

                <div className="mt-8 grid gap-3">
                  {service.deliverables.map((item) => (
                    <div
                      key={item}
                      className="rounded-[1.4rem] border border-(--line-soft) bg-white/6 px-4 py-4 text-sm leading-7 text-(--text-2)"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div className="premium-panel p-6 md:p-8">
              <span className="eyebrow">{services.workflow.eyebrow}</span>
              <h2 className="section-title mt-5">
                {services.workflow.title}
              </h2>
              <div className="mt-8 grid gap-4">
                {services.workflow.steps.map((item) => (
                  <article
                    key={item.step}
                    className="rounded-3xl border border-(--line-soft) bg-white/6 px-5 py-5"
                  >
                    <div className="flex gap-4">
                      <p className="font-(--font-display) text-3xl text-(--brand-1)">
                        {item.step}
                      </p>
                      <div>
                        <h3 className="text-lg font-semibold">{item.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-(--text-2)">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="premium-panel p-6 md:p-8">
              <span className="eyebrow">{services.fit.eyebrow}</span>
              <h2 className="section-title mt-5">
                {services.fit.title}
              </h2>
              <div className="mt-8 grid gap-4">
                {services.fit.signals.map((item) => (
                  <article
                    key={item}
                    className="rounded-3xl border border-(--line-soft) bg-white/6 px-5 py-5 text-sm leading-7 text-(--text-2) md:text-base"
                  >
                    {item}
                  </article>
                ))}
              </div>

              <div className="mt-8 rounded-[1.75rem] border border-(--line-soft) bg-white/6 p-5 md:p-6">
                <p className="text-xs uppercase tracking-[0.22em] text-(--text-2)">
                  {services.fit.calloutTitle}
                </p>
                <p className="mt-3 text-base leading-8 text-(--text-2)">
                  {services.fit.calloutDescription}
                </p>
                <div className="mt-6">
                  <Link
                    to="/contact"
                    className="premium-button premium-button--solid"
                  >
                    {services.fit.calloutAction}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
