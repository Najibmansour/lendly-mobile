import { getListing } from "@/src/api/listings";
import { Button } from "@/src/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Calendar, MapPin, User } from "lucide-react-native";
import { ActivityIndicator, Image, ScrollView, Text, View } from "react-native";

export default function ListingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const {
    data: listing,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => getListing(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  if (isError || !listing) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-destructive">Listing not found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white relative">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerTransparent: true,
          headerTintColor: "#fff",
        }}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Image */}
        <View className="w-full h-72 bg-notion-warm-white relative">
          {listing.images?.[0] ? (
            <Image
              source={{ uri: listing.images[0] }}
              className="w-full h-full object-cover"
            />
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-notion-warm-gray-500">No Images</Text>
            </View>
          )}
        </View>

        <View className="p-6 -mt-6 rounded-t-3xl bg-white shadow-card border-t border-black/10">
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1 mr-4">
              <Text className="text-2xl font-bold text-black/95 mb-1">
                {listing.title}
              </Text>
              <View className="flex-row items-center">
                <MapPin
                  size={16}
                  className="text-notion-warm-gray-500 mr-1"
                  color="#615d59"
                />
                <Text className="text-notion-warm-gray-500">
                  {listing.city}
                </Text>
              </View>
            </View>
            <View className="bg-notion-badge-bg px-3 py-2 rounded-lg border border-notion-purple/20">
              <Text className="text-lg font-bold text-notion-purple">
                ${listing.pricePerDay}
              </Text>
              <Text className="text-xs text-notion-purple text-center">
                /day
              </Text>
            </View>
          </View>

          <View className="border-t border-black/10 py-4 mb-4">
            <View className="flex-row items-center mb-2">
              <User
                size={16}
                className="text-notion-warm-gray-500 mr-2"
                color="#615d59"
              />
              <Text className="text-sm font-medium text-black/95">
                Owner ID: {listing.ownerId}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Calendar
                size={16}
                className="text-notion-warm-gray-500 mr-2"
                color="#615d59"
              />
              <Text className="text-sm text-notion-warm-gray-500">
                {listing.category}
              </Text>
            </View>
          </View>

          <Text className="text-lg font-semibold mb-2 text-black/95">
            Description
          </Text>
          <Text className="text-base text-notion-warm-gray-500 leading-6">
            {listing.description}
          </Text>
        </View>
      </ScrollView>

      {/* Book Button Footer */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-black/10">
        <Button
          className="w-full"
          size="lg"
          onPress={() => {
            // Navigate to Quote/Book screen
            router.push({ pathname: "/book/[id]", params: { id: listing.id } });
          }}
        >
          Check Availability
        </Button>
      </View>
    </View>
  );
}
