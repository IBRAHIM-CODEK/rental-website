// ---------------------------------------------------------------------
// Small helpers for showing values on screen.
// Dates use dayjs: https://day.js.org/docs/en/display/format lists the
// format letters (D = day, MMM = "Dec", YYYY = year, h:mm a = "9:30 pm").
// Every moment is shown in the business's time, whatever time zone the
// visitor's device is set to: the website says so next to them, and a
// pickup at 10 am means 10 am at the branch.
// ---------------------------------------------------------------------
import dayjs from "dayjs";
// Also sets up dayjs's time zones.
import "./businessTime";
import { getRegion, numberLocale } from "./region";

// "2026-12-23T10:30:00Z" -> "23 Dec 2026" (the date at the business)
// A plain calendar day like "2027-03-01" (a licence expiry) is shown as is.
export function formatDate(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return dayjs(value).format("D MMM YYYY");
  }
  return dayjs(value).tz(getRegion().time_zone).format("D MMM YYYY");
}

// "2026-12-23T10:30:00Z" -> "23 Dec 2026, 9:30 pm" (the business's time)
export function formatDateTime(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  return dayjs(value).tz(getRegion().time_zone).format("D MMM YYYY, h:mm a");
}

// "in_progress" -> "In progress"
export function formatLabel(value: string | null): string {
  if (value === null || value === "") {
    return "—";
  }
  const words = value.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// 89 -> "$89.00", in the business's currency. An issued invoice passes
// its own currency, which stays the same if the business changes its.
export function formatMoney(amount: number, currencyCode?: string): string {
  return amount.toLocaleString(numberLocale(), {
    style: "currency",
    currency: currencyCode ?? getRegion().currency_code,
  });
}

// A price for showing off, like a daily rate on a card: whole amounts
// without ".00" ("$59"), cents only when there are some ("$87.29").
// Use formatMoney for quotes, payments and invoices.
export function formatPrice(amount: number): string {
  if (Number.isInteger(amount)) {
    return amount.toLocaleString(numberLocale(), {
      style: "currency",
      currency: getRegion().currency_code,
      maximumFractionDigits: 0,
    });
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
