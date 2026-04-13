export function formatDate(input: string): string {
  if (!input) return "-";

  const parts = input.split("-");
  if (parts.length !== 3) return "Invalid date";

  const [yy, mm, dd] = parts.map(Number);

  if (isNaN(yy) || isNaN(mm) || isNaN(dd)) {
    return "Invalid date";
  }

  const fullYear = 1900 + yy;
  const date = new Date(fullYear, mm - 1, dd);

  if (date.getMonth() !== mm - 1 || date.getDate() !== dd) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateOnly(value: unknown): string {
  if (!value) return "-";
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return "-";
  return d.toISOString().slice(0, 10);
}

export function getExpirationDate(createdAt: string | null): string {
  if (!createdAt) return "-";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "-";
  date.setFullYear(date.getFullYear() + 3);
  return date.toISOString().slice(0, 10);
}

export function isExpiredByDate(expiry: string | null): boolean {
  if (!expiry) return false;
  const d = new Date(expiry);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() < Date.now();
}