import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import {
  Container,
  HairlineRule,
  InteractiveCard,
  Magnetic,
  MaskReveal,
  Reveal,
  Section,
  SectionHeading,
  TextLink,
} from "../components/ui";
import { useSiteContent } from "../context/siteContent-context";

const engagementModels = [
  {
    tag: "01 · Scoped Build",
    title: "Fixed-Scope Delivery",
    body: "Best for defined Shopify theme customizations, landing templates, or React dashboard modules with clear deliverables.",
  },
  {
    tag: "02 · Optimization Pass",
    title: "UI & Speed Refinement",
    body: "Focused audit and implementation pass on existing storefronts or web apps to fix layout hierarchy and responsiveness.",
  },
  {
    tag: "03 · Team Integration",
    title: "Ongoing Collaboration",
    body: "Embedded frontend support alongside product designers, founders, or agencies shipping weekly iterations.",
  },
];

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
      "Shopify theme development",
      "Shopify theme rebuild",
      "Shopify app configuration",
      "Shopify product and collection migration",
      "Shopify store management",
      "Shopify CRO optimization",
      "ReactJS frontend development",
      "custom Shopify sections",
      "UI refactor services",
      "freelance frontend developer",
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
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <Reveal y={10}>
                <span className="eyebrow">Services</span>
              </Reveal>
              <MaskReveal delay={0.05}>
                <h1 className="display-title mt-3 text-[clamp(2.1rem,4vw+0.5rem,3.8rem)]">
                  {services.hero.title}
                </h1>
              </MaskReveal>
              <Reveal delay={0.12} y={14}>
                <p className="section-copy mt-4">{services.hero.description}</p>
              </Reveal>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <Link
                    to="/contact"
                    className="premium-button premium-button--solid"
                  >
                    {services.hero.primaryAction}
                  </Link>
                </Magnetic>
                <Magnetic>
                  <Link
                    to="/projects"
                    className="premium-button premium-button--ghost"
                  >
                    {services.hero.secondaryAction}
                  </Link>
                </Magnetic>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {services.metrics.map((metric, idx) => (
                <Reveal key={metric.value} delay={idx * 0.06} y={14}>
                  <div className="metric-card">
                    <p className="metric-value text-2xl">{metric.value}</p>
                    <p className="metric-label mt-1.5">{metric.label}</p>
                  </div>
                </Reveal>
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

          <div className="mt-8">
            <HairlineRule />
            <div className="divide-y divide-(--line-soft)">
              {services.tracks.map((service, index) => (
                <Reveal key={service.title} delay={index * 0.06} y={16}>
                  <article className="grid gap-5 py-5 lg:grid-cols-[3.5rem_1fr_1.2fr]">
                    <span className="font-(--font-display) text-2xl text-(--brand-1)">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0">
                      <span className="eyebrow">{service.eyebrow}</span>
                      <h3 className="mt-2 font-(--font-display) text-2xl font-semibold wrap-break-word">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-(--text-2) md:text-base">
                        {service.body}
                      </p>
                    </div>

                    <ul className="grid min-w-0 gap-2.5 sm:grid-cols-2">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="min-w-0 rounded-xl border border-(--line-soft) bg-(--surface-2) p-3.5 text-sm leading-6 text-(--text-1) wrap-break-word transition-colors hover:border-(--line-strong)"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
            <HairlineRule />
          </div>
        </Container>
      </Section>

      {/* New Engagement Models Section */}
      <Section borderTop>
        <Container>
          <SectionHeading
            eyebrow="Engagement models"
            title="Flexible collaboration tailored to your scope."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {engagementModels.map((model, idx) => (
              <Reveal key={model.title} delay={idx * 0.07} y={16}>
                <InteractiveCard className="h-full">
                  <div className="h-full rounded-xl border border-(--line-soft) bg-(--surface-1) p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--brand-1)">
                      {model.tag}
                    </p>
                    <h3 className="mt-2 font-(--font-display) text-xl font-semibold text-(--text-1)">
                      {model.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-(--text-2)">
                      {model.body}
                    </p>
                  </div>
                </InteractiveCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow={services.workflow.eyebrow}
                title={services.workflow.title}
              />

              <div className="mt-6 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {services.workflow.steps.map((step, idx) => (
                  <Reveal key={step.step} delay={idx * 0.05} y={12}>
                    <div className="grid gap-2 py-4 sm:grid-cols-[3rem_1fr]">
                      <span className="font-(--font-display) text-xl text-(--brand-1)">
                        {step.step}
                      </span>
                      <div>
                        <h3 className="font-semibold text-(--text-1)">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-(--text-2)">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow={services.fit.eyebrow}
                title={services.fit.title}
              />

              <ul className="mt-6 space-y-2.5 border-t border-(--line-soft) pt-5 text-sm leading-6 text-(--text-2)">
                {services.fit.signals.map((signal) => (
                  <li key={signal} className="flex gap-3">
                    <span className="text-(--brand-1)">→</span>
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-xl border border-(--line-soft) bg-(--surface-2) p-6">
                <h3 className="font-(--font-display) text-2xl font-semibold">
                  {services.fit.calloutTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-(--text-2)">
                  {services.fit.calloutDescription}
                </p>
                <div className="mt-5">
                  <Magnetic>
                    <Link
                      to="/contact"
                      className="premium-button premium-button--solid"
                    >
                      {services.fit.calloutAction}
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section borderTop>
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <SectionHeading
              eyebrow="FAQ"
              title="Common questions before starting."
              description="Practical answers about scope, Shopify vs. React delivery, and collaboration."
            />

            <div className="divide-y divide-(--line-soft) border-y border-(--line-soft)">
              {serviceFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left font-medium text-(--text-1)"
                    >
                      <span className="min-w-0 wrap-break-word">{faq.q}</span>
                      <span className="shrink-0 text-lg text-(--brand-1)">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2.5 text-sm leading-6 text-(--text-2)">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-(--line-soft) pt-8 sm:flex-row sm:items-center sm:justify-between">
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
