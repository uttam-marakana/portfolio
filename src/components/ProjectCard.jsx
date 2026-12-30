import { Link } from "react-router-dom";
import useGitHubStats from "../hooks/useGitHubStats";
import ProjectImage from "./ProjectImage";
import { InteractiveCard } from "./ui";
import { getProjectDetailsPath } from "../lib/site";

export default function ProjectCard({ project }) {
  const { stars, forks, loading, error } = useGitHubStats(project.github);

  return (
    <InteractiveCard className="h-full">
      <Link
        to={getProjectDetailsPath(project.id)}
        data-cursor="view"
        className="group block h-full"
      >
        <article className="flex h-full min-w-0 flex-col border-b border-(--line-soft) pb-6">
          <div className="project-media-stage aspect-16/10 overflow-hidden bg-(--surface-1)">
            <ProjectImage
              src={project.image}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="project-media-image transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
            />
          </div>

          <div className="mt-4 flex flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs uppercase tracking-[0.16em] text-(--text-2)">
              <span className="min-w-0 truncate">{project.sector}</span>
              <span className="inline-flex shrink-0 items-center gap-2">
                <span className="text-(--brand-1)">{project.tech}</span>
                {project.github && !loading && !error && (
                  <span>
                    · ★{stars} ⑂{forks}
                  </span>
                )}
              </span>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3">
              <h3 className="min-w-0 font-(--font-display) text-2xl font-semibold leading-snug text-(--text-1) wrap-break-word transition-colors group-hover:text-(--brand-1)">
                {project.title}
              </h3>
              <span
                aria-hidden="true"
                className="mt-1 shrink-0 text-xl text-(--text-2) transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:text-(--brand-1)"
              >
                ↗
              </span>
            </div>

            <p className="mt-1.5 text-sm font-medium text-(--text-1)">
              {project.role}
            </p>

            <p className="mt-2 text-sm leading-6 text-(--text-2) clamp-2">
              {project.shortDescription}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {(project.stack ?? []).slice(0, 3).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-(--line-soft) px-2.5 py-0.5 text-xs text-(--text-2)"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-4 text-xs text-(--text-2)">
              <span className="min-w-0">{project.timeline}</span>
              <span className="shrink-0 font-medium text-(--text-1) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-(--brand-1)">
                View case study →
              </span>
            </div>
          </div>
        </article>
      </Link>
    </InteractiveCard>
  );
}
