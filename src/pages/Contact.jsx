import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import PageTransition from "../components/PageTransition";
import BackButton from "../components/BackButton";
import {
  Container,
  Magnetic,
  MaskReveal,
  Reveal,
  Section,
  SectionHeading,
} from "../components/ui";
import { db, isFirebaseConfigured } from "../services/firebase";
import usePageSeo from "../hooks/usePageSeo";
import { getAbsoluteUrl } from "../lib/site";
import { useSiteContent } from "../context/siteContent-context";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const serviceOptions = ["Shopify", "React", "CRO", "General"];
const engagementNotes = [
  "Storefront redesigns and Shopify theme customization",
  "React interface implementation and component refactors",
  "Performance cleanup on existing frontend systems",
];

const nextSteps = [
  {
    step: "01",
    title: "Brief Review",
    body: "I review your current site, repository, or project goals within 24–48 hours.",
  },
  {
    step: "02",
    title: "Scope & Timeline",
    body: "We align on practical deliverables, milestones, and technical constraints.",
  },
  {
    step: "03",
    title: "Focused Execution",
    body: "Implementation begins with regular progress checkpoints and responsive QA.",
  },
];

const initialFormData = {
  name: "",
  email: "",
  projectType: "",
  budget: "",
  message: "",
  website: "",
};

export default function Contact() {
  const { content } = useSiteContent();
  const { personal } = content;

  usePageSeo({
    title: "Contact Uttam Marakana",
    description:
      "Contact Uttam Marakana for Shopify development, React frontend work, ecommerce optimization, and freelance collaboration.",
    path: "/contact",
    image: "/portfolio.webp",
    keywords: [
      "contact Uttam Marakana",
      "hire Shopify developer",
      "hire React developer",
      "freelance frontend developer",
      "Shopify storefront consultation",
      "Shopify app configuration",
      "Shopify theme rebuild",
      "Shopify product and collection migration",
    ],
    schema: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      url: getAbsoluteUrl("/contact"),
      name: "Contact Uttam Marakana",
    },
  });

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [detectedService, setDetectedService] = useState(null);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 3500);
  };

  const detectService = (text) => {
    const normalizedText = text.toLowerCase();
    if (normalizedText.includes("shopify")) return "Shopify";
    if (normalizedText.includes("react")) return "React";
    if (
      normalizedText.includes("cro") ||
      normalizedText.includes("conversion")
    ) {
      return "CRO";
    }
    return "General";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setLoading(true);

    const cleanedData = {
      name: formData.name.trim(),
      email: formData.email.toLowerCase().trim(),
      projectType: formData.projectType.trim(),
      budget: formData.budget.trim(),
      message: formData.message.trim(),
      website: formData.website.trim(),
    };

    if (!cleanedData.name || !cleanedData.email || !cleanedData.message) {
      showToast("Please fill all required fields", "error");
      setLoading(false);
      return;
    }

    if (cleanedData.website) {
      showToast("Unable to submit the form.", "error");
      setLoading(false);
      return;
    }

    if (!EMAIL_PATTERN.test(cleanedData.email)) {
      showToast("Please enter a valid email address", "error");
      setLoading(false);
      return;
    }

    if (cleanedData.message.length < 20) {
      showToast("Please add a bit more project detail", "error");
      setLoading(false);
      return;
    }

    if (!isFirebaseConfigured || !db) {
      showToast("Contact form is not configured right now.", "error");
      setLoading(false);
      return;
    }

    const service =
      cleanedData.projectType || detectService(cleanedData.message);
    const formattedMessage = cleanedData.budget
      ? `${cleanedData.message}\n\nBudget range: ${cleanedData.budget}`.slice(
          0,
          2000,
        )
      : cleanedData.message;

    try {
      await addDoc(collection(db, "contacts"), {
        name: cleanedData.name,
        email: cleanedData.email,
        projectType: cleanedData.projectType,
        message: formattedMessage,
        service,
        status: "new",
        source: "portfolio",
        createdAt: serverTimestamp(),
      });

      setDetectedService(service);
      showToast("Message sent successfully!", "success");
      setFormData(initialFormData);
    } catch (error) {
      console.error("Firestore Error:", error);
      showToast("Error sending message. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <section className="pt-5 pb-8 md:pt-7 md:pb-10">
        <Container>
          <BackButton fallback="/" />

          <div className="mt-5 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-8">
              <div>
                <Reveal y={10}>
                  <span className="eyebrow">Contact</span>
                </Reveal>
                <MaskReveal delay={0.05}>
                  <h1 className="display-title mt-3 text-[clamp(2.1rem,4vw+0.5rem,3.5rem)]">
                    Let’s discuss your storefront or React build.
                  </h1>
                </MaskReveal>
                <Reveal delay={0.12} y={14}>
                  <p className="section-copy mt-4">
                    I take on Shopify development, React frontend builds, and
                    technical UI improvements for store owners, agencies, and
                    product teams.
                  </p>
                </Reveal>
              </div>

              <div className="grid gap-5 border-t border-(--line-soft) pt-5 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <p className="metric-label">Direct email</p>
                  <a
                    href={`mailto:${personal.email}`}
                    className="mt-1.5 block text-lg font-medium text-(--text-1) hover:text-(--brand-1)"
                  >
                    {personal.email}
                  </a>
                </div>
                <div>
                  <p className="metric-label">Location & availability</p>
                  <p className="mt-1.5 text-sm text-(--text-1)">
                    {personal.location} · Available for freelance & full-time
                    roles
                  </p>
                </div>
              </div>

              <div className="border-t border-(--line-soft) pt-5">
                <p className="metric-label">Typical engagements</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-(--text-2)">
                  {engagementNotes.map((note) => (
                    <li key={note} className="flex gap-2.5">
                      <span className="text-(--brand-1)">—</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>

                {!isFirebaseConfigured && (
                  <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
                    The contact form is disabled until Firebase environment
                    values are configured.
                  </div>
                )}

                {detectedService && (
                  <div className="mt-5 rounded-xl border border-(--line-soft) bg-(--surface-1) p-4 text-sm text-(--text-2)">
                    Request categorized as{" "}
                    <strong className="text-(--text-1)">
                      {detectedService}
                    </strong>
                    .
                  </div>
                )}
              </div>
            </div>

            <Reveal delay={0.08} y={16}>
              <div className="rounded-2xl border border-(--line-soft) bg-(--surface-2) p-6 md:p-8">
                <span className="eyebrow">Project brief</span>
                <h2 className="section-title mt-3">Send the details</h2>
                <p className="mt-2.5 text-sm leading-6 text-(--text-2)">
                  Share your current site or app, what needs to improve, and your
                  target timeline.
                </p>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                        Your name
                      </span>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                        Email
                      </span>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                      />
                    </label>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                        Project type
                      </span>
                      <select
                        name="projectType"
                        value={formData.projectType}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                      >
                        <option value="">Select track (optional)</option>
                        {serviceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                        Budget (optional)
                      </span>
                      <input
                        type="text"
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        placeholder="e.g. $500–$1,500 or Hourly"
                        className="w-full rounded-xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                      />
                    </label>
                  </div>

                  {/* Honeypot */}
                  <div className="hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-(--text-2)">
                      Project details
                    </span>
                    <textarea
                      name="message"
                      required
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe the project, current challenges, and timeline (minimum 20 characters)..."
                      className="w-full rounded-xl border border-(--line-soft) bg-(--surface-0) px-4 py-2.5 text-sm text-(--text-1) outline-none focus:border-(--brand-1)"
                    />
                  </label>

                  {toast.show && (
                    <div
                      role="status"
                      className={`rounded-xl border px-4 py-3 text-sm ${
                        toast.type === "error"
                          ? "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300"
                          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {toast.message}
                    </div>
                  )}

                  <Magnetic>
                    <button
                      type="submit"
                      disabled={loading}
                      className="premium-button premium-button--solid w-full sm:w-auto disabled:opacity-60"
                    >
                      {loading ? "Sending..." : "Send message"}
                    </button>
                  </Magnetic>
                </form>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* New Response Process Section */}
      <Section borderTop surface="muted">
        <Container>
          <SectionHeading
            eyebrow="Response process"
            title="What happens after you send a message."
          />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {nextSteps.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.06} y={14}>
                <div className="border-t border-(--line-soft) pt-4">
                  <span className="font-(--font-display) text-xl text-(--brand-1)">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-semibold text-(--text-1)">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-(--text-2)">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
