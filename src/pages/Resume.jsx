import { Link } from "react-router-dom";
import CountUp from "react-countup";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import SocialLinks from "../components/SocialLinks";
import {
  Container,
  InteractiveCard,
  Magnetic,
  MaskReveal,
  Reveal,
  Section,
  SectionHeading,
} from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

const recruiterHighlights = [
  {
    label: "Shopify & Commerce",
    title: "Custom Themes, Liquid & Storefront UX",
    body: "Delivered custom Part Finder discovery flows, metafield-driven collections, and conversion-focused PDP layouts.",
  },
  {
    label: "React & Frontend",
    title: "Applications, Dashboards & Routing",
    body: "Built multi-surface admin panels, API-connected interfaces, and responsive component systems with React 19 & Tailwind.",
  },
  {
    label: "Engineering Quality",
    title: "Performance, SEO & Maintainability",
    body: "Focused on clean state flow, automated unit/route testing, accessibility, and fast production builds.",
  },
];

export default function Resume() {
  const { content } = useSiteContent();
  const { personal, site } = content;

  usePageSeo({
    title: "Resume | Uttam Marakana",
    description:
      "Resume and experience overview for Uttam Marakana, covering Shopify development, React frontend delivery, ecommerce systems, and practical UI implementation.",
    path: "/resume",
    image: site.profileImage,
    keywords: [
      "Uttam Marakana resume",
      "Uttam Marakana CV",
      "Shopify developer resume",
      "Shopify app configuration",
      "Shopify theme rebuild",
      "Shopify catalog migration and management",
      "React developer resume",
      "frontend engineer experience",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      mainEntity: {
        "@type": "Person",
        name: personal.name,
        jobTitle: personal.role,
        description: personal.summary,
        email: personal.email,
        telephone: personal.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Rajkot",
          addressRegion: "Gujarat",
          addressCountry: "India",
        },
        url: getAbsoluteUrl("/resume"),
      },
    },
  });

  return (
    <PageTransition>
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <Reveal y={10}>
                <span className="eyebrow">Resume</span>
              </Reveal>
              <MaskReveal delay={0.05}>
                <h1 className="display-title mt-3 text-[clamp(2.1rem,4vw+0.5rem,3.6rem)]">
                  Frontend experience presented for faster hiring decisions.
                </h1>
              </MaskReveal>
              <Reveal delay={0.12} y={14}>
                <p className="section-copy mt-4">
                  {personal.summary} Open or download the PDF for the complete CV,
                  or scan the verified roles and technical stack below.
                </p>
              </Reveal>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <a
                    href={personal.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="premium-button premium-button--solid"
                  >
                    Open PDF
                  </a>
                </Magnetic>
                <Magnetic>
                  <a
                    href={personal.resumeUrl}
                    download
                    className="premium-button premium-button--ghost"
                  >
                    Download PDF
                  </a>
                </Magnetic>
                <Magnetic>
                  <Link
                    to="/contact"
                    className="premium-button premium-button--ghost"
                  >
                    Contact
                  </Link>
                </Magnetic>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div className="metric-card">
                <p className="metric-value">
                  <CountUp start={0} end={personal.experience.length} duration={1.5} />
                </p>
                <p className="metric-label mt-1.5">Professional roles</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">
                  <CountUp start={0} end={personal.skills.length} duration={1.5} suffix="+" />
                </p>
                <p className="metric-label mt-1.5">Core skills</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">3+</p>
                <p className="metric-label mt-1.5">Years building</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* New Recruiter Highlights Strip */}
      <Section borderTop>
        <Container>
          <SectionHeading
            eyebrow="Impact summary"
            title="Key engineering highlights."
          />
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {recruiterHighlights.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06} y={14}>
                <InteractiveCard className="h-full">
                  <div className="h-full rounded-xl border border-(--line-soft) bg-(--surface-1) p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--brand-1)">
                      {item.label}
                    </p>
                    <h3 className="mt-2 font-semibold text-(--text-1)">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                      {item.body}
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
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <SectionHeading
                eyebrow="Work history"
                title="Experience"
              />
              <div className="mt-6 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((item, idx) => (
                  <Reveal key={`${item.company}-${item.duration}`} delay={idx * 0.05} y={12}>
                    <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-(--text-1)">
                          {item.role}
                        </h3>
                        <p className="text-sm text-(--text-2)">{item.company}</p>
                      </div>
                      <span className="text-xs uppercase tracking-[0.14em] text-(--text-2)">
                        {item.duration}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="mt-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
                  Education
                </h3>
                <div className="mt-2.5 rounded-xl border border-(--line-soft) bg-(--surface-2) p-5">
                  <p className="font-semibold text-(--text-1)">
                    {personal.education.degree}
                  </p>
                  <p className="mt-1 text-sm text-(--text-2)">
                    {personal.education.institution}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.14em] text-(--brand-1)">
                    {personal.education.result}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <SectionHeading
                  eyebrow="Technical profile"
                  title="Core skills"
                />
                <div className="mt-5 space-y-4">
                  {personal.skillTracks.map((track) => (
                    <div
                      key={track.title}
                      className="border-t border-(--line-soft) pt-3.5"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--text-1)">
                        {track.title}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {track.items.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-(--line-soft) bg-(--surface-2) px-3 py-1 text-xs text-(--text-2)"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-(--line-soft) pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
                  Direct links
                </p>
                <div className="mt-3">
                  <SocialLinks />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
