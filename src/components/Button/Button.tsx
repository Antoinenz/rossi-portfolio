import clsx from "clsx";
import type { AnchorHTMLAttributes, MouseEventHandler, ReactNode } from "react";

/** A link, or a real button when it has no address. */
interface ButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> {
  onClick?: MouseEventHandler;
  variant?: "primary" | "outlined";
  /** Grey, for something that isn't there yet. The words have to say so. */
  disabled?: boolean;
  leading?: ReactNode;
  children: ReactNode;
}

export const Button = ({
  variant = "primary",
  color = "var(--primary)",
  leading,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) => {
  const baseStyles =
    "relative after:absolute after:-inset-y-1 after:inset-x-0 inline-flex items-center justify-center gap-2 px-4 h-10 rounded-full text-md font-semibold w-fit";
  const works = "transition-transform active:scale-95 cursor-pointer";

  const variantStyles = {
    primary: "text-white bg-blue-500 hover:opacity-90",
    outlined:
      "bg-transparent text-foreground border border-foreground hover:bg-gray-200 dark:hover:bg-white/15 opacity-65",
  };

  const look = {
    className: disabled
      ? clsx(baseStyles, "bg-foreground/8 text-foreground/75", className)
      : clsx(baseStyles, works, variantStyles[variant], className),
    style: { background: variant === "primary" && !disabled ? color : undefined },
  };
  const inside = (
    <>
      {leading && (
        <span className="flex items-center justify-center [&_svg]:fill-current [&_path]:fill-current">{leading}</span>
      )}
      <span>{children}</span>
    </>
  );

  if (!props.href)
    return (
      <button type="button" {...look} disabled={disabled} onClick={props.onClick}>
        {inside}
      </button>
    );
  return (
    <a {...look} rel={props.target === "_blank" ? "noopener" : undefined} {...props}>
      {inside}
    </a>
  );
};
