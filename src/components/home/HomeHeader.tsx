import { Image as ExpoImage } from "expo-image";
import { Link, useRouter } from "expo-router";
import { User } from "lucide-react-native";
import { TouchableOpacity, View } from "react-native";

interface HomeHeaderProps {
  city?: string;
}

export function HomeHeader({ city = "Paris" }: HomeHeaderProps) {
  const router = useRouter();

  const handlePress = () => {
    // Open city selector - for now navigate to the Browse screen
    router.push("/browse");
  };

  return (
    <View className="bg-white border-b border-neutral-100 px-4 py-4">
      <View className="flex-row items-center justify-between mb-3">
        <ExpoImage
          source={require("@/assets/images/lendly/horizontal_logo.png")}
          className="w-32 aspect-[2/1]"
          contentFit="cover"
        />
        <View className="flex-row gap-3">
          {/* <Link href="/(notifications)" asChild>
            <TouchableOpacity
              className="size-10 rounded-lg bg-neutral-100 items-center justify-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Bell size={20} color="#7c3aed" />
            </TouchableOpacity>
          </Link> */}
          <Link href="/(tabs)/profile" asChild>
            <TouchableOpacity
              className="size-10 rounded-lg bg-neutral-100 items-center justify-center active:opacity-70"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <User size={20} color="#7c3aed" />
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </View>
  );
}
