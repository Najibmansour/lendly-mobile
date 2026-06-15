import { Link, usePathname } from "expo-router";
import { Calendar, Home, Plus } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../../theme/tokens";

const tabs = [
  { name: "home", label: "Explore", icon: Home, href: "/(tabs)/home" },
  {
    name: "bookings",
    label: "Bookings",
    icon: Calendar,
    href: "/(tabs)/bookings",
  },
];

export function CustomTabBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0"
      style={{ bottom: Math.max(insets.bottom, 12) }}
    >
      <View className="mx-4 h-16 rounded-full border border-border bg-white shadow-deep">
      <View
        style={{
          position: "absolute",
          top: -24,
          left: "50%",
          transform: [{ translateX: "-50%" }],
          zIndex: 10,
        }}
      >
        <Link href="/(tabs)/create" asChild>
          <TouchableOpacity className="bg-notion-purple rounded-full p-4 shadow-deep border-4 border-white">
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </Link>
      </View>

      <View className="flex-row justify-around items-center h-full px-16">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link key={tab.name} href={tab.href} asChild className="">
              <TouchableOpacity className="items-center py-2 flex-1">
                <Icon
                  size={24}
                  color={
                    isActive
                      ? COLORS.light.notion.purple
                      : COLORS.light.notion.warmGray500
                  }
                />
                <Text
                  className={`text-xs mt-1 ${
                    isActive
                      ? "text-notion-purple font-medium"
                      : "text-notion-warm-gray-500"
                  }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            </Link>
          );
        })}
      </View>
      </View>
    </View>
  );
}
