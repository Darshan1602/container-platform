import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline";
  className?: string;
  onClick?: () => void;
};

export const buttonBase =
  "group relative inline-flex min-h-12 items-center justify-between gap-6 px-6 font-mono text-[0.78rem] font-medium tracking-[0.14em] uppercase transition-colors duration-300";

export const buttonVariants = {
  primary: "bg-signal text-ink hover:bg-paper",
  outline: "border border-paper/30 text-paper hover:border-signal hover:text-signal",
} as const;
/** Sharp-cornered CTA. Internal routes use next/link; hash and mailto use <a>. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
  onClick,
}: Props) {
  const classes = cn(buttonBase, buttonVariants[variant], className);
  const content = (
    <>
      <span>{children}</span>
      <ArrowUpRight
        aria-hidden
        className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} onClick={onClick}>
      {content}
    </a>
  );
}
