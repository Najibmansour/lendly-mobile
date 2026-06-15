import { Link, useRouter } from "expo-router";
import {
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface HomeSearchBarProps {
  onFilterPress?: () => void;
  locationLabel: string;
  onLocationPress: () => void;
}

export function HomeSearchBar({
  onFilterPress,
  locationLabel,
  onLocationPress,
}: HomeSearchBarProps) {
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

  return (
    <View className="px-4 pt-3 pb-1">
      <View className="mb-3 flex-row items-center gap-2">
        <Pressable
          onPress={onLocationPress}
          className="h-12 max-w-[104px] flex-row items-center gap-1 rounded-full border border-border bg-notion-warm-white px-3"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <MapPin size={16} color={COLORS.light.notion.purple} />
          <Text
            className="flex-1 text-sm font-semibold text-black/90"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {locationLabel}
          </Text>
          <ChevronDown size={14} color={COLORS.light.notion.warmGray500} />
        </Pressable>

        <View
          className={`h-12 flex-1 flex-row gap-3 items-center rounded-full px-4 border ${
            isFocused
              ? "bg-white border-notion-purple"
              : "bg-notion-warm-white border-border"
          }`}
        >
          <Search size={18} color={COLORS.light.notion.warmGray300} />
          <TextInput
            placeholder="Search..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSubmitEditing={handleSearch}
            placeholderTextColor={COLORS.light.notion.warmGray300}
            returnKeyType="search"
            className="min-w-0 flex-1 text-base text-black/95"
          />

          {searchQuery ? (
            <Pressable
              onPress={handleClearSearch}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <X size={18} color={COLORS.light.notion.warmGray500} />
            </Pressable>
          ) : (
            <Pressable
              onPress={onFilterPress}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <SlidersHorizontal
                size={18}
                color={COLORS.light.notion.warmGray500}
              />
            </Pressable>
          )}
        </View>

        <Link href="/(tabs)/profile" asChild>
          <Pressable
            className="size-12 shrink-0 rounded-full border border-border bg-notion-warm-white items-center justify-center"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <User size={20} color={COLORS.light.notion.purple} />
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
