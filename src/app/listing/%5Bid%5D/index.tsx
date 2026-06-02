import { useQuery } from "@tanstack/react-query";
import { Image as ExpoImage } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Calendar, MapPin, User } from "lucide-react-native";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { getListing } from "../../../api/listings";
import { Button } from "../../../components/ui/button";
import { useAuth } from "../../../hooks/useAuth";

export default function ListingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const {
    data: listing,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => getListing(id!),
    enabled: !!id,
    staleTime: 0, // Always fetch fresh to see updates
  });

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !listing) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-destructive">Listing not found</Text>
      </View>
    );
  }

  const isOwner = user?.id === listing.ownerId;

  return (
    <View className="flex-1 bg-background relative">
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
        <View className="w-full h-72 bg-muted relative">
          {listing.images?.[0] ? (
            <ExpoImage
              source={{ uri: listing.images[0] }}
              className="w-full h-full object-cover"
              contentFit="cover"
            />
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-muted-foreground">No Images</Text>
            </View>
          )}
        </View>

        <View className="p-6 -mt-6 rounded-t-3xl bg-background shadow-lg">
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1 mr-4">
              <Text className="text-2xl font-bold text-foreground mb-1">
                {listing.title}
              </Text>
              <View className="flex-row items-center">
                <MapPin
                  size={16}
                  className="text-muted-foreground mr-1"
                  color="#888"
                />
                <Text className="text-muted-foreground">{listing.city}</Text>
              </View>
            </View>
            <View className="bg-primary/10 px-3 py-2 rounded-lg">
              <Text className="text-lg font-bold text-primary">
                ${listing.pricePerDay}
              </Text>
              <Text className="text-xs text-primary text-center">/day</Text>
            </View>
          </View>

          <View className="border-t border-border py-4 mb-4 space-y-3">
            <View className="flex-row items-center mb-2">
              <User
                size={16}
                className="text-muted-foreground mr-2"
                color="#888"
              />
              <Text className="text-sm font-medium">
                Owner ID: {listing.ownerId}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Calendar
                size={16}
                className="text-muted-foreground mr-2"
                color="#888"
              />
              <Text className="text-sm text-muted-foreground">
                {listing.category}
              </Text>
            </View>
          </View>

          <View className="border-t border-border py-4 mb-4 space-y-3">
            <Text className="text-lg font-semibold">Pricing</Text>
            <View className="space-y-2">
              {listing.hourlyRate != null ? (
                <Text className="text-sm text-foreground">
                  Hourly: ${listing.hourlyRate.toFixed(2)}/hour
                </Text>
              ) : null}
              {listing.dailyRate != null || listing.pricePerDay != null ? (
                <Text className="text-sm text-foreground">
                  Daily: $
                  {((listing.dailyRate ?? listing.pricePerDay) || 0).toFixed(2)}
                  /day
                </Text>
              ) : null}
              {listing.weeklyRate != null ? (
                <Text className="text-sm text-foreground">
                  Weekly: ${listing.weeklyRate.toFixed(2)}/week
                </Text>
              ) : null}
              {!listing.hourlyRate &&
              !listing.dailyRate &&
              listing.pricePerDay == null &&
              !listing.weeklyRate ? (
                <Text className="text-sm text-destructive">
                  No pricing is configured for this listing.
                </Text>
              ) : null}
            </View>
          </View>

          <Text className="text-lg font-semibold mb-2">Description</Text>
          <Text className="text-base text-muted-foreground leading-6">
            {listing.description}
          </Text>
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-background border-t border-border">
        {isOwner ? (
          <View className="flex-row space-x-2">
            <Button
              className="flex-1"
              variant="outline"
              onPress={() => router.push(`/listing/${listing.id}/edit`)}
            >
              Edit Listing
            </Button>
            <Button
              className="flex-1"
              onPress={() => router.push(`/listing/${listing.id}/availability`)}
            >
              Manage Availability
            </Button>
          </View>
        ) : (
          <Button
            className="w-full"
            size="lg"
            onPress={() => {
              router.push({
                pathname: "/book/[id]",
                params: { id: listing.id },
              });
            }}
          >
            Check Availability
          </Button>
        )}
      </View>
    </View>
  );
}
