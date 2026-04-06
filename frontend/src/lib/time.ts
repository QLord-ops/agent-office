export function formatTimestampHHmmss(value: string | null | undefined): string {
  if (!value) return "--:--:--";

  // Fast path for ISO timestamps: YYYY-MM-DDTHH:mm:ss...
  if (value.length >= 19 && value[10] === "T") {
    return value.slice(11, 19);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--:--:--";

  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}
