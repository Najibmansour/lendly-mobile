import { Heart, Share2 } from "lucide-react-native";
import { useState } from "react";
import {
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface ImageCarouselProps {
  images: string[];
  title: string;
  onShare?: () => void;
  onFavoriteToggle?: (isFavorited: boolean) => void;
  isFavorited?: boolean;
}

export function ImageCarousel({
  images,
  title,
  onShare,
  onFavoriteToggle,
  isFavorited = false,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState<Record<number, boolean>>(
    {},
  );
  const [imageError, setImageError] = useState<Record<number, boolean>>({});

  // Use provided images as-is; handle load errors per-image and show placeholders if they fail.
  const validImages = images || [];
  const hasValidImages = validImages.length > 0;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = e.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(
      contentOffsetX / e.nativeEvent.layoutMeasurement.width,
    );
    setCurrentIndex(currentIndex);
  };

  const handleFavoritePress = () => {
    onFavoriteToggle?.(!isFavorited);
  };

  const handleImageLoad = (index: number) => {
    setIsImageLoading((prev) => ({ ...prev, [index]: false }));
  };

  const handleImageError = (index: number) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <View className="w-full bg-white relative">
      {/* Carousel */}
      {hasValidImages ? (
        <View className="w-full h-80 bg-notion-warm-white relative overflow-hidden">
          <ScrollView
            horizontal
            pagingEnabled
            scrollEventThrottle={16}
            onScroll={handleScroll}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={validImages.length > 1}
            className="flex-1"
          >
            {validImages.map((imageUrl, index) => (
              <View key={`${imageUrl}-${index}`} className="w-full h-80">
                {imageError[index] ? (
                  // Fallback: placeholder
                  <View className="flex-1 bg-notion-warm-white justify-center items-center">
                    <Text className="text-notion-warm-gray-500">
                      Image unavailable
                    </Text>
                  </View>
                ) : (
                  <Image
                    source={{ uri: imageUrl }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                    onLoad={() => handleImageLoad(index)}
                    onError={() => handleImageError(index)}
                  />
                )}
              </View>
            ))}
          </ScrollView>

          {/* Image Counter - top right */}
          {validImages.length > 1 && (
            <View className="absolute top-4 right-4 bg-black/60 px-2.5 py-1.5 rounded-lg">
              <Text className="text-white text-xs font-semibold">
                {currentIndex + 1}/{validImages.length}
              </Text>
            </View>
          )}

          {/* Share Button - top right (if only 1 image, share in corner) */}
          <TouchableOpacity
            onPress={onShare}
            className="absolute top-4 right-4 bg-white/95 rounded-lg p-2.5 shadow-card"
            style={{ marginRight: validImages.length > 1 ? 0 : 0 }}
          >
            <Share2 size={20} color="#7c3aed" strokeWidth={2} />
          </TouchableOpacity>

          {/* Favorite Button - top left */}
          <TouchableOpacity
            onPress={handleFavoritePress}
            className={`absolute top-4 left-4 rounded-lg p-2.5 shadow-card transition-colors ${
              isFavorited ? "bg-red-50" : "bg-white/95"
            }`}
          >
            <Heart
              size={20}
              color={isFavorited ? "#ef4444" : "#7c3aed"}
              fill={isFavorited ? "#ef4444" : "none"}
              strokeWidth={2}
            />
          </TouchableOpacity>

          {/* Pagination Dots - bottom center */}
          {validImages.length > 1 && (
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
              {validImages.map((_, index) => (
                <View
                  key={index}
                  className={`rounded-full transition-all ${
                    index === currentIndex
                      ? "bg-white w-2 h-2"
                      : "bg-white/50 w-1.5 h-1.5"
                  }`}
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        // No valid images - placeholder
        <View className="w-full h-80 bg-notion-warm-white justify-center items-center relative">
          <Text className="text-notion-warm-gray-500 text-center">
            No images available
          </Text>

          {/* Share & Favorite still available */}
          <TouchableOpacity
            onPress={onShare}
            className="absolute top-4 right-4 bg-white/95 rounded-lg p-2.5 shadow-card"
          >
            <Share2 size={20} color="#7c3aed" strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFavoritePress}
            className={`absolute top-4 left-4 rounded-lg p-2.5 shadow-card ${
              isFavorited ? "bg-red-50" : "bg-white/95"
            }`}
          >
            <Heart
              size={20}
              color={isFavorited ? "#ef4444" : "#7c3aed"}
              fill={isFavorited ? "#ef4444" : "none"}
              strokeWidth={2}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
