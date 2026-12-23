import { Loader2 } from "lucide-react";

const cls = (...classes) => classes.filter(Boolean).join(" ");

export default function Button({
  children,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  onClick,
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={cls(
        "btn",
        `btn--${variant}`,
        `btn--${size}`,
        loading && "btn--loading",
        className
      )}
      {...props}
    >
      {loading && <Loader2 size={16} strokeWidth={2.5} />}
      {!loading && children}
    </button>
  );
}
