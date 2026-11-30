import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

type StyleProps = {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconPosition?: "start" | "end";
  fullWidth?: boolean;
  children: ReactNode;
};

const base =
  "relative inline-flex items-center justify-center gap-2.5 select-none text-center " +
  "border-2 border-outline font-pixel uppercase leading-snug text-pixel-sm " +
  "shadow-[0_var(--btn-press-depth)_0_var(--color-outline)] " +
  "transition-[translate,box-shadow,filter] duration-[var(--duration-fast)] ease-out " +
  "hover:translate-y-0.5 hover:shadow-[0_2px_0_var(--color-outline)] hover:brightness-105 " +
  "active:translate-y-1 active:shadow-none";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary",
  secondary: "bg-surface text-foreground",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-4 py-2",
  // 40px visual height; the ::after extends the hit area to 44px.
  sm: "min-h-10 px-3 py-1.5 after:absolute after:inset-x-0 after:-inset-y-0.5 after:content-['']",
};

const disabledClasses =
  "disabled:cursor-not-allowed disabled:opacity-45 disabled:translate-y-0 disabled:brightness-100 " +
  "disabled:shadow-[0_var(--btn-press-depth)_0_var(--color-outline)]";

function pixelButtonClass(variant: Variant, size: Size, fullWidth?: boolean, className?: string) {
  return cx(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}

function Content({ icon: Icon, iconPosition = "end", children, busy }: Pick<StyleProps, "icon" | "iconPosition" | "children"> & { busy?: boolean }) {
  const iconEl = busy ? (
    <LoaderCircle size={16} strokeWidth={2.5} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />
  ) : Icon ? (
    <Icon size={16} strokeWidth={2.5} aria-hidden="true" className="shrink-0" />
  ) : null;

  return (
    <>
      {iconPosition === "start" && iconEl}
      <span>{children}</span>
      {iconPosition === "end" && iconEl}
    </>
  );
}

export type PixelButtonProps = StyleProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof StyleProps> & { loading?: boolean };

/** Pixel-style <button>. Use one `primary` per screen (MASTER §6). */
export function PixelButton({
  variant = "primary",
  size = "md",
  icon,
  iconPosition,
  fullWidth,
  children,
  className,
  loading,
  disabled,
  type = "button",
  ...rest
}: PixelButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(pixelButtonClass(variant, size, fullWidth, className), disabledClasses)}
    >
      <Content icon={icon} iconPosition={iconPosition} busy={loading}>
        {children}
      </Content>
    </button>
  );
}

export type PixelLinkProps = StyleProps & Omit<ComponentPropsWithoutRef<typeof Link>, keyof StyleProps>;

/** Same look as PixelButton, for navigation (renders a Next.js <Link>). */
export function PixelLink({
  variant = "primary",
  size = "md",
  icon,
  iconPosition,
  fullWidth,
  children,
  className,
  ...rest
}: PixelLinkProps) {
  return (
    <Link {...rest} className={pixelButtonClass(variant, size, fullWidth, className)}>
      <Content icon={icon} iconPosition={iconPosition}>
        {children}
      </Content>
    </Link>
  );
}
