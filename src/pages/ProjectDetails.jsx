import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { fetchReadme } from "../services/githubReadme";
import ReadmeTOC from "../components/ReadmeTOC";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import ProjectCard from "../components/ProjectCard";
import ProjectImage from "../components/ProjectImage";
import {
  Container,
  Magnetic,
  MaskReveal,
  Reveal,
  SectionHeading,
  TextLink,
} from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl, getProjectDetailsPath } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

function slugifyHeading(value) {
  return value
    .toString()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default function ProjectDetails() {
  const { id } = useParams();
  const { content } = useSiteContent();
  const { projects } = content;

  const projectIndex = projects.findIndex((item) => item.id === id);
  const project = projectIndex >= 0 ? projects[projectIndex] : undefined;
  const previousProject =
    projectIndex > 0 ? projects[projectIndex - 1] : undefined;
  const nextProject =
    projectIndex >= 0 && projectIndex < projects.length - 1
      ? projects[projectIndex + 1]
      : undefined;

  const relatedProjects = useMemo(() => {
    if (!project) return [];
    return projects
      .filter((item) => item.id !== project.id && item.tech === project.tech)
      .slice(0, 2);
  }, [project, projects]);

  const githubUrl = project?.github
    ? project.github.startsWith("http")
      ? project.github
      : `https://github.com/${project.github}`
    : "";
  const [readmesByRepo, setReadmesByRepo] = useState({});
  const [galleryState, setGalleryState] = useState({ projectId: id, index: 0 });
  const activeGalleryIndex =
    galleryState.projectId === id ? galleryState.index : 0;
  const setActiveGalleryIndex = (index) =>
    setGalleryState({ projectId: id, index });

  const readme = project?.github ? (readmesByRepo[project.github] ?? "") : "";
  const loading =
    Boolean(project?.github) && !(project.github in readmesByRepo);
  const hasPreview = Boolean(project?.preview);
  const galleryItems = project?.gallery?.length
    ? project.gallery
    : project?.image
      ? [
          {
            image: project.image,
            alt: project.title,
            caption: project.overview,
          },
        ]
      : [];

  const pageSections = useMemo(() => {
    const baseSections = [
      { id: "summary", label: "Overview" },
      { id: "gallery", label: "Gallery" },
      { id: "challenge", label: "Problem" },
      { id: "delivery", label: "Implementation" },
      { id: "results", label: "Results" },
    ];

    if (project?.github) {
      baseSections.push({ id: "readme", label: "README" });
    }

    return baseSections;
  }, [project?.github]);

  usePageSeo({
    title: project ? project.title : "Project not found",
    description: project
      ? project.overview
      : "The requested project could not be found.",
    path: project ? getProjectDetailsPath(project.id) : "/projects",
    image: project?.image || "/portfolio.webp",
    type: "article",
    noIndex: !project,
    keywords: project
      ? [
          project.tech,
          project.title,
          project.sector,
          project.role,
          ...(project.stack ?? []).slice(0, 5),
          "case study",
          "Uttam Marakana",
        ]
      : ["portfolio", "project not found"],
    schema: project
      ? {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.overview,
          image: getAbsoluteUrl(project.image),
          url: getAbsoluteUrl(getProjectDetailsPath(project.id)),
          about: [...(project.highlights ?? []), ...(project.results ?? [])],
          sameAs: project.github ? [githubUrl] : undefined,
        }
      : undefined,
  });

  useEffect(() => {
    if (!project?.github || project.github in readmesByRepo) return;

    let ignore = false;

    const loadReadme = async () => {
      const data = await fetchReadme(project.github);
      if (ignore) return;
      setReadmesByRepo((currentReadmes) => ({
        ...currentReadmes,
        [project.github]: data,
      }));
    };

    loadReadme();

    return () => {
      ignore = true;
    };
  }, [project?.github, readmesByRepo]);

  if (!project) {
    return (
      <Container className="py-20 text-center">
        <h1 className="section-title">Project not found</h1>
        <p className="mt-4 text-(--text-2)">
          The requested case study could not be located.
        </p>
        <div className="mt-6">
          <Link to="/projects" className="premium-button premium-button--solid">
            Browse all projects
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <PageTransition>
      {/* 01. Project Hero & 02. Overview Strip */}
      <section className="pt-5 pb-7 md:pt-7 md:pb-9">
        <Container>
          <BackButton
            to={project.tech ? `/projects/${project.tech}` : "/projects"}
          />

          <div className="mt-5 grid min-w-0 gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="min-w-0">
              <Reveal y={10}>
                <span className="eyebrow">{project.tech} case study</span>
              </Reveal>
              <MaskReveal delay={0.05}>
                <h1 className="display-title mt-3 text-[clamp(2.1rem,4vw+0.5rem,4rem)]">
                  {project.title}
                </h1>
              </MaskReveal>
              <Reveal delay={0.12} y={12}>
                <p className="mt-4 max-w-2xl text-base leading-7 text-(--text-2) wrap-break-word md:text-lg">
                  {project.overview}
                </p>
              </Reveal>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {project.github && (
                  <Magnetic>
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="premium-button premium-button--solid"
                    >
                      View GitHub
                    </a>
                  </Magnetic>
                )}
                {hasPreview && (
                  <Magnetic>
                    <a
                      href={project.preview}
                      target="_blank"
                      rel="noreferrer"
                      className="premium-button premium-button--ghost"
                    >
                      Open Live Preview
                    </a>
                  </Magnetic>
                )}
              </div>
            </div>

            <Reveal delay={0.1} y={16}>
              <div className="project-media-stage aspect-16/10 bg-(--surface-1)">
                <ProjectImage
                  src={project.image}
                  loading="eager"
                  decoding="async"
                  className="project-media-image"
                  alt={project.title}
                />
              </div>
            </Reveal>
          </div>

          <div className="mt-8 grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="metric-card min-w-0">
              <p className="metric-label">Role</p>
              <p className="mt-1.5 text-sm font-medium text-(--text-1) wrap-break-word">
                {project.role}
              </p>
            </div>
            <div className="metric-card min-w-0">
              <p className="metric-label">Sector</p>
              <p className="mt-1.5 text-sm font-medium text-(--text-1) wrap-break-word">
                {project.sector}
              </p>
            </div>
            <div className="metric-card min-w-0">
              <p className="metric-label">Timeline</p>
              <p className="mt-1.5 text-sm font-medium text-(--text-1) wrap-break-word">
                {project.timeline}
              </p>
            </div>
            <div className="metric-card min-w-0">
              <p className="metric-label">Stack</p>
              <p className="mt-1.5 text-sm text-(--text-1) wrap-break-word">
                {(project.stack ?? []).slice(0, 4).join(" · ")}
              </p>
            </div>
          </div>

          <nav
            aria-label="Case study sections"
            className="mt-8 flex gap-2.5 overflow-x-auto border-y border-(--line-soft) py-3"
          >
            {pageSections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="shrink-0 rounded-full border border-(--line-soft) px-3.5 py-1.5 text-xs font-medium text-(--text-2) hover:border-(--brand-1) hover:text-(--text-1)"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      {/* Main Content + Optional TOC */}
      <Container className="pb-10">
        <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 space-y-8">
            {/* Gallery */}
            {galleryItems.length > 0 && (
              <section id="gallery" className="scroll-mt-24">
                <SectionHeading
                  eyebrow="Gallery"
                  title="Screens and supporting visuals"
                />

                <div className="mt-6 overflow-hidden rounded-xl border border-(--line-soft) bg-(--surface-1)">
                  <div className="project-media-stage aspect-video border-0 rounded-none">
                    <ProjectImage
                      src={galleryItems[activeGalleryIndex]?.image}
                      alt={galleryItems[activeGalleryIndex]?.alt}
                      loading="lazy"
                      decoding="async"
                      className="project-media-image"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-3 border-t border-(--line-soft) p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="min-w-0 text-sm leading-6 text-(--text-2) wrap-break-word">
                      {galleryItems[activeGalleryIndex]?.caption}
                    </p>
                    {galleryItems.length > 1 && (
                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          aria-label="Previous gallery image"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-(--line-soft) hover:border-(--line-strong)"
                          onClick={() =>
                            setActiveGalleryIndex(
                              (activeGalleryIndex - 1 + galleryItems.length) %
                                galleryItems.length,
                            )
                          }
                        >
                          ←
                        </button>
                        <span className="text-xs text-(--text-2)">
                          {activeGalleryIndex + 1} / {galleryItems.length}
                        </span>
                        <button
                          type="button"
                          aria-label="Next gallery image"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-(--line-soft) hover:border-(--line-strong)"
                          onClick={() =>
                            setActiveGalleryIndex(
                              (activeGalleryIndex + 1) % galleryItems.length,
                            )
                          }
                        >
                          →
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {galleryItems.length > 1 && (
                  <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                    {galleryItems.map((item, idx) => (
                      <button
                        key={`${project.id}-${item.image}-${idx}`}
                        type="button"
                        aria-label={`Show ${item.alt}`}
                        data-active={idx === activeGalleryIndex}
                        onClick={() => setActiveGalleryIndex(idx)}
                        className="overflow-hidden rounded-lg border border-(--line-soft) opacity-65 transition hover:opacity-100 data-[active=true]:border-(--brand-1) data-[active=true]:opacity-100"
                      >
                        <div className="project-media-stage aspect-video border-0 rounded-none">
                          <ProjectImage
                            src={item.image}
                            alt={item.alt}
                            loading="lazy"
                            decoding="async"
                            className="project-media-image"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Overview & Impact */}
            <section
              id="summary"
              className="scroll-mt-24 border-t border-(--line-soft) pt-8"
            >
              <SectionHeading
                eyebrow="Overview"
                title="Project summary"
                description={project.impact}
              />
            </section>

            {/* Problem & Objectives */}
            <section
              id="challenge"
              className="scroll-mt-24 border-t border-(--line-soft) pt-8"
            >
              <div className="grid min-w-0 gap-8 md:grid-cols-2">
                <div className="min-w-0">
                  <span className="eyebrow">Problem</span>
                  <h2 className="section-title mt-3">What needed to improve</h2>
                  <p className="mt-3 text-sm leading-7 text-(--text-2) wrap-break-word md:text-base">
                    {project.problem}
                  </p>
                </div>

                {project.constraints?.length > 0 && (
                  <div className="min-w-0">
                    <span className="eyebrow">Constraints & Objectives</span>
                    <ul className="mt-4 space-y-2.5 border-t border-(--line-soft) pt-3 text-sm leading-6 text-(--text-2)">
                      {project.constraints.map((item) => (
                        <li key={item} className="flex min-w-0 gap-2.5">
                          <span className="shrink-0 text-(--brand-1)">—</span>
                          <span className="min-w-0 wrap-break-word">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Contribution & Implementation */}
            <section
              id="delivery"
              className="scroll-mt-24 border-t border-(--line-soft) pt-8"
            >
              <div className="grid min-w-0 gap-8 md:grid-cols-2">
                <div className="min-w-0">
                  <span className="eyebrow">Implementation</span>
                  <h2 className="section-title mt-3">What I implemented</h2>
                  <p className="mt-3 text-sm leading-7 text-(--text-2) wrap-break-word md:text-base">
                    {project.solution}
                  </p>
                </div>

                {project.services?.length > 0 && (
                  <div className="min-w-0">
                    <span className="eyebrow">Individual Contribution</span>
                    <ul className="mt-4 space-y-2.5 border-t border-(--line-soft) pt-3 text-sm leading-6 text-(--text-2)">
                      {project.services.map((item) => (
                        <li key={item} className="flex min-w-0 gap-2.5">
                          <span className="shrink-0 text-(--brand-1)">•</span>
                          <span className="min-w-0 wrap-break-word">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {project.process?.length > 0 && (
                <div className="mt-8 grid min-w-0 gap-5 border-t border-(--line-soft) pt-6 sm:grid-cols-2">
                  {project.process.map((step, index) => (
                    <div key={step} className="flex min-w-0 gap-3">
                      <span className="shrink-0 font-(--font-display) text-lg text-(--brand-1)">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="min-w-0 text-sm leading-6 text-(--text-2) wrap-break-word">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Verifiable Results & Highlights */}
            <section
              id="results"
              className="scroll-mt-24 border-t border-(--line-soft) pt-8"
            >
              <SectionHeading
                eyebrow="Results"
                title="Delivered outcomes"
              />
              <div className="mt-6 grid min-w-0 gap-3.5 md:grid-cols-2">
                {(project.results ?? []).map((item) => (
                  <div
                    key={item}
                    className="min-w-0 rounded-xl border border-(--line-soft) bg-(--surface-1) p-4 text-sm leading-6 text-(--text-1) wrap-break-word"
                  >
                    {item}
                  </div>
                ))}
              </div>

              {project.highlights?.length > 0 && (
                <div className="mt-6 border-t border-(--line-soft) pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                    Key takeaways & attribution
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-(--text-2) wrap-break-word">
                    {project.highlights.map((item) => (
                      <li key={item} className="wrap-break-word">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* GitHub README */}
            {project.github && (
              <section
                id="readme"
                className="min-w-0 scroll-mt-24 border-t border-(--line-soft) pt-8"
              >
                <SectionHeading
                  eyebrow="Technical notes"
                  title="Repository README"
                  description="Supporting technical documentation fetched directly from GitHub."
                />
                <article className="premium-prose prose mt-6 w-full min-w-0 max-w-none wrap-break-word prose-headings:scroll-mt-24 prose-p:text-(--text-2) prose-li:text-(--text-2) prose-strong:text-(--text-1) prose-code:text-(--brand-1)">
                  {loading ? (
                    <p className="text-(--text-2)">Loading README...</p>
                  ) : readme ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h2: ({ ...props }) => {
                          const children = Array.isArray(props.children)
                            ? props.children
                            : [props.children];
                          const headingText = children
                            .map((child) =>
                              typeof child === "string" ? child : "",
                            )
                            .join(" ");
                          return (
                            <h2 id={slugifyHeading(headingText)} {...props} />
                          );
                        },
                        pre: ({ ...props }) => (
                          <pre
                            className="max-w-full overflow-x-auto"
                            {...props}
                          />
                        ),
                        table: ({ ...props }) => (
                          <div className="w-full overflow-x-auto">
                            <table {...props} />
                          </div>
                        ),
                      }}
                    >
                      {readme}
                    </ReactMarkdown>
                  ) : (
                    <p className="text-(--text-2)">
                      No public README available; the case study sections above
                      cover the implementation details.
                    </p>
                  )}
                </article>
              </section>
            )}

            {/* New Related Work Section */}
            {relatedProjects.length > 0 && (
              <section className="border-t border-(--line-soft) pt-8">
                <SectionHeading
                  eyebrow="Related work"
                  title={`More ${project.tech} case studies`}
                />
                <div className="mt-6 grid gap-8 md:grid-cols-2">
                  {relatedProjects.map((item) => (
                    <ProjectCard key={item.id} project={item} />
                  ))}
                </div>
              </section>
            )}

            {/* Previous / Next Project Navigation */}
            <section className="flex flex-col gap-5 border-t border-(--line-soft) pt-8 sm:flex-row sm:items-center sm:justify-between">
              {previousProject ? (
                <Link
                  to={getProjectDetailsPath(previousProject.id)}
                  className="group"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-(--text-2)">
                    ← Previous project
                  </p>
                  <p className="mt-1 font-(--font-display) text-xl font-semibold group-hover:text-(--brand-1)">
                    {previousProject.title}
                  </p>
                </Link>
              ) : (
                <TextLink to="/projects">All projects</TextLink>
              )}

              {nextProject ? (
                <Link
                  to={getProjectDetailsPath(nextProject.id)}
                  className="group sm:text-right"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-(--text-2)">
                    Next project →
                  </p>
                  <p className="mt-1 font-(--font-display) text-xl font-semibold group-hover:text-(--brand-1)">
                    {nextProject.title}
                  </p>
                </Link>
              ) : (
                <TextLink to="/contact">Discuss a project</TextLink>
              )}
            </section>
          </div>

          <ReadmeTOC content={readme} />
        </div>
      </Container>
    </PageTransition>
  );
}
