import { format, parseISO } from "date-fns";
import { Link } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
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
      case "pending":
        return "outline";
      case "confirmed":
        return "secondary"; // teal
      case "rejected":
      case "cancelled":
        return "destructive"; // orange
      case "completed":
        return "default"; // purple
      default:
        return "outline";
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
                  {formatBookingDate(booking.startDate, "MMM d")} -{" "}
                  {formatBookingDate(booking.endDate, "MMM d, yyyy")}
                </Text>
              </View>
              <Badge
                variant={getStatusVariant(booking.status)}
                className="capitalize"
              >
                {booking.status}
              </Badge>
            </View>

            <View className="flex-row justify-between items-end mt-2">
              <Text className="text-sm text-notion-warm-gray-500">
                {role === "owner"
                  ? `Renter: ${booking.renter?.firstName}`
                  : `Owner: ${booking.listing?.ownerId}`}
              </Text>
              <Text className="font-bold text-lg text-black/95">
                ${booking.totalPrice}
              </Text>
            </View>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
