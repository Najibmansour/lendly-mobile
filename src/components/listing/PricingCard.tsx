import {
    formatRate,
    PricingInfo
} from "@/src/lib/listing-utils";
import { Text, View } from "react-native";

interface PricingCardProps {
  pricing: PricingInfo;
}

export function PricingCard({ pricing }: PricingCardProps) {
  if (!pricing.hasAny) {
    return null; // Don't show card if no pricing available
  }

  if (!pricing.primary) {
    return null;
  }

  return (
    <View className="bg-notion-badge-bg px-3 py-2 rounded-full">
      <Text className="text-sm font-semibold text-notion-purple">
        {formatRate(pricing.primary.rate, pricing.primary.unit)}
      </Text>
      {pricing.secondary.length > 0 && (
        <Text className="text-xs text-notion-warm-gray-500 mt-0.5">
          {pricing.secondary
            .map((s) => formatRate(s.rate, s.unit))
            .join(" or ")}
        </Text>
      )}
    </View>
  );
}
