import logoImage from "../assets/logo.webp";
import profileImage from "../assets/profile.png";
import personal from "./personal";
import projects from "./projectsData";

export const defaultSiteContent = {
  projects,
  personal,
  home: {
    hero: {
      eyebrow: "Available for freelance and product work",
      title: "Interfaces that feel sharper, faster, and more deliberate.",
      description:
        "I work across Shopify storefronts and React products where cleaner structure, stronger hierarchy, and practical delivery matter more than visual noise.",
      primaryAction: "Explore Selected Work",
      secondaryAction: "Start a Conversation",
    },
    metrics: [
      { value: "3+", label: "Years in product-facing frontend work" },
      { value: "2 Tracks", label: "Shopify systems and React applications" },
      { value: "Fast", label: "Performance-aware delivery from first pass" },
    ],
    selectedWork: {
      eyebrow: "Selected work",
      title: "Projects with stronger structure and cleaner delivery",
      description:
        "A compact selection of frontend and storefront work that reflects how I approach hierarchy, scale, and implementation detail.",
    },
    capabilities: {
      eyebrow: "Core capabilities",
      title: "The work is visual, but the value is structural.",
      description:
        "Premium UI is not about adding more gradients. It comes from better hierarchy, cleaner content flow, and sharper execution under real constraints.",
      items: [
        {
          title: "Storefront Systems",
          body: "Section architecture, responsive merchandising layouts, and Shopify theme work tuned for cleaner buying journeys.",
          accent: "Shopify / CRO",
        },
        {
          title: "Frontend Delivery",
          body: "React interfaces with structured components, better state flow, and practical API integration that stays maintainable.",
          accent: "React / UI",
        },
        {
          title: "Performance Discipline",
          body: "Asset control, responsive behavior, and implementation decisions that reduce friction before optimization becomes a rescue task.",
          accent: "Perf / QA",
        },
      ],
    },
    approach: {
      eyebrow: "Approach",
      title: "A workflow built to reduce waste before polish begins.",
      description:
        "I prefer clear system thinking up front so design, build quality, and performance do not fight each other later.",
      steps: [
        {
          step: "01",
          title: "Frame the problem",
          body: "Clarify the page goal, user friction, and what the interface must actually improve.",
        },
        {
          step: "02",
          title: "Structure the system",
          body: "Create clear layout hierarchy, reusable sections, and a cleaner content model before styling.",
        },
        {
          step: "03",
          title: "Ship with pressure",
          body: "Build responsive, reliable UI that works under real content and edge-case constraints.",
        },
        {
          step: "04",
          title: "Tighten the details",
          body: "Review motion, polish, and performance so the final product feels intentional instead of merely complete.",
        },
      ],
    },
    contact: {
      eyebrow: "Open for new work",
      title:
        "If the product needs sharper UI and cleaner frontend delivery, let’s talk.",
      description:
        "I can help with Shopify storefront improvements, React interfaces, or a practical pass over frontend quality where the current system feels heavy or inconsistent.",
      primaryAction: "Book the conversation",
      secondaryAction: "Review project work",
    },
  },
  services: {
    hero: {
      title:
        "Frontend work that improves structure, clarity, and delivery quality.",
      description:
        "I work on Shopify storefronts and React applications where the interface needs to feel cleaner, more premium, and more reliable across desktop, tablet, and mobile screens.",
      primaryAction: "Start a Project",
      secondaryAction: "Review Case Studies",
    },
    metrics: [
      { value: "Shopify", label: "Storefront and merchandising work" },
      { value: "React", label: "Dashboards, apps, and admin interfaces" },
      { value: "Refine", label: "Fix weak hierarchy and inconsistent UI" },
      { value: "Responsive", label: "Tighten behavior across real breakpoints" },
    ],
    tracks: [
      {
        title: "Shopify Storefront Work",
        eyebrow: "Shopify",
        body: "Theme customization, section architecture, collection flow cleanup, product template refinement, and premium storefront polish without unnecessary complexity.",
        deliverables: [
          "Theme customization and section work",
          "Collection and product page improvements",
          "Responsive storefront cleanup",
          "Conversion-aware UX refinement",
        ],
      },
      {
        title: "React Frontend Builds",
        eyebrow: "React",
        body: "Dashboard interfaces, admin panels, service-platform frontends, and structured component systems built to stay maintainable as the product grows.",
        deliverables: [
          "Dashboard and admin panel implementation",
          "Routing, state, and reusable component structure",
          "API-backed frontend integration",
          "Responsive interface delivery across breakpoints",
        ],
      },
      {
        title: "UI Cleanup and Refactors",
        eyebrow: "Refinement",
        body: "When a product already exists but feels messy, I focus on hierarchy, spacing, structure, and interaction cleanup so the frontend becomes easier to trust and easier to extend.",
        deliverables: [
          "Layout and hierarchy corrections",
          "Component cleanup and consolidation",
          "Design consistency improvements",
          "Frontend quality pass on existing pages",
        ],
      },
    ],
    workflow: {
      eyebrow: "How I work",
      title: "A practical process built around delivery, not noise.",
      steps: [
        {
          step: "01",
          title: "Audit the current surface",
          body: "Review the existing pages, constraints, pain points, and where the interface is losing clarity or momentum.",
        },
        {
          step: "02",
          title: "Define the practical scope",
          body: "Separate real product needs from decorative requests so the build stays useful and realistic.",
        },
        {
          step: "03",
          title: "Implement and tighten",
          body: "Ship the frontend work with cleaner structure, responsive behavior, and fewer weak UI decisions.",
        },
        {
          step: "04",
          title: "Polish for production",
          body: "Finish with QA, responsive cleanup, and detail-level refinement so the result feels intentional on real screens.",
        },
      ],
    },
    fit: {
      eyebrow: "Best fit",
      title: "Projects where this work tends to create the most value.",
      signals: [
        "Shopify stores that need stronger hierarchy and a more premium customer journey",
        "React apps that need cleaner architecture, clearer UI, or admin/dashboard delivery",
        "Existing frontends that feel inconsistent, crowded, or weak across responsive breakpoints",
        "Teams that want practical implementation quality instead of purely decorative redesign work",
      ],
      calloutTitle: "Need a cleaner frontend pass?",
      calloutDescription:
        "If the current product already exists but feels inconsistent, crowded, or unreliable across breakpoints, that is usually the best place for me to help.",
      calloutAction: "Send the brief",
    },
  },
  site: {
    name: personal.name,
    role: "Shopify & React Developer",
    brandLabel: "Shopify x React",
    logoImage,
    profileImage,
    footerDescription:
      "Conversion-aware ecommerce builds, frontend systems with better structure, and interfaces that feel sharp under pressure.",
    socialLinks: [
      { platform: "github", label: "GitHub", href: "https://github.com/uttam-marakana" },
      {
        platform: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/uttam-marakana-b65938244",
      },
      { platform: "email", label: "Email", href: `mailto:${personal.email}` },
      {
        platform: "whatsapp",
        label: "WhatsApp",
        href: `https://wa.me/${personal.phone.replace("+", "")}`,
      },
    ],
  },
};

export const editableContentKeys = [
  "projects",
  "personal",
  "home",
  "services",
  "site",
];
