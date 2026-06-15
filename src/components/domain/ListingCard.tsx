import { Image as ExpoImage } from "expo-image";
import { Link } from "expo-router";
import { Heart, MapPin } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";
import { Listing } from "../../types/api";
import { Card, CardContent } from "../ui/card";

interface ListingCardProps {
  listing: Listing;
}

function normalizePrice(
  value: number | string | undefined | null,
): number | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.-]+/g, "");
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function formatPrice(price: number | undefined): string {
  if (price == null || Number.isNaN(price)) return "N/A";
  return `EUR ${price.toFixed(2)}`;
}

export function ListingCard({ listing }: ListingCardProps) {
  const displayPrice = normalizePrice(
    listing.pricePerDay ??
      listing.hourlyRate ??
      listing.dailyRate ??
      listing.weeklyRate,
  );

  return (
    <Link href={`/listing/${listing.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="flex-1 overflow-hidden">
          <View className="h-44 w-full bg-notion-warm-white relative rounded-t-notion">
            {listing.images?.[0] ? (
              <ExpoImage
                source={{ uri: listing.images[0] }}
                className="w-full h-full rounded-t-notion"
                contentFit="cover"
              />
            ) : (
              <View className="items-center justify-center flex-1 bg-notion-warm-white rounded-t-notion">
                <Text className="text-notion-warm-gray-300">No Image</Text>
              </View>
            )}
            <View className="absolute top-3 right-3 bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-black/5">
              <Text className="text-black/95 text-xs font-semibold">
                {displayPrice ? `From ${formatPrice(displayPrice)}` : "Contact"}
              </Text>
            </View>
            <TouchableOpacity className="absolute top-3 left-3 p-2 bg-white/95 rounded-lg shadow-sm">
              <Heart size={18} color={COLORS.light.notion.purple} />
            </TouchableOpacity>
          </View>
          <CardContent className="p-3">
            <Text
              className="text-sm font-semibold text-black/95 mb-2"
              numberOfLines={1}
            >
              {listing.title}
            </Text>
            <View className="flex-row items-center mb-1.5">
              <MapPin
                size={14}
                color={COLORS.light.notion.warmGray300}
                className="mr-1"
              />
              <Text className="text-sm text-notion-warm-gray-500">
                {listing.city}
              </Text>
            </View>
            <Text className="text-xs text-notion-warm-gray-500" numberOfLines={1}>
              {listing.category}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
