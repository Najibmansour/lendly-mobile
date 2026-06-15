import { MapPin } from "lucide-react-native";
import { Text, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface LocationCardProps {
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export function LocationCard({
  address,
  city,
  latitude,
  longitude,
}: LocationCardProps) {
  const displayAddress = address || city || "Location not available";

  return (
    <View className="bg-white border border-border rounded-2xl p-4 mb-6">
      <Text className="text-lg font-semibold text-black/95 mb-4">Location</Text>

      {/* Address Display */}
      <View className="flex-row items-start mb-4">
        <MapPin
          size={18}
          color={COLORS.light.notion.warmGray500}
          className="mr-2 mt-0.5"
          strokeWidth={2}
        />
        <Text className="text-base text-black/95 flex-1 leading-6">
          {displayAddress}
        </Text>
      </View>

      {/* Privacy Notice */}
      <View className="bg-notion-badge-bg rounded-xl p-3 mt-3">
        <Text className="text-xs text-notion-warm-gray-500 leading-5">
          <Text className="font-semibold">Approximate area shown.</Text> Exact
          pickup details shared after booking confirmation.
        </Text>
      </View>

      {/* Map Preview Placeholder (approximate only) */}
      {latitude && longitude && (
        <View className="mt-4 h-32 bg-notion-warm-white rounded-xl border border-border justify-center items-center">
          <Text className="text-sm text-notion-warm-gray-500 text-center px-4">
            Map preview (approximate area shown)
          </Text>
        </View>
      )}
    </View>
  );
}
