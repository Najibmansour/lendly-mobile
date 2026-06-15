import { Image as ExpoImage } from "expo-image";
import { Link } from "expo-router";
import { User } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { COLORS } from "../../theme/tokens";

interface HomeHeaderProps {
  city?: string;
}

export function HomeHeader(_props: HomeHeaderProps) {
  return (
    <View className="bg-white px-4 pt-3 pb-1">
      <View className="flex-row items-center justify-between">
        <ExpoImage
          source={require("@/assets/images/lendly/horizontal_logo.png")}
          className="w-32 aspect-[2/1]"
          contentFit="cover"
        />
        <View className="flex-row gap-3">
          <Link href="/(tabs)/profile" asChild>
            <Pressable
              className="size-10 rounded-lg bg-notion-warm-white border border-border items-center justify-center"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <User size={20} color={COLORS.light.notion.purple} />
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}
