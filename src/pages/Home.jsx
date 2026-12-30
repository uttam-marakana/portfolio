import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import ProjectCard from "../components/ProjectCard";
import ThreeOrbit from "../components/ThreeOrbit";
import {
  Container,
  HairlineRule,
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

const marqueeItems = [
  "Shopify Liquid",
  "Custom Theme Sections",
  "React 19",
  "Storefront UX & CRO",
  "Component Architecture",
  "Performance Discipline",
  "REST & GraphQL APIs",
  "Responsive Systems",
];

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

const engagementOptions = [
  {
    tag: "Freelance",
    title: "Scoped Storefront or Feature",
    body: "Fixed-scope theme customization, custom sections, or React UI modules with clear milestones.",
  },
  {
    tag: "Optimization",
    title: "UI & Performance Pass",
    body: "Targeted cleanup of layout hierarchy, responsive breakpoints, and storefront browsing friction.",
  },
  {
    tag: "Full-Time / Agency",
    title: "Frontend Team Collaboration",
    body: "Reliable Shopify and React implementation integrated directly into your product or agency workflow.",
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
      "Uttam Marakana",
      "Shopify developer",
      "Shopify Liquid developer",
      "React frontend developer",
      "custom Shopify themes",
      "Shopify app configuration",
      "Shopify theme rebuild",
      "Shopify product and collection migration",
      "Shopify store management",
      "ecommerce storefront developer",
      "freelance Shopify developer",
      "ReactJS developer India",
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
      <section className="pt-6 pb-8 md:pt-8 md:pb-10">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <Reveal y={10}>
                <span className="eyebrow">{home.hero.eyebrow}</span>
              </Reveal>
              <MaskReveal delay={0.06}>
                <h1 className="display-title mt-4 max-w-4xl text-(--text-1)">
                  Building thoughtful digital experiences for commerce and the web.
                </h1>
              </MaskReveal>
              <Reveal delay={0.12} y={14}>
                <p className="mt-5 max-w-2xl text-base leading-7 text-(--text-2) md:text-lg">
                  {personal.summary} {home.hero.description}
                </p>
              </Reveal>

              <Reveal delay={0.18} y={14}>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Magnetic>
                    <Link
                      to="/contact"
                      className="premium-button premium-button--solid"
                    >
                      {home.hero.secondaryAction}
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link
                      to="/projects"
                      className="premium-button premium-button--ghost"
                    >
                      {home.hero.primaryAction}
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.14} y={20} className="lg:justify-self-end lg:w-full lg:max-w-xs">
              <ScrollParallax offset={12} className="overflow-hidden rounded-2xl border border-(--line-soft) bg-(--surface-1)">
                <img
                  src={site.profileImage}
                  alt={`${site.name} portrait`}
                  fetchPriority="high"
                  width="340"
                  height="408"
                  className="aspect-4/5 w-full object-cover"
                />
              </ScrollParallax>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-(--line-soft) pt-2.5 text-xs uppercase tracking-[0.14em] text-(--text-2)">
                <span className="min-w-0">{personal.role}</span>
                <span className="shrink-0">{personal.location}</span>
              </div>
            </Reveal>
          </div>

          {/* 03. Credibility Strip */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {home.metrics.map((metric, idx) => (
              <Reveal key={metric.label} delay={idx * 0.06} y={14}>
                <div className="metric-card">
                  <p className="metric-value text-(--text-1)">{metric.value}</p>
                  <p className="metric-label mt-1.5">{metric.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Interactive Three.js + Framer Motion 3D Lab */}
      <Section borderTop>
        <Container>
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Interactive 3D Lab"
              title="Explore systems in real time."
              description="Switch between Three.js models or select a numbered node to preview featured Shopify and React work."
            />
          </div>
          <ThreeOrbit projects={featuredProjects} />
        </Container>
      </Section>

      {/* Kinetic Capability Marquee */}
      <div
        aria-label="Core capabilities ticker"
        className="overflow-hidden border-t border-(--line-soft) bg-(--surface-1)/65 py-3.5"
      >
        <div className="marquee-track flex items-center gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em] text-(--text-2)">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-10">
              <span>{item}</span>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-(--brand-1)" />
            </span>
          ))}
        </div>
      </div>

      {/* 04. Engineering Standards */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <SectionHeading
              eyebrow="Engineering standards"
              title="Quality comes from structure, not visual noise."
              description="Every storefront and React interface is built around clear hierarchy, predictable state, and maintainable code."
            />

            <div>
              <HairlineRule />
              <div className="divide-y divide-(--line-soft)">
                {engineeringStandards.map((item, idx) => (
                  <Reveal key={item.number} delay={idx * 0.05} y={14}>
                    <div className="grid gap-2 py-4 sm:grid-cols-[3rem_1fr] sm:items-baseline">
                      <span className="font-(--font-display) text-xl text-(--brand-1)">
                        {item.number}
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-(--text-1)">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-(--text-2)">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
              <HairlineRule />
            </div>
          </div>
        </Container>
      </Section>

      {/* 05. Selected Work Showcase */}
      <Section borderTop>
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={home.selectedWork.eyebrow}
              title={home.selectedWork.title}
              description={home.selectedWork.description}
            />
            <TextLink to="/projects">View all projects</TextLink>
          </div>

          <div className="mt-6 grid gap-x-8 gap-y-8 md:grid-cols-2 md:items-start">
            {featuredProjects.map((project, index) => (
              <Reveal
                key={project.id}
                delay={(index % 2) * 0.08}
                y={20}
                className={index % 2 === 1 ? "md:mt-6" : ""}
              >
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 06. About Preview */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="About"
                title="Shopify precision paired with React application thinking."
                description="I work with store owners, agencies, and product teams to ship cleaner storefronts, custom theme sections, and maintainable React frontends."
              />
              <Reveal delay={0.12} y={12}>
                <div className="mt-6 flex flex-wrap gap-6">
                  <TextLink to="/about">Read engineering background</TextLink>
                  <TextLink to="/resume">Review resume</TextLink>
                </div>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {personal.focusAreas.slice(0, 2).map((area, idx) => (
                <Reveal key={area.title} delay={idx * 0.07} y={14}>
                  <InteractiveCard className="h-full">
                    <div className="h-full rounded-xl border border-(--line-soft) bg-(--surface-2) p-5 transition-colors hover:border-(--line-strong)">
                      <h3 className="font-semibold text-(--text-1)">{area.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-(--text-2)">
                        {area.body}
                      </p>
                    </div>
                  </InteractiveCard>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 07. Capabilities / Services */}
      <Section borderTop>
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={home.capabilities.eyebrow}
              title={home.capabilities.title}
              description={home.capabilities.description}
            />
            <TextLink to="/services">Explore all services</TextLink>
          </div>

          <div className="mt-8">
            <HairlineRule />
            <div className="divide-y divide-(--line-soft)">
              {services.tracks.map((track, index) => (
                <Reveal key={track.title} delay={index * 0.05} y={14}>
                  <div className="group grid gap-3 py-5 md:grid-cols-[3.5rem_1.1fr_1.4fr_auto] md:items-baseline">
                    <span className="font-(--font-display) text-2xl text-(--brand-1) transition-transform duration-300 group-hover:translate-x-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-(--text-2)">
                        {track.eyebrow}
                      </p>
                      <h3 className="mt-0.5 text-lg font-semibold text-(--text-1)">
                        {track.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-6 text-(--text-2)">
                      {track.body}
                    </p>
                    <TextLink to="/services" className="md:justify-self-end">
                      Scope
                    </TextLink>
                  </div>
                </Reveal>
              ))}
            </div>
            <HairlineRule />
          </div>
        </Container>
      </Section>

      {/* 08. Technology Ecosystem & 09. Experience */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Technology ecosystem"
                title="Tools used in real production builds."
              />
              <div className="mt-6 space-y-5">
                {personal.skillTracks.map((track, idx) => (
                  <Reveal key={track.title} delay={idx * 0.06} y={12}>
                    <div className="border-t border-(--line-soft) pt-3.5">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-(--text-1)">
                        {track.title}
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {track.items.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-(--line-soft) bg-(--surface-2) px-3 py-1 text-xs text-(--text-2) transition-colors hover:border-(--brand-1) hover:text-(--text-1)"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow="Experience"
                title="Recent roles and delivery history."
              />
              <div className="mt-6 divide-y divide-(--line-soft) border-y border-(--line-soft)">
                {personal.experience.map((item, idx) => (
                  <Reveal key={`${item.company}-${item.duration}`} delay={idx * 0.05} y={12}>
                    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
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
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 10. Development Process & Engagement Models */}
      <Section borderTop>
        <Container>
          <SectionHeading
            eyebrow={home.approach.eyebrow}
            title={home.approach.title}
            description={home.approach.description}
          />

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {home.approach.steps.map((step, idx) => (
              <Reveal key={step.step} delay={idx * 0.06} y={14}>
                <article className="border-t border-(--line-soft) pt-4">
                  <p className="font-(--font-display) text-2xl text-(--brand-1)">
                    {step.step}
                  </p>
                  <h3 className="mt-2.5 text-base font-semibold text-(--text-1)">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                    {step.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* New Engagement Models Strip */}
          <div className="mt-10 border-t border-(--line-soft) pt-8">
            <span className="eyebrow">Ways to collaborate</span>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {engagementOptions.map((option, idx) => (
                <Reveal key={option.title} delay={idx * 0.06} y={14}>
                  <InteractiveCard className="h-full">
                    <div className="h-full rounded-xl border border-(--line-soft) bg-(--surface-1) p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--brand-1)">
                        {option.tag}
                      </p>
                      <h3 className="mt-1.5 font-semibold text-(--text-1)">
                        {option.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                        {option.body}
                      </p>
                    </div>
                  </InteractiveCard>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 11. Current Focus & 12. Contact CTA */}
      <Section borderTop surface="muted">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <Reveal y={14}>
              <div>
                <span className="eyebrow">Current focus</span>
                <h2 className="mt-2.5 font-(--font-display) text-2xl font-semibold">
                  Expanding commerce architecture
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-(--text-2)">
                  {personal.currentLearning.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-(--brand-1)" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08} y={14}>
              <div className="border-t border-(--line-soft) pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <span className="eyebrow">{home.contact.eyebrow}</span>
                <MaskReveal delay={0.05}>
                  <h2 className="section-title mt-3">{home.contact.title}</h2>
                </MaskReveal>
                <p className="section-copy mt-3">{home.contact.description}</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Magnetic>
                    <Link
                      to="/contact"
                      className="premium-button premium-button--solid"
                    >
                      {home.contact.primaryAction}
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link
                      to="/projects"
                      className="premium-button premium-button--ghost"
                    >
                      {home.contact.secondaryAction}
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
