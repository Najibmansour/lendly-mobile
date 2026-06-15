import { getListing } from "@/src/api/listings";
import { Description } from "@/src/components/listing/Description";
import { ImageCarousel } from "@/src/components/listing/ImageCarousel";
import { LocationCard } from "@/src/components/listing/LocationCard";
import { OwnerCard } from "@/src/components/listing/OwnerCard";
import { PricingCard } from "@/src/components/listing/PricingCard";
import { QuickInfoGrid } from "@/src/components/listing/QuickInfoGrid";
import { StatusBadges } from "@/src/components/listing/StatusBadges";
import { TagsDisplay } from "@/src/components/listing/TagsDisplay";
import { TrustSection } from "@/src/components/listing/TrustSection";
import { Button } from "@/src/components/ui/button";
import { formatPricingInfo, formatTitle } from "@/src/lib/listing-utils";
import { COLORS } from "@/src/theme/tokens";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ListingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [isFavorited, setIsFavorited] = useState(false);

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
        <ActivityIndicator size="large" color={COLORS.light.primary} />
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

  // Format pricing
  const pricingInfo = formatPricingInfo(
    listing.hourlyRate,
    listing.dailyRate,
    listing.weeklyRate,
  );

  // Format title (handle gibberish)
  const displayTitle = formatTitle(listing.title);

  // Handle share
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out "${listing.title}" on Lendly! Available at ${listing.city}`,
        url: listing.imageUrl, // Include primary image
        title: listing.title,
      });
    } catch (error) {
      console.error("Share failed:", error);
    }
  };

  // Handle favorite toggle
  const handleFavoriteToggle = (newState: boolean) => {
    setIsFavorited(newState);
    // TODO: Persist to backend when auth is ready
  };

  // Handle report listing
  const handleReportListing = () => {
    Alert.alert(
      "Report Listing",
      "We take safety seriously. Please let us know what's wrong with this listing.",
      [
        {
          text: "Misleading info",
          onPress: () => console.log("Report: Misleading info"),
        },
        {
          text: "Inappropriate content",
          onPress: () => console.log("Report: Inappropriate content"),
        },
        {
          text: "Fraud/Scam",
          onPress: () => console.log("Report: Fraud/Scam"),
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  // Handle view owner profile
  const handleViewProfile = () => {
    // TODO: Navigate to owner profile
    console.log("Navigate to owner profile:", listing.owner?.id);
  };

  // Build tag name mapping (for now, empty - should fetch from taxonomy)
  // TODO: Fetch taxonomy and map tag IDs to names
  const tagNameMapping: Record<string, string> = {};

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

      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        {/* Image Carousel */}
        <ImageCarousel
          images={
            listing.images && listing.images.length
              ? listing.images
              : listing.imageUrl
                ? [listing.imageUrl]
                : []
          }
          title={displayTitle}
          onShare={handleShare}
          onFavoriteToggle={handleFavoriteToggle}
          isFavorited={isFavorited}
        />

        {/* Content Container */}
        <View className="px-4 pt-6">
          {/* Title row with inline pricing */}
          <View className="flex-row justify-between items-start mb-3">
            <Text className="text-3xl font-bold text-black/95 flex-1 pr-4">
              {displayTitle}
            </Text>

            {pricingInfo.hasAny && (
              <View className="ml-2">
                <PricingCard pricing={pricingInfo} />
              </View>
            )}
          </View>

          {/* Priority: Description first */}
          <Description description={listing.description} />

          {/* Owner Card */}
          <OwnerCard
            owner={listing.owner}
            onViewProfile={handleViewProfile}
            reviewCount={0}
            rating={undefined}
          />

          {/* Status Badges */}
          <StatusBadges
            condition={listing.condition}
            availability={listing.status}
          />

          {/* Quick Info Grid */}
          <QuickInfoGrid
            category={listing.category}
            condition={listing.condition}
            createdAt={listing.createdAt}
          />

          {/* Tags */}
          <TagsDisplay tags={listing.tags} tagNames={tagNameMapping} />

          {/* Location Card */}
          <LocationCard
            address={listing.address}
            city={listing.city}
            latitude={listing.latitude}
            longitude={listing.longitude}
          />

          {/* Trust Section */}
          <TrustSection onReport={handleReportListing} />
        </View>
      </ScrollView>

      {/* Floating Action Bar */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-border p-4">
        <View className="flex-row gap-3">
          {/* Save to Favorites */}
          <TouchableOpacity
            onPress={() => handleFavoriteToggle(!isFavorited)}
            className="flex-1 border border-notion-purple rounded-xl py-4 px-4 justify-center items-center active:bg-notion-badge-bg"
          >
            <Text className="text-base font-semibold text-notion-purple">
              Save
            </Text>
          </TouchableOpacity>

          {/* Request Booking */}
          <View className="flex-1">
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
              Request Booking
            </Button>
          </View>
        </View>
      </View>
    </View>
  );
}
