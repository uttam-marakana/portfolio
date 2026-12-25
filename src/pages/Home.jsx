import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import ProjectCard from "../components/ProjectCard";
import { Container, Section, SectionHeading, TextLink } from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

const engineeringStandards = [
  {
    number: "01",
    title: "Shopify storefront architecture",
    description:
      "Section-based Liquid themes, structured metafields, and merchandising layouts built to stay maintainable as catalogues grow.",
  },
  {
    number: "02",
    title: "React component discipline",
    description:
      "Predictable state flow, reusable interface primitives, and clean API integration without over-engineered abstractions.",
  },
  {
    number: "03",
    title: "Performance from the first pass",
    description:
      "Controlled asset sizing, responsive image ratios, and restrained motion so storefronts and web apps feel fast on real devices.",
  },
  {
    number: "04",
    title: "Honest, verifiable delivery",
    description:
      "Clear scoping, documented contributions, and cross-browser QA focused on what the product actually needs.",
  },
];

export default function Home() {
  const { content } = useSiteContent();
  const { home, personal, projects, services, site } = content;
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

  return (
    <PageTransition>
      {/* 02. Editorial Hero */}
      <section className="pt-12 pb-14 md:pt-20 md:pb-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <span className="eyebrow">{home.hero.eyebrow}</span>
              <h1 className="display-title mt-6 max-w-4xl text-(--text-1)">
                Building thoughtful digital experiences for commerce and the web.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-(--text-2)">
                {personal.summary} {home.hero.description}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/contact"
                  className="premium-button premium-button--solid"
                >
                  {home.hero.secondaryAction}
                </Link>
                <Link
                  to="/projects"
                  className="premium-button premium-button--ghost"
                >
                  {home.hero.primaryAction}
                </Link>
              </div>
            </div>

            <div className="lg:justify-self-end lg:w-full lg:max-w-sm">
              <div className="overflow-hidden rounded-2xl border border-(--line-soft) bg-(--surface-1)">
                <img
                  src={site.profileImage}
                  alt={`${site.name} portrait`}
                  fetchPriority="high"
                  width="384"
                  height="460"
                  className="aspect-4/5 w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-(--line-soft) pt-3 text-xs uppercase tracking-[0.16em] text-(--text-2)">
                <span>{personal.role}</span>
                <span>{personal.location}</span>
              </div>
            </div>
          </div>

          {/* 03. Credibility Strip */}
          <div className="mt-14 grid gap-6 sm:grid-cols-3 md:mt-16">
            {home.metrics.map((metric) => (
              <div key={metric.label} className="metric-card">
                <p className="metric-value text-(--text-1)">{metric.value}</p>
                <p className="metric-label mt-2">{metric.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 04. Engineering Standards */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <SectionHeading
              eyebrow="Engineering standards"
              title="Quality comes from structure, not visual noise."
              description="Every storefront and React interface is built around clear hierarchy, predictable state, and maintainable code."
            />

            <div className="divide-y divide-(--line-soft) border-y border-(--line-soft)">
              {engineeringStandards.map((item) => (
                <div
                  key={item.number}
                  className="grid gap-3 py-6 sm:grid-cols-[3.5rem_1fr] sm:items-baseline"
                >
                  <span className="font-(--font-display) text-xl text-(--brand-1)">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-(--text-1)">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-7 text-(--text-2)">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 05. Selected Work Showcase */}
      <Section borderTop>
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={home.selectedWork.eyebrow}
              title={home.selectedWork.title}
              description={home.selectedWork.description}
            />
            <TextLink to="/projects">View all projects</TextLink>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </Container>
      </Section>

      {/* 06. About Preview */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="About"
                title="Shopify precision paired with React application thinking."
                description="I work with store owners, agencies, and product teams to ship cleaner storefronts, custom theme sections, and maintainable React frontends."
              />
              <div className="mt-8 flex flex-wrap gap-6">
                <TextLink to="/about">Read engineering background</TextLink>
                <TextLink to="/resume">Review resume</TextLink>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {personal.focusAreas.slice(0, 2).map((area) => (
                <div
                  key={area.title}
                  className="rounded-xl border border-(--line-soft) bg-(--surface-2) p-6"
                >
                  <h3 className="font-semibold text-(--text-1)">{area.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-(--text-2)">
                    {area.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 07. Capabilities / Services */}
      <Section borderTop>
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={home.capabilities.eyebrow}
              title={home.capabilities.title}
              description={home.capabilities.description}
            />
            <TextLink to="/services">Explore all services</TextLink>
          </div>

          <div className="mt-12 divide-y divide-(--line-soft) border-y border-(--line-soft)">
            {services.tracks.map((track, index) => (
              <div
                key={track.title}
                className="grid gap-4 py-7 md:grid-cols-[4rem_1.1fr_1.4fr_auto] md:items-baseline"
              >
                <span className="font-(--font-display) text-2xl text-(--brand-1)">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-(--text-2)">
                    {track.eyebrow}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-(--text-1)">
                    {track.title}
                  </h3>
                </div>
                <p className="text-sm leading-7 text-(--text-2)">{track.body}</p>
                <TextLink to="/services" className="md:justify-self-end">
                  Scope
                </TextLink>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 08. Technology Ecosystem & 09. Experience */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Technology ecosystem"
                title="Tools used in real production builds."
              />
              <div className="mt-8 space-y-6">
                {personal.skillTracks.map((track) => (
                  <div
                    key={track.title}
                    className="border-t border-(--line-soft) pt-4"
                  >
                    <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-(--text-1)">
                      {track.title}
                    </h3>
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

            <div>
              <SectionHeading
                eyebrow="Experience"
                title="Recent roles and delivery history."
              />
              <div className="mt-8 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((item) => (
                  <div
                    key={`${item.company}-${item.duration}`}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-(--text-1)">
                        {item.role}
                      </p>
                      <p className="text-sm text-(--text-2)">{item.company}</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.14em] text-(--text-2)">
                      {item.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 10. Development Process */}
      <Section borderTop>
        <Container>
          <SectionHeading
            eyebrow={home.approach.eyebrow}
            title={home.approach.title}
            description={home.approach.description}
          />

          <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
            {home.approach.steps.map((step) => (
              <article
                key={step.step}
                className="border-t border-(--line-soft) pt-6"
              >
                <p className="font-(--font-display) text-3xl text-(--brand-1)">
                  {step.step}
                </p>
                <h3 className="mt-4 text-lg font-semibold text-(--text-1)">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-(--text-2)">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* 11. Current Focus & 12. Contact CTA */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <span className="eyebrow">Current focus</span>
              <h3 className="mt-4 font-(--font-display) text-2xl font-semibold">
                Expanding commerce architecture
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-(--text-2)">
                {personal.currentLearning.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-(--brand-1)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-(--line-soft) pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <span className="eyebrow">{home.contact.eyebrow}</span>
              <h2 className="section-title mt-4">{home.contact.title}</h2>
              <p className="section-copy mt-4">{home.contact.description}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
        </Container>
      </Section>
    </PageTransition>
  );
}
