// Convert Excel/Strings/Numbers into minutes
export const parseToMinutes = (val: unknown): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;

  if (typeof val === "number") {
    // Excel serial: fraction of a day
    const days = val % 1; // Strip integer part if any
    return Math.round(days * 24 * 60); // Convert to minutes
  }

  if (typeof val === "string") {
    const s = val.trim();
    if (!s) return undefined;

    // HH:mm format
    const hhmm = s.match(/^(\d{1,2}):(\d{1,2})$/);
    if (hhmm) {
      const hh = parseInt(hhmm[1], 10);
      const mm = parseInt(hhmm[2], 10);
      return hh * 60 + mm;
    }

    // Numeric string (e.g., "0.42083333333333334")
    const num = parseFloat(s);
    if (!isNaN(num)) {
      return Math.round(num * 24 * 60); // Treat as fraction of day
    }
  }

  return undefined;
};

// Format minutes to "HH:mm:ss"
export const formatMinutes = (mins: number | undefined | null): string => {
  if (mins === undefined || mins === null || isNaN(mins)) return "No data";
  const hours = Math.floor(mins / 60);
  const minutes = Math.floor(mins % 60);
  const seconds = Math.round((mins % 1) * 60);
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};
