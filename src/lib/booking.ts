import { parseISO } from "date-fns";
import { Booking, Listing } from "../types/api";

export type BookingPricingUnit = "HOUR" | "DAY" | "WEEK" | "AUTO";

export interface BookingPreview {
  unit: BookingPricingUnit;
  unitLabel: string;
  quantity: number;
  rate: number;
  subtotal: number;
  serviceFee: number;
  total: number;
  hours: number;
  days: number;
  weeks: number;
  breakdown: string[];
}

export const hasListingRates = (listing?: Listing | null): boolean => {
  if (!listing) return false;
  return (
    listing.hourlyRate != null ||
    listing.dailyRate != null ||
    listing.weeklyRate != null ||
    listing.pricePerDay != null
  );
};

const isDateOnlyString = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

export const toUtcDate = (
  dateString: string,
  endOfDay = false,
  time?: string,
): Date => {
  if (isDateOnlyString(dateString)) {
    if (time) {
      return new Date(`${dateString}T${time}:00.000Z`);
    }

    const date = new Date(`${dateString}T00:00:00.000Z`);
    if (endOfDay) {
      date.setUTCDate(date.getUTCDate() + 1);
    }
    return date;
  }

  if (time) {
    const datePart = dateString.slice(0, 10);
    return new Date(`${datePart}T${time}:00.000Z`);
  }

  return parseISO(dateString);
};

export const toUtcIso = (
  dateString: string,
  endOfDay = false,
  time?: string,
): string => toUtcDate(dateString, endOfDay, time).toISOString();

/**
 * End instant for the rental window.
 * For date-only end dates, this returns the start of the next day at 00:00 UTC.
 */
export const getBookingPeriodEndInstant = (
  endDate: string | undefined | null,
): Date => {
  if (!endDate) return new Date(NaN);
  const d = endDate.trim();
  if (isDateOnlyString(d)) {
    return toUtcDate(d, true);
  }
  return parseISO(endDate);
};

/** True when the current time is strictly after the rental end instant (server should enforce the same rule). */
export const isRentalPeriodEnded = (
  endDate: string | undefined | null,
  now: Date = new Date(),
): boolean => {
  if (!endDate) return false;
  return now.getTime() > getBookingPeriodEndInstant(endDate).getTime();
};

export const completionProgress = (
  booking: Pick<Booking, "status" | "completion">,
): { renterDone: boolean; ownerDone: boolean; bothDone: boolean } => {
  if (booking.status === "COMPLETED") {
    return { renterDone: true, ownerDone: true, bothDone: true };
  }
  const renterDone = !!booking.completion?.renterConfirmedAt;
  const ownerDone = !!booking.completion?.ownerConfirmedAt;
  return { renterDone, ownerDone, bothDone: renterDone && ownerDone };
};

const formatRate = (value: number | undefined): string =>
  typeof value === "number" && !Number.isNaN(value) ? value.toFixed(2) : "0.00";

const normalizeRate = (
  value: number | string | null | undefined,
): number | undefined => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
};

export const calculateBookingPreview = (
  listing: Listing | null | undefined,
  startDate: string,
  endDate: string,
  unitPreference: BookingPricingUnit = "AUTO",
): BookingPreview | null => {
  if (!listing) return null;

  const start = isDateOnlyString(startDate)
    ? toUtcDate(startDate)
    : parseISO(startDate);
  const end = isDateOnlyString(endDate)
    ? toUtcDate(endDate, true)
    : parseISO(endDate);
  if (start > end) return null;

  const msPerHour = 1000 * 60 * 60;
  const rawHours = Math.ceil((end.getTime() - start.getTime()) / msPerHour);
  const hours = Math.max(1, rawHours);
  const days = Math.max(1, Math.ceil(hours / 24));
  const weeks = Math.max(1, Math.ceil(days / 7));

  const hourlyRate = normalizeRate(listing.hourlyRate);
  const dailyRate = normalizeRate(listing.dailyRate ?? listing.pricePerDay);
  const weeklyRate = normalizeRate(listing.weeklyRate);

  if (hourlyRate == null && dailyRate == null && weeklyRate == null)
    return null;

  type Candidate = {
    unit: BookingPricingUnit;
    label: string;
    quantity: number;
    rate: number;
    subtotal: number;
    breakdown: string[];
  };

  const candidates: Candidate[] = [];

  if (hourlyRate != null) {
    candidates.push({
      unit: "HOUR",
      label: "Hourly",
      quantity: hours,
      rate: hourlyRate,
      subtotal: hours * hourlyRate,
      breakdown: [
        `${hours} ${hours === 1 ? "hour" : "hours"} × $${formatRate(hourlyRate)}/hour`,
      ],
    });
  }

  if (dailyRate != null) {
    candidates.push({
      unit: "DAY",
      label: "Daily",
      quantity: days,
      rate: dailyRate,
      subtotal: days * dailyRate,
      breakdown: [
        `${days} ${days === 1 ? "day" : "days"} × $${formatRate(dailyRate)}/day`,
      ],
    });
  }

  if (weeklyRate != null) {
    const fullWeeks = Math.floor(days / 7);
    const remainderDays = days % 7;
    const remainderHours = remainderDays * 24;

    if (fullWeeks > 0 && remainderDays > 0) {
      const remainderOptions: Array<{ subtotal: number; breakdown: string[] }> =
        [];

      if (dailyRate != null) {
        remainderOptions.push({
          subtotal: remainderDays * dailyRate,
          breakdown: [
            `${remainderDays} ${remainderDays === 1 ? "day" : "days"} × $${formatRate(dailyRate)}/day`,
          ],
        });
      }

      if (hourlyRate != null) {
        remainderOptions.push({
          subtotal: remainderHours * hourlyRate,
          breakdown: [
            `${remainderHours} ${remainderHours === 1 ? "hour" : "hours"} × $${formatRate(hourlyRate)}/hour`,
          ],
        });
      }

      if (remainderOptions.length > 0) {
        const bestRemainder = remainderOptions.reduce((best, option) =>
          option.subtotal < best.subtotal ? option : best,
        );
        candidates.push({
          unit: "AUTO",
          label: "Weekly + remainder",
          quantity: days,
          rate: weeklyRate,
          subtotal: fullWeeks * weeklyRate + bestRemainder.subtotal,
          breakdown: [
            `${fullWeeks} ${fullWeeks === 1 ? "week" : "weeks"} × $${formatRate(weeklyRate)}/week`,
            ...bestRemainder.breakdown,
          ],
        });
      }
    }

    candidates.push({
      unit: "WEEK",
      label: "Weekly",
      quantity: weeks,
      rate: weeklyRate,
      subtotal: weeks * weeklyRate,
      breakdown: [
        `${weeks} ${weeks === 1 ? "week" : "weeks"} × $${formatRate(weeklyRate)}/week`,
      ],
    });
  }

  const filteredCandidates =
    unitPreference === "AUTO"
      ? candidates
      : candidates.filter((candidate) => candidate.unit === unitPreference);

  if (filteredCandidates.length === 0) return null;

  const best = filteredCandidates.reduce((lowest, candidate) =>
    candidate.subtotal < lowest.subtotal ? candidate : lowest,
  );

  const subtotal = best.subtotal;
  const serviceFee = Math.round(subtotal * 0.1 * 100) / 100;
  const total = Math.round((subtotal + serviceFee) * 100) / 100;

  return {
    unit: best.unit,
    unitLabel: best.label,
    quantity: best.quantity,
    rate: best.rate,
    subtotal,
    serviceFee,
    total,
    hours,
    days,
    weeks,
    breakdown: best.breakdown,
  };
};
