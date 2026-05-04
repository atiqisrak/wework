import Link from "next/link";

const links = [
  { href: "/trust", label: "Trust & legal" },
  { href: "/guidelines", label: "Guidelines" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/security", label: "Security" },
  { href: "/subprocessors", label: "Subprocessors" },
  { href: "/changelog", label: "Changelog" },
  { href: "/about", label: "About" },
] as const;

export function SiteFooter({ variant = "default" }: { variant?: "default" | "compact" }) {
  return (
    <footer
      className={`shrink-0 border-t border-border bg-muted/20 ${
        variant === "compact" ? "py-2.5" : "py-5"
      }`}
    >
      <nav
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 text-center sm:gap-x-4"
        aria-label="Legal and product links"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex min-h-10 min-w-[44px] items-center justify-center px-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <p className="mt-2 px-4 text-center text-xs font-medium text-foreground/90">
      2026 © WeWork | Chromatics AI LLC
   
      </p>
      <p className="mt-1 px-4 text-center text-[10px] leading-snug text-muted-foreground">
        Placeholder policies — obtain counsel-approved copy before production use.
      </p>
    </footer>
  );
}
