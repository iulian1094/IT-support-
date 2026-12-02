const FORMULA_TRIGGER_REGEX = /^[\s]*[=+\-@\t\r]/;

/**
 * Escapes a single CSV cell with OWASP formula-injection protection
 * and RFC-4180 quoting.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  let str = String(value);

  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (FORMULA_TRIGGER_REGEX.test(str)) {
    str = `'${str}`;
  }

  // Quote if cell contains comma, quote, newline, or leading/trailing whitespace
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds a UTF-8 BOM-prefixed CSV string so Romanian diacritics open cleanly in Excel.
 */
export function buildCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}
