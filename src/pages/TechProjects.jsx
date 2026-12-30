import { useContext, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FaReact, FaShopify } from "react-icons/fa";
import ProjectCard from "../components/ProjectCard";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { Container, Reveal, Section, SectionHeading, TextLink } from "../components/ui";
import { SearchContext } from "../context/search-context";
import { useSiteContent } from "../context/siteContent-context";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl, getProjectDetailsPath } from "../lib/site";

const shopifyFocus = [
  {
    title: "Liquid & Theme Architecture",
    body: "Modular sections, reusable snippets, and schema-driven settings built for merchant flexibility.",
  },
  {
    title: "Metafields & Collection UX",
    body: "Structured product discovery, custom filtering, and clean PDP layouts.",
  },
  {
    title: "Storefront Performance",
    body: "Responsive image handling and lean DOM structure across mobile and desktop.",
  },
];

const reactFocus = [
  {
    title: "Component Systems",
    body: "Reusable UI primitives, predictable state flow, and accessible keyboard/focus behavior.",
  },
  {
    title: "Routing & Data Integration",
    body: "Lazy-loaded routes, REST/Firebase/Supabase integration, and clean validation states.",
  },
  {
    title: "Maintainable Delivery",
    body: "Unit-tested workflows, responsive breakpoints, and clean separation of concerns.",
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
  const isKnownTech = tech === "shopify" || tech === "react";
  const pageTitle = isShopify ? "Shopify Projects" : "React Projects";
  const pageDescription = isShopify
    ? "Storefront implementations, Liquid and theme customization, custom sections and blocks, metafields, and conversion-aware Shopify UX."
    : "Frontend applications built with React, focused on component architecture, routing, API integration, and maintainable UI delivery.";
  const trackFocus = isShopify ? shopifyFocus : reactFocus;

  usePageSeo({
    title: pageTitle,
    description: pageDescription,
    path: `/projects/${tech}`,
    noIndex: !isKnownTech,
    image: isShopify ? "/shopify-banner.webp" : "/reactjs-banner.webp",
    keywords: isShopify
      ? [
          "Shopify projects",
          "Shopify Liquid theme development",
          "Shopify theme rebuild",
          "Shopify storefront customization",
          "Shopify app configuration",
          "Shopify product and collection migration",
          "Shopify catalog management",
          "custom Shopify sections",
          "ecommerce frontend developer",
        ]
      : [
          "React projects",
          "ReactJS web applications",
          "frontend component architecture",
          "React dashboard development",
          "Uttam Marakana React",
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
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton fallback="/projects" />

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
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
                titleClassName="display-title text-[clamp(2.1rem,4vw+0.5rem,3.8rem)]"
              />
            </div>

            <div className="metric-card lg:justify-self-end lg:w-52">
              <p className="metric-value">{filteredProjects.length}</p>
              <p className="metric-label mt-1.5">
                {isShopify ? "Shopify builds" : "React builds"}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section borderTop>
        <Container>
          <h2 className="sr-only">{pageTitle} list</h2>
          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-(--line-soft) bg-(--surface-1) p-8 text-center">
              <p className="text-(--text-2)">
                No {tech} projects match the current filter.
              </p>
              <div className="mt-4">
                <TextLink to="/projects">View all projects</TextLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
              {filteredProjects.map((project, idx) => (
                <Reveal key={project.id} delay={(idx % 2) * 0.06} y={16}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* New Track Standards Section */}
      <Section borderTop surface="muted">
        <Container>
          <SectionHeading
            eyebrow="Track standards"
            title={`What I prioritize in ${isShopify ? "Shopify" : "React"} builds.`}
          />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {trackFocus.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06} y={14}>
                <div className="border-t border-(--line-soft) pt-4">
                  <h3 className="font-semibold text-(--text-1)">{item.title}</h3>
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
                Looking for {isShopify ? "Shopify" : "React"} development help?
              </h2>
              <p className="mt-1 text-sm text-(--text-2)">
                Review service scope or reach out directly to discuss your project.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <TextLink to="/services">View services</TextLink>
              <TextLink to="/contact">Contact</TextLink>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
