import { useContext, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FaReact, FaShopify } from "react-icons/fa";
import ProjectCard from "../components/ProjectCard";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { Container, Section, SectionHeading, TextLink } from "../components/ui";
import { SearchContext } from "../context/search-context";
import { useSiteContent } from "../context/siteContent-context";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl, getProjectDetailsPath } from "../lib/site";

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

export default function TechProjects() {
  const { tech } = useParams();
  const { searchTerm } = useContext(SearchContext);
  const { content } = useSiteContent();
  const { projects } = content;
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.tech === tech && matchesProject(project, normalizedSearchTerm),
      ),
    [normalizedSearchTerm, projects, tech],
  );

  const isShopify = tech === "shopify";
  const pageTitle = isShopify ? "Shopify Projects" : "React Projects";
  const pageDescription = isShopify
    ? "Storefront implementations, Liquid and theme customization, custom sections and blocks, metafields, and conversion-aware Shopify UX."
    : "Frontend applications built with React, focused on component architecture, routing, API integration, and maintainable UI delivery.";

  usePageSeo({
    title: pageTitle,
    description: pageDescription,
    path: `/projects/${tech}`,
    image: isShopify ? "/shopify-banner.webp" : "/reactjs-banner.webp",
    keywords: [
      `${tech} projects`,
      "portfolio work",
      "frontend development",
      "ecommerce development",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: pageTitle,
      url: getAbsoluteUrl(`/projects/${tech}`),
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
          <BackButton fallback="/projects" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                {isShopify ? (
                  <FaShopify className="text-2xl text-(--brand-1)" />
                ) : (
                  <FaReact className="text-2xl text-(--brand-1)" />
                )}
                <span className="eyebrow">{tech} track</span>
              </div>
              <SectionHeading
                as="h1"
                title={pageTitle}
                description={pageDescription}
                titleClassName="display-title text-[clamp(2.1rem,4vw+0.5rem,4rem)]"
              />
            </div>

            <div className="metric-card lg:justify-self-end lg:w-56">
              <p className="metric-value">{filteredProjects.length}</p>
              <p className="metric-label mt-2">
                {isShopify ? "Shopify builds" : "React builds"}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section borderTop>
        <Container>
          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-(--line-soft) bg-(--surface-1) p-10 text-center">
              <p className="text-(--text-2)">
                No {tech} projects match the current filter.
              </p>
              <div className="mt-4">
                <TextLink to="/projects">View all projects</TextLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          <div className="mt-16 flex flex-col gap-4 border-t border-(--line-soft) pt-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-(--font-display) text-2xl font-semibold">
                Looking for {isShopify ? "Shopify" : "React"} development help?
              </h2>
              <p className="mt-1 text-sm text-(--text-2)">
                Review service scope or reach out directly to discuss your project.
              </p>
            </div>
            <div className="flex gap-6">
              <TextLink to="/services">View services</TextLink>
              <TextLink to="/contact">Contact</TextLink>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
