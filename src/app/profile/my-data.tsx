import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getApiErrorMessage } from "../../api/client";
import { getMyData } from "../../api/users";
import { useAuth } from "../../hooks/useAuth";
import { MyDataResponse } from "../../types/api";

const formatDate = (value?: string | null) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const renderValue = (value?: string | null) =>
  value ? value : "Not available";

export default function MyDataScreen() {
  const { user, isLoading: authLoading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/(auth)/login");
    }
  }, [authLoading, user, router]);

  const { data, isLoading, error } = useQuery<MyDataResponse, any>({
    queryKey: ["profile", "my-data"],
    queryFn: getMyData,
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  useEffect(() => {
    if (error?.response?.status === 401) {
      signOut();
      router.replace("/(auth)/login");
    }
  }, [error, router, signOut]);

  const message = error ? getApiErrorMessage(error) : undefined;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="rounded-2xl bg-notion-warm-white p-4 border border-black/10 mb-6">
          <Text className="text-xl font-semibold text-black/95 mb-2">
            My Data
          </Text>
          <Text className="text-sm text-notion-warm-gray-600">
            This is the personal data currently stored by Lendly.
          </Text>
        </View>

        {authLoading || isLoading ? (
          <View className="items-center py-20">
            <Text className="text-sm text-notion-warm-gray-500">
              Loading your data...
            </Text>
          </View>
        ) : error ? (
          <View className="rounded-2xl bg-red-50 p-4 border border-red-200">
            <Text className="text-red-800 text-base font-medium">
              {message}
            </Text>
          </View>
        ) : (
          <View className="space-y-4">
            <View className="rounded-2xl bg-white p-4 border border-black/10">
              <Text className="text-lg font-semibold text-black/95 mb-3">
                Personal information
              </Text>
              <Text className="text-sm text-black/90">
                First name: {renderValue(data?.user.firstName)}
              </Text>
              <Text className="text-sm text-black/90">
                Last name: {renderValue(data?.user.lastName)}
              </Text>
              <Text className="text-sm text-black/90">
                Email: {renderValue(data?.user.email)}
              </Text>
              <Text className="text-sm text-black/90">
                Phone: {renderValue(data?.user.phone)}
              </Text>
            </View>

            <View className="rounded-2xl bg-white p-4 border border-black/10">
              <Text className="text-lg font-semibold text-black/95 mb-3">
                Consent information
              </Text>
              <Text className="text-sm text-black/90">
                Terms accepted at: {formatDate(data?.user.termsAcceptedAt)}
              </Text>
              <Text className="text-sm text-black/90">
                Privacy accepted at: {formatDate(data?.user.privacyAcceptedAt)}
              </Text>
              <Text className="text-sm text-black/90">
                Consent version: {renderValue(data?.user.consentVersion)}
              </Text>
            </View>

            <View className="rounded-2xl bg-white p-4 border border-black/10">
              <Text className="text-lg font-semibold text-black/95 mb-3">
                Account information
              </Text>
              <Text className="text-sm text-black/90">
                Role: {renderValue(data?.user.role)}
              </Text>
              <Text className="text-sm text-black/90">
                Created at: {formatDate(data?.user.createdAt)}
              </Text>
              <Text className="text-sm text-black/90">
                Last updated at: {formatDate(data?.user.updatedAt)}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
