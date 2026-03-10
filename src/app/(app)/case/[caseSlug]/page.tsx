import { CaseInvestigationScreen } from "@/components/features/cases/CaseInvestigationScreen";

export default async function CasePage({
  params,
  searchParams,
}: {
  params: Promise<{ caseSlug: string }>;
  searchParams: Promise<{ objective?: string }>;
}) {
  const [{ caseSlug }, { objective }] = await Promise.all([params, searchParams]);

  return (
    <CaseInvestigationScreen
      caseSlug={caseSlug}
      initialObjectiveSlug={objective}
    />
  );
}
