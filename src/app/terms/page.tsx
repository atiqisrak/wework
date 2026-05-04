import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function TermsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Terms of Service"
        description="Placeholder — not a binding agreement until counsel replaces this content."
      >
        <p>
          This section would describe the contract between the customer
          (typically the employer) and the vendor: subscription scope,
          acceptable use at the organization level, liability limits, termination,
          and governing law.
        </p>
        <p>
          For the current demo workspace, no enforceable terms are offered; use
          only in non-production environments until legal review is complete.
        </p>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
