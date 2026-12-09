import { useState } from "react";
import ProjectImage from "./ProjectImage";
import { validateSiteContent } from "../lib/siteContentValidation";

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
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Field({ label, value, onChange, multiline = false, ...props }) {
  const className =
    "w-full rounded-2xl border border-(--line-soft) bg-(--surface-0) px-4 py-3 text-(--text-1) outline-none focus:border-(--brand-1)";
  const controlProps = {
    className,
    onChange: (event) => onChange(event.target.value),
    value,
    ...props,
  };

  return (
    <label className="block min-w-0 space-y-2 text-sm">
      <span>{label}</span>
      {multiline ? (
        <textarea {...controlProps} className={`${className} min-h-28 resize-y`} />
      ) : (
        <input {...controlProps} />
      )}
    </label>
  );
}

export default function ProjectManager({ projects, onPublish, onUploadImage }) {
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const [draft, setDraft] = useState(null);
  const [creating, setCreating] = useState(projects.length === 0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const currentProject = projects.find((project) => project.id === selectedId);
  const formProject = draft ?? currentProject ?? emptyProject();

  const hasUnsavedChanges = () => {
    if (!draft) return false;
    return creating
      ? JSON.stringify(draft) !== JSON.stringify(emptyProject())
      : JSON.stringify(draft) !== JSON.stringify(currentProject);
  };

  const editProject = (project) => {
    if (selectedId === project.id && !creating) return;
    if (
      hasUnsavedChanges() &&
      !globalThis.confirm("Discard unsaved project changes?")
    ) {
      return;
    }

    setSelectedId(project.id);
    setDraft(structuredClone(project));
    setCreating(false);
    setError("");
    setNotice("");
  };

  const updateField = (field, value) => {
    setDraft((current) => ({
      ...(current ?? structuredClone(formProject)),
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

    const nextProject = {
      ...formProject,
      id: formProject.id.trim() || slugify(formProject.title),
      image: formProject.image.trim() || null,
      preview: formProject.preview.trim(),
      github: formProject.github.trim(),
    };
    const nextProjects = creating
      ? [...projects, nextProject]
      : projects.map((project) =>
          project.id === selectedId ? nextProject : project,
        );
    const validationError = validateSiteContent("projects", nextProjects);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      await onPublish(nextProjects);
      setSelectedId(nextProject.id);
      setDraft(structuredClone(nextProject));
      setCreating(false);
      setNotice(`${nextProject.title} saved and published.`);
    } catch (publishError) {
      console.error("Unable to publish project:", publishError);
      setError(`Save failed: ${publishError.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !currentProject ||
      !globalThis.confirm(
        `Delete "${currentProject.title}" from the live portfolio?`,
      )
    ) {
      return;
    }

    setError("");
    setNotice("");
    setSaving(true);
    try {
      const nextProjects = projects.filter(
        (project) => project.id !== currentProject.id,
      );
      await onPublish(nextProjects);
      setSelectedId(nextProjects[0]?.id ?? "");
      setDraft(nextProjects.length === 0 ? emptyProject() : null);
      setCreating(nextProjects.length === 0);
      setNotice(`${currentProject.title} deleted.`);
    } catch (publishError) {
      console.error("Unable to delete project:", publishError);
      setError(`Delete failed: ${publishError.message}`);
    } finally {
      setSaving(false);
    }
  };

  const beginNewProject = () => {
    if (
      hasUnsavedChanges() &&
      !globalThis.confirm("Discard unsaved project changes?")
    ) {
      return;
    }

    setSelectedId("");
    setDraft(emptyProject());
    setCreating(true);
    setError("");
    setNotice("");
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold">Project catalogue</h3>
            <p className="mt-2 text-sm text-(--text-2)">
              Select a project card to edit its public case study.
            </p>
          </div>
          <button
            className="premium-button premium-button--solid"
            disabled={Boolean(uploading)}
            onClick={beginNewProject}
            type="button"
          >
            Add project
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className={`premium-panel overflow-hidden ${
                selectedId === project.id && !creating
                  ? "border-(--brand-1)"
                  : ""
              }`}
            >
              <button
                aria-label={`Edit ${project.title}`}
                className="block w-full text-left"
                disabled={Boolean(uploading)}
                onClick={() => editProject(project)}
                type="button"
              >
                <div className="project-media-stage aspect-16/10 overflow-hidden rounded-none border-0">
                  <ProjectImage
                    alt={project.title}
                    className="project-media-image"
                    src={project.image}
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-semibold">{project.title}</h4>
                    {project.featured && (
                      <span className="shrink-0 rounded-full border border-(--line-soft) px-2 py-1 text-[0.65rem] uppercase tracking-wider text-(--text-2)">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs uppercase tracking-wider text-(--text-2)">
                    {project.tech} · {project.gallery?.length ?? 0} gallery images
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      <form
        className="space-y-7 rounded-3xl border border-(--line-soft) bg-white/3 p-5 md:p-7"
        onSubmit={handleSave}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="eyebrow">{creating ? "New project" : "Project editor"}</span>
            <h3 className="mt-4 text-2xl font-semibold">
              {formProject.title || "Project details"}
            </h3>
          </div>
          {!creating && currentProject && (
            <button
              className="premium-button premium-button--ghost"
              disabled={saving || Boolean(uploading)}
              onClick={handleDelete}
              type="button"
            >
              Delete project
            </button>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Project title"
            onChange={(value) => updateField("title", value)}
            required
            value={formProject.title}
          />
          <label className="block space-y-2 text-sm">
            <span>Technology</span>
            <select
              className="w-full rounded-2xl border border-(--line-soft) bg-(--surface-0) px-4 py-3"
              onChange={(event) => updateField("tech", event.target.value)}
              value={formProject.tech}
            >
              <option value="shopify">Shopify</option>
              <option value="react">React</option>
            </select>
          </label>
          <Field
            label="Project URL slug"
            onChange={(value) => updateField("id", slugify(value))}
            readOnly={!creating}
            required
            value={creating ? formProject.id || slugify(formProject.title) : formProject.id}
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
            onChange={(event) => updateField("featured", event.target.checked)}
            type="checkbox"
          />
          Feature this project in the portfolio
        </label>

        <div className="space-y-5">
          <h4 className="font-semibold">Project images</h4>
          <p className="text-sm leading-6 text-(--text-2)">
            Hero: 1600 × 1000 px (16:10). Gallery: 1200 × 900 px (4:3).
            WebP is preferred; use clear product screenshots with important
            content centered and avoid stretching.
          </p>
          <Field
            label="Hero image URL"
            onChange={(value) => updateField("image", value)}
            value={formProject.image ?? ""}
          />
          <label className="block space-y-2 text-sm">
            <span>Upload hero image</span>
            <input
              accept="image/*"
              className="block w-full text-sm text-(--text-2)"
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
                className="premium-button premium-button--ghost"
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
                key={`${index}-${item.image}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h5 className="font-medium">Gallery image {index + 1}</h5>
                  <button
                    className="text-sm text-red-300 hover:text-red-200"
                    onClick={() =>
                      updateField(
                        "gallery",
                        formProject.gallery.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    type="button"
                  >
                    Remove
                  </button>
                </div>
                <Field
                  label="Image URL"
                  onChange={(value) => updateGalleryItem(index, "image", value)}
                  required
                  value={item.image}
                />
                <label className="block space-y-2 text-sm">
                  <span>Upload gallery image</span>
                  <input
                    accept="image/*"
                    className="block w-full text-sm text-(--text-2)"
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
                  value={item.alt}
                />
                <Field
                  label="Caption"
                  multiline
                  onChange={(value) => updateGalleryItem(index, "caption", value)}
                  required
                  value={item.caption}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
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

        <div className="grid gap-5 lg:grid-cols-2">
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

        <div className="grid gap-5 lg:grid-cols-2">
          {listFields.map(([field, label]) => (
            <Field
              key={field}
              label={`${label} (one item per line)`}
              multiline
              onChange={(value) =>
                updateField(
                  field,
                  value.split("\n").map((item) => item.trim()).filter(Boolean),
                )
              }
              value={(formProject[field] ?? []).join("\n")}
            />
          ))}
        </div>

        {error && (
          <p className="rounded-2xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-100" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-2xl border border-(--line-soft) bg-white/6 px-4 py-3 text-sm text-(--text-2)" role="status">
            {notice}
          </p>
        )}
        {uploading && (
          <p className="text-sm text-(--text-2)" role="status">
            Uploading image…
          </p>
        )}
        <button
          className="premium-button premium-button--solid"
          disabled={saving || Boolean(uploading)}
          type="submit"
        >
          {saving ? "Saving…" : "Save and publish project"}
        </button>
      </form>
    </div>
  );
}
