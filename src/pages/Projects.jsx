import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaReact, FaShopify } from "react-icons/fa";
import PageTransition from "../components/PageTransition";
import ProjectCard from "../components/ProjectCard";
import BackButton from "../components/BackButton";
import {
  Container,
  InteractiveCard,
  Reveal,
  Section,
  SectionHeading,
  TextLink,
} from "../components/ui";
import { SearchContext } from "../context/search-context";
import { useSiteContent } from "../context/siteContent-context";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl, getProjectDetailsPath } from "../lib/site";

const categoryTracks = [
  {
    tech: "shopify",
    title: "Shopify Development",
    summary:
      "Theme customization, section architecture, Liquid templates, metafields, and conversion-focused storefront UX.",
    icon: FaShopify,
  },
  {
    tech: "react",
    title: "ReactJS Development",
    summary:
      "Component-driven interfaces, routing, API integration, admin dashboards, and maintainable frontend architecture.",
    icon: FaReact,
  },
];

const projectTabs = [
  { id: "all", label: "All" },
  { id: "shopify", label: "Shopify" },
  { id: "react", label: "ReactJS" },
];

const caseStudyStandards = [
  {
    step: "01",
    title: "Problem & Constraints",
    body: "Every featured entry documents the original bottleneck and real-world client or technical constraints.",
  },
  {
    step: "02",
    title: "Individual Contribution",
    body: "Clear separation between work I personally implemented and the wider client platform.",
  },
  {
    step: "03",
    title: "Verifiable Outcomes",
    body: "Delivered templates, workflows, and live screenshots without inflated or fabricated metrics.",
  },
];

function matchesProject(project, searchTerm) {
  if (!searchTerm) return true;

  const searchableContent = [
    project.title,
    project.role,
    project.sector,
    project.timeline,
    project.shortDescription,
    project.overview,
    project.problem,
    project.solution,
    project.impact,
    project.tech,
    ...(project.stack ?? []),
    ...(project.services ?? []),
    ...(project.constraints ?? []),
    ...(project.process ?? []),
    ...(project.results ?? []),
    ...(project.highlights ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return searchableContent.includes(searchTerm);
}

export default function Projects() {
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const { content } = useSiteContent();
  const { projects } = content;
  const [activeTab, setActiveTab] = useState("all");
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredProjects = useMemo(
    () =>
      projects
        .filter((project) => activeTab === "all" || project.tech === activeTab)
        .filter((project) => matchesProject(project, normalizedSearchTerm))
        .sort((a, b) => a.title.localeCompare(b.title)),
    [activeTab, normalizedSearchTerm, projects],
  );

  usePageSeo({
    title: normalizedSearchTerm
      ? `Projects matching "${searchTerm}"`
      : "Projects",
    description:
      "Browse Shopify and React projects by Uttam Marakana, including storefront work, frontend applications, and performance-focused implementations.",
    path: "/projects",
    image: "/portfolio.webp",
    keywords: [
      "Shopify portfolio projects",
      "React portfolio projects",
      "Shopify theme customization",
      "Shopify theme rebuild",
      "Shopify app configuration",
      "Shopify product and collection migration",
      "React web applications",
      "ecommerce case studies",
      "frontend developer portfolio",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Projects",
      url: getAbsoluteUrl("/projects"),
      hasPart: filteredProjects.map((project) => ({
        "@type": "CreativeWork",
        name: project.title,
        url: getAbsoluteUrl(getProjectDetailsPath(project.id)),
      })),
    },
  });

  return (
    <PageTransition>
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <SectionHeading
              as="h1"
              eyebrow="Project library"
              title="Selected Shopify storefronts and React applications."
              description="Filter by technology track or search by role, stack, and problem area. Open any project for full implementation context."
              titleClassName="display-title text-[clamp(2.1rem,4vw+0.5rem,3.8rem)]"
            />

            <div className="grid grid-cols-2 gap-5">
              <div className="metric-card">
                <p className="metric-value">{projects.length}</p>
                <p className="metric-label mt-1.5">Published projects</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">2</p>
                <p className="metric-label mt-1.5">Core tracks</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-(--line-soft) pt-6 md:grid-cols-2">
            {categoryTracks.map((track, idx) => {
              const Icon = track.icon;
              const count = projects.filter(
                (project) => project.tech === track.tech,
              ).length;

              return (
                <Reveal key={track.tech} delay={idx * 0.08} y={14}>
                  <InteractiveCard className="h-full">
                    <Link
                      to={`/projects/${track.tech}`}
                      className="group flex h-full flex-col justify-between rounded-xl border border-(--line-soft) bg-(--surface-1) p-5 transition-colors hover:border-(--line-strong)"
                    >
                      <div className="flex items-center justify-between">
                        <span className="eyebrow">{count} projects</span>
                        <Icon className="text-2xl text-(--text-2) transition-colors group-hover:text-(--brand-1)" />
                      </div>
                      <div className="mt-4">
                        <h2 className="font-(--font-display) text-2xl font-semibold text-(--text-1)">
                          {track.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                          {track.summary}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-(--text-1) group-hover:text-(--brand-1)">
                          Explore {track.tech} work ↗
                        </span>
                      </div>
                    </Link>
                  </InteractiveCard>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <Section borderTop>
        <Container>
          <h2 className="sr-only">All portfolio projects</h2>
          <div className="flex flex-col gap-4 border-b border-(--line-soft) pb-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {projectTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-(--text-1) text-(--surface-0)"
                        : "border border-(--line-soft) text-(--text-2) hover:border-(--line-strong) hover:text-(--text-1)"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Filter projects..."
                aria-label="Filter projects"
                className="w-full rounded-full border border-(--line-soft) bg-(--surface-1) px-4 py-2 text-sm text-(--text-1) outline-none placeholder:text-(--text-2) focus:border-(--line-strong) md:w-64"
              />
            </div>
          </div>

          {normalizedSearchTerm && (
            <p className="mt-4 text-sm text-(--text-2)">
              Showing {filteredProjects.length} result
              {filteredProjects.length === 1 ? "" : "s"} for "{searchTerm}"
            </p>
          )}

          {filteredProjects.length === 0 ? (
            <div className="mt-8 rounded-xl border border-(--line-soft) bg-(--surface-1) p-8 text-center">
              <h2 className="font-(--font-display) text-2xl font-semibold">
                No matching projects
              </h2>
              <p className="mt-2 text-sm text-(--text-2)">
                Try clearing the search query or switching category tabs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSearchTerm("");
                }}
                className="mt-5 premium-button premium-button--ghost"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-x-8 gap-y-8 md:grid-cols-2">
              {filteredProjects.map((project, idx) => (
                <Reveal key={project.id} delay={(idx % 2) * 0.06} y={16}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* New Case Study Standards Section */}
      <Section borderTop surface="muted">
        <Container>
          <SectionHeading
            eyebrow="Case study format"
            title="How every project is documented."
          />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {caseStudyStandards.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.06} y={14}>
                <div className="border-t border-(--line-soft) pt-4">
                  <span className="font-(--font-display) text-xl text-(--brand-1)">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-semibold text-(--text-1)">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-(--line-soft) pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-(--font-display) text-2xl font-semibold">
                Need a similar Shopify or React build?
              </h2>
              <p className="mt-1 text-sm text-(--text-2)">
                Share your scope and timeline to discuss how I can help.
              </p>
            </div>
            <TextLink to="/contact">Start a conversation</TextLink>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
