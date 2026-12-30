import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import {
  Container,
  InteractiveCard,
  Magnetic,
  MaskReveal,
  Reveal,
  ScrollParallax,
  Section,
  SectionHeading,
  TextLink,
} from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

const principles = [
  {
    title: "Structure before decoration",
    body: "I prefer clearer hierarchy, reusable layout systems, and practical content framing before visual polish starts.",
  },
  {
    title: "Delivery under real constraints",
    body: "The work is designed to survive client revisions, missing content, responsive breakpoints, and implementation pressure.",
  },
  {
    title: "Premium through restraint",
    body: "The goal is not more effects. It is a stronger visual direction with fewer weak decisions in the interface.",
  },
];

export default function About() {
  const { content } = useSiteContent();
  const { personal, site } = content;

  usePageSeo({
    title: "About Uttam Marakana",
    description:
      "Learn about Uttam Marakana's approach to Shopify development, React frontend engineering, and building clear, performance-focused interfaces.",
    path: "/about",
    image: site.profileImage,
    keywords: [
      "about Uttam Marakana",
      "Shopify developer background",
      "React frontend engineer",
      "Shopify Liquid experience",
      "Shopify app configuration",
      "Shopify theme rebuild",
      "Shopify product and collection management",
      "frontend developer Rajkot",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      mainEntity: {
        "@type": "Person",
        name: personal.name,
        description: personal.summary,
        url: getAbsoluteUrl("/about"),
      },
    },
  });

  return (
    <PageTransition>
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-5 grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <Reveal y={16}>
              <ScrollParallax offset={12} className="overflow-hidden rounded-2xl border border-(--line-soft) bg-(--surface-1)">
                <img
                  src={site.profileImage}
                  alt={`${site.name} portrait`}
                  width="400"
                  height="480"
                  className="aspect-4/5 w-full object-cover"
                />
              </ScrollParallax>
            </Reveal>

            <div>
              <Reveal y={10}>
                <span className="eyebrow">About the work</span>
              </Reveal>
              <MaskReveal delay={0.05}>
                <h1 className="display-title mt-3 text-[clamp(2.1rem,4vw+0.5rem,3.6rem)]">
                  Frontend delivery with more structure, less wasted motion.
                </h1>
              </MaskReveal>
              <Reveal delay={0.12} y={14}>
                <p className="section-copy mt-4">
                  {personal.summary} My focus is usually where a product already
                  exists, but the interface needs better hierarchy, a cleaner
                  system, or stronger implementation quality to feel more
                  deliberate.
                </p>
              </Reveal>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <Link
                    to="/resume"
                    className="premium-button premium-button--solid"
                  >
                    Open Resume
                  </Link>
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
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="metric-card">
                  <p className="metric-value">{personal.experience.length}</p>
                  <p className="metric-label mt-1.5">Professional roles</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">{personal.skills.length}+</p>
                  <p className="metric-label mt-1.5">Core capabilities</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">Hybrid</p>
                  <p className="metric-label mt-1.5">Shopify + React delivery</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Section borderTop surface="muted">
        <Container>
          <SectionHeading
            eyebrow="Working principles"
            title="How I approach the work."
          />

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {principles.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.07} y={14}>
                <InteractiveCard className="h-full">
                  <article className="h-full rounded-xl border border-(--line-soft) bg-(--surface-2) p-5">
                    <span className="font-(--font-display) text-2xl text-(--brand-1)">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2.5 font-(--font-display) text-xl font-semibold">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-(--text-2)">
                      {item.body}
                    </p>
                  </article>
                </InteractiveCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* New Core Stack & Tooling Section */}
      <Section borderTop>
        <Container>
          <SectionHeading
            eyebrow="Technical capabilities"
            title="Core stack & delivery tooling."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {personal.skillTracks.map((track, idx) => (
              <Reveal key={track.title} delay={idx * 0.07} y={14}>
                <div className="border-t border-(--line-soft) pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-(--brand-1)">
                    {track.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {track.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-(--line-soft) bg-(--surface-1) px-3 py-1 text-xs text-(--text-2)"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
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
                eyebrow="Career progression"
                title="Experience history"
              />
              <div className="mt-6 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((role, idx) => (
                  <Reveal key={`${role.company}-${role.duration}`} delay={idx * 0.05} y={12}>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-(--text-1)">
                          {role.role}
                        </p>
                        <p className="text-sm text-(--text-2)">{role.company}</p>
                      </div>
                      <span className="text-xs uppercase tracking-[0.14em] text-(--text-2)">
                        {role.duration}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <SectionHeading
                  eyebrow="Education & Focus"
                  title="Academic foundation"
                />
                <div className="mt-5 rounded-xl border border-(--line-soft) bg-(--surface-2) p-5">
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

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                  Current learning
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {personal.currentLearning.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-(--line-soft) bg-(--surface-2) px-3 py-1 text-xs text-(--text-2)"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-(--line-soft) pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-(--font-display) text-2xl font-semibold">
                Ready to discuss a role or project?
              </h2>
              <p className="mt-1 text-sm text-(--text-2)">
                Review the full CV or send a direct message.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <TextLink to="/resume">View Resume</TextLink>
              <TextLink to="/contact">Contact</TextLink>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
