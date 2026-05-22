import { useRouter } from "expo-router";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { TextInput, TouchableOpacity, View } from "react-native";

interface HomeSearchBarProps {
  onSearchPress?: () => void;
  onFilterPress?: () => void;
}

export function HomeSearchBar({
  onSearchPress,
  onFilterPress,
}: HomeSearchBarProps) {
  const router = useRouter();

  const handleSearchPress = () => {
    if (onSearchPress) {
      onSearchPress();
    } else {
      router.push("/browse");
    }
  };

  return (
    <View className="px-4 py-3">
      <View className="flex-row gap-3 items-center bg-neutral-100 rounded-full px-4 py-3">
        <Search size={18} color="#999" />
        <TextInput
          placeholder="Search items to rent..."
          placeholderTextColor="#999"
          className="flex-1 text-base text-black"
          onFocus={handleSearchPress}
          editable={false}
        />
        <TouchableOpacity
          onPress={onFilterPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          className="active:opacity-70"
        >
          <SlidersHorizontal size={18} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
