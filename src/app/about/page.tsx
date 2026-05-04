import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";
import { appName, appVersion } from "@/lib/app-version";

export default function AboutPage() {
  const env =
    process.env.NEXT_PUBLIC_APP_ENV ??
    (process.env.NODE_ENV === "production" ? "production" : "development");

  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="About"
        description="Build metadata for support triage — not a customer-facing SLA."
      >
        <dl className="space-y-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-foreground">
              Product
            </dt>
            <dd className="mt-0.5">{appName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-foreground">
              Version
            </dt>
            <dd className="mt-0.5 font-mono text-foreground">{appVersion}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-foreground">
              Environment
            </dt>
            <dd className="mt-0.5 capitalize">{env}</dd>
          </div>
        </dl>
        <p className="text-xs">
          Set <code className="rounded bg-muted px-1 py-0.5 font-mono">NEXT_PUBLIC_APP_ENV</code>{" "}
          (e.g. staging, demo) to label non-production deployments.
        </p>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
