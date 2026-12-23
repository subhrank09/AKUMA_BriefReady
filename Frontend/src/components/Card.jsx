
export default function Card({
  children,
  padded = true,
  interactive = false,
  elevated = false,
  className = "",
  ...props
}) {
  const classes = [
    "card",
    padded ? "card--padded" : "card--padded-sm",
    interactive && "card--interactive",
    elevated && "elevated",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...props} className={classes}>
      {children}
    </div>
  );
}
