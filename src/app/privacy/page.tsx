import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Privacy notice"
        description="Placeholder — describe personal data processing after jurisdictional review."
      >
        <p>
          A production privacy notice would identify the data controller and
          processors, categories of personal data (e.g. identifiers, attendance
          records), purposes and lawful bases, retention, subprocessors,
          international transfers, and data subject rights (access, erasure,
          etc.) as required in your markets.
        </p>
        <p>
          This demo stores sample data locally for development; it is not
          intended as a privacy commitment.
        </p>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
