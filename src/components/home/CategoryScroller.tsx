import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { CategoryItem } from "../../types/api";

interface CategoryScrollerProps {
  categories: CategoryItem[];
  city?: string;
}

const CATEGORY_ICONS: Record<string, string> = {
  bikes: "🚲",
  mobility: "🛴",
  tools: "🔧",
  electronics: "💻",
  sports: "⚽",
  furniture: "🪑",
  books: "📚",
  music: "🎸",
  toys: "🧸",
  other: "📦",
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
          const icon = CATEGORY_ICONS[category.name] || "📦";
          return (
            <TouchableOpacity
              key={category.name}
              onPress={() => handleCategoryPress(category.name)}
              className="items-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <View className="w-14 h-14 bg-neutral-100 rounded-xl items-center justify-center mb-2">
                <Text className="text-2xl">{icon}</Text>
              </View>
              <Text className="text-xs font-medium text-black/95 text-center">
                {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
              </Text>
              <Text className="text-xs text-neutral-500">
                {category.count} items
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
