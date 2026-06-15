import { Image as ExpoImage } from "expo-image";
import { DollarSign, MapPin } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { COLORS } from "../../../theme/tokens";
import { CategoryDetail, TagDetail } from "../../../types/api";
import { ListingFormData } from "../../../types/listing";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";

interface ReviewStepProps {
  data: ListingFormData;
  categories: CategoryDetail[];
  tags: TagDetail[];
  onSubmit: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
}

export function ReviewStep({
  data,
  categories,
  tags,
  onSubmit,
  onPrev,
  isSubmitting,
}: ReviewStepProps) {
  const enabledPricing = Object.entries(data.pricing).reduce<
    { period: string; rate: number | undefined }[]
  >((acc, [period, pricing]) => {
    if (!pricing.enabled) return acc;
    acc.push({
      period: period.charAt(0).toUpperCase() + period.slice(1),
      rate: pricing.rate,
    });
    return acc;
  }, []);

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6 space-y-6">
          <View>
            <Text className="text-lg font-semibold text-black/95">
              Review your listing
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 mt-1">
              Make sure everything looks good before publishing.
            </Text>
          </View>

          {/* Basic Info */}
          <View className="rounded-2xl border border-border bg-notion-warm-white p-4">
            <Text className="text-sm font-medium text-black/95 mb-2">
              Basic Information
            </Text>
            <Text className="text-lg font-semibold text-black/95 mb-1">
              {data.title}
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 mb-3">
              {data.description}
            </Text>
            <View className="flex-row items-center space-x-2">
              <Badge variant="pill">
                {categories.find((cat) => cat.id === data.categoryId)?.name ||
                  "Category"}
              </Badge>
              <Badge variant="pill">{data.condition}</Badge>
            </View>
            {data.tagIds.length > 0 && (
              <View className="flex-row flex-wrap gap-2 mt-3">
                {data.tagIds.map((tagId) => {
                  const tag = tags.find((item) => item.id === tagId);
                  return (
                    <Badge key={tagId} variant="pill">
                      {tag?.name ?? tagId}
                    </Badge>
                  );
                })}
              </View>
            )}
          </View>

          {/* Pricing */}
          <View className="rounded-2xl border border-border bg-notion-warm-white p-4">
            <Text className="text-sm font-medium text-black/95 mb-3">
              Pricing
            </Text>
            <View className="space-y-2">
              {enabledPricing.map((pricing) => (
                <View
                  key={pricing.period}
                  className="flex-row items-center justify-between"
                >
                  <Text className="text-sm text-black/95">
                    {pricing.period}
                  </Text>
                  <View className="flex-row items-center">
                    <DollarSign
                      size={14}
                      color={COLORS.light.notion.purple}
                    />
                    <Text className="text-sm font-medium text-notion-purple">
                      {pricing.rate?.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Photos */}
          <View className="rounded-2xl border border-border bg-notion-warm-white p-4">
            <Text className="text-sm font-medium text-black/95 mb-3">
              Photos ({data.images.length})
            </Text>
            {data.images.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row space-x-2">
                  {data.images.map((image) => (
                    <ExpoImage
                      key={image.id}
                      source={{ uri: image.uri }}
                      className="size-16 rounded-lg"
                    />
                  ))}
                </View>
              </ScrollView>
            ) : (
              <Text className="text-sm text-notion-warm-gray-500">
                No photos uploaded
              </Text>
            )}
          </View>

          {/* Location */}
          <View className="rounded-2xl border border-border bg-notion-warm-white p-4">
            <Text className="text-sm font-medium text-black/95 mb-2">
              Pickup Location
            </Text>
            {data.location ? (
              <View className="flex-row items-start space-x-2">
                <MapPin
                  size={16}
                  color={COLORS.light.notion.purple}
                  className="mt-0.5"
                />
                <Text className="text-sm text-notion-warm-gray-500 flex-1">
                  {data.location.area
                    ? `${data.location.area}, ${data.location.city}`
                    : `${data.location.city}, ${data.location.country}`}
                </Text>
              </View>
            ) : (
              <Text className="text-sm text-notion-warm-gray-500">
                No location set
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-border bg-white">
        <View className="flex-row space-x-3">
          <Button
            variant="outline"
            onPress={onPrev}
            className="flex-1"
            disabled={isSubmitting}
          >
            Back
          </Button>
          <Button onPress={onSubmit} disabled={isSubmitting} className="flex-1">
            {isSubmitting ? "Publishing..." : "Publish Listing"}
          </Button>
        </View>
      </View>
    </View>
  );
}
