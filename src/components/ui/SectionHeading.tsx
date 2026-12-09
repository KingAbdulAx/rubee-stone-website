import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "default",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "default" | "onDark";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`eyebrow ${tone === "onDark" ? "text-gold-light" : "text-accent"}`}>{eyebrow}</p>
      <h2
        className={`mt-4 font-serif text-4xl leading-tight sm:text-5xl ${tone === "onDark" ? "text-ivory" : "text-primary"}`}
      >
        {title}
      </h2>
      <div className={`mx-auto mt-5 flex items-center gap-3 ${center ? "justify-center" : ""}`} aria-hidden>
        <span className="h-px w-12 bg-accent/70" />
        <span className="h-2 w-2 rotate-45 bg-accent" />
        <span className="h-px w-12 bg-accent/70" />
      </div>
      {intro && (
        <p className={`mt-5 text-lg leading-relaxed ${tone === "onDark" ? "text-sand" : "text-muted"}`}>{intro}</p>
      )}
    </div>
  );
}
