import { Link } from "expo-router";
import { User } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";
import { ListingSearch } from "./ListingSearch";

interface TopNavProps {
  search: string;
  category: string;
  city: string;
  area: string;
  sort: "newest" | "price";
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onAreaChange: (value: string) => void;
  onSortChange: (value: "newest" | "price") => void;
}

export function TopNav({
  search,
  category,
  city,
  area,
  sort,
  onSearchChange,
  onCategoryChange,
  onCityChange,
  onAreaChange,
  onSortChange,
}: TopNavProps) {
  return (
    <View className="bg-white border-b border-border">
      <View className="px-4 pt-3 pb-2 flex-row items-center justify-between">
        <View>
          <Text className="text-4xl font-bold text-primary ">Lendly</Text>
        </View>
        <Link href="/(tabs)/profile" asChild>
          <TouchableOpacity className="rounded-full bg-notion-warm-white border border-border p-2">
            <User size={24} color={COLORS.light.notion.purple} />
          </TouchableOpacity>
        </Link>
      </View>
      <View className="px-5 pb-5">
        <ListingSearch
          search={search}
          category={category}
          city={city}
          area={area}
          sort={sort}
          onSearchChange={onSearchChange}
          onCategoryChange={onCategoryChange}
          onCityChange={onCityChange}
          onAreaChange={onAreaChange}
          onSortChange={onSortChange}
        />
      </View>
    </View>
  );
}
