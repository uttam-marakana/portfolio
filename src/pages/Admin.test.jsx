import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import Admin from "./Admin";
import { renderWithProvidersAndRouter } from "../test/test-utils";

vi.mock("../services/supabase", () => ({
  getSupabaseClient: vi.fn(),
  isSupabaseConfigured: false,
}));

describe("Admin page", () => {
  it("explains the required Supabase setup when configuration is missing", async () => {
    renderWithProvidersAndRouter(<Admin />, { route: "/admin" });

    expect(
      await screen.findByRole("heading", {
        name: /connect supabase to continue/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/VITE_SUPABASE_URL/)).toBeInTheDocument();
  });
});
