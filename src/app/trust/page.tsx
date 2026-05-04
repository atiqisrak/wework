import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function TrustPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Trust & legal"
        description="Central hub for product governance and transparency placeholders."
      >
        <p>
          These pages outline how we intend to communicate version history,
          acceptable use, privacy, and security practices. Replace all placeholder
          text with counsel-reviewed material before any production deployment.
        </p>
        <ul className="list-inside list-disc space-y-2">
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/terms">
              Terms of Service
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/privacy">
              Privacy notice
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/guidelines">
              User guidelines
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/security">
              Security overview
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/subprocessors">
              Subprocessors
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/changelog">
              Changelog
            </Link>
          </li>
          <li>
            <Link className="text-foreground underline underline-offset-4" href="/about">
              About & version
            </Link>
          </li>
        </ul>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
