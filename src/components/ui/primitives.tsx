import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#0F294A] text-white hover:bg-[#163a66] shadow-sm focus-visible:ring-[#1E88E5]",
      secondary:
        "bg-[#1E88E5] text-white hover:bg-[#1976D2] shadow-sm focus-visible:ring-[#1E88E5]",
      accent:
        "bg-[#F97316] text-white hover:bg-[#ea660a] shadow-sm focus-visible:ring-[#F97316]",
      outline:
        "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300",
      ghost: "text-slate-700 hover:bg-slate-100",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-xs rounded-lg",
      md: "h-10 px-5 text-sm rounded-xl",
      lg: "h-12 px-6 text-base rounded-xl",
      icon: "h-10 w-10 rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "blue" | "orange" | "green" | "demo" | "outline";
  className?: string;
}) {
  const styles = {
    default: "bg-slate-100 text-slate-700",
    blue: "bg-sky-50 text-[#1E88E5] border border-sky-200",
    orange: "bg-orange-50 text-[#F97316] border border-orange-200",
    green: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    demo: "bg-amber-50 text-amber-800 border border-amber-300",
    outline: "border border-slate-200 text-slate-600 bg-white",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-tight",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200",
        className
      )}
    >
      {children}
    </div>
  );
}
