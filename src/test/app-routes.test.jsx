import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import App from "../App";
import { renderWithProviders } from "./test-utils";

vi.mock("../services/githubReadme", () => ({
  fetchReadme: vi.fn().mockResolvedValue("# Mock README"),
}));

vi.mock("../hooks/useGitHubStats", () => ({
  default: () => ({ stars: 0, forks: 0, loading: false, error: null }),
}));

function renderAppAt(route) {
  window.history.pushState({}, "", route);
  return renderWithProviders(<App />);
}

describe("app routes", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = "";
  });

  it("renders the home page", async () => {
    renderAppAt("/");

    expect(
      await screen.findByRole("link", {
        name: /explore selected work/i,
      }, { timeout: 10000 }),
    ).toBeInTheDocument();

    const selectedWorkHeading = screen.getByRole("heading", {
      name: /projects with stronger structure and cleaner delivery/i,
    });
    expect(selectedWorkHeading.closest("section")).not.toHaveClass("opacity-0");
  }, 15000);

  it("renders the projects page", async () => {
    renderAppAt("/projects");

    expect(
      await screen.findByText(/project library/i, {}, { timeout: 10000 }),
    ).toBeInTheDocument();
  });

  it("redirects legacy project URLs to the canonical project route", async () => {
    renderAppAt("/projects/details/dhatru-care");

    expect(
      await screen.findByRole(
        "heading",
        { name: /dhatru care platform/i },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/projects/dhatru-care/details");
  });

  it("renders the services page", async () => {
    renderAppAt("/services");

    expect(
      await screen.findByRole(
        "heading",
        {
          name: /frontend work that improves structure, clarity, and delivery quality\./i,
        },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
  });

  it("keeps the about page focused on the introduction and working principles", async () => {
    renderAppAt("/about");

    expect(
      await screen.findByRole(
        "heading",
        {
          name: /frontend delivery with more structure, less wasted motion\./i,
        },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /how i approach the work\./i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/professional timeline/i)).not.toBeInTheDocument();
  });

  it("renders the resume page", async () => {
    renderAppAt("/resume");

    expect(
      await screen.findByRole(
        "heading",
        {
          name: /frontend experience presented for faster hiring decisions\./i,
        },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
  });

  it("renders the 404 page for unknown routes", async () => {
    renderAppAt("/missing-route");

    expect(
      await screen.findByRole(
        "heading",
        { name: /page not found/i },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
  });
});
