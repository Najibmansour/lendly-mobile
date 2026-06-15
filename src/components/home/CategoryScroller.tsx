import { useRouter } from "expo-router";
import {
  Bike,
  BookOpen,
  Box,
  Dumbbell,
  Gamepad2,
  Guitar,
  Laptop,
  Sofa,
  Wrench,
  Zap,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";
import { CategoryItem } from "../../types/api";

interface CategoryScrollerProps {
  categories: CategoryItem[];
  city?: string;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  bikes: Bike,
  mobility: Zap,
  tools: Wrench,
  electronics: Laptop,
  sports: Dumbbell,
  furniture: Sofa,
  books: BookOpen,
  music: Guitar,
  toys: Gamepad2,
  other: Box,
};

export function CategoryScroller({
  categories,
  city = "Paris",
}: CategoryScrollerProps) {
  const router = useRouter();

  if (!categories || categories.length === 0) {
    return null;
  }

  const handleCategoryPress = (categoryName: string) => {
    const params = new URLSearchParams();
    params.append("city", city);
    params.append("category", categoryName);
    router.push(`/browse?${params.toString()}`);
  };

  return (
    <View className="py-4">
      <View className="px-4 mb-3">
        <Text className="text-lg font-semibold text-black/95">Categories</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
      >
        {categories.map((category) => {
          const Icon = CATEGORY_ICONS[category.name] || Box;
          return (
            <TouchableOpacity
              key={category.name}
              onPress={() => handleCategoryPress(category.name)}
              className="items-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <View className="size-14 bg-notion-warm-white border border-border rounded-xl items-center justify-center mb-2">
                <Icon size={24} color={COLORS.light.notion.purple} />
              </View>
              <Text className="text-xs font-medium text-black/95 text-center">
                {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
              </Text>
              <Text className="text-xs text-notion-warm-gray-500">
                {category.count} items
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
