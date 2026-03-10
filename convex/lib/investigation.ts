const PHOTO_ASSET_PATHS: Record<string, string> = {
  "nightglass-lobby-camera": "/evidence/nightglass-lobby-camera.svg",
  "nightglass-skylight-scan": "/evidence/nightglass-skylight-scan.svg",
  "amber-vault-dock-photo": "/evidence/amber-vault-dock-photo.svg",
  "amber-vault-crate-photo": "/evidence/amber-vault-crate-photo.svg",
};

export function normalizeInvestigatorAlias(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hashAnswer(value: string) {
  const normalized = normalizeAnswer(value);
  let hash = 2166136261;

  for (let index = 0; index < normalized.length; index += 1) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function hashAcceptedAnswers(values: string[]) {
  return values.map((value) => hashAnswer(value)).join("|");
}

export function doesAnswerMatch(expectedAnswerHash: string, answer: string) {
  return expectedAnswerHash
    .split("|")
    .filter(Boolean)
    .includes(hashAnswer(answer));
}

export function getPhotoAssetUrl(slug: string) {
  return PHOTO_ASSET_PATHS[slug];
}
