import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import {
    acceptBooking,
    cancelBooking,
    declineBooking,
    getBooking,
} from "../../api/bookings";
import { Button } from "../../components/ui/button";

import { Badge } from "@/src/components/ui/badge";
import { Card, CardContent } from "@/src/components/ui/card";
import { useAuth } from "../../hooks/useAuth";

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBooking(id!),
    enabled: !!id,
  });

  const { mutate: accept, isPending: isAccepting } = useMutation({
    mutationFn: acceptBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      Alert.alert("Success", "Booking accepted");
    },
  });

  const { mutate: decline, isPending: isDeclining } = useMutation({
    mutationFn: declineBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      Alert.alert("Success", "Booking declined");
    },
  });

  const { mutate: cancel, isPending: isCancelling } = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      Alert.alert("Success", "Booking cancelled");
    },
  });

  if (isLoading || !booking) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  const isOwner = user?.id === booking.listing?.ownerId; // Naive check, dependent on API data structure
  // Ideally checking if (booking.listing.ownerId === user.id) is better if listing is populated.
  // Assuming booking.listing.ownerId exists.

  // Actually, let's use a safer check or pass role via params, but getting it from data is best.
  // The API type says Booking has `listing?: Listing` and `renter?: User`.
  // Listing has `ownerId`.

  const isOwnerDerived = booking.listing?.ownerId === user?.id;

  const formatBookingDate = (date?: string, dateFormat = "MMM d") => {
    if (!date) return "Unknown date";
    try {
      return format(parseISO(date), dateFormat);
    } catch {
      return "Invalid date";
    }
  };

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

  return (
    <View className="flex-1 bg-white">
      <Stack.Screen options={{ title: "Booking Details" }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card className="mb-6">
          <CardContent className="p-4 space-y-2">
            <Text className="text-2xl font-bold text-black/95">
              {booking.listing?.title}
            </Text>
            <Badge
              variant={getStatusVariant(booking.status)}
              className="capitalize self-start"
            >
              {booking.status}
            </Badge>
            <View className="flex-row justify-between py-2 border-b border-black/10">
              <Text className="text-notion-warm-gray-500">Dates</Text>
              <Text className="text-black/95">
                {formatBookingDate(booking.startDate, "MMM d")} -{" "}
                {formatBookingDate(booking.endDate, "MMM d, yyyy")}
              </Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-black/10">
              <Text className="text-notion-warm-gray-500">Total Price</Text>
              <Text className="font-bold text-black/95">
                ${booking.totalPrice}
              </Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-notion-warm-gray-500">
                {isOwnerDerived ? "Renter" : "Owner"}
              </Text>
              <Text className="text-black/95">
                {isOwnerDerived ? booking.renter?.firstName : "Host"}
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* Actions */}
        <View className="space-y-4">
          {isOwnerDerived && booking.status === "pending" && (
            <>
              <Button onPress={() => accept(booking.id)} disabled={isAccepting}>
                {isAccepting ? "Accepting..." : "Accept Booking"}
              </Button>
              <Button
                onPress={() => decline(booking.id)}
                variant="destructive"
                disabled={isDeclining}
              >
                {isDeclining ? "Declining..." : "Decline Booking"}
              </Button>
            </>
          )}

          {!isOwnerDerived &&
            (booking.status === "pending" ||
              booking.status === "confirmed") && (
              <Button
                onPress={() => cancel(booking.id)}
                variant="destructive"
                disabled={isCancelling}
              >
                {isCancelling ? "Cancelling..." : "Cancel Booking"}
              </Button>
            )}
        </View>
      </ScrollView>
    </View>
  );
}
