import { useEffect, useMemo, useState } from "react";
import ProjectImage from "./ProjectImage";
import { validateSiteContent } from "../lib/siteContentValidation";
import { getProjectDetailsPath } from "../lib/site";

const listFields = [
  ["stack", "Technology stack"],
  ["services", "Services"],
  ["constraints", "Constraints"],
  ["process", "Process"],
  ["results", "Results"],
  ["highlights", "Key highlights"],
];

const textFields = [
  ["sector", "Sector"],
  ["role", "Role"],
  ["timeline", "Timeline"],
];

const descriptionFields = [
  ["shortDescription", "Short description"],
  ["overview", "Overview"],
  ["problem", "Problem"],
  ["solution", "Solution"],
  ["impact", "Impact"],
];

function emptyProject() {
  return {
    id: "",
    tech: "shopify",
    featured: false,
    title: "",
    sector: "",
    role: "",
    timeline: "",
    shortDescription: "",
    overview: "",
    problem: "",
    solution: "",
    impact: "",
    image: "",
    preview: "",
    github: "",
    stack: [],
    services: [],
    constraints: [],
    process: [],
    results: [],
    highlights: [],
    gallery: [],
  };
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function sanitizeSlugInput(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/--+/g, "-")
    .replace(/^-+/, "");
}

function toListDraft(project) {
  return Object.fromEntries(
    listFields.map(([field]) => [field, (project?.[field] ?? []).join("\n")]),
  );
}

function parseListValue(raw) {
  return String(raw ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function Field({ label, value, onChange, multiline = false, ...props }) {
  const className =
    "w-full min-w-0 rounded-2xl border border-(--line-soft) bg-(--surface-0) px-4 py-3 text-base text-(--text-1) outline-none focus:border-(--brand-1) sm:text-sm";
  const controlProps = {
    className,
    onChange: (event) => onChange(event.target.value),
    value,
    ...props,
  };

  return (
    <label className="block min-w-0 space-y-2 text-sm">
      <span className="block font-medium text-(--text-1)">{label}</span>
      {multiline ? (
        <textarea
          {...controlProps}
          className={`${className} min-h-28 resize-y`}
        />
      ) : (
        <input {...controlProps} />
      )}
    </label>
  );
}

export default function ProjectManager({
  projects,
  onPublish,
  onUploadImage,
  mode = "standalone",
  projectId = "",
  onNavigate,
}) {
  const isRouteMode = mode !== "standalone";
  const [standaloneView, setStandaloneView] = useState(
    projects.length === 0 ? "new" : "list",
  );
  const [selectedId, setSelectedId] = useState(
    projectId || projects[0]?.id || "",
  );

  const activeView = isRouteMode ? mode : standaloneView;
  const activeProjectId = isRouteMode ? projectId : selectedId;

  const currentProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId),
    [projects, activeProjectId],
  );

  const isCreating = activeView === "new";
  const isEditing = activeView === "edit";
  const showList = activeView === "list" || mode === "standalone";
  const showForm =
    activeView === "new" ||
    activeView === "edit" ||
    (mode === "standalone" && (isCreating || Boolean(currentProject)));

  const [draft, setDraft] = useState(() =>
    isCreating
      ? emptyProject()
      : currentProject
        ? structuredClone(currentProject)
        : emptyProject(),
  );
  const [listDraft, setListDraft] = useState(() =>
    toListDraft(isCreating ? emptyProject() : currentProject),
  );
  const [slugTouched, setSlugTouched] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [techFilter, setTechFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (activeView === "new") {
      const fresh = emptyProject();
      setDraft(fresh);
      setListDraft(toListDraft(fresh));
      setSlugTouched(false);
      setError("");
      setNotice("");
      return;
    }

    if (activeView === "edit" && currentProject) {
      const cloned = structuredClone(currentProject);
      setDraft(cloned);
      setListDraft(toListDraft(cloned));
      setSlugTouched(true);
      setError("");
      setNotice("");
    }
  }, [activeView, activeProjectId, currentProject]);

  const formProject = draft ?? emptyProject();

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (techFilter !== "all" && project.tech !== techFilter) return false;
      if (!query) return true;
      return (
        project.title?.toLowerCase().includes(query) ||
        project.sector?.toLowerCase().includes(query) ||
        project.id?.toLowerCase().includes(query) ||
        project.shortDescription?.toLowerCase().includes(query)
      );
    });
  }, [projects, searchQuery, techFilter]);

  const hasUnsavedChanges = () => {
    if (!showForm) return false;
    const normalized = {
      ...formProject,
      ...Object.fromEntries(
        listFields.map(([field]) => [field, parseListValue(listDraft[field])]),
      ),
    };
    return isCreating
      ? JSON.stringify(normalized) !== JSON.stringify(emptyProject())
      : Boolean(currentProject) &&
          JSON.stringify(normalized) !== JSON.stringify(currentProject);
  };

  const navigateTo = (path, fallbackView, fallbackId = "") => {
    if (isRouteMode && onNavigate) {
      onNavigate(path);
    } else {
      setSelectedId(fallbackId);
      setStandaloneView(fallbackView);
    }
  };

  const handleBackToList = () => {
    if (
      hasUnsavedChanges() &&
      !globalThis.confirm("Discard unsaved project changes?")
    ) {
      return;
    }
    setError("");
    setNotice("");
    navigateTo("/admin/projects", "list", projects[0]?.id ?? "");
  };

  const editProject = (project) => {
    if (mode === "standalone" && selectedId === project.id && !isCreating) {
      return;
    }
    if (
      hasUnsavedChanges() &&
      !globalThis.confirm("Discard unsaved project changes?")
    ) {
      return;
    }

    const cloned = structuredClone(project);
    setDraft(cloned);
    setListDraft(toListDraft(cloned));
    setSlugTouched(true);
    setError("");
    setNotice("");
    navigateTo(`/admin/projects/${project.id}/edit`, "edit", project.id);
  };

  const beginNewProject = () => {
    if (
      hasUnsavedChanges() &&
      !globalThis.confirm("Discard unsaved project changes?")
    ) {
      return;
    }

    const fresh = emptyProject();
    setDraft(fresh);
    setListDraft(toListDraft(fresh));
    setSlugTouched(false);
    setError("");
    setNotice("");
    navigateTo("/admin/projects/new", "new", "");
  };

  const updateField = (field, value) => {
    setDraft((current) => ({
      ...(current ?? emptyProject()),
      [field]: value,
    }));
    setError("");
    setNotice("");
  };

  const updateGalleryItem = (index, field, value) => {
    const gallery = [...(formProject.gallery ?? [])];
    gallery[index] = { ...gallery[index], [field]: value };
    updateField("gallery", gallery);
  };

  const handleUpload = async (file, target) => {
    if (!file) return;
    if (!onUploadImage) {
      setError("Image upload is not configured in this view.");
      return;
    }

    setError("");
    setNotice("");
    setUploading(target);

    try {
      const url = await onUploadImage(file);
      if (target === "hero") {
        updateField("image", url);
      } else {
        updateGalleryItem(Number(target), "image", url);
      }
      setNotice("Image uploaded. Save the project to publish the change.");
    } catch (uploadError) {
      console.error("Unable to upload project image:", uploadError);
      setError(`Image upload failed: ${uploadError.message}`);
    } finally {
      setUploading("");
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const resolvedSlug = slugify(formProject.id) || slugify(formProject.title);
    const parsedLists = Object.fromEntries(
      listFields.map(([field]) => [field, parseListValue(listDraft[field])]),
    );

    const nextProject = {
      ...formProject,
      ...parsedLists,
      id: resolvedSlug,
      title: (formProject.title ?? "").trim(),
      sector: (formProject.sector ?? "").trim(),
      role: (formProject.role ?? "").trim(),
      timeline: (formProject.timeline ?? "").trim(),
      shortDescription: (formProject.shortDescription ?? "").trim(),
      overview: (formProject.overview ?? "").trim(),
      problem: (formProject.problem ?? "").trim(),
      solution: (formProject.solution ?? "").trim(),
      impact: (formProject.impact ?? "").trim(),
      image: (formProject.image ?? "").trim() || null,
      preview: (formProject.preview ?? "").trim(),
      github: (formProject.github ?? "").trim(),
    };

    const nextProjects = isCreating
      ? [...projects, nextProject]
      : projects.map((project) =>
          project.id === activeProjectId ? nextProject : project,
        );

    const validationError = validateSiteContent("projects", nextProjects);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      await onPublish(nextProjects);
      setDraft(structuredClone(nextProject));
      setListDraft(toListDraft(nextProject));
      setSlugTouched(true);
      setNotice(`${nextProject.title} saved and published.`);

      if (isRouteMode && isCreating) {
        navigateTo(
          `/admin/projects/${nextProject.id}/edit`,
          "edit",
          nextProject.id,
        );
      } else if (!isRouteMode) {
        setSelectedId(nextProject.id);
        setStandaloneView("edit");
      }
    } catch (publishError) {
      console.error("Unable to publish project:", publishError);
      setError(`Save failed: ${publishError.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (targetProject) => {
    if (
      !targetProject ||
      !globalThis.confirm(
        `Delete "${targetProject.title}" from the live portfolio?`,
      )
    ) {
      return;
    }

    setError("");
    setNotice("");
    setSaving(true);
    setDeletingId(targetProject.id);
    try {
      const nextProjects = projects.filter(
        (project) => project.id !== targetProject.id,
      );
      await onPublish(nextProjects);
      setNotice(`${targetProject.title} deleted.`);

      if (isEditing && activeProjectId === targetProject.id) {
        navigateTo("/admin/projects", "list", nextProjects[0]?.id ?? "");
      } else if (!isRouteMode) {
        const nextFirst = nextProjects[0];
        setSelectedId(nextFirst?.id ?? "");
        setDraft(nextFirst ? structuredClone(nextFirst) : emptyProject());
        setListDraft(toListDraft(nextFirst ?? emptyProject()));
        setStandaloneView(nextProjects.length === 0 ? "new" : "list");
      }
    } catch (publishError) {
      console.error("Unable to delete project:", publishError);
      setError(`Delete failed: ${publishError.message}`);
    } finally {
      setSaving(false);
      setDeletingId("");
    }
  };

  if (isEditing && !currentProject) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-(--line-soft) bg-white/4 p-6 text-center sm:p-10">
          <span className="eyebrow">Project not found</span>
          <h3 className="mt-4 text-2xl font-semibold">
            We couldn&apos;t find that project.
          </h3>
          <p className="mt-3 text-sm text-(--text-2)">
            It may have been deleted or its URL slug changed.
          </p>
          <button
            className="premium-button premium-button--solid mt-6"
            onClick={() =>
              navigateTo("/admin/projects", "list", projects[0]?.id ?? "")
            }
            type="button"
          >
            Back to project catalogue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-8">
      {showList && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <span className="eyebrow">Catalogue</span>
              <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                Project catalogue
              </h2>
              <p className="mt-2 text-sm text-(--text-2)">
                Choose any project card to edit its case study, or create a new
                project.
              </p>
            </div>
            <button
              className="premium-button premium-button--solid w-full shrink-0 sm:w-auto"
              disabled={Boolean(uploading)}
              onClick={beginNewProject}
              type="button"
            >
              Add project
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              aria-label="Filter projects"
              className="w-full min-w-0 rounded-2xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1) sm:max-w-xs"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title, sector, or slug…"
              type="search"
              value={searchQuery}
            />
            <div
              aria-label="Filter by technology"
              className="flex flex-wrap gap-2"
              role="group"
            >
              {[
                ["all", `All (${projects.length})`],
                [
                  "shopify",
                  `Shopify (${projects.filter((p) => p.tech === "shopify").length})`,
                ],
                [
                  "react",
                  `React (${projects.filter((p) => p.tech === "react").length})`,
                ],
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    techFilter === value
                      ? "bg-(--brand-1) text-(--surface-0)"
                      : "border border-(--line-soft) text-(--text-2) hover:text-(--text-1)"
                  }`}
                  onClick={() => setTechFilter(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && !showForm && (
            <p
              className="rounded-2xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-100"
              role="alert"
            >
              {error}
            </p>
          )}
          {notice && !showForm && (
            <p
              className="rounded-2xl border border-(--line-soft) bg-white/6 px-4 py-3 text-sm text-(--text-2)"
              role="status"
            >
              {notice}
            </p>
          )}

          {filteredProjects.length === 0 ? (
            <div className="rounded-3xl border border-(--line-soft) bg-white/3 p-8 text-center">
              <p className="text-sm text-(--text-2)">
                No projects match your current filter.
              </p>
              <button
                className="premium-button premium-button--ghost mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setTechFilter("all");
                }}
                type="button"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => {
                const isSelected =
                  !isRouteMode && selectedId === project.id && !isCreating;

                return (
                  <article
                    key={project.id}
                    className={`premium-panel flex min-w-0 flex-col overflow-hidden transition ${
                      isSelected ? "border-(--brand-1)" : ""
                    }`}
                  >
                    <div className="relative border-b border-(--line-soft)">
                      <div className="project-media-stage aspect-16/10 overflow-hidden rounded-none border-0">
                        <ProjectImage
                          alt={project.title}
                          className="project-media-image"
                          src={project.image}
                        />
                      </div>
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-white backdrop-blur">
                          {project.tech}
                        </span>
                        {project.featured && (
                          <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-amber-100 backdrop-blur">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                      <div className="min-w-0 space-y-2">
                        {project.sector && (
                          <p className="truncate text-xs uppercase tracking-wider text-(--text-2)">
                            {project.sector}
                          </p>
                        )}
                        <h3 className="text-lg font-semibold leading-snug wrap-break-word">
                          {project.title}
                        </h3>
                        {project.shortDescription && (
                          <p className="clamp-3 text-xs leading-5 text-(--text-2)">
                            {project.shortDescription}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-(--text-2)">
                          <span className="truncate font-mono opacity-80">
                            /{project.id}
                          </span>
                          <span>·</span>
                          <span>{project.gallery?.length ?? 0} gallery</span>
                          {!project.image && (
                            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[0.65rem] text-amber-200">
                              No hero
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-(--line-soft) pt-3">
                        <button
                          aria-label={`Edit ${project.title}`}
                          className="inline-flex min-h-9 items-center justify-center rounded-full bg-linear-to-br from-(--brand-1) to-(--brand-button-end) px-3 py-1.5 text-xs font-semibold text-(--button-text) transition hover:-translate-y-0.5 disabled:opacity-50"
                          disabled={Boolean(uploading) || saving}
                          onClick={() => editProject(project)}
                          type="button"
                        >
                          Edit
                        </button>
                        <a
                          className="inline-flex min-h-9 items-center justify-center rounded-full border border-(--line-soft) bg-white/4 px-3 py-1.5 text-xs font-medium text-(--text-1) transition hover:border-(--brand-1)"
                          href={getProjectDetailsPath(project.id)}
                          rel="noreferrer"
                          target="_blank"
                        >
                          View
                        </a>
                        <button
                          aria-label={`Delete ${project.title}`}
                          className="inline-flex min-h-9 items-center justify-center rounded-full border border-red-400/30 px-3 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-400/15 disabled:opacity-50"
                          disabled={Boolean(uploading) || saving}
                          onClick={() => handleDeleteProject(project)}
                          type="button"
                        >
                          {deletingId === project.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <form
          className="min-w-0 space-y-7 rounded-3xl border border-(--line-soft) bg-white/3 p-4 sm:p-6 md:p-7"
          onSubmit={handleSave}
        >
          <div className="flex flex-col gap-4 border-b border-(--line-soft) pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2">
              {isRouteMode && (
                <button
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-(--text-2) hover:text-(--text-1)"
                  onClick={handleBackToList}
                  type="button"
                >
                  ← Back to projects
                </button>
              )}
              <div>
                <span className="eyebrow">
                  {isCreating ? "New project" : "Project editor"}
                </span>
                <h3 className="mt-3 text-xl font-semibold wrap-break-word sm:text-2xl">
                  {formProject.title || "Project details"}
                </h3>
              </div>
            </div>

            {!isCreating && currentProject && (
              <div className="flex flex-wrap gap-2 sm:shrink-0">
                <a
                  className="premium-button premium-button--ghost w-full justify-center sm:w-auto"
                  href={getProjectDetailsPath(currentProject.id)}
                  rel="noreferrer"
                  target="_blank"
                >
                  View live
                </a>
                <button
                  className="premium-button premium-button--ghost w-full justify-center border-red-400/30 text-red-200 hover:bg-red-400/10 sm:w-auto"
                  disabled={saving || Boolean(uploading)}
                  onClick={() => handleDeleteProject(currentProject)}
                  type="button"
                >
                  Delete project
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="Project title"
              onChange={(value) => {
                setDraft((current) => {
                  const base = current ?? emptyProject();
                  return {
                    ...base,
                    title: value,
                    id: isCreating && !slugTouched ? slugify(value) : base.id,
                  };
                });
                setError("");
                setNotice("");
              }}
              required
              value={formProject.title ?? ""}
            />
            <label className="block min-w-0 space-y-2 text-sm">
              <span className="block font-medium text-(--text-1)">
                Technology
              </span>
              <select
                className="w-full rounded-2xl border border-(--line-soft) bg-(--surface-0) px-4 py-3 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                onChange={(event) => updateField("tech", event.target.value)}
                value={formProject.tech ?? "shopify"}
              >
                <option value="shopify">Shopify</option>
                <option value="react">React</option>
              </select>
            </label>
            <Field
              label="Project URL slug"
              onChange={(value) => {
                setSlugTouched(true);
                updateField("id", sanitizeSlugInput(value));
              }}
              readOnly={!isCreating}
              required
              value={formProject.id ?? ""}
            />
            {textFields.map(([field, label]) => (
              <Field
                key={field}
                label={label}
                onChange={(value) => updateField(field, value)}
                value={formProject[field] ?? ""}
              />
            ))}
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              checked={Boolean(formProject.featured)}
              className="size-4 accent-(--brand-1)"
              onChange={(event) =>
                updateField("featured", event.target.checked)
              }
              type="checkbox"
            />
            <span>Feature this project in the portfolio</span>
          </label>

          <div className="space-y-5">
            <h4 className="font-semibold">Project images</h4>
            <p className="text-sm leading-6 text-(--text-2)">
              Hero: 1600 × 1000 px (16:10). Gallery: 1200 × 900 px (4:3). WebP
              is preferred; use clear product screenshots with important content
              centered and avoid stretching.
            </p>
            <Field
              label="Hero image URL"
              onChange={(value) => updateField("image", value)}
              value={formProject.image ?? ""}
            />
            <label className="block space-y-2 text-sm">
              <span className="block font-medium text-(--text-1)">
                Upload hero image
              </span>
              <input
                accept="image/*"
                className="block w-full text-sm text-(--text-2) file:mr-4 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-(--text-1)"
                disabled={Boolean(uploading)}
                onChange={(event) => {
                  handleUpload(event.target.files?.[0], "hero");
                  event.target.value = "";
                }}
                type="file"
              />
            </label>
            {formProject.image && (
              <div className="project-media-stage aspect-16/10 max-w-2xl overflow-hidden p-3">
                <ProjectImage
                  alt={`${formProject.title || "Project"} hero preview`}
                  className="project-media-image"
                  src={formProject.image}
                />
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-semibold">Gallery images</h4>
                <button
                  className="premium-button premium-button--ghost w-full justify-center sm:w-auto"
                  onClick={() =>
                    updateField("gallery", [
                      ...(formProject.gallery ?? []),
                      { image: "", alt: "", caption: "" },
                    ])
                  }
                  type="button"
                >
                  Add gallery image
                </button>
              </div>
              {(formProject.gallery ?? []).map((item, index) => (
                <div
                  className="space-y-4 rounded-2xl border border-(--line-soft) p-4"
                  key={index}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h5 className="font-medium">Gallery image {index + 1}</h5>
                    <button
                      className="text-sm text-red-300 hover:text-red-200"
                      onClick={() =>
                        updateField(
                          "gallery",
                          formProject.gallery.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        )
                      }
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                  <Field
                    label="Image URL"
                    onChange={(value) =>
                      updateGalleryItem(index, "image", value)
                    }
                    required
                    value={item.image ?? ""}
                  />
                  <label className="block space-y-2 text-sm">
                    <span className="block font-medium text-(--text-1)">
                      Upload gallery image
                    </span>
                    <input
                      accept="image/*"
                      className="block w-full text-sm text-(--text-2) file:mr-4 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-(--text-1)"
                      disabled={Boolean(uploading)}
                      onChange={(event) => {
                        handleUpload(event.target.files?.[0], String(index));
                        event.target.value = "";
                      }}
                      type="file"
                    />
                  </label>
                  <Field
                    label="Image alternative text"
                    onChange={(value) => updateGalleryItem(index, "alt", value)}
                    required
                    value={item.alt ?? ""}
                  />
                  <Field
                    label="Caption"
                    multiline
                    onChange={(value) =>
                      updateGalleryItem(index, "caption", value)
                    }
                    required
                    value={item.caption ?? ""}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="GitHub repository (owner/name)"
              onChange={(value) => updateField("github", value)}
              value={formProject.github ?? ""}
            />
            <Field
              label="Live preview URL"
              onChange={(value) => updateField("preview", value)}
              value={formProject.preview ?? ""}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {descriptionFields.map(([field, label]) => (
              <Field
                key={field}
                label={label}
                multiline
                onChange={(value) => updateField(field, value)}
                required={field === "overview"}
                value={formProject[field] ?? ""}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {listFields.map(([field, label]) => (
              <Field
                key={field}
                label={`${label} (one item per line)`}
                multiline
                onChange={(value) => {
                  setListDraft((current) => ({ ...current, [field]: value }));
                  setError("");
                  setNotice("");
                }}
                value={listDraft[field] ?? ""}
              />
            ))}
          </div>

          {error && (
            <p
              className="rounded-2xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-100"
              role="alert"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              className="rounded-2xl border border-(--line-soft) bg-white/6 px-4 py-3 text-sm text-(--text-2)"
              role="status"
            >
              {notice}
            </p>
          )}
          {uploading && (
            <p className="text-sm text-(--text-2)" role="status">
              Uploading image…
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              className="premium-button premium-button--solid w-full justify-center sm:w-auto"
              disabled={saving || Boolean(uploading)}
              type="submit"
            >
              {saving ? "Saving…" : "Save and publish project"}
            </button>
            {isRouteMode && (
              <button
                className="premium-button premium-button--ghost w-full justify-center sm:w-auto"
                onClick={handleBackToList}
                type="button"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
