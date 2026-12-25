import { Link } from "react-router-dom";
import CountUp from "react-countup";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import SocialLinks from "../components/SocialLinks";
import { Container, Section, SectionHeading } from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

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
      "Shopify developer resume",
      "React developer resume",
      "frontend developer experience",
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
      <section className="pt-8 pb-12 md:pt-12 md:pb-16">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <span className="eyebrow">Resume</span>
              <h1 className="display-title mt-4 text-[clamp(2.1rem,4vw+0.5rem,3.8rem)]">
                Frontend experience presented for faster hiring decisions.
              </h1>
              <p className="section-copy mt-5">
                {personal.summary} Open or download the PDF for the complete CV,
                or scan the verified roles and technical stack below.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={personal.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="premium-button premium-button--solid"
                >
                  Open PDF
                </a>
                <a
                  href={personal.resumeUrl}
                  download
                  className="premium-button premium-button--ghost"
                >
                  Download PDF
                </a>
                <Link
                  to="/contact"
                  className="premium-button premium-button--ghost"
                >
                  Contact
                </Link>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div className="metric-card">
                <p className="metric-value">
                  <CountUp start={0} end={personal.experience.length} duration={1.5} />
                </p>
                <p className="metric-label mt-2">Professional roles</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">
                  <CountUp start={0} end={personal.skills.length} duration={1.5} suffix="+" />
                </p>
                <p className="metric-label mt-2">Core skills</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">3+</p>
                <p className="metric-label mt-2">Years building</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <SectionHeading
                eyebrow="Work history"
                title="Experience"
              />
              <div className="mt-8 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((item) => (
                  <div
                    key={`${item.company}-${item.duration}`}
                    className="flex flex-col gap-1 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-(--text-1)">
                        {item.role}
                      </h3>
                      <p className="text-sm text-(--text-2)">{item.company}</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.14em] text-(--text-2)">
                      {item.duration}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
                  Education
                </h3>
                <div className="mt-3 rounded-xl border border-(--line-soft) bg-(--surface-2) p-5">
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

            <div className="space-y-8">
              <div>
                <SectionHeading
                  eyebrow="Technical profile"
                  title="Core skills"
                />
                <div className="mt-6 space-y-5">
                  {personal.skillTracks.map((track) => (
                    <div
                      key={track.title}
                      className="border-t border-(--line-soft) pt-4"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--text-1)">
                        {track.title}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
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

              <div className="border-t border-(--line-soft) pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-2)">
                  Direct links
                </p>
                <div className="mt-4">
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
