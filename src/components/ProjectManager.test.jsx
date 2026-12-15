import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import projects from "../data/projectsData";
import ProjectManager from "./ProjectManager";

describe("ProjectManager", () => {
  it("creates and publishes a project using the case-study form", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn().mockResolvedValue(undefined);
    render(<ProjectManager onPublish={onPublish} projects={projects} />);

    await user.click(screen.getByRole("button", { name: "Add project" }));
    await user.type(screen.getByLabelText("Project title"), "New Case Study");
    await user.type(
      screen.getByLabelText("Overview"),
      "A complete project overview.",
    );
    await user.click(
      screen.getByRole("button", { name: "Save and publish project" }),
    );

    expect(onPublish).toHaveBeenCalledOnce();
    const publishedProjects = onPublish.mock.calls[0][0];
    expect(publishedProjects.at(-1)).toMatchObject({
      id: "new-case-study",
      title: "New Case Study",
      overview: "A complete project overview.",
      tech: "shopify",
      gallery: [],
    });
  });

  it("rejects incomplete gallery image details before publishing", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn().mockResolvedValue(undefined);
    render(<ProjectManager onPublish={onPublish} projects={projects} />);

    await user.click(screen.getByRole("button", { name: "Add project" }));
    await user.type(screen.getByLabelText("Project title"), "Gallery Project");
    await user.type(
      screen.getByLabelText("Overview"),
      "A project with a gallery.",
    );
    await user.click(
      screen.getByRole("button", { name: "Add gallery image" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Save and publish project" }),
    );

    expect(screen.getByLabelText("Image URL")).toBeInvalid();
    expect(onPublish).not.toHaveBeenCalled();
  });

  it("navigates to dedicated routes from project cards in list mode", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <ProjectManager
        mode="list"
        onNavigate={onNavigate}
        onPublish={vi.fn()}
        projects={projects}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Add project" }));
    expect(onNavigate).toHaveBeenCalledWith("/admin/projects/new");

    await user.click(
      screen.getByRole("button", { name: `Edit ${projects[0].title}` }),
    );
    expect(onNavigate).toHaveBeenCalledWith(
      `/admin/projects/${projects[0].id}/edit`,
    );
  });

  it("supports hyphenated slugs, multiline stack items, and null hero images when editing", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn().mockResolvedValue(undefined);
    const projectWithNullImage = {
      ...projects[0],
      id: "null-image-project",
      title: "Null Image Project",
      image: null,
    };

    const { rerender } = render(
      <ProjectManager
        mode="new"
        onNavigate={vi.fn()}
        onPublish={onPublish}
        projects={[projectWithNullImage]}
      />,
    );

    await user.type(screen.getByLabelText("Project title"), "Custom App");
    const slugInput = screen.getByLabelText("Project URL slug");
    await user.clear(slugInput);
    await user.type(slugInput, "my-custom-app");
    await user.type(
      screen.getByLabelText("Technology stack (one item per line)"),
      "React{enter}Tailwind CSS",
    );
    await user.type(
      screen.getByLabelText("Overview"),
      "Overview for custom app.",
    );
    await user.click(
      screen.getByRole("button", { name: "Save and publish project" }),
    );

    expect(onPublish).toHaveBeenCalledOnce();
    expect(onPublish.mock.calls[0][0].at(-1)).toMatchObject({
      id: "my-custom-app",
      stack: ["React", "Tailwind CSS"],
      image: null,
    });

    onPublish.mockClear();
    rerender(
      <ProjectManager
        mode="edit"
        onNavigate={vi.fn()}
        onPublish={onPublish}
        projectId="null-image-project"
        projects={[projectWithNullImage]}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Save and publish project" }),
    );
    expect(onPublish).toHaveBeenCalledOnce();
    expect(onPublish.mock.calls[0][0][0]).toMatchObject({
      id: "null-image-project",
      image: null,
    });
  });
});
