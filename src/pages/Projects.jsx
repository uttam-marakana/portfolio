import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaReact, FaShopify } from "react-icons/fa";
import PageTransition from "../components/PageTransition";
import ProjectCard from "../components/ProjectCard";
import BackButton from "../components/BackButton";
import { Container, Section, SectionHeading, TextLink } from "../components/ui";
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
      "Shopify projects",
      "React projects",
      "portfolio projects",
      "frontend case studies",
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
      <section className="pt-8 pb-12 md:pt-12 md:pb-16">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <SectionHeading
              as="h1"
              eyebrow="Project library"
              title="Selected Shopify storefronts and React applications."
              description="Filter by technology track or search by role, stack, and problem area. Open any project for full implementation context."
              titleClassName="display-title text-[clamp(2.1rem,4vw+0.5rem,4rem)]"
            />

            <div className="grid grid-cols-2 gap-6">
              <div className="metric-card">
                <p className="metric-value">{projects.length}</p>
                <p className="metric-label mt-2">Published projects</p>
              </div>
              <div className="metric-card">
                <p className="metric-value">2</p>
                <p className="metric-label mt-2">Core tracks</p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 border-t border-(--line-soft) pt-10 md:grid-cols-2">
            {categoryTracks.map((track) => {
              const Icon = track.icon;
              const count = projects.filter(
                (project) => project.tech === track.tech,
              ).length;

              return (
                <Link
                  key={track.tech}
                  to={`/projects/${track.tech}`}
                  className="group flex flex-col justify-between rounded-xl border border-(--line-soft) bg-(--surface-1) p-6 transition-colors hover:border-(--line-strong)"
                >
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">{count} projects</span>
                    <Icon className="text-2xl text-(--text-2) group-hover:text-(--brand-1) transition-colors" />
                  </div>
                  <div className="mt-6">
                    <h2 className="font-(--font-display) text-2xl font-semibold text-(--text-1)">
                      {track.title}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-(--text-2)">
                      {track.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-(--text-1) group-hover:text-(--brand-1)">
                      Explore {track.tech} work ↗
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <Section borderTop>
        <Container>
          <div className="flex flex-col gap-4 border-b border-(--line-soft) pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {projectTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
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
            <p className="mt-5 text-sm text-(--text-2)">
              Showing {filteredProjects.length} result
              {filteredProjects.length === 1 ? "" : "s"} for "{searchTerm}"
            </p>
          )}

          {filteredProjects.length === 0 ? (
            <div className="mt-12 rounded-xl border border-(--line-soft) bg-(--surface-1) p-10 text-center">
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
                className="mt-6 premium-button premium-button--ghost"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          <div className="mt-16 flex flex-col gap-4 border-t border-(--line-soft) pt-10 sm:flex-row sm:items-center sm:justify-between">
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
