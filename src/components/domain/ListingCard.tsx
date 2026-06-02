import { Image as ExpoImage } from "expo-image";
import { Link } from "expo-router";
import { Heart, MapPin } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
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
  return `€${price.toFixed(2)}`;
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
        <Card className="flex-1 overflow-hidden m-2">
          <View className="h-48 w-full bg-neutral-100 relative rounded-t-lg">
            {listing.images?.[0] ? (
              <ExpoImage
                source={{ uri: listing.images[0] }}
                className="w-full h-full rounded-t-lg"
                contentFit="cover"
              />
            ) : (
              <View className="items-center justify-center flex-1 bg-neutral-100 rounded-t-lg">
                <Text className="text-neutral-400">No Image</Text>
              </View>
            )}
            <View className="absolute top-3 right-3 bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-black/5">
              <Text className="text-black/95 text-xs font-bold">
                {displayPrice ? `From ${formatPrice(displayPrice)}` : "Contact"}
              </Text>
            </View>
            <TouchableOpacity className="absolute top-3 left-3 p-2 bg-white/95 rounded-lg shadow-sm">
              <Heart size={18} color="#7c3aed" />
            </TouchableOpacity>
          </View>
          <CardContent className="p-4">
            <Text
              className="text-base font-semibold text-black/95 mb-2"
              numberOfLines={1}
            >
              {listing.title}
            </Text>
            <View className="flex-row items-center mb-1.5">
              <MapPin size={14} color="#999" className="mr-1" />
              <Text className="text-sm text-neutral-600">{listing.city}</Text>
            </View>
            <Text className="text-xs text-neutral-500" numberOfLines={1}>
              {listing.category}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
