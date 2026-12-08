import { Link } from "react-router-dom";
import BackButton from "../components/BackButton";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

const principles = [
  {
    title: "Structure before decoration",
    body: "I prefer clearer hierarchy, reusable layout systems, and practical content framing before visual polish starts.",
  },
  {
    title: "Delivery under real constraints",
    body: "The work is designed to survive client revisions, missing content, responsive breakpoints, and implementation pressure.",
  },
  {
    title: "Premium through restraint",
    body: "The goal is not more effects. It is a stronger visual direction with fewer weak decisions in the interface.",
  },
];

export default function About() {
  const { content } = useSiteContent();
  const { personal, site } = content;

  usePageSeo({
    title: "About Uttam Marakana",
    description:
      "Learn about Uttam Marakana's approach to Shopify development, React frontend engineering, and building clear, performance-focused interfaces.",
    path: "/about",
    image: site.profileImage,
    keywords: [
      "about Uttam Marakana",
      "Shopify experience",
      "React developer experience",
      "frontend engineer portfolio",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      mainEntity: {
        "@type": "Person",
        name: personal.name,
        description: personal.summary,
        url: getAbsoluteUrl("/about"),
      },
    },
  });

  return (
    <section className="pt-6 pb-8">
      <div className="page-shell space-y-8">
        <BackButton fallback="/" />

        <div className="premium-panel overflow-hidden px-6 py-8 md:px-10 md:py-10">
          <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr] xl:items-center">
            <div className="premium-panel mx-auto w-full max-w-md p-4 md:p-5 xl:max-w-none">
              <img
                src={site.profileImage}
                alt={`${site.name} portrait`}
                width="320"
                height="400"
                className="aspect-4/5 w-full rounded-3xl object-cover"
              />
            </div>

            <div>
              <span className="eyebrow">About the work</span>
              <h1 className="section-title mt-5">
                Frontend delivery with more structure, less wasted motion.
              </h1>
              <p className="section-copy mt-5">
                {personal.summary} My focus is usually where a product already
                exists, but the interface needs better hierarchy, a cleaner
                system, or stronger implementation quality to feel more
                deliberate.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/resume"
                  className="premium-button premium-button--solid"
                >
                  Open Resume
                </Link>
                <a
                  href={personal.resumeUrl}
                  download
                  className="premium-button premium-button--ghost"
                >
                  Download PDF
                </a>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="metric-card">
                  <p className="metric-value">{personal.experience.length}</p>
                  <p className="metric-label mt-3">Professional roles</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">{personal.skills.length}+</p>
                  <p className="metric-label mt-3">Core capabilities</p>
                </div>
                <div className="metric-card">
                  <p className="metric-value">Hybrid</p>
                  <p className="metric-label mt-3">Shopify + React delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="premium-panel px-6 py-8 md:px-10">
          <span className="eyebrow">Working principles</span>
          <h2 className="section-title mt-5">How I approach the work.</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {principles.map((item) => (
              <article
                key={item.title}
                className="rounded-3xl border border-(--line-soft) bg-white/6 p-5"
              >
                <h3 className="font-(--font-display) text-2xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-(--text-2)">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
