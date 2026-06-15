import { Image as ExpoImage } from "expo-image";
import { Link, useRouter } from "expo-router";
import { FileText, List, LogOut, Settings, User } from "lucide-react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/ui/button";
import { useAuth } from "../../hooks/useAuth";
import { useLatestTosAgreement } from "../../hooks/useTos";
import { COLORS } from "../../theme/tokens";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const { data: latestTos } = useLatestTosAgreement(!!user);

  if (!user) return null;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="items-center mb-8">
          <View className="h-24 w-24 rounded-full bg-notion-warm-white items-center justify-center mb-4 overflow-hidden border border-border">
            {user.avatarUrl ? (
              <ExpoImage
                source={{ uri: user.avatarUrl }}
                className="h-full w-full"
              />
            ) : (
              <User
                size={40}
                className="text-notion-warm-gray-500"
                color={COLORS.light.notion.warmGray500}
              />
            )}
          </View>
          <Text className="text-2xl font-bold text-black/95">
            {user.firstName} {user.lastName}
          </Text>
          <Text className="text-notion-warm-gray-500">{user.email}</Text>
        </View>

        <View className="space-y-4">
          <Link href="/profile/edit" asChild>
            <TouchableOpacity className="flex-row items-center p-4 bg-white rounded-notion border border-border shadow-card">
              <Settings size={20} className="text-black/95 mr-4" color="#000" />
              <Text className="text-lg font-medium text-black/95">
                Edit Profile
              </Text>
            </TouchableOpacity>
          </Link>

          {/* Owner specific links could go here if we had a dedicated owner dashboard,
                but for now we link to managing listings via the Home/Feed or a specific "My Listings" page.
                Let's add a "My Listings" button.
            */}
          <Link href="/(tabs)/home?ownerId=me" asChild>
            <TouchableOpacity className="flex-row items-center p-4 bg-white rounded-notion border border-border shadow-card">
              <List size={20} className="text-black/95 mr-4" color="#000" />
              <Text className="text-lg font-medium text-black/95">
                My Listings
              </Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View className="mt-6 p-4 bg-notion-warm-white rounded-notion border border-border">
          <View className="flex-row items-center mb-2">
            <FileText
              size={18}
              className="text-black/80 mr-2"
              color={COLORS.light.notion.warmGray500}
            />
            <Text className="text-lg font-medium text-black/95">
              Legal & Policies
            </Text>
          </View>
          <Text className="text-notion-warm-gray-500 mb-1">
            Terms of Service Version:{" "}
            {user.acceptedTos?.version ||
              latestTos?.tosVersion?.version ||
              "Unknown"}
          </Text>
          {latestTos && (
            <Text className="text-notion-warm-gray-500 text-sm">
              Agreed on {new Date(latestTos.agreedAt).toLocaleDateString()}
            </Text>
          )}
          {user.acceptedTos?.requiresReacceptance && (
            <Text className="text-destructive mt-2 text-sm font-medium">
              Update required: You must accept the latest Terms of Service.
            </Text>
          )}
        </View>

        <View className="mt-4 space-y-2">
          <TouchableOpacity
            className="flex-row items-center p-4 bg-white rounded-notion border border-border"
            onPress={() => router.push("/legal/privacy" as any)}
          >
            <Text className="text-lg font-medium text-black/95">
              Privacy Policy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center p-4 bg-white rounded-notion border border-border"
            onPress={() => router.push("/legal/terms" as any)}
          >
            <Text className="text-lg font-medium text-black/95">
              Terms of Service
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center p-4 bg-white rounded-notion border border-border"
            onPress={() => router.push("/legal/retention" as any)}
          >
            <Text className="text-lg font-medium text-black/95">
              Data Retention Policy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center p-4 bg-white rounded-notion border border-border"
            onPress={() => router.push("/profile/my-data" as any)}
          >
            <Text className="text-lg font-medium text-black/95">My Data</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center p-4 bg-white rounded-notion border border-red-200"
            onPress={() => router.push("/profile/delete-account" as any)}
          >
            <Text className="text-lg font-medium text-red-700">
              Request Account Deletion
            </Text>
          </TouchableOpacity>
        </View>

        <View className="mt-8">
          <Button
            variant="destructive"
            onPress={signOut}
            className="flex-row space-x-2"
          >
            <LogOut size={18} color="white" />
            <Text className="text-destructive-foreground ml-2">Sign Out</Text>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
