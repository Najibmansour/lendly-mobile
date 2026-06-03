import { Image as ExpoImage } from "expo-image";
import { Link, useRouter } from "expo-router";
import { User } from "lucide-react-native";
import { Pressable, View } from "react-native";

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
    <View className="bg-white border-b border-neutral-100 p-4">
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
            <Pressable
              className="size-10 rounded-lg bg-neutral-100 items-center justify-center"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <User size={20} color="#7c3aed" />
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
