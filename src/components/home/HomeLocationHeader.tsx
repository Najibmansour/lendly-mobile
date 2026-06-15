import { useRouter } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface HomeLocationHeaderProps {
  city?: string;
}

export function HomeLocationHeader({
  city = "Paris",
}: HomeLocationHeaderProps) {
  const router = useRouter();

  const handlePress = () => {
    // Open city selector - for now navigate to the Browse screen
    router.push("/browse");
  };

  return (
    <View className="px-4 py-3">
      <TouchableOpacity
        onPress={handlePress}
        className="flex-row items-center gap-3"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MapPin size={18} color={COLORS.light.notion.purple} />
        <View>
          <Text className="text-xs text-notion-warm-gray-500">
            Explore rentals in
            <Text className="text-xs font-semibold text-primary">{city}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}
