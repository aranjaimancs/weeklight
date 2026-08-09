export class InvalidAssignmentUrlError extends Error {
  constructor() {
    super("Enter a valid assignment link");
    this.name = "InvalidAssignmentUrlError";
  }
}

export function normalizeAssignmentUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  const candidate = /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (!(["http:", "https:"] as string[]).includes(url.protocol)) {
      throw new InvalidAssignmentUrlError();
    }
    if (!url.hostname || (!url.hostname.includes(".") && url.hostname !== "localhost")) {
      throw new InvalidAssignmentUrlError();
    }
    return url.toString();
  } catch (error) {
    if (error instanceof InvalidAssignmentUrlError) throw error;
    throw new InvalidAssignmentUrlError();
  }
}
