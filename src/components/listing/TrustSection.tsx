import { CheckCircle, Flag, Lock, MessageSquare } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface TrustSectionProps {
  onReport?: () => void;
}

const trustIndicators = [
  {
    icon: Lock,
    title: "Secure booking",
    description: "Payments held safely until item is returned",
  },
  {
    icon: CheckCircle,
    title: "Verified profile",
    description: "Identity verified before booking",
  },
  {
    icon: MessageSquare,
    title: "In-app contact",
    description: "Communicate directly through Lendly",
  },
];

export function TrustSection({ onReport }: TrustSectionProps) {
  return (
    <View className="bg-white rounded-2xl border border-border p-4 mb-6">
      <Text className="text-lg font-semibold text-black/95 mb-4">
        Safety & Trust
      </Text>

      {/* Trust Indicators */}
      {trustIndicators.map((indicator, index) => {
        const Icon = indicator.icon;
        return (
          <View
            key={index}
            className={`flex-row items-start ${
              index !== trustIndicators.length - 1
                ? "mb-4 pb-4 border-b border-black/5"
                : "mb-0"
            }`}
          >
            <View className="size-10 rounded-full bg-notion-badge-bg justify-center items-center mr-3 flex-shrink-0">
              <Icon
                size={18}
                color={COLORS.light.notion.purple}
                strokeWidth={2}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-black/95 mb-0.5">
                {indicator.title}
              </Text>
              <Text className="text-xs text-notion-warm-gray-500 leading-4">
                {indicator.description}
              </Text>
            </View>
          </View>
        );
      })}

      {/* Report Listing Link */}
      <TouchableOpacity
        onPress={onReport}
        className="flex-row items-center mt-4 pt-4 border-t border-black/5"
      >
        <Flag size={16} color="#dd5b00" className="mr-2" strokeWidth={2} />
        <Text className="text-sm font-semibold text-orange-600">
          Report this listing
        </Text>
      </TouchableOpacity>
    </View>
  );
}
