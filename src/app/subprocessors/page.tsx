import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function SubprocessorsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Subprocessors"
        description="Placeholder list — maintain with privacy and procurement when you onboard vendors."
      >
        <p>
          When the product relies on third-party services (hosting, email,
          analytics), list each subprocessor, purpose, and location here, and
          update when vendors change.
        </p>
        <p>
          This demo has no published subprocessor commitments; review before
          sharing with customers.
        </p>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
