import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import locations from "../../data/locations.json";
import { useTaxonomy } from "../../hooks/useTaxonomy";

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  city?: string;
}

interface FilterState {
  category: string;
  city: string;
  sort: string;
}

const CITIES = [
  { label: "All cities", value: "all" },
  ...locations.map((location) => ({
    label: location.city,
    value: location.city,
  })),
];

const SORTS = [
  { label: "Newest", value: "newest" },
  { label: "Lowest price", value: "price" },
];

export function FilterBottomSheet({
  visible,
  onClose,
  city = "Paris",
}: FilterBottomSheetProps) {
  const router = useRouter();
  const { data: taxonomy } = useTaxonomy();

  const categoryOptions = useMemo(() => {
    const taxonomyCategories = taxonomy?.categories ?? [];
    return [
      { label: "All", value: "all" },
      ...taxonomyCategories
        .slice()
        .sort(
          (a, b) =>
            (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
            a.name.localeCompare(b.name),
        )
        .map((category) => ({
          label: category.name,
          value: category.slug,
        })),
    ];
  }, [taxonomy]);

  const [filters, setFilters] = useState<FilterState>({
    category: "all",
    city: city ?? "all",
    sort: "newest",
  });

  useEffect(() => {
    if (visible) {
      setFilters((current) => ({
        ...current,
        city: city ?? "all",
      }));
    }
  }, [city, visible]);

  const handleCategorySelect = (value: string) => {
    setFilters({ ...filters, category: value });
  };

  const handleCitySelect = (value: string) => {
    setFilters({ ...filters, city: value });
  };

  const handleSortSelect = (value: string) => {
    setFilters({ ...filters, sort: value });
  };

  const handleApplyFilters = () => {
    const params = new URLSearchParams();

    if (filters.category && filters.category !== "all") {
      params.append("category", filters.category);
    }

    if (filters.city && filters.city !== "all") {
      params.append("city", filters.city);
    }

    if (filters.sort && filters.sort !== "newest") {
      params.append("sort", filters.sort);
    }

    const path = params.toString()
      ? (`/browse?${params.toString()}` as `/browse?${string}`)
      : ("/browse" as "/browse");
    router.push(path);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      category: "all",
      city: city ?? "all",
      sort: "newest",
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl h-2/3">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-neutral-100">
            <Text className="text-lg font-semibold text-black">Filters</Text>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <X size={24} color="#000" />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView
            className="flex-1 p-4 "
            showsVerticalScrollIndicator={false}
          >
            {/* Category Filter */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-black mb-3">
                Category
              </Text>
              <View className="gap-2">
                {categoryOptions.map((cat) => (
                  <Pressable
                    key={cat.value}
                    onPress={() => handleCategorySelect(cat.value)}
                    className={`px-4 py-3 rounded-lg border ${
                      filters.category === cat.value
                        ? "bg-primary/10 border-primary"
                        : "bg-neutral-50 border-neutral-200"
                    }`}
                  >
                    <Text
                      className={`font-medium ${
                        filters.category === cat.value
                          ? "text-primary"
                          : "text-neutral-900"
                      }`}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* City Filter */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-black mb-3">
                City
              </Text>
              <View className="gap-2">
                {CITIES.map((c) => (
                  <Pressable
                    key={c.value}
                    onPress={() => handleCitySelect(c.value)}
                    className={`px-4 py-3 rounded-lg border ${
                      filters.city === c.value
                        ? "bg-primary/10 border-primary"
                        : "bg-neutral-50 border-neutral-200"
                    }`}
                  >
                    <Text
                      className={`font-medium ${
                        filters.city === c.value
                          ? "text-primary"
                          : "text-neutral-900"
                      }`}
                    >
                      {c.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Sort Filter */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-black mb-3">
                Sort By
              </Text>
              <View className="gap-2">
                {SORTS.map((s) => (
                  <Pressable
                    key={s.value}
                    onPress={() => handleSortSelect(s.value)}
                    className={`px-4 py-3 rounded-lg border ${
                      filters.sort === s.value
                        ? "bg-primary/10 border-primary"
                        : "bg-neutral-50 border-neutral-200"
                    }`}
                  >
                    <Text
                      className={`font-medium ${
                        filters.sort === s.value
                          ? "text-primary"
                          : "text-neutral-900"
                      }`}
                    >
                      {s.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="p-4 border-t border-neutral-100 gap-3">
            <Pressable
              onPress={handleResetFilters}
              className="py-3 rounded-full border border-neutral-300 bg-white"
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="text-center font-semibold text-neutral-900">
                Reset Filters
              </Text>
            </Pressable>
            <Pressable
              onPress={handleApplyFilters}
              className="py-3 rounded-full bg-primary"
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="text-center font-semibold text-white">
                Apply Filters
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
