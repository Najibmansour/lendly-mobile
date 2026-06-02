import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { createListing } from "../api/listings";
import { Stepper } from "../components/listing";
import { BasicInfoStep } from "../components/listing/steps/BasicInfoStep";
import { LocationStep } from "../components/listing/steps/LocationStep";
import { PhotosStep } from "../components/listing/steps/PhotosStep";
import { PricingStep } from "../components/listing/steps/PricingStep";
import { ReviewStep } from "../components/listing/steps/ReviewStep";
import { useTaxonomy } from "../hooks/useTaxonomy";
import { ListingFormData, ListingStep } from "../types/listing";

const STORAGE_KEY = "listing_draft";

const initialFormData: ListingFormData = {
  title: "",
  description: "",
  categoryId: "",
  condition: "",
  tagIds: [],
  pricing: {
    hourly: { enabled: false, rate: null },
    daily: { enabled: false, rate: null },
    weekly: { enabled: false, rate: null },
  },
  images: [],
  location: null,
};

export default function ListItemScreen() {
  const [currentStep, setCurrentStep] = useState<ListingStep>(1);
  const [formData, setFormData] = useState<ListingFormData>(initialFormData);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: taxonomy, isLoading: taxonomyLoading } = useTaxonomy();

  // Load draft on mount
  useEffect(() => {
    const loadDraft = async () => {
      try {
        // const draft = await SecureStore.getItemAsync(STORAGE_KEY);
        // if (draft) {
        //   setFormData(JSON.parse(draft));
        // }
      } catch (error) {
        console.error("Failed to load draft:", error);
      }
    };
    loadDraft();
  }, []);

  // Save draft whenever formData changes
  useEffect(() => {
    const saveDraft = async () => {
      try {
        await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(formData));
      } catch (error) {
        console.error("Failed to save draft:", error);
      }
    };
    saveDraft();
  }, [formData]);

  const updateFormData = (updates: Partial<ListingFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => (prev + 1) as ListingStep);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as ListingStep);
    }
  };

  const { mutate: submitListing, isPending } = useMutation({
    mutationFn: createListing,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Listing created successfully!",
      });
      debugger;
      // Clear draft
      await SecureStore.deleteItemAsync(STORAGE_KEY);
      router.push("/(tabs)/home");
    },
    onError: (error: any) => {
      debugger;
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.response?.data?.message || "Failed to create listing",
      });
    },
  });

  const handleSubmit = () => {
    debugger;
    if (!formData.location) return;

    const listingData = {
      title: formData.title,
      description: formData.description,
      categoryId: formData.categoryId,
      condition: formData.condition,
      tagIds: formData.tagIds,
      hourlyRate: formData.pricing.hourly.enabled
        ? (formData.pricing.hourly.rate ?? undefined)
        : undefined,
      dailyRate: formData.pricing.daily.enabled
        ? (formData.pricing.daily.rate ?? undefined)
        : undefined,
      weeklyRate: formData.pricing.weekly.enabled
        ? (formData.pricing.weekly.rate ?? undefined)
        : undefined,
      images: formData.images.map((img) => img.url).filter(Boolean) as string[],
      city: formData.location.city,
      latitude: formData.location.latitude,
      longitude: formData.location.longitude,
      address:
        formData.location.address ||
        [formData.location.area, formData.location.city]
          .filter(Boolean)
          .join(", "),
    };
    debugger;
    submitListing(listingData);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep
            data={formData}
            categories={taxonomy?.categories ?? []}
            tags={taxonomy?.tags ?? []}
            onUpdate={updateFormData}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <PricingStep
            data={formData}
            onUpdate={updateFormData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 3:
        return (
          <PhotosStep
            data={formData}
            onUpdate={updateFormData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 4:
        return (
          <LocationStep
            data={formData}
            onUpdate={updateFormData}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 5:
        return (
          <ReviewStep
            data={formData}
            categories={taxonomy?.categories ?? []}
            tags={taxonomy?.tags ?? []}
            onSubmit={handleSubmit}
            onPrev={prevStep}
            isSubmitting={isPending}
          />
        );
      default:
        return null;
    }
  };

  if (taxonomyLoading && currentStep === 1) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#f6f2ff]" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1">
          <View className="overflow-hidden rounded-t-[32px] border border-purple-100 bg-white/95 px-5 py-6 shadow-sm">
            <Text className="text-3xl font-bold tracking-tight text-black/95">
              List your item
            </Text>

            <View className="mt-5 flex-row items-center gap-4 ">
              <Stepper currentStep={currentStep} totalSteps={5} />
            </View>
          </View>
          <View className="flex-1 bg-white border border-gray-100 pt-3">
            {renderStep()}
          </View>
        </View>
      </KeyboardAvoidingView>
      <Toast />
    </SafeAreaView>
  );
}
