import { useRouter } from "expo-router";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react-native";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface HomeSearchBarProps {
  onFilterPress?: () => void;
}

export function HomeSearchBar({ onFilterPress }: HomeSearchBarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/browse",
        params: { search: searchQuery.trim() },
      });
      setSearchQuery("");
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const handlePress = () => {
    // Open city selector - for now navigate to the Browse screen
    router.push("/browse");
  };
  const city = "Paris";

  return (
    <View className="px-4 py-2">
      <View
        className={`flex-row gap-3 items-center rounded-full px-4 py-2 ${
          isFocused ? "bg-white border border-neutral-300" : "bg-neutral-100"
        }`}
      >
        <Search size={18} color="#999" />
        <TextInput
          placeholder="Search items to rent..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={handleSearch}
          placeholderTextColor="#999"
          returnKeyType="search"
          className="flex-1 text-base text-neutral-900"
        />

        {searchQuery ? (
          <TouchableOpacity
            onPress={handleClearSearch}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="active:opacity-70"
          >
            <X size={18} color="#666" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={onFilterPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="active:opacity-70"
          >
            <SlidersHorizontal size={18} color="#666" />
          </TouchableOpacity>
        )}
      </View>
      <TouchableOpacity
        onPress={handlePress}
        className="flex-row items-center gap-2"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MapPin size={18} color="#7c3aed" />
        <View>
          <Text className="text-xs text-neutral-600">
            Explore rentals in{" "}
            <Text className="text-xs font-semibold text-primary">{city}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}
