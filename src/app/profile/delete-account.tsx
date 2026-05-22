import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getApiErrorMessage } from "../../api/client";
import { requestAccountDeletion } from "../../api/users";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useAuth } from "../../hooks/useAuth";

export default function DeleteAccountScreen() {
  const { user, isLoading: authLoading, signOut } = useAuth();
  const [confirmationText, setConfirmationText] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/(auth)/login");
    }
  }, [authLoading, user, router]);

  const mutation = useMutation({
    mutationFn: requestAccountDeletion,
    onSuccess: async () => {
      await signOut();
      Alert.alert(
        "Request recorded",
        "Your account deletion request has been recorded. Please log in again if you wish to continue using Lendly.",
      );
      router.replace("/(auth)/login");
    },
    onError: (error: any) => {
      const message = getApiErrorMessage(error);
      setServerError(message);
      if (error?.response?.status === 401) {
        signOut();
        router.replace("/(auth)/login");
      }
    },
  });

  const handleSubmit = async () => {
    setServerError(null);
    mutation.mutate();
  };

  const isConfirmed = confirmationText.trim().toUpperCase() === "DELETE";

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="rounded-2xl bg-red-50 p-4 border border-red-200 mb-6">
          <Text className="text-xl font-semibold text-red-900 mb-3">
            Request account deletion
          </Text>
          <Text className="text-sm leading-6 text-red-800">
            You can request account deletion. Some booking records may be
            preserved in anonymized form for security, dispute handling, legal,
            or business reasons.
          </Text>
        </View>
        <View className="space-y-4">
          <View className="rounded-2xl bg-notion-warm-white p-4 border border-black/10">
            <Text className="text-base text-black/95 mb-2">
              Type DELETE to confirm your deletion request.
            </Text>
            <Input
              label="Confirmation"
              placeholder="Type DELETE"
              value={confirmationText}
              onChangeText={setConfirmationText}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>
          {serverError ? (
            <View className="rounded-2xl bg-red-50 p-4 border border-red-200">
              <Text className="text-red-800 text-sm">{serverError}</Text>
            </View>
          ) : null}
          <Button
            variant="destructive"
            className="w-full"
            disabled={!isConfirmed || mutation.status === "loading"}
            onPress={handleSubmit}
          >
            {mutation.status === "loading"
              ? "Submitting request..."
              : "Request account deletion"}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
