export default function Container({ children, className = "" }) {
  return <div className={`page-shell ${className}`.trim()}>{children}</div>;
}
