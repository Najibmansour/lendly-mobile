import { View } from "react-native";

export function HomeSkeleton() {
  const SkeletonCard = () => (
    <View className="rounded-xl bg-notion-warm-white h-44 w-40 border border-border" />
  );

  const SkeletonText = ({ width = "w-3/4", height = "h-4" }) => (
    <View
      className={`${width} ${height} bg-notion-warm-white rounded mb-2 border border-border`}
    />
  );

  return (
    <View className="flex-1 bg-white">
      {/* Header Skeleton */}
      <View className="px-4 pt-4 pb-4">
        <SkeletonText width="w-20" height="h-8" />
        <View className="mt-3 h-12 bg-notion-warm-white rounded-full border border-border" />
      </View>

      {/* Chips Skeleton */}
      <View className="px-4 py-3 flex-row gap-2">
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            className="h-8 w-20 bg-notion-warm-white rounded-full border border-border"
          />
        ))}
      </View>

      {/* Banner Skeleton */}
      <View className="mx-4 mb-4 h-32 bg-notion-warm-white rounded-2xl border border-border" />

      {/* Category Carousel Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/3" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2, 3].map((i) => (
            <View
              key={i}
              className="h-16 w-20 bg-notion-warm-white rounded-xl border border-border"
            />
          ))}
        </View>
      </View>

      {/* Section 1 Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/2" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      </View>

      {/* Section 2 Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/2" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      </View>

      {/* Grid Skeleton */}
      <View className="px-4">
        <SkeletonText width="w-1/2" height="h-5" />
        <View className="flex-row gap-3 mt-3 flex-wrap">
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              className="w-[calc(50%-6px)] h-40 bg-notion-warm-white rounded-xl border border-border"
            />
          ))}
        </View>
      </View>
    </View>
  );
}
