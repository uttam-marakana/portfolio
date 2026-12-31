import { useState } from "react";

const IMAGE_CACHE_VERSION = "20261231";

export default function ProjectImage({
  src,
  alt,
  className,
  loading = "lazy",
  decoding = "async",
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolvedSrc =
    src && src.startsWith("/assets/images/") && !src.includes("?")
      ? `${src}?v=${IMAGE_CACHE_VERSION}`
      : src;

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} project-media-fallback`}
      >
        {alt}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={className}
      onError={() => setFailedSrc(resolvedSrc)}
    />
  );
}
