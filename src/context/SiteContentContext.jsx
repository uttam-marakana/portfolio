import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  defaultSiteContent,
  editableContentKeys,
} from "../data/siteContent";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "../services/supabase";
import { SiteContentContext } from "./siteContent-context";

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(defaultSiteContent);
  const [remoteKeys, setRemoteKeys] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;

    const loadContent = async () => {
      const supabase = await getSupabaseClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content_key, content");

      if (error) {
        console.error("Unable to load portfolio content:", error);
        if (active) {
          setLoadError(error.message);
          setLoading(false);
        }
        return;
      }

      if (active) {
        const remoteContent = Object.fromEntries(
          data.map(({ content_key: key, content: value }) => [key, value]),
        );
        setContent({ ...defaultSiteContent, ...remoteContent });
        setRemoteKeys(data.map(({ content_key: key }) => key));
        setLoadError("");
        setLoading(false);
      }
    };

    loadContent().catch((error) => {
      if (!active) return;
      console.error("Unable to load portfolio content:", error);
      setLoadError(error.message);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const publishContent = useCallback(async (contentToPublish) => {
    const supabase = await getSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }

    const entries = Object.entries(contentToPublish);
    const { error } = await supabase.from("portfolio_content").upsert(
      entries.map(([content_key, content]) => ({
        content_key,
        content,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "content_key" },
    );

    if (error) throw error;

    setContent((currentContent) => ({
      ...currentContent,
      ...contentToPublish,
    }));
    setLoadError("");
    setRemoteKeys((currentKeys) => [
      ...new Set([...currentKeys, ...entries.map(([key]) => key)]),
    ]);
  }, []);

  const value = useMemo(
    () => ({
      content,
      loading,
      loadError,
      remoteKeys,
      configured: isSupabaseConfigured,
      publishContent,
      defaultContentKeys: editableContentKeys,
    }),
    [content, loading, loadError, remoteKeys, publishContent],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}
