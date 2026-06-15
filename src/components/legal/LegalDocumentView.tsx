import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../theme/tokens";
import { LegalDocumentResponse } from "../../types/legal";
import { Button } from "../ui/button";

interface LegalDocumentViewProps {
  title: string;
  data?: LegalDocumentResponse;
  isLoading: boolean;
  error?: string;
  emptyLabel?: string;
}

export function LegalDocumentView({
  title,
  data,
  isLoading,
  error,
  emptyLabel = "This document is currently unavailable.",
}: LegalDocumentViewProps) {
  const router = useRouter();
  const content = data?.content?.trim();
  const version = data?.version ? String(data.version) : null;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <View className="flex-row items-center px-4 py-3 border-b border-border bg-white">
        <Button variant="ghost" size="sm" onPress={() => router.back()}>
          Back
        </Button>
        <Text className="ml-4 text-lg font-semibold text-black/95">
          {title}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="space-y-4">
          <View className="rounded-2xl bg-notion-warm-white p-4 border border-border">
            <Text className="text-2xl font-semibold text-black/95">
              {title}
            </Text>
            {version ? (
              <Text className="mt-1 text-sm text-notion-warm-gray-500">
                Version: {version}
              </Text>
            ) : null}
          </View>

          {isLoading ? (
            <View className="items-center justify-center py-20">
              <ActivityIndicator size="large" color={COLORS.light.primary} />
              <Text className="mt-3 text-sm text-notion-warm-gray-500">
                Loading document...
              </Text>
            </View>
          ) : error ? (
            <View className="rounded-2xl bg-red-50 p-4 border border-red-200">
              <Text className="text-red-800 text-base font-medium">
                {error}
              </Text>
            </View>
          ) : content ? (
            <View className="space-y-3 rounded-2xl bg-white p-4 border border-border">
              <Text className="text-base leading-7 text-black/90">
                {content}
              </Text>
            </View>
          ) : (
            <View className="rounded-2xl bg-notion-warm-white p-4 border border-border">
              <Text className="text-base text-notion-warm-gray-600">
                {emptyLabel}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
