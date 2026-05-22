import { Link } from "expo-router";
import { Heart, MapPin } from "lucide-react-native";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Listing } from "../../types/api";
import { Card, CardContent } from "../ui/card";

interface ListingCardProps {
  listing: Listing;
}

function formatPrice(price: any): string {
  if (price === undefined || price === null) {
    return "Contact";
  }

  // Convert to number if it's a string
  const numPrice =
    typeof price === "string" ? parseFloat(price) : Number(price);

  // Check if it's a valid number
  if (isNaN(numPrice) || numPrice <= 0) {
    return "Contact";
  }

  return `€${numPrice.toFixed(2)}`;
}

export function ListingCard({ listing }: ListingCardProps) {
  // Get the first available price from the listing
  const displayPrice =
    listing.pricePerDay ||
    listing.hourlyRate ||
    listing.dailyRate ||
    listing.weeklyRate;

  const priceLabel = displayPrice
    ? `From ${formatPrice(displayPrice)}`
    : "Contact";

  return (
    <Link href={`/listing/${listing.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="flex-1 overflow-hidden m-2">
          <View className="h-48 w-full bg-neutral-100 relative rounded-t-lg">
            {listing.images?.[0] ? (
              <Image
                source={{ uri: listing.images[0] }}
                className="w-full h-full rounded-t-lg"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center justify-center flex-1 bg-neutral-100 rounded-t-lg">
                <Text className="text-neutral-400">No Image</Text>
              </View>
            )}
            <View className="absolute top-3 right-3 bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-black/5">
              <Text className="text-black/95 text-xs font-bold">
                {priceLabel}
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
