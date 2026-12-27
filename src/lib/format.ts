// ---------------------------------------------------------------------
// Small helpers for showing values on screen.
// Dates use dayjs: https://day.js.org/docs/en/display/format lists the
// format letters (D = day, MMM = "Dec", YYYY = year, h:mm a = "9:30 pm").
// Every moment is shown in Sydney time, whatever time zone the visitor's
// device is set to: the website promises "Times are Sydney time", and a
// pickup at 10 am means 10 am at the branch.
// ---------------------------------------------------------------------
import dayjs from "dayjs";
import { BUSINESS_TIME_ZONE } from "./sydneyTime";

// "2026-12-23T10:30:00Z" -> "23 Dec 2026" (the Sydney date)
// A plain calendar day like "2027-03-01" (a licence expiry) is shown as is.
export function formatDate(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return dayjs(value).format("D MMM YYYY");
  }
  return dayjs(value).tz(BUSINESS_TIME_ZONE).format("D MMM YYYY");
}

// "2026-12-23T10:30:00Z" -> "23 Dec 2026, 9:30 pm" (Sydney time)
export function formatDateTime(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  return dayjs(value).tz(BUSINESS_TIME_ZONE).format("D MMM YYYY, h:mm a");
}

// "in_progress" -> "In progress"
export function formatLabel(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  const words = value.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// 89 -> "$89.00"
export function formatMoney(amount: number): string {
  return amount.toLocaleString("en-AU", { style: "currency", currency: "AUD" });
}

// A price for showing off, like a daily rate on a card: whole dollars
// without ".00" ("$59"), cents only when there are some ("$87.29").
// Use formatMoney for quotes, payments and invoices.
export function formatPrice(amount: number): string {
  if (Number.isInteger(amount)) {
    return amount.toLocaleString("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
  }
  return formatMoney(amount);
}

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = 1024 * 1024;

// 2048 -> "2 KB", 3_500_000 -> "3.3 MB"
export function formatFileSize(bytes: number): string {
  if (bytes < BYTES_PER_KB) {
    return `${bytes} B`;
  }
  if (bytes < BYTES_PER_MB) {
    return `${Math.round(bytes / BYTES_PER_KB)} KB`;
  }
  return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
}
