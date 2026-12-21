export const getInitials = (name?: string): string => {
  if (!name) {
    return "?";
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return initials || "?";
};

export const normalizeAddress = (address?: string): string => {
  if (!address) {
    return "";
  }

  try {
    const parsed: unknown = JSON.parse(address);
    return typeof parsed === "string" ? parsed : address;
  } catch {
    return address;
  }
};

export const formatAddress = (parts: (string | undefined)[]): string =>
  parts.map((part) => (part ? normalizeAddress(part) : "")).filter(Boolean).join(", ");
