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

export const toUtcDate = (dateString: string, endOfDay = false): Date => {
  const iso = `${dateString}T${endOfDay ? "23:59:59.999Z" : "00:00:00.000Z"}`;
  return new Date(iso);
};

export const toUtcIso = (dateString: string, endOfDay = false): string =>
  toUtcDate(dateString, endOfDay).toISOString();

/** End instant for the rental window (aligns with calendar bookings: date-only YYYY-MM-DD uses end-of-day UTC). */
export const getBookingPeriodEndInstant = (endDate: string | undefined | null): Date => {
  if (!endDate) return new Date(NaN);
  const d = endDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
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
}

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
): BookingPreview | null => {
  if (!listing) return null;

  const start = toUtcDate(startDate);
  const end = toUtcDate(endDate, true);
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

  const best = candidates.reduce((lowest, candidate) =>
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
