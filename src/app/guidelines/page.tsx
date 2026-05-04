import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default function GuidelinesPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="User guidelines"
        description="Acceptable use for end users — placeholder until HR and counsel align."
      >
        <ul className="list-inside list-disc space-y-2">
          <li>
            <strong className="text-foreground">Accounts:</strong> keep credentials
            personal; do not share login details; report suspected compromise to
            employer IT or HR.
          </li>
          <li>
            <strong className="text-foreground">Accurate data:</strong> time,
            attendance, and HR submissions should reflect actual work; employers
            may take action on falsified records per policy and law.
          </li>
          <li>
            <strong className="text-foreground">Appropriate use:</strong> no
            harassment, illegal content, or attempts to bypass access controls.
          </li>
          <li>
            <strong className="text-foreground">Monitoring:</strong> employers may
            review usage and exports subject to policy and applicable law.
          </li>
          <li>
            <strong className="text-foreground">Support:</strong> product support
            channels vs employer HR/IT responsibilities will be defined in
            production documentation.
          </li>
        </ul>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
