import { Link, usePathname } from "expo-router";
import { Calendar, Home, Plus } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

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

  return (
    <View className="bg-white border-t border-black/10 h-20">
      <View
        style={{
          position: "absolute",
          top: "-30%",
          left: "50%",
          transform: [{ translateX: "-50%" }],
          zIndex: 10,
        }}
      >
        <Link href="/(tabs)/create" asChild>
          <TouchableOpacity className="bg-notion-purple rounded-full p-3 shadow-lg">
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </Link>
      </View>

      <View className="flex-row justify-around items-center h-full px-16 pt-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link key={tab.name} href={tab.href} asChild className="">
              <TouchableOpacity className="items-center py-2 flex-1">
                <Icon size={28} color={isActive ? "#7c3aed" : "#615d59"} />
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
  );
}
