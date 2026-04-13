import { Link } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Listing } from "../../types/api";
import { Card, CardContent } from "../ui/card";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link href={`/listing/${listing.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="w-full overflow-hidden mb-4">
          <View className="h-48 w-full bg-notion-warm-white relative rounded-t-notion">
            {listing.images?.[0] ? (
              <Image
                source={{ uri: listing.images[0] }}
                className="w-full h-full object-cover rounded-t-notion"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center justify-center flex-1 bg-notion-warm-white rounded-t-notion">
                <Text className="text-notion-warm-gray-500">No Image</Text>
              </View>
            )}
            <View className="absolute top-2 right-2 bg-white/95 px-2 py-1 rounded-md shadow-card border border-black/10">
              <Text className="text-black/95 text-xs font-bold">
                ${listing.pricePerDay}/day
              </Text>
            </View>
          </View>
          <CardContent className="p-4">
            <Text
              className="text-lg font-bold text-black/95 mb-1"
              numberOfLines={1}
            >
              {listing.title}
            </Text>
            <View className="flex-row items-center text-notion-warm-gray-500 mb-1">
              <MapPin
                size={14}
                className="text-notion-warm-gray-500 mr-1"
                color="#615d59"
              />
              <Text className="text-sm text-notion-warm-gray-500">
                {listing.city}
              </Text>
            </View>
            <Text
              className="text-sm text-notion-warm-gray-500 line-clamp-2"
              numberOfLines={2}
            >
              {listing.category}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
