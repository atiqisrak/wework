import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function SecurityPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Security overview"
        description="High-level expectations — expand into a trust pack for enterprise buyers."
      >
        <p>
          Future content would summarize encryption in transit and at rest,
          authentication model, role-based access, logging and audit expectations,
          vulnerability handling, and incident response contacts.
        </p>
        <p>
          Roadmap: align claims with actual deployment architecture and any SOC 2
          / ISO program before publishing externally.
        </p>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
