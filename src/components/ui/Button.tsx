import Link from "next/link";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "./Icons";

type Variant = "primary" | "outline" | "light" | "whatsapp";

const styles: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  outline: "border border-current text-primary hover:bg-primary hover:text-on-primary hover:border-primary",
  light: "bg-ivory text-maroon hover:bg-sand",
  whatsapp: "border border-current text-primary hover:bg-primary hover:text-on-primary hover:border-primary",
};

const base =
  "eyebrow inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-4 text-center transition-colors";

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  const external = href.startsWith("http");
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} ${styles[variant]} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </Link>
  );
}

/** Opens WhatsApp with a pre-filled message. */
export function WhatsAppButton({
  href,
  label = "Register on WhatsApp",
  className = "",
  tone = "default",
}: {
  href: string;
  label?: string;
  className?: string;
  tone?: "default" | "onDark";
}) {
  const toneClass =
    tone === "onDark"
      ? "border border-ivory/70 text-ivory hover:bg-ivory hover:text-maroon"
      : styles.whatsapp;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} ${toneClass} ${className}`}>
      <WhatsAppIcon className="h-5 w-5" />
      {label}
    </a>
  );
}
