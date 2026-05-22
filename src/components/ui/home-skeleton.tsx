import { View } from "react-native";

export function HomeSkeleton() {
  const SkeletonCard = () => (
    <View className="m-2 rounded-xl bg-neutral-200 h-48 w-40" />
  );

  const SkeletonText = ({ width = "w-3/4", height = "h-4" }) => (
    <View className={`${width} ${height} bg-neutral-200 rounded mb-2`} />
  );

  return (
    <View className="flex-1 bg-white">
      {/* Header Skeleton */}
      <View className="px-4 pt-4 pb-4 border-b border-neutral-100">
        <SkeletonText width="w-20" height="h-8" />
        <View className="mt-3 h-12 bg-neutral-200 rounded-full" />
      </View>

      {/* Chips Skeleton */}
      <View className="px-4 py-3 flex-row gap-2">
        {[1, 2, 3].map((i) => (
          <View key={i} className="h-8 w-20 bg-neutral-200 rounded-full" />
        ))}
      </View>

      {/* Banner Skeleton */}
      <View className="mx-4 mb-4 h-32 bg-neutral-200 rounded-xl" />

      {/* Category Carousel Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/3" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2, 3].map((i) => (
            <View key={i} className="h-16 w-20 bg-neutral-200 rounded-lg" />
          ))}
        </View>
      </View>

      {/* Section 1 Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/2" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2].map((i) => (
            <View key={i} className="flex-1 h-40 bg-neutral-200 rounded-xl" />
          ))}
        </View>
      </View>

      {/* Section 2 Skeleton */}
      <View className="px-4 mb-4">
        <SkeletonText width="w-1/2" height="h-5" />
        <View className="flex-row gap-3 mt-3">
          {[1, 2].map((i) => (
            <View key={i} className="flex-1 h-40 bg-neutral-200 rounded-xl" />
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
              className="w-[calc(50%-6px)] h-40 bg-neutral-200 rounded-xl"
            />
          ))}
        </View>
      </View>
    </View>
  );
}
