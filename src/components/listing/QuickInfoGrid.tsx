import { formatPostedTime } from "@/src/lib/listing-utils";
import { Calendar, Clock, Tag } from "lucide-react-native";
import { Text, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface QuickInfoGridProps {
  category?: string;
  condition?: string;
  createdAt?: string;
}

export function QuickInfoGrid({
  category,
  condition,
  createdAt,
}: QuickInfoGridProps) {
  const items = [];

  if (category) {
    items.push({
      icon: Tag,
      label: "Category",
      value: category,
    });
  }

  if (condition) {
    items.push({
      icon: Clock,
      label: "Condition",
      value: condition,
    });
  }

  if (createdAt) {
    items.push({
      icon: Calendar,
      label: "Posted",
      value: formatPostedTime(createdAt),
    });
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <View className="bg-white rounded-2xl border border-border p-4 mb-6">
      <View className="flex-row flex-wrap">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <View
              key={index}
              className={`${
                index % 2 === 0 ? "w-1/2" : "w-1/2"
              } mb-4 ${index % 2 === 1 || index === items.length - 1 ? "" : ""}`}
            >
              <View className="flex-row items-start">
                <Icon
                  size={16}
                  color={COLORS.light.notion.warmGray500}
                  className="mr-2 mt-0.5"
                  strokeWidth={2}
                />
                <View className="flex-1">
                  <Text className="text-xs font-semibold text-notion-warm-gray-500 mb-0.5">
                    {item.label}
                  </Text>
                  <Text className="text-sm font-medium text-black/95">
                    {item.value}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
