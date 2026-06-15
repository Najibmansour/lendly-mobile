import { SlidersHorizontal } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import locations from "../../data/locations.json";
import { useTaxonomy } from "../../hooks/useTaxonomy";
import { Input } from "./input";

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price", value: "price" },
] as const;

interface ListingSearchProps {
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

export function ListingSearch({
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
}: ListingSearchProps) {
  const [expanded, setExpanded] = useState(false);

  const cityOptions = useMemo(
    () => Array.from(new Set(locations.map((location) => location.city))),
    [],
  );

  const areaOptions = useMemo(() => {
    const location = locations.find((location) => location.city === city);
    return location?.areas || [];
  }, [city]);

  const { data: taxonomy } = useTaxonomy();
  const categoryOptions = useMemo(() => taxonomy?.categories ?? [], [taxonomy]);

  return (
    <View className="bg-white rounded-2xl border border-border p-3 shadow-sm">
      {/* Quick Search Header */}

      <View className="w-full flex flex-row">
        <View className="mt-2 space-y-4 flex-1">
          <Input
            label=""
            placeholder="Search homes, areas, or hosts"
            value={search}
            onChangeText={onSearchChange}
            onFocus={() => setExpanded(true)}
            onBlur={() => setExpanded(false)}
          />
        </View>

        <View className="flex-row items-center justify-between px-2 pb-3">
          <TouchableOpacity
            onPress={() => setExpanded(!expanded)}
            className="size-10 rounded-lg bg-notion-warm-white border border-border items-center justify-center"
          >
            <SlidersHorizontal size={18} color="#111" />
          </TouchableOpacity>
        </View>
      </View>
      <View className="py-3">
        {expanded && (
          <View>
            <View>
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium">Category</Text>
                {category && (
                  <TouchableOpacity
                    onPress={() => onCategoryChange("")}
                    className="px-2 py-1 rounded-full bg-notion-warm-white border border-border"
                  >
                    <Text className="text-xs text-notion-warm-gray-500">
                      Clear
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <View className="flex-row flex-wrap gap-2">
                {categoryOptions.length === 0 ? (
                  <Text className="text-sm text-notion-warm-gray-400">
                    Loading categories...
                  </Text>
                ) : (
                  categoryOptions.map((option) => {
                    const selected = option.slug === category;
                    return (
                      <TouchableOpacity
                        key={option.id}
                        onPress={() => onCategoryChange(option.slug)}
                        className={`rounded-full border px-3 py-2 min-w-[80px] items-center ${
                          selected
                            ? "border-notion-purple bg-notion-purple/10"
                            : "border-border bg-white"
                        }`}
                      >
                        <Text
                          className={`text-sm font-medium text-center ${
                            selected
                              ? "text-notion-purple"
                              : "text-notion-warm-gray-700"
                          }`}
                        >
                          {option.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>
            </View>

            <View>
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-black/95">
                  Location
                </Text>
                {(city || area) && (
                  <TouchableOpacity
                    onPress={() => {
                      onCityChange("");
                      onAreaChange("");
                    }}
                    className="px-2 py-1 rounded-full bg-notion-warm-white border border-border"
                  >
                    <Text className="text-xs text-notion-warm-gray-500">
                      Clear
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <View className="flex-row flex-wrap gap-2 mb-3">
                {cityOptions.map((option) => {
                  const selected = option === city;
                  return (
                    <TouchableOpacity
                      key={option}
                      onPress={() => {
                        onCityChange(option);
                        onAreaChange("");
                      }}
                      className={`rounded-full border px-3 py-2 min-w-[80px] items-center ${
                        selected
                          ? "border-notion-purple bg-notion-purple/10"
                          : "border-border bg-white"
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium text-center ${
                          selected
                            ? "text-notion-purple"
                            : "text-notion-warm-gray-700"
                        }`}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {areaOptions.length > 0 ? (
                <View className="flex-row flex-wrap gap-2">
                  {areaOptions.map((option) => {
                    const selected = option === area;
                    return (
                      <TouchableOpacity
                        key={option}
                        onPress={() => onAreaChange(option)}
                        className={`rounded-full border px-3 py-2 min-w-[80px] items-center ${
                          selected
                            ? "border-notion-purple bg-notion-purple/10"
                            : "border-border bg-white"
                        }`}
                      >
                        <Text
                          className={`text-sm font-medium text-center ${
                            selected
                              ? "text-notion-purple"
                              : "text-notion-warm-gray-700"
                          }`}
                        >
                          {option}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}
            </View>

            <View>
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-sm font-medium text-black/95">
                  Sort by
                </Text>
                {sort !== "newest" && (
                  <TouchableOpacity
                    onPress={() => onSortChange("newest")}
                    className="px-2 py-1 rounded-full bg-notion-warm-white border border-border"
                  >
                    <Text className="text-xs text-notion-warm-gray-500">
                      Clear
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <View className="flex-row flex-wrap gap-2">
                {SORT_OPTIONS.map((option) => {
                  const selected = option.value === sort;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      onPress={() => onSortChange(option.value)}
                      className={`rounded-full border px-3 py-2 min-w-[80px] items-center ${
                        selected
                          ? "border-notion-purple bg-notion-purple/10"
                          : "border-border bg-white"
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium text-center ${
                          selected
                            ? "text-notion-purple"
                            : "text-notion-warm-gray-700"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
