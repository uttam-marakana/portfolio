import { useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import usePageSeo from "../hooks/usePageSeo";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "../services/supabase";
import { useSiteContent } from "../context/siteContent-context";
import { validateSiteContent } from "../lib/siteContentValidation";
import ProjectManager from "../components/ProjectManager";
import { motion } from "framer-motion";

const sectionLabels = {
  projects: "Projects",
  personal: "Resume & profile",
  home: "Homepage",
  services: "Services",
  site: "Site identity, links & images",
};
const emptyProjects = [];

function AdminMarketPanel({ projectAnalytics }) {
  const points = "0,74 38,68 76,71 114,48 152,55 190,31 228,39 266,19 304,28 342,12";
  return (
    <section className="premium-panel overflow-hidden p-5 md:p-8" aria-labelledby="admin-screener-heading">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><span className="eyebrow">Live workspace</span><h2 id="admin-screener-heading" className="section-title mt-4">Content screener</h2></div>
        <span className="rounded-full border border-(--line-soft) px-3 py-1 text-xs text-(--text-2)">Portfolio health · {projectAnalytics.total} records</span>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-3xl border border-(--line-soft) bg-white/4 p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-(--text-2)"><span>Project coverage</span><span className="text-(--brand-2)">+12.8% this cycle</span></div>
          <svg className="h-44 w-full" viewBox="0 0 342 90" preserveAspectRatio="none" role="img" aria-label="Animated project coverage trend">
            <defs><linearGradient id="admin-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--brand-1)" stopOpacity=".28"/><stop offset="1" stopColor="var(--brand-1)" stopOpacity="0"/></linearGradient></defs>
            <path d={`${points} 342,90 0,90`} fill="url(#admin-chart-fill)" />
            <motion.polyline points={points} fill="none" stroke="var(--brand-1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: "easeOut" }} />
          </svg>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {[['Featured signal', projectAnalytics.featured, 'Priority'], ['Gallery depth', projectAnalytics.galleryImages, 'Screens'], ['Missing hero', projectAnalytics.missingHero, projectAnalytics.missingHero ? 'Review' : 'Clear']].map(([label, value, status]) => (
            <motion.div key={label} className="rounded-2xl border border-(--line-soft) p-4" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .35 }}>
              <div className="flex items-center justify-between gap-3 text-xs text-(--text-2)"><span>{label}</span><span>{status}</span></div><p className="mt-2 text-2xl font-semibold">{value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AdminReport({ projectAnalytics }) {
  const rows = [
    ["Shopify catalogue", projectAnalytics.shopifyCount, "--brand-1"],
    ["React applications", projectAnalytics.reactCount, "--brand-2"],
    ["Featured coverage", projectAnalytics.featured, "--brand-1"],
    ["Gallery coverage", projectAnalytics.galleryImages, "--brand-2"],
  ];
  const max = Math.max(...rows.map(([, value]) => value), 1);
  return (
    <section className="premium-panel p-5 md:p-8" aria-labelledby="admin-report-heading">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><span className="eyebrow">Editorial report</span><h2 id="admin-report-heading" className="section-title mt-4">Portfolio mix</h2></div><span className="text-sm text-(--text-2)">Updated from published content</span></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {rows.map(([label, value, color]) => <div key={label} className="rounded-2xl border border-(--line-soft) p-4"><div className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="tabular-nums text-(--text-2)">{value}</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ backgroundColor: `var(${color})` }} initial={{ width: 0 }} animate={{ width: `${Math.max((value / max) * 100, value ? 8 : 0)}%` }} transition={{ duration: .7 }} /></div></div>)}
      </div>
    </section>
  );
}

function AdminNotice({ children, error = false }) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-2xl border px-4 py-3 text-sm ${
        error
          ? "border-red-400/40 bg-red-400/10 text-red-100"
          : "border-(--line-soft) bg-white/6 text-(--text-2)"
      }`}
    >
      {children}
    </p>
  );
}

function AdminShell({ children, authenticated = false, onSignOut, subtitle }) {
  return (
    <div className="app-shell flex min-h-screen min-h-dvh flex-col bg-(--surface-0) text-(--text-1) transition-colors duration-300">
      <header className="sticky top-0 z-30 border-b border-(--line-soft) bg-(--surface-0)/90 backdrop-blur-md">
        <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-3 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-(--line-soft) bg-white/6 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-(--text-1)"
              to="/admin/projects"
            >
              <span className="h-2 w-2 rounded-full bg-(--brand-1)" />
              <span>Admin</span>
            </Link>
            {subtitle && (
              <span className="hidden truncate text-xs text-(--text-2) sm:inline">
                {subtitle}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              className="inline-flex min-h-9 items-center justify-center rounded-full border border-(--line-soft) bg-white/4 px-3.5 py-1.5 text-xs font-medium text-(--text-1) hover:border-(--brand-1)"
              href="/"
              rel="noreferrer"
              target="_blank"
            >
              View site ↗
            </a>
            {authenticated && onSignOut && (
              <button
                className="inline-flex min-h-9 items-center justify-center rounded-full border border-(--line-soft) bg-white/6 px-3.5 py-1.5 text-xs font-medium text-(--text-1) hover:border-(--brand-1)"
                onClick={onSignOut}
                type="button"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 py-6 sm:py-8">
        <div className="page-shell min-w-0">{children}</div>
      </main>

      <footer className="border-t border-(--line-soft) py-4 text-center text-xs text-(--text-2)">
        <div className="page-shell">Portfolio Administration Console</div>
      </footer>
    </div>
  );
}

function ProtectedAdminRoute({ isAllowed, redirectTo = "/admin/login" }) {
  const location = useLocation();

  if (!isAllowed) {
    return <Navigate replace state={{ from: location }} to={redirectTo} />;
  }

  return <Outlet />;
}

function EditProjectRoute({ projects, onPublish, onUploadImage, onNavigate }) {
  const { id } = useParams();
  return (
    <ProjectManager
      mode="edit"
      onNavigate={onNavigate}
      onPublish={onPublish}
      onUploadImage={onUploadImage}
      projectId={id ?? ""}
      projects={projects}
    />
  );
}

export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();

  usePageSeo({
    title: "Portfolio Admin",
    description: "Private portfolio content administration.",
    path: location.pathname || "/admin",
    noIndex: true,
  });

  const {
    content,
    loading: contentLoading,
    loadError,
    remoteKeys,
    publishContent,
    defaultContentKeys,
  } = useSiteContent();
  const projects = content.projects ?? emptyProjects;
  const [session, setSession] = useState(null);
  const [adminClient, setAdminClient] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [draft, setDraft] = useState("");
  const [authError, setAuthError] = useState("");
  const [contentError, setContentError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");

  const activeSectionKey = useMemo(() => {
    const segment = location.pathname.replace(/^\/admin\/?/, "").split("/")[0];
    return defaultContentKeys.includes(segment) ? segment : "projects";
  }, [defaultContentKeys, location.pathname]);

  const isDashboard = location.pathname === "/admin" || location.pathname === "/admin/dashboard";
  const isProjectArea = location.pathname.startsWith("/admin/projects");

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    let subscription;

    const initializeAuth = async () => {
      const client = await getSupabaseClient();
      if (!client || !active) return;

      setAdminClient(client);
      const { data } = client.auth.onAuthStateChange(
        (_event, nextSession) => {
          if (active) {
            setSession(nextSession);
            setAuthReady(true);
            setIsAdmin(null);
            setAuthError("");
          }
        },
      );
      subscription = data.subscription;

      const { data: sessionData, error } = await client.auth.getSession();
      if (!active) return;
      if (error) {
        setAuthError(error.message);
      } else {
        setSession(sessionData.session);
      }
      setAuthReady(true);
    };

    initializeAuth().catch((error) => {
      if (!active) return;
      console.error("Unable to initialize the admin session:", error);
      setAuthError(error.message);
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!adminClient || !session) {
      setIsAdmin(false);
      return undefined;
    }

    let active = true;
    setIsAdmin(null);

    const checkAdmin = async () => {
      const { data, error } = await adminClient
        .from("portfolio_admins")
        .select("user_id")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!active) return;
      if (error) {
        console.error("Unable to verify admin access:", error);
        setAuthError(error.message);
        setIsAdmin(false);
        return;
      }

      setIsAdmin(Boolean(data));
    };

    checkAdmin().catch((error) => {
      if (!active) return;
      console.error("Unable to verify admin access:", error);
      setAuthError(error.message);
      setIsAdmin(false);
    });

    return () => {
      active = false;
    };
  }, [adminClient, session]);

  useEffect(() => {
    setDraft(JSON.stringify(content[activeSectionKey], null, 2));
    setContentError("");
    setNotice("");
  }, [content, activeSectionKey]);

  const savedSectionCount = useMemo(
    () => remoteKeys.filter((key) => defaultContentKeys.includes(key)).length,
    [defaultContentKeys, remoteKeys],
  );
  const projectAnalytics = useMemo(() => {
    const shopifyCount = projects.filter(
      (project) => project.tech === "shopify",
    ).length;
    const reactCount = projects.filter(
      (project) => project.tech === "react",
    ).length;

    return {
      total: projects.length,
      featured: projects.filter((project) => project.featured).length,
      galleryImages: projects.reduce(
        (total, project) => total + (project.gallery?.length ?? 0),
        0,
      ),
      missingHero: projects.filter((project) => !project.image).length,
      shopifyCount,
      reactCount,
    };
  }, [projects]);

  const requireAdminClient = () => {
    setAuthError("");

    if (!adminClient) {
      setAuthError("The Supabase client is not available.");
      return false;
    }

    return true;
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    if (!requireAdminClient()) return;

    try {
      const { data, error } = await adminClient.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      setSession(data.session);
      setPassword("");
    } catch (error) {
      console.error("Unable to sign into the admin panel:", error);
      setAuthError(error.message);
    }
  };

  const handleSignOut = async () => {
    if (!requireAdminClient()) return;

    try {
      const { error } = await adminClient.auth.signOut();
      if (error) {
        setAuthError(error.message);
        return;
      }
      setSession(null);
      setIsAdmin(false);
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Unable to sign out of the admin panel:", error);
      setAuthError(error.message);
    }
  };

  const handlePublish = async () => {
    setContentError("");
    setNotice("");

    let parsed;
    try {
      parsed = JSON.parse(draft);
    } catch (error) {
      setContentError(`Invalid JSON: ${error.message}`);
      return;
    }

    const validationError = validateSiteContent(activeSectionKey, parsed);
    if (validationError) {
      setContentError(validationError);
      return;
    }

    setSaving(true);
    try {
      await publishContent({ [activeSectionKey]: parsed });
      setNotice(`${sectionLabels[activeSectionKey]} saved and published.`);
    } catch (error) {
      console.error("Unable to publish portfolio content:", error);
      setContentError(`Publish failed: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const uploadProjectImage = async (file) => {
    if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) {
      throw new Error("Choose an image no larger than 15 MB.");
    }

    if (!adminClient) {
      throw new Error("The Supabase client is not available.");
    }

    setUploading(true);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `projects/${Date.now()}-${safeName}`;

    try {
      const { error } = await adminClient.storage
        .from("portfolio-media")
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      const { data } = adminClient.storage
        .from("portfolio-media")
        .getPublicUrl(path);
      return data.publicUrl;
    } finally {
      setUploading(false);
    }
  };

  const handleMediaUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (
      !(file.type.startsWith("image/") || file.type === "application/pdf") ||
      file.size > 15 * 1024 * 1024
    ) {
      setContentError("Choose an image or PDF no larger than 15 MB.");
      return;
    }

    setContentError("");
    setNotice("");
    if (!adminClient) {
      setContentError("The Supabase client is not available.");
      return;
    }

    setUploading(true);

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `uploads/${Date.now()}-${safeName}`;

    try {
      const { error } = await adminClient.storage
        .from("portfolio-media")
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      const { data } = adminClient.storage
        .from("portfolio-media")
        .getPublicUrl(path);
      setUploadedUrl(data.publicUrl);
      setNotice("Upload complete. Copy the URL into the relevant content section.");
    } catch (error) {
      console.error("Unable to upload portfolio media:", error);
      setContentError(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(uploadedUrl);
      setNotice("Media URL copied.");
    } catch (error) {
      console.error("Unable to copy the media URL:", error);
      setContentError("Copy failed. Select and copy the URL manually.");
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <AdminShell subtitle="Configuration required">
        <div className="premium-panel mx-auto max-w-3xl p-5 sm:p-6 md:p-10">
          <span className="eyebrow">Admin setup</span>
          <h1 className="section-title mt-5">Connect Supabase to continue.</h1>
          <p className="section-copy mt-5">
            Set <code>VITE_SUPABASE_URL</code> and{" "}
            <code>VITE_SUPABASE_ANON_KEY</code> in the deployment
            environment, then run the setup steps in{" "}
            <code>docs/deployment.md</code>.
          </p>
        </div>
      </AdminShell>
    );
  }

  if (!authReady || contentLoading) {
    return (
      <AdminShell subtitle="Connecting…">
        <div className="premium-panel p-6 text-(--text-2) sm:p-8">
          Connecting to the admin service…
        </div>
      </AdminShell>
    );
  }

  if (session && isAdmin === null) {
    return (
      <AdminShell authenticated onSignOut={handleSignOut} subtitle="Verifying access…">
        <div className="premium-panel p-6 text-(--text-2) sm:p-8">
          Verifying administrator access…
        </div>
      </AdminShell>
    );
  }

  const isAuthenticatedAdmin = Boolean(session && isAdmin);
  const loginRedirectTarget = location.state?.from?.pathname || "/admin/projects";

  const loginView = !session ? (
    <AdminShell subtitle="Sign in">
      <form
        onSubmit={handleSignIn}
        className="premium-panel mx-auto max-w-xl space-y-6 p-5 sm:p-6 md:p-10"
      >
        <div>
          <span className="eyebrow">Private access</span>
          <h1 className="section-title mt-5">Portfolio admin</h1>
          <p className="section-copy mt-4">
            Sign in with the administrator account configured in Supabase.
          </p>
        </div>

        {authError && <AdminNotice error>{authError}</AdminNotice>}

        <label className="block space-y-2 text-sm">
          <span>Email</span>
          <input
            autoComplete="username"
            className="w-full rounded-2xl border border-(--line-soft) bg-white/6 px-4 py-3 text-base sm:text-sm"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span>Password</span>
          <input
            autoComplete="current-password"
            className="w-full rounded-2xl border border-(--line-soft) bg-white/6 px-4 py-3 text-base sm:text-sm"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        <button
          className="premium-button premium-button--solid w-full"
          type="submit"
        >
          Sign in
        </button>
      </form>
    </AdminShell>
  ) : (
    <AdminShell authenticated onSignOut={handleSignOut} subtitle="Access restricted">
      <div className="premium-panel mx-auto max-w-2xl space-y-5 p-5 sm:p-6 md:p-10">
        <span className="eyebrow">Access restricted</span>
        <h1 className="section-title">This account is not an administrator.</h1>
        {authError && <AdminNotice error>{authError}</AdminNotice>}
        <p className="section-copy">
          Add this account to <code>portfolio_admins</code> using the
          database setup instructions, then sign in again.
        </p>
        <button
          className="premium-button premium-button--ghost"
          onClick={handleSignOut}
          type="button"
        >
          Sign out
        </button>
      </div>
    </AdminShell>
  );

  const adminDashboard = (
    <AdminShell
      authenticated
      onSignOut={handleSignOut}
      subtitle={`${savedSectionCount} of ${defaultContentKeys.length} sections in Supabase`}
    >
      <div className="grid items-start gap-6 md:gap-8 xl:grid-cols-[13rem_minmax(0,1fr)]">
        <nav
          aria-label="Admin content sections"
          className="premium-panel sticky top-24 hidden min-h-[calc(100vh-8rem)] w-full flex-col space-y-2 p-3 shadow-2xl xl:flex"
        >
          <p className="px-3 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-(--text-2)">Workspace</p>
          <NavLink
            className={({ isActive }) => `block rounded-2xl px-3 py-3 text-sm transition ${isActive ? "bg-(--brand-1) text-(--surface-0)" : "text-(--text-2) hover:bg-white/6 hover:text-(--text-1)"}`}
            to="/admin/dashboard"
          >
            Dashboard
          </NavLink>
          {defaultContentKeys.map((key) => (
            <NavLink
              key={key}
              className={({ isActive }) =>
                `block rounded-2xl px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-(--brand-1) text-(--surface-0)"
                    : "text-(--text-2) hover:bg-white/6 hover:text-(--text-1)"
                }`
              }
              to={`/admin/${key}`}
            >
              {sectionLabels[key]}
            </NavLink>
          ))}
          <motion.div
            className="mt-auto overflow-hidden rounded-2xl border border-(--line-soft) bg-white/4 p-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-(--text-2)">
              <motion.span className="h-2 w-2 rounded-full bg-(--brand-2)" animate={{ scale: [1, 1.35, 1], opacity: [0.65, 1, 0.65] }} transition={{ duration: 1.8, repeat: Infinity }} />
              Workspace live
            </div>
            <p className="mt-2 text-xs leading-5 text-(--text-2)">Content changes are ready to publish.</p>
          </motion.div>
        </nav>

        <div className="min-w-0 space-y-6 md:space-y-8">
        <div className="premium-panel flex flex-col gap-4 p-5 sm:p-6 md:flex-row md:items-end md:justify-between md:p-8">
          <div className="min-w-0">
            <span className="eyebrow">{isProjectArea ? "Content management" : isDashboard ? "Workspace overview" : sectionLabels[activeSectionKey]}</span>
            <h1 className="section-title mt-4">{isProjectArea ? "Portfolio admin" : isDashboard ? "Dashboard" : sectionLabels[activeSectionKey]}</h1>
            <p className="section-copy mt-3">
              Changes publish to the live portfolio as soon as they are saved.
              {` ${savedSectionCount} of ${defaultContentKeys.length} sections are managed in Supabase.`}
            </p>
          </div>
          {isProjectArea && <Link
            className="premium-button premium-button--solid w-full justify-center md:w-auto"
            to="/admin/projects/new"
          >
            + Add new project
          </Link>}
        </div>

        {(loadError || authError) && (
          <AdminNotice error>{loadError || authError}</AdminNotice>
        )}
        {contentError && <AdminNotice error>{contentError}</AdminNotice>}
        {notice && <AdminNotice>{notice}</AdminNotice>}

        {remoteKeys.length === 0 && (
          <AdminNotice>
            No saved content was found yet. The editors are prefilled with the
            current portfolio content; save a section to publish it through
            Supabase.
          </AdminNotice>
        )}

        {isDashboard && (
          <section
            aria-labelledby="project-analytics-heading"
            className="premium-panel space-y-6 p-5 md:p-8"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Catalogue overview</span>
                <h2 className="section-title mt-4" id="project-analytics-heading">
                  Project analytics
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-(--text-2)">
                Live portfolio content metrics. These summarize project
                coverage; visitor traffic and page views are not included.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Published projects", projectAnalytics.total],
                ["Featured projects", projectAnalytics.featured],
                ["Gallery screenshots", projectAnalytics.galleryImages],
                ["Projects without hero image", projectAnalytics.missingHero],
              ].map(([label, value]) => (
                <div className="metric-card" key={label}>
                  <p className="metric-value">{value}</p>
                  <p className="metric-label mt-3">{label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[
                ["Shopify", projectAnalytics.shopifyCount],
                ["React", projectAnalytics.reactCount],
              ].map(([label, value]) => {
                const share =
                  projectAnalytics.total === 0
                    ? 0
                    : Math.round((value / projectAnalytics.total) * 100);

                return (
                  <div className="space-y-2" key={label}>
                    <div className="flex justify-between gap-4 text-sm">
                      <span>{label} projects</span>
                      <span className="text-(--text-2)">
                        {value} ({share}%)
                      </span>
                    </div>
                    <div
                      aria-label={`${label} projects: ${share}%`}
                      aria-valuemax="100"
                      aria-valuemin="0"
                      aria-valuenow={share}
                      className="h-2 overflow-hidden rounded-full bg-white/10"
                      role="progressbar"
                    >
                      <div
                        className="h-full rounded-full bg-(--brand-1)"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {isDashboard && <AdminMarketPanel projectAnalytics={projectAnalytics} />}
        {isDashboard && <AdminReport projectAnalytics={projectAnalytics} />}

        {isDashboard && (
          <section className="premium-panel space-y-5 p-5 md:p-8" aria-labelledby="admin-project-preview-heading">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Quick access</span>
                <h2 id="admin-project-preview-heading" className="section-title mt-4">Recent project entries</h2>
              </div>
              <Link to="/admin/projects" className="premium-button premium-button--ghost w-full justify-center sm:w-auto">Manage all projects ↗</Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <Link key={project.id} to={`/admin/projects/${project.id}/edit`} className="group rounded-2xl border border-(--line-soft) bg-white/4 p-4 transition hover:-translate-y-1 hover:border-(--brand-1)">
                  <div className="flex items-start justify-between gap-3"><span className="text-[0.65rem] uppercase tracking-[0.16em] text-(--text-2)">{project.tech}</span><span className="text-(--brand-1) transition-transform group-hover:translate-x-1">↗</span></div>
                  <h3 className="mt-3 font-semibold">{project.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-(--text-2)">{project.shortDescription}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 gap-6">
          <nav
            aria-label="Content sections"
            className="premium-panel flex gap-2 overflow-x-auto p-3 xl:hidden"
          >
            <NavLink
              className={({ isActive }) => `shrink-0 rounded-2xl px-4 py-3 text-left text-sm transition ${isActive ? "bg-(--brand-1) text-(--surface-0)" : "border border-(--line-soft) text-(--text-2) hover:text-(--text-1)"}`}
              to="/admin/dashboard"
            >
              Dashboard
            </NavLink>
            {defaultContentKeys.map((key) => (
              <NavLink
                key={key}
                className={({ isActive }) =>
                  `shrink-0 rounded-2xl px-4 py-3 text-left text-sm transition ${
                    isActive
                      ? "bg-(--brand-1) text-(--surface-0)"
                      : "border border-(--line-soft) text-(--text-2) hover:text-(--text-1)"
                  }`
                }
                to={`/admin/${key}`}
              >
                {sectionLabels[key]}
              </NavLink>
            ))}
          </nav>

          <div className="premium-panel min-w-0 space-y-5 p-4 sm:p-6 md:p-8">
            <Outlet />
          </div>
        </div>
        </div>
      </div>
    </AdminShell>
  );

  return (
    <Routes>
      <Route
        element={
          isAuthenticatedAdmin ? (
            <Navigate replace to={loginRedirectTarget} />
          ) : (
            loginView
          )
        }
        path="login"
      />

      <Route element={<ProtectedAdminRoute isAllowed={isAuthenticatedAdmin} />}>
        <Route element={adminDashboard}>
          <Route index element={<Navigate replace to="dashboard" />} />
          <Route path="dashboard" element={null} />
          <Route
            element={
              <ProjectManager
                mode="list"
                onNavigate={(path) => navigate(path)}
                onPublish={(nextProjects) =>
                  publishContent({ projects: nextProjects })
                }
                onUploadImage={uploadProjectImage}
                projects={projects}
              />
            }
            path="projects"
          />
          <Route
            element={
              <ProjectManager
                mode="new"
                onNavigate={(path) => navigate(path)}
                onPublish={(nextProjects) =>
                  publishContent({ projects: nextProjects })
                }
                onUploadImage={uploadProjectImage}
                projects={projects}
              />
            }
            path="projects/new"
          />
          <Route
            element={
              <EditProjectRoute
                onNavigate={(path) => navigate(path)}
                onPublish={(nextProjects) =>
                  publishContent({ projects: nextProjects })
                }
                onUploadImage={uploadProjectImage}
                projects={projects}
              />
            }
            path="projects/:id/edit"
          />
          {defaultContentKeys
            .filter((key) => key !== "projects")
            .map((key) => (
              <Route
                key={key}
                element={
                  <div className="min-w-0 space-y-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                      <div className="min-w-0">
                        <span className="eyebrow">Immediate publishing</span>
                        <h2 className="section-title mt-4">
                          {sectionLabels[key]}
                        </h2>
                      </div>
                      <button
                        className="premium-button premium-button--solid w-full justify-center md:w-auto"
                        disabled={saving}
                        onClick={handlePublish}
                        type="button"
                      >
                        {saving ? "Publishing…" : "Save and publish"}
                      </button>
                    </div>

                    <p className="text-sm leading-7 text-(--text-2)">
                      Edit this section as JSON. Validate the structure
                      before publishing; changes become visible to visitors
                      immediately.
                    </p>

                    <textarea
                      aria-label={`${sectionLabels[key]} JSON`}
                      className="min-h-[20rem] w-full resize-y rounded-2xl border border-(--line-soft) bg-(--surface-0) p-4 font-mono text-xs leading-6 text-(--text-1) outline-none focus:border-(--brand-1) sm:min-h-[28rem] lg:min-h-[32rem]"
                      spellCheck="false"
                      value={draft}
                      onChange={(event) => {
                        setDraft(event.target.value);
                        setContentError("");
                        setNotice("");
                      }}
                    />

                    {contentError && (
                      <AdminNotice error>{contentError}</AdminNotice>
                    )}

                    {key === "personal" && (
                      <div className="rounded-3xl border border-(--line-soft) bg-white/6 p-4 sm:p-5">
                        <h3 className="font-semibold">
                          Upload an image or resume PDF
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-(--text-2)">
                          Upload your resume PDF or profile image, then copy its
                          public URL into the <code>resumeUrl</code> field
                          above. Maximum size: 15 MB.
                        </p>
                        <input
                          accept="image/*,application/pdf"
                          className="mt-4 block w-full text-sm text-(--text-2) file:mr-4 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-(--text-1)"
                          disabled={uploading}
                          onChange={handleMediaUpload}
                          type="file"
                        />
                        {uploading && (
                          <p className="mt-3 text-sm text-(--text-2)">
                            Uploading…
                          </p>
                        )}
                        {uploadedUrl && (
                          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                            <input
                              aria-label="Uploaded media URL"
                              className="min-w-0 flex-1 rounded-xl border border-(--line-soft) bg-(--surface-0) px-3 py-2 text-base sm:text-xs"
                              readOnly
                              value={uploadedUrl}
                            />
                            <button
                              className="premium-button premium-button--ghost w-full justify-center sm:w-auto"
                              onClick={handleCopyUrl}
                              type="button"
                            >
                              Copy URL
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                }
                path={key}
              />
            ))}
          <Route element={<Navigate replace to="projects" />} path="*" />
        </Route>
      </Route>
    </Routes>
  );
}
