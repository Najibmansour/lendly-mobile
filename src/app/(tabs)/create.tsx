import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/ui/button";

export default function CreateListingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center space-y-6">
          <View className="items-center">
            <Text className="text-2xl font-bold mb-2 text-black/95">
              List Your Item
            </Text>
            <Text className="text-center text-notion-warm-gray-500">
              Share your items with the community and start earning
            </Text>
          </View>

          <Button
            onPress={() => router.push("/list-item")}
            className="w-full max-w-sm"
          >
            Start Listing
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
