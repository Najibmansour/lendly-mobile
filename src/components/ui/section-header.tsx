import { ChevronRight } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel = "See all",
  onActionPress,
}: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-4 py-3">
      <View className="flex-1">
        <Text className="text-lg font-semibold text-black/95">{title}</Text>
        {subtitle && (
          <Text className="text-sm text-notion-warm-gray-500 mt-0.5">
            {subtitle}
          </Text>
        )}
      </View>
      {onActionPress && (
        <TouchableOpacity
          onPress={onActionPress}
          className="flex-row items-center ml-2 active:opacity-70"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text className="text-sm font-medium text-primary">
            {actionLabel}
          </Text>
          <ChevronRight
            size={16}
            color={COLORS.light.notion.purple}
            className="ml-1"
          />
        </TouchableOpacity>
      )}
    </View>
  );
}
