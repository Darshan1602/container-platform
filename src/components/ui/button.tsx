import type { ButtonHTMLAttributes } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonBase, buttonVariants } from "./button-link";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
};

/** Same sharp CTA as ButtonLink, for real form actions. */
export function Button({ variant = "primary", className, children, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        buttonBase,
        buttonVariants[variant],
        "cursor-pointer disabled:cursor-wait disabled:opacity-70",
        className,
      )}
      {...rest}
    >
      <span>{children}</span>
      <ArrowUpRight
        aria-hidden
        className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </button>
  );
}
