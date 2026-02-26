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