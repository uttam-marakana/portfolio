import { useState } from "react";
import { Link } from "react-router-dom";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { Container, Section, SectionHeading, TextLink } from "../components/ui";
import { useSiteContent } from "../context/siteContent-context";

const serviceFaqs = [
  {
    q: "What types of Shopify work do you take on?",
    a: "Theme customization, custom Liquid sections and blocks, product and collection page improvements, metafield integration, and responsive storefront cleanup.",
  },
  {
    q: "Do you build full backend infrastructure for custom web apps?",
    a: "My primary focus is React frontend architecture, routing, state management, and API/Firebase/Supabase integration. For complex custom backend systems, I collaborate with backend teams or scope around managed services.",
  },
  {
    q: "How do you scope and price freelance work?",
    a: "After reviewing your current storefront or application and goals, I outline a clear deliverable scope, timeline, and milestones before implementation starts.",
  },
  {
    q: "Are you available for full-time or agency collaboration?",
    a: "Yes — both direct freelance engagements and frontend engineering roles or agency partnerships.",
  },
];

export default function Services() {
  const { content } = useSiteContent();
  const { services } = content;
  const [openFaq, setOpenFaq] = useState(0);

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
      <section className="pt-8 pb-12 md:pt-12 md:pb-16">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <span className="eyebrow">Services</span>
              <h1 className="display-title mt-4 text-[clamp(2.1rem,4vw+0.5rem,4rem)]">
                {services.hero.title}
              </h1>
              <p className="section-copy mt-5">{services.hero.description}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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

            <div className="grid gap-6 sm:grid-cols-2">
              {services.metrics.map((metric) => (
                <div key={metric.value} className="metric-card">
                  <p className="metric-value text-2xl">{metric.value}</p>
                  <p className="metric-label mt-2">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Section borderTop surface="muted">
        <Container>
          <SectionHeading
            eyebrow="Service tracks"
            title="Scoped delivery across Shopify and React."
            description="Clear capabilities designed around storefront quality, application maintainability, and responsive execution."
          />

          <div className="mt-12 divide-y divide-(--line-soft) border-y border-(--line-soft)">
            {services.tracks.map((service, index) => (
              <article
                key={service.title}
                className="grid gap-8 py-10 lg:grid-cols-[4rem_1fr_1.2fr]"
              >
                <span className="font-(--font-display) text-3xl text-(--brand-1)">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <span className="eyebrow">{service.eyebrow}</span>
                  <h2 className="mt-3 font-(--font-display) text-2xl font-semibold md:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-(--text-2) md:text-base">
                    {service.body}
                  </p>
                </div>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl border border-(--line-soft) bg-(--surface-2) p-4 text-sm leading-6 text-(--text-1)"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section borderTop>
        <Container>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow={services.workflow.eyebrow}
                title={services.workflow.title}
              />

              <div className="mt-10 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {services.workflow.steps.map((step) => (
                  <div
                    key={step.step}
                    className="grid gap-3 py-5 sm:grid-cols-[3.5rem_1fr]"
                  >
                    <span className="font-(--font-display) text-xl text-(--brand-1)">
                      {step.step}
                    </span>
                    <div>
                      <h3 className="font-semibold text-(--text-1)">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-7 text-(--text-2)">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow={services.fit.eyebrow}
                title={services.fit.title}
              />

              <ul className="mt-8 space-y-3 border-t border-(--line-soft) pt-6 text-sm leading-7 text-(--text-2)">
                {services.fit.signals.map((signal) => (
                  <li key={signal} className="flex gap-3">
                    <span className="text-(--brand-1)">→</span>
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-10 rounded-xl border border-(--line-soft) bg-(--surface-1) p-6 md:p-8">
                <h3 className="font-(--font-display) text-2xl font-semibold">
                  {services.fit.calloutTitle}
                </h3>
                <p className="mt-3 text-sm leading-7 text-(--text-2)">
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
        </Container>
      </Section>

      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <SectionHeading
              eyebrow="FAQ"
              title="Common questions before starting."
              description="Practical answers about scope, Shopify vs. React delivery, and collaboration."
            />

            <div className="divide-y divide-(--line-soft) border-y border-(--line-soft)">
              {serviceFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left font-medium text-(--text-1)"
                    >
                      <span>{faq.q}</span>
                      <span className="text-lg text-(--brand-1)">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-7 text-(--text-2)">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-(--line-soft) pt-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-(--text-2)">
              Want to see how this translates into shipped work?
            </p>
            <TextLink to="/projects">Browse case studies</TextLink>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
