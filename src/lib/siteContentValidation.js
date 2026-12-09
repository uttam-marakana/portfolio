function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasStrings(value, fields) {
  return fields.every(
    (field) => typeof value[field] === "string" && value[field].trim(),
  );
}

function hasObjectArray(value, fields) {
  return (
    Array.isArray(value) &&
    value.every((item) => isObject(item) && hasStrings(item, fields))
  );
}

export function validateSiteContent(key, value) {
  if (key === "projects") {
    if (
      !Array.isArray(value) ||
      !value.every(
        (project) =>
          isObject(project) &&
          hasStrings(project, ["id", "tech", "title", "overview"]) &&
          ["shopify", "react"].includes(project.tech) &&
          Array.isArray(project.stack) &&
          (project.gallery === undefined ||
            hasObjectArray(project.gallery, ["image", "alt", "caption"])) &&
          ["services", "constraints", "process", "results", "highlights"].every(
            (field) =>
              project[field] === undefined ||
              (Array.isArray(project[field]) &&
                project[field].every((item) => typeof item === "string")),
          ) &&
          ["sector", "role", "timeline", "shortDescription", "problem", "solution", "impact", "preview", "github"].every(
            (field) =>
              project[field] === undefined ||
              typeof project[field] === "string",
          ) &&
          (project.image === undefined ||
            project.image === null ||
            typeof project.image === "string") &&
          (project.featured === undefined ||
            typeof project.featured === "boolean"),
      )
    ) {
      return "Projects need a unique id, supported technology, title, overview, stack, and valid gallery entries.";
    }

    const ids = value.map((project) => project.id);
    if (new Set(ids).size !== ids.length) {
      return "Every project must have a unique id.";
    }

    return "";
  }

  if (!isObject(value)) {
    return "This section must be a JSON object.";
  }

  if (key === "personal") {
    if (
      !hasStrings(value, [
        "name",
        "role",
        "location",
        "resumeUrl",
        "email",
        "phone",
        "summary",
      ]) ||
      !Array.isArray(value.skills) ||
      !hasObjectArray(value.experience, ["company", "role", "duration"]) ||
      value.experience.length === 0 ||
      !isObject(value.education) ||
      !hasStrings(value.education, ["institution", "degree", "result"]) ||
      !Array.isArray(value.currentLearning) ||
      !hasObjectArray(value.skillTracks, ["title"]) ||
      !value.skillTracks.every((track) => Array.isArray(track.items)) ||
      !hasObjectArray(value.focusAreas, ["title", "body"])
    ) {
      return "Profile content is missing required resume fields or has invalid lists.";
    }

    return "";
  }

  if (key === "home") {
    if (
      !isObject(value.hero) ||
      !hasStrings(value.hero, [
        "eyebrow",
        "title",
        "description",
        "primaryAction",
        "secondaryAction",
      ]) ||
      !hasObjectArray(value.metrics, ["value", "label"]) ||
      !isObject(value.selectedWork) ||
      !hasStrings(value.selectedWork, ["eyebrow", "title", "description"]) ||
      !isObject(value.capabilities) ||
      !hasStrings(value.capabilities, ["eyebrow", "title", "description"]) ||
      !hasObjectArray(value.capabilities.items, ["title", "body", "accent"]) ||
      !isObject(value.approach) ||
      !hasStrings(value.approach, ["eyebrow", "title", "description"]) ||
      !hasObjectArray(value.approach.steps, ["step", "title", "body"]) ||
      !isObject(value.contact) ||
      !hasStrings(value.contact, [
        "eyebrow",
        "title",
        "description",
        "primaryAction",
        "secondaryAction",
      ])
    ) {
      return "Homepage content is missing required copy or has invalid lists.";
    }

    return "";
  }

  if (key === "services") {
    if (
      !isObject(value.hero) ||
      !hasStrings(value.hero, [
        "title",
        "description",
        "primaryAction",
        "secondaryAction",
      ]) ||
      !hasObjectArray(value.metrics, ["value", "label"]) ||
      !hasObjectArray(value.tracks, ["title", "eyebrow", "body"]) ||
      !value.tracks.every((track) => Array.isArray(track.deliverables)) ||
      !isObject(value.workflow) ||
      !hasStrings(value.workflow, ["eyebrow", "title"]) ||
      !hasObjectArray(value.workflow.steps, ["step", "title", "body"]) ||
      !isObject(value.fit) ||
      !hasStrings(value.fit, [
        "eyebrow",
        "title",
        "calloutTitle",
        "calloutDescription",
        "calloutAction",
      ]) ||
      !Array.isArray(value.fit.signals)
    ) {
      return "Services content is missing required copy or has invalid lists.";
    }

    return "";
  }

  if (key === "site") {
    if (
      !hasStrings(value, [
        "name",
        "role",
        "brandLabel",
        "logoImage",
        "profileImage",
        "footerDescription",
      ]) ||
      !hasObjectArray(value.socialLinks, ["platform", "label", "href"]) ||
      !value.socialLinks.every((link) =>
        /^(https?:\/\/|mailto:|tel:)/i.test(link.href),
      )
    ) {
      return "Site settings need valid identity, image URLs, and social links.";
    }

    return "";
  }

  return "Unknown content section.";
}
