export function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object") {
    const withData = error as { data?: { message?: string } };
    if (withData.data?.message) {
      return withData.data.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
