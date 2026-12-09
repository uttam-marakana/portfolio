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
});
