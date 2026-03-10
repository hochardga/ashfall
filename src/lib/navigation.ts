type CaseHrefOptions = {
  objectiveSlug?: string;
};

export function buildCaseHref(caseSlug: string, options?: CaseHrefOptions) {
  const searchParams = new URLSearchParams();

  if (options?.objectiveSlug) {
    searchParams.set("objective", options.objectiveSlug);
  }

  const queryString = searchParams.toString();
  return queryString
    ? `/case/${caseSlug}?${queryString}`
    : `/case/${caseSlug}`;
}

export function buildResolutionHref(caseSlug: string) {
  return `/resolution/${caseSlug}`;
}
