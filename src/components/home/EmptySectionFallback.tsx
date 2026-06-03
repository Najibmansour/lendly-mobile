import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

interface EmptySectionFallbackProps {
  city?: string;
}

export function EmptySectionFallback({
  city = "Paris",
}: EmptySectionFallbackProps) {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center px-6 py-12">
      <Text className="text-2xl font-bold text-black/95 mb-2 text-center">
        No rentals in {city} yet
      </Text>
      <Text className="text-base text-neutral-600 mb-8 text-center">
        Be the first to list an item and start earning!
      </Text>
      <View className="w-full gap-3">
        <Pressable
          onPress={() => router.push("/(tabs)/create")}
          className="bg-primary px-6 py-3 rounded-lg items-center"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        >
          <Text className="text-white font-semibold text-base">
            Post an Item
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            const params = new URLSearchParams();
            params.append("city", city);
            router.push(`/browse?${params.toString()}`);
          }}
          className="border border-primary px-6 py-3 rounded-lg items-center"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        >
          <Text className="text-primary font-semibold text-base">
            Browse All Cities
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
