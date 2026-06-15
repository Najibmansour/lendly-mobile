import {
    formatRating,
    getInitials,
    getLenderStatus,
} from "@/src/lib/listing-utils";
import { User } from "@/src/types/api";
import { ChevronRight } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface OwnerCardProps {
  owner?: User;
  onViewProfile?: () => void;
  reviewCount?: number;
  rating?: number;
}

export function OwnerCard({
  owner,
  onViewProfile,
  reviewCount,
  rating,
}: OwnerCardProps) {
  if (!owner) {
    return (
      <View className="mb-4">
        <Text className="text-notion-warm-gray-500">Unknown Owner</Text>
      </View>
    );
  }

  const ratingText = formatRating(reviewCount, rating);
  const lenderStatus = !ratingText ? getLenderStatus(reviewCount) : null;

  const initials = getInitials(owner.firstName, owner.lastName);
  const fullName = `${owner.firstName || ""} ${owner.lastName || ""}`.trim();

  return (
    <TouchableOpacity
      onPress={onViewProfile}
      activeOpacity={0.7}
      className="flex-row items-center mb-4"
    >
      <View className="size-10 rounded-full bg-notion-purple/10 justify-center items-center mr-3">
        <Text className="text-sm font-bold text-notion-purple">{initials}</Text>
      </View>

      <View className="flex-1">
        <Text className="text-base font-semibold text-black/95">
          {fullName || "Unknown"}
        </Text>
        {ratingText ? (
          <Text className="text-sm text-notion-warm-gray-500">
            {ratingText}
          </Text>
        ) : (
          <Text className="text-sm text-notion-warm-gray-500">
            {lenderStatus}
          </Text>
        )}
      </View>
      <ChevronRight size={20} color={COLORS.light.notion.purple} />
    </TouchableOpacity>
  );
}
