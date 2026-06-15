/**
 * Listing utilities for data processing and display logic
 */

export interface PricingInfo {
  primary: { rate: number; unit: string } | null;
  secondary: { rate: number; unit: string }[];
  hasAny: boolean;
}

/**
 * Smart pricing logic: show only available rates, intelligently ordered
 * Priority: hourly > daily > weekly
 */
export function formatPricingInfo(
  hourlyRate?: string | number | null,
  dailyRate?: string | number | null,
  weeklyRate?: string | number | null,
): PricingInfo {
  const parseRate = (
    val: string | number | undefined | null,
  ): number | null => {
    if (val == null) return null;
    const num = typeof val === "string" ? parseFloat(val) : val;
    return Number.isFinite(num) ? num : null;
  };

  const hourly = parseRate(hourlyRate);
  const daily = parseRate(dailyRate);
  const weekly = parseRate(weeklyRate);

  let primary: { rate: number; unit: string } | null = null;
  const secondary: { rate: number; unit: string }[] = [];

  // Priority: hourly > daily > weekly
  if (hourly != null) {
    primary = { rate: hourly, unit: "hour" };
    if (daily != null) secondary.push({ rate: daily, unit: "day" });
    if (weekly != null) secondary.push({ rate: weekly, unit: "week" });
  } else if (daily != null) {
    primary = { rate: daily, unit: "day" };
    if (weekly != null) secondary.push({ rate: weekly, unit: "week" });
  } else if (weekly != null) {
    primary = { rate: weekly, unit: "week" };
  }

  return {
    primary,
    secondary,
    hasAny: primary != null,
  };
}

/**
 * Format rate for display: "$6/hour"
 */
export function formatRate(rate: number, unit: string): string {
  return `$${rate.toFixed(unit === "hour" ? 0 : 2)}/${unit}`;
}

/**
 * Format full pricing display
 * e.g., "$6/hour or $45/day"
 */
export function formatPricingDisplay(pricing: PricingInfo): string {
  if (!pricing.hasAny) return "Contact owner for pricing";

  if (pricing.primary == null) return "Contact owner for pricing";

  const parts = [formatRate(pricing.primary.rate, pricing.primary.unit)];

  if (pricing.secondary.length > 0) {
    const secondaryStr = pricing.secondary
      .map((s) => formatRate(s.rate, s.unit))
      .join(" or ");
    return `${parts[0]} or ${secondaryStr}`;
  }

  return parts[0];
}

/**
 * Sanitize and truncate title
 * Handle gibberish/bad titles by truncating at word boundary
 */
export function formatTitle(title: string, maxLength = 60): string {
  if (!title) return "Untitled";

  const trimmed = title.trim();

  if (trimmed.length <= maxLength) return trimmed;

  // Truncate at word boundary
  const truncated = trimmed.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");

  if (lastSpace > 0) {
    return truncated.substring(0, lastSpace) + "...";
  }

  return truncated + "...";
}

/**
 * Get initials from name for avatar fallback
 * e.g., "Najib Mansour" => "NM"
 */
export function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.charAt(0) || "";
  const last = lastName?.charAt(0) || "";
  return (first + last).toUpperCase() || "?";
}

/**
 * Map condition to semantic color
 */
export function getConditionColor(
  condition?: string,
): "green" | "teal" | "orange" | null {
  if (!condition) return null;

  const normalizedCondition = condition.toLowerCase();

  if (
    normalizedCondition.includes("new") ||
    normalizedCondition.includes("like")
  )
    return "green"; // #1aae39
  if (normalizedCondition.includes("good")) return "teal"; // #2a9d99
  if (normalizedCondition.includes("fair")) return "orange"; // #dd5b00

  return null;
}

/**
 * Get color value for condition badge
 */
export function getConditionColorValue(
  color: "green" | "teal" | "orange" | null,
): string {
  if (color === "green") return "hsl(135 85% 35%)";
  if (color === "teal") return "hsl(175 70% 40%)";
  if (color === "orange") return "hsl(25 100% 45%)";
  return "hsl(30 5% 40%)";
}

/**
 * Format description with "Read more" support
 * Returns { displayText, isTruncated, fullText }
 */
export function formatDescription(
  description: string,
  maxChars = 300,
): {
  displayText: string;
  isTruncated: boolean;
  fullText: string;
} {
  if (!description)
    return { displayText: "No description", isTruncated: false, fullText: "" };

  const trimmed = description.trim();

  if (trimmed.length <= maxChars) {
    return { displayText: trimmed, isTruncated: false, fullText: trimmed };
  }

  // Truncate at sentence boundary if possible
  let displayText = trimmed.substring(0, maxChars);
  const lastPeriod = displayText.lastIndexOf(".");
  const lastSpace = displayText.lastIndexOf(" ");

  if (lastPeriod > maxChars * 0.8) {
    displayText = trimmed.substring(0, lastPeriod + 1);
  } else if (lastSpace > 0) {
    displayText = trimmed.substring(0, lastSpace) + "...";
  } else {
    displayText += "...";
  }

  return { displayText, isTruncated: true, fullText: trimmed };
}

/**
 * Get rating display text (only for real data)
 * Don't show fake ratings
 */
export function formatRating(
  reviewCount?: number,
  rating?: number,
): string | null {
  // Only show if real data exists
  if (reviewCount === undefined || reviewCount === null || reviewCount === 0) {
    return null;
  }

  if (rating === undefined || rating === null) {
    return null;
  }

  return `${rating.toFixed(1)} stars (${reviewCount} ${
    reviewCount === 1 ? "review" : "reviews"
  })`;
}

/**
 * Get lender status text
 */
export function getLenderStatus(
  reviewCount?: number,
): "No reviews yet" | "New lender" {
  return "No reviews yet";
}

/**
 * Check if URL is valid (basic check)
 */
export function isValidImageUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Format time since creation
 * e.g., "3 days ago"
 */
export function formatPostedTime(createdAt?: string): string {
  if (!createdAt) return "Recently posted";

  try {
    const date = new Date(createdAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Posted today";
    if (diffDays === 1) return "Posted yesterday";
    if (diffDays < 30) return `Posted ${diffDays} days ago`;

    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths === 1) return "Posted last month";
    if (diffMonths < 12) return `Posted ${diffMonths} months ago`;

    return "Posted a while ago";
  } catch {
    return "Recently posted";
  }
}
