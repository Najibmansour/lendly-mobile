import { Link } from "expo-router";
import { Bell, User } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

interface HomeHeaderProps {
  city?: string;
}

export function HomeHeader({ city = "Paris" }: HomeHeaderProps) {
  return (
    <View className="bg-white border-b border-neutral-100 px-4 py-4">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-2xl font-bold text-primary">Lendly</Text>
        <View className="flex-row gap-3">
          <Link href="/(notifications)" asChild>
            <TouchableOpacity
              className="w-10 h-10 rounded-lg bg-neutral-100 items-center justify-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Bell size={20} color="#7c3aed" />
            </TouchableOpacity>
          </Link>
          <Link href="/(tabs)/profile" asChild>
            <TouchableOpacity
              className="w-10 h-10 rounded-lg bg-neutral-100 items-center justify-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <User size={20} color="#7c3aed" />
            </TouchableOpacity>
          </Link>
        </View>
      </View>
      <Text className="text-sm text-neutral-600">Rentals in {city}</Text>
    </View>
  );
}
