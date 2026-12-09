import { describe, expect, it } from "vitest";
import { defaultSiteContent } from "../data/siteContent";
import { validateSiteContent } from "./siteContentValidation";

describe("validateSiteContent", () => {
  it("accepts every default content section", () => {
    Object.entries(defaultSiteContent).forEach(([key, value]) => {
      expect(validateSiteContent(key, value)).toBe("");
    });
  });

  it("rejects duplicate project ids", () => {
    const projects = [
      { ...defaultSiteContent.projects[0] },
      { ...defaultSiteContent.projects[0], title: "Duplicate" },
    ];

    expect(validateSiteContent("projects", projects)).toMatch(/unique id/i);
  });

  it("rejects gallery items without image descriptions", () => {
    const projects = [
      {
        ...defaultSiteContent.projects[0],
        gallery: [{ image: "/gallery.webp", alt: "", caption: "Screenshot" }],
      },
    ];

    expect(validateSiteContent("projects", projects)).toMatch(/gallery entries/i);
  });

  it("rejects unsafe social link protocols", () => {
    const site = {
      ...defaultSiteContent.site,
      socialLinks: [
        { platform: "custom", label: "Unsafe", href: "javascript:alert(1)" },
      ],
    };

    expect(validateSiteContent("site", site)).toMatch(/social links/i);
  });
});
