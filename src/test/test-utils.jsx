import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ThemeProvider from "../context/ThemeContext.jsx";
import { SearchProvider } from "../context/SearchContext.jsx";
import { SiteContentProvider } from "../context/SiteContentContext.jsx";

export function renderWithProviders(ui) {
  return render(
    <ThemeProvider>
      <SearchProvider>
        <SiteContentProvider>{ui}</SiteContentProvider>
      </SearchProvider>
    </ThemeProvider>,
  );
}

export function renderWithProvidersAndRouter(ui, { route = "/" } = {}) {
  window.history.pushState({}, "", route);

  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <SearchProvider>
          <SiteContentProvider>{ui}</SiteContentProvider>
        </SearchProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}
