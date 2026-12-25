import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { Container, Section, SectionHeading, TextLink } from "../components/ui";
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
      "Shopify experience",
      "React developer experience",
      "frontend engineer portfolio",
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
      <section className="pt-8 pb-12 md:pt-12 md:pb-16">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div className="overflow-hidden rounded-2xl border border-(--line-soft) bg-(--surface-1)">
              <img
                src={site.profileImage}
                alt={`${site.name} portrait`}
                width="420"
                height="500"
                className="aspect-4/5 w-full object-cover"
              />
            </div>

            <div>
              <span className="eyebrow">About the work</span>
              <h1 className="display-title mt-4 text-[clamp(2.1rem,4vw+0.5rem,3.8rem)]">
                Frontend delivery with more structure, less wasted motion.
              </h1>
              <p className="section-copy mt-5">
                {personal.summary} My focus is usually where a product already
                exists, but the interface needs better hierarchy, a cleaner
                system, or stronger implementation quality to feel more
                deliberate.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/resume"
                  className="premium-button premium-button--solid"
                >
                  Open Resume
                </Link>
                <a
                  href={personal.resumeUrl}
                  download
                  className="premium-button premium-button--ghost"
                >
                  Download PDF
                </a>
              </div>

              <div className="mt-10 grid gap-6 sm:grid-cols-3">
                <div className="metric-card">
                  <p className="metric-value">{personal.experience.length}</p>
                  <p className="metric-label mt-2">Professional roles</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">{personal.skills.length}+</p>
                  <p className="metric-label mt-2">Core capabilities</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">Hybrid</p>
                  <p className="metric-label mt-2">Shopify + React delivery</p>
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

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {principles.map((item, idx) => (
              <article
                key={item.title}
                className="border-t border-(--line-soft) pt-6"
              >
                <span className="font-(--font-display) text-2xl text-(--brand-1)">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-(--font-display) text-2xl font-semibold">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-(--text-2)">
                  {item.body}
                </p>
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
                eyebrow="Career progression"
                title="Experience history"
              />
              <div className="mt-8 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((role) => (
                  <div
                    key={`${role.company}-${role.duration}`}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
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
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <SectionHeading
                  eyebrow="Education & Focus"
                  title="Academic foundation"
                />
                <div className="mt-6 rounded-xl border border-(--line-soft) bg-(--surface-1) p-6">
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
                <div className="mt-3 flex flex-wrap gap-2">
                  {personal.currentLearning.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-(--line-soft) px-3 py-1 text-xs text-(--text-2)"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-(--line-soft) pt-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-(--font-display) text-2xl font-semibold">
                Ready to discuss a role or project?
              </h2>
              <p className="mt-1 text-sm text-(--text-2)">
                Review the full CV or send a direct message.
              </p>
            </div>
            <div className="flex gap-6">
              <TextLink to="/resume">View Resume</TextLink>
              <TextLink to="/contact">Contact</TextLink>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
