export function friendlyErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!message) return fallback;
  const trimmed = message.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      const issues = Array.isArray(parsed) ? parsed : parsed?.issues ?? parsed?.error?.issues;
      if (Array.isArray(issues) && issues.length) {
        return issues.map((issue: any) => issue?.message).filter(Boolean).join(" ") || fallback;
      }
    } catch { return fallback; }
    return fallback;
  }
  return message;
}
