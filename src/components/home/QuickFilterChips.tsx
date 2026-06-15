import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface QuickFilterChip {
  label: string;
  filterKey: string;
  filterValue: string;
}

const QUICK_FILTER_CHIPS: QuickFilterChip[] = [
  { label: "Available Today", filterKey: "availability", filterValue: "today" },
  { label: "Affordable", filterKey: "sort", filterValue: "price" },
  { label: "Bikes", filterKey: "category", filterValue: "bikes" },
  { label: "Mobility", filterKey: "category", filterValue: "mobility" },
  { label: "Newest", filterKey: "sort", filterValue: "newest" },
];

interface QuickFilterChipsProps {
  city?: string;
}

export function QuickFilterChips({ city }: QuickFilterChipsProps) {
  const router = useRouter();

  const handleChipPress = (chip: QuickFilterChip) => {
    const params = new URLSearchParams();
    if (city) {
      params.append("city", city);
    }
    params.append(chip.filterKey, chip.filterValue);
    router.push(`/browse?${params.toString()}`);
  };

  return (
    <View className="px-4 py-2">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ gap: 8 }}
      >
        {QUICK_FILTER_CHIPS.map((chip) => (
          <TouchableOpacity
            key={`${chip.filterKey}-${chip.filterValue}`}
            onPress={() => handleChipPress(chip)}
            className="px-4 py-2.5 bg-primary/10 rounded-full active:opacity-70"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text className="text-sm font-medium text-primary whitespace-nowrap">
              {chip.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
