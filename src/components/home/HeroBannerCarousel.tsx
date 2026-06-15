import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../theme/tokens";
import { Banner } from "../../types/api";

interface HeroBannerCarouselProps {
  banners: Banner[];
}

export function HeroBannerCarousel({ banners }: HeroBannerCarouselProps) {
  const router = useRouter();

  if (!banners || banners.length === 0) {
    return null;
  }

  const banner = banners[0];

  const handleCTAPress = () => {
    if (banner.targetType === "search") {
      router.push(`/(browse)?search=${banner.targetValue}`);
    } else if (banner.targetType === "category") {
      router.push(`/(browse)?category=${banner.targetValue}`);
    } else if (banner.targetType === "listing") {
      router.push(`/listing/${banner.targetValue}`);
    }
  };

  return (
    <View className="px-4 py-4">
      <TouchableOpacity
        onPress={handleCTAPress}
        activeOpacity={0.9}
        className="overflow-hidden rounded-xl"
      >
        {banner.image ? (
          <ImageBackground
            source={{ uri: banner.image }}
            className="h-40 justify-end p-4 bg-primary/20"
            resizeMode="cover"
          >
            <View className="bg-black/40 p-4 rounded-lg">
              <Text className="text-white text-lg font-bold mb-1">
                {banner.title}
              </Text>
              <Text className="text-white/90 text-sm mb-3">
                {banner.subtitle}
              </Text>
              <View className="flex-row items-center">
                <Text className="text-white font-semibold">
                  {banner.ctaLabel}
                </Text>
                <ChevronRight size={16} color="white" className="ml-1" />
              </View>
            </View>
          </ImageBackground>
        ) : (
          <View className="h-40 bg-primary/10 justify-end p-4 rounded-xl">
            <Text className="text-xl font-bold text-primary mb-1">
              {banner.title}
            </Text>
            <Text className="text-primary/70 text-sm mb-3">
              {banner.subtitle}
            </Text>
            <View className="flex-row items-center">
              <Text className="text-primary font-semibold">
                {banner.ctaLabel}
              </Text>
              <ChevronRight
                size={16}
                color={COLORS.light.notion.purple}
                className="ml-1"
              />
            </View>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
