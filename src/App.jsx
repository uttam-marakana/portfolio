import { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  useParams,
} from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import ScrollToTop from "./components/ScrollToTop";
import { SiteContentProvider } from "./context/SiteContentContext";
import { getProjectDetailsPath } from "./lib/site";

const Navbar = lazy(() => import("./components/Navbar"));
const Footer = lazy(() => import("./components/Footer"));

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Services = lazy(() => import("./pages/Services"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectDetails = lazy(() => import("./pages/ProjectDetails"));
const TechProjects = lazy(() => import("./pages/TechProjects"));
const Resume = lazy(() => import("./pages/Resume"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

/* ---------- Loading Screen ---------- */

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-(--brand-2) border-t-transparent animate-spin"></div>
    </div>
  );
}

function LegacyProjectDetailsRedirect() {
  const { id } = useParams();

  return (
    <Navigate
      to={id ? getProjectDetailsPath(id) : "/projects"}
      replace
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteContentProvider>
        <ScrollToTop />
        <div
          className="
            app-shell
            min-h-screen
            flex flex-col
            bg-(--surface-0)
            text-(--text-1)
            transition-colors duration-300
          "
        >
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>

          <main className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="/projects" element={<Projects />} />
                <Route
                  path="/projects/details/:id"
                  element={<LegacyProjectDetailsRedirect />}
                />
                <Route
                  path="/projects/:id/details"
                  element={<ProjectDetails />}
                />
                <Route path="/projects/:tech" element={<TechProjects />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/*" element={<Admin />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>

          <Suspense fallback={null}>
            <Footer />
          </Suspense>

          <Analytics />
        </div>
      </SiteContentProvider>
    </BrowserRouter>
  );
}
