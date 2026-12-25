import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import { Container } from "../components/ui";
import usePageSeo from "../hooks/usePageSeo";

export default function NotFound() {
  usePageSeo({
    title: "Page Not Found",
    description: "The requested page could not be found.",
    path: "/404",
    noIndex: true,
  });

  return (
    <PageTransition>
      <section className="py-12 md:py-20">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-10 flex min-h-[55vh] flex-col items-start justify-center border-t border-(--line-soft) py-12">
            <span className="eyebrow">404</span>
            <h1 className="display-title mt-4">Page not found</h1>
            <p className="section-copy mt-5">
              The route is missing, outdated, or no longer part of the current
              portfolio.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/" className="premium-button premium-button--solid">
                Back to home
              </Link>
              <Link
                to="/projects"
                className="premium-button premium-button--ghost"
              >
                Browse projects
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
