import { format, parseISO } from "date-fns";
import { Link } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { completionProgress } from "../../lib/booking";
import { Booking } from "../../types/api";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";

interface BookingCardProps {
  booking: Booking;
  role: "renter" | "owner";
}

export function BookingCard({ booking, role }: BookingCardProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "PENDING":
        return "default";
      case "CONFIRMED":
        return "secondary"; // teal
      case "DECLINED":
      case "CANCELLED":
        return "destructive"; // orange
      case "COMPLETED":
        return "default"; // purple
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Pending";
      case "CONFIRMED":
        return "Accepted";
      case "DECLINED":
        return "Declined";
      case "CANCELLED":
        return "Canceled";
      case "COMPLETED":
        return "Completed";
      default:
        return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    }
  };

  const formatBookingDate = (date?: string, dateFormat = "MMM d") => {
    if (!date) return "Unknown date";
    try {
      return format(parseISO(date), dateFormat);
    } catch {
      return "Invalid date";
    }
  };

  const { bothDone, renterDone, ownerDone } = completionProgress(booking);
  let completionSubtitle: string | null = null;
  if (booking.status === "CONFIRMED" && !bothDone) {
    if (!renterDone && !ownerDone) {
      completionSubtitle = "Close booking after rental ends (both confirm)";
    } else if (renterDone && !ownerDone) {
      completionSubtitle = "Awaiting host confirmation";
    } else if (!renterDone && ownerDone) {
      completionSubtitle = "Awaiting renter confirmation";
    }
  }

  const counterpartyLabel =
    role === "owner"
      ? `Renter: ${booking.renter?.firstName ?? "—"}`
      : `Host: ${booking.listing?.owner?.firstName ?? booking.listing?.ownerId ?? "—"}`;

  return (
    <Link href={`/booking/${booking.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="mb-4">
          <CardContent className="p-4">
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1">
                <Text className="font-bold text-lg mb-1 text-black/95">
                  {booking.listing?.title || "Unknown Listing"}
                </Text>
                <Text className="text-sm text-notion-warm-gray-500">
                  {formatBookingDate(booking.startAt, "MMM d")} -{" "}
                  {formatBookingDate(booking.endAt, "MMM d, yyyy")}
                </Text>
                {completionSubtitle ? (
                  <Text className="text-xs text-notion-purple mt-1 font-medium">
                    {completionSubtitle}
                  </Text>
                ) : null}
              </View>
              <Badge
                variant={getStatusVariant(booking.status)}
                className="capitalize"
              >
                {getStatusLabel(booking.status)}
              </Badge>
            </View>

            <View className="flex-row justify-between items-end mt-2">
              <Text className="text-sm text-notion-warm-gray-500">
                {counterpartyLabel}
              </Text>
              <Text className="font-bold text-lg text-black/95">
                ${booking.subtotal}
              </Text>
            </View>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
