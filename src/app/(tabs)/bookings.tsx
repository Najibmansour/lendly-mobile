import { BookingCard } from "@/src/components/domain/BookingCard";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getBookings } from "../../api/bookings";
import { useAuth } from "../../hooks/useAuth";
import { cn } from "../../theme/cn";

export default function BookingsScreen() {
  const [role, setRole] = useState<"renter" | "owner">("renter");
  const { user } = useAuth();

  const {
    data: bookings,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["bookings", role],
    queryFn: () => getBookings(role),
    enabled: !!user,
  });

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <View className="px-4 py-3 border-b border-black/10 flex-row">
        <TouchableOpacity
          onPress={() => setRole("renter")}
          className={cn(
            "flex-1 py-2 items-center border-b-2",
            role === "renter" ? "border-notion-purple" : "border-transparent",
          )}
        >
          <Text
            className={cn(
              "font-medium",
              role === "renter"
                ? "text-notion-purple"
                : "text-notion-warm-gray-500",
            )}
          >
            My Trips
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setRole("owner")}
          className={cn(
            "flex-1 py-2 items-center border-b-2",
            role === "owner" ? "border-notion-purple" : "border-transparent",
          )}
        >
          <Text
            className={cn(
              "font-medium",
              role === "owner"
                ? "text-notion-purple"
                : "text-notion-warm-gray-500",
            )}
          >
            Reservations
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={({ item }) => <BookingCard booking={item} role={role} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Text className="text-notion-warm-gray-500">
                No bookings found
              </Text>
            </View>
          }
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}
    </SafeAreaView>
  );
}
