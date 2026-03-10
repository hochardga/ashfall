export const OBJECTIVE_QUERY_PARAM = "objective";

export function buildCaseObjectiveHref(caseSlug: string, objectiveSlug?: string) {
  if (!objectiveSlug) {
    return `/case/${caseSlug}`;
  }

  const searchParams = new URLSearchParams({ [OBJECTIVE_QUERY_PARAM]: objectiveSlug });
  return `/case/${caseSlug}?${searchParams.toString()}`;
}

export function readObjectiveSlug(
  searchParams: URLSearchParams | ReadonlyURLSearchParams | null,
) {
  return searchParams?.get(OBJECTIVE_QUERY_PARAM) ?? undefined;
}

type ReadonlyURLSearchParams = {
  get(name: string): string | null;
};
