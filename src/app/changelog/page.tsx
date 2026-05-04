import path from "node:path";

import { readFile } from "node:fs/promises";

import { LegalPage } from "@/components/legal/legal-page";
import { SiteFooter } from "@/components/site-footer";

export default async function ChangelogPage() {
  const filePath = path.join(process.cwd(), "CHANGELOG.md");
  const raw = await readFile(filePath, "utf8");

  return (
    <div className="flex min-h-dvh flex-col">
      <LegalPage
        title="Changelog"
        description="Release history — mirrors the repository CHANGELOG.md (Keep a Changelog format)."
      >
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-border bg-muted/30 p-4 font-mono text-xs leading-relaxed text-foreground">
          {raw}
        </pre>
      </LegalPage>
      <SiteFooter />
    </div>
  );
}
