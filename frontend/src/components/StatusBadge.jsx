
export default function StatusBadge({
  variant = "neutral",
  children,
  className = "",
}) {
  return (
    <span
      className={`badge badge--${variant} ${className}`.trim()}
    >
      <span className="badge__dot" aria-hidden="true" />
      {children}
    </span>
  );
}
