import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, Switch, Text, View } from "react-native";
import * as z from "zod";
import { COLORS } from "../../../theme/tokens";
import { ListingFormData } from "../../../types/listing";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";

const pricingSchema = z
  .object({
    hourlyEnabled: z.boolean(),
    hourlyRate: z.number().min(0.01, "Rate must be at least 0.01").optional(),
    dailyEnabled: z.boolean(),
    dailyRate: z.number().min(0.01, "Rate must be at least 0.01").optional(),
    weeklyEnabled: z.boolean(),
    weeklyRate: z.number().min(0.01, "Rate must be at least 0.01").optional(),
  })
  .refine(
    (data) => data.hourlyEnabled || data.dailyEnabled || data.weeklyEnabled,
    {
      message: "At least one pricing option must be enabled",
      path: ["hourlyEnabled"], // This will show the error on the first field
    },
  )
  .refine(
    (data) => !data.hourlyEnabled || (data.hourlyEnabled && data.hourlyRate),
    {
      message: "Hourly rate is required when enabled",
      path: ["hourlyRate"],
    },
  )
  .refine(
    (data) => !data.dailyEnabled || (data.dailyEnabled && data.dailyRate),
    {
      message: "Daily rate is required when enabled",
      path: ["dailyRate"],
    },
  )
  .refine(
    (data) => !data.weeklyEnabled || (data.weeklyEnabled && data.weeklyRate),
    {
      message: "Weekly rate is required when enabled",
      path: ["weeklyRate"],
    },
  );

type PricingFormData = z.infer<typeof pricingSchema>;

interface PricingStepProps {
  data: ListingFormData;
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function PricingStep({
  data,
  onUpdate,
  onNext,
  onPrev,
}: PricingStepProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
  } = useForm<PricingFormData>({
    resolver: zodResolver(pricingSchema),
    defaultValues: {
      hourlyEnabled: data.pricing.hourly.enabled,
      hourlyRate: data.pricing.hourly.rate || undefined,
      dailyEnabled: data.pricing.daily.enabled,
      dailyRate: data.pricing.daily.rate || undefined,
      weeklyEnabled: data.pricing.weekly.enabled,
      weeklyRate: data.pricing.weekly.rate || undefined,
    },
    mode: "onChange",
  });

  const hourlyEnabled = watch("hourlyEnabled");
  const dailyEnabled = watch("dailyEnabled");
  const weeklyEnabled = watch("weeklyEnabled");

  const onSubmit = (formData: PricingFormData) => {
    onUpdate({
      pricing: {
        hourly: {
          enabled: formData.hourlyEnabled,
          rate: formData.hourlyRate || null,
        },
        daily: {
          enabled: formData.dailyEnabled,
          rate: formData.dailyRate || null,
        },
        weekly: {
          enabled: formData.weeklyEnabled,
          rate: formData.weeklyRate || null,
        },
      },
    });
    onNext();
  };

  const togglePricing = (
    type: "hourly" | "daily" | "weekly",
    enabled: boolean,
  ) => {
    const enabledField = `${type}Enabled` as keyof PricingFormData;
    const rateField = `${type}Rate` as keyof PricingFormData;

    setValue(enabledField, enabled);
    if (!enabled) {
      setValue(rateField, undefined);
    }
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6 space-y-6">
          <View className="rounded-2xl border border-border bg-notion-warm-white p-5 space-y-4">
            <Text className="text-lg font-semibold text-black/95">
              Set your rental prices
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 leading-6">
              Choose the right combination of hourly, daily, and weekly pricing
              so guests can book with confidence.
            </Text>
          </View>

          <View className="rounded-2xl border border-border bg-notion-warm-white p-5">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-base font-medium text-black/95">
                  Hourly Rate
                </Text>
                <Text className="text-sm text-notion-warm-gray-500">
                  Set a price per hour for flexible bookings.
                </Text>
              </View>
              <Switch
                value={hourlyEnabled}
                onValueChange={(value) => togglePricing("hourly", value)}
                trackColor={{
                  false: COLORS.light.border,
                  true: COLORS.light.notion.purple,
                }}
                thumbColor={hourlyEnabled ? "#ffffff" : "#f3f4f6"}
              />
            </View>
            {hourlyEnabled && (
              <Controller
                control={control}
                name="hourlyRate"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Hourly price"
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    onBlur={onBlur}
                    onChangeText={(text) =>
                      onChange(text ? parseFloat(text) : undefined)
                    }
                    value={value?.toString() || ""}
                    error={errors.hourlyRate?.message}
                  />
                )}
              />
            )}
          </View>

          <View className="rounded-2xl border border-border bg-notion-warm-white p-5">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-base font-medium text-black/95">
                  Daily Rate
                </Text>
                <Text className="text-sm text-notion-warm-gray-500">
                  Set a price per day for overnight or multi-day rentals.
                </Text>
              </View>
              <Switch
                value={dailyEnabled}
                onValueChange={(value) => togglePricing("daily", value)}
                trackColor={{
                  false: COLORS.light.border,
                  true: COLORS.light.notion.purple,
                }}
                thumbColor={dailyEnabled ? "#ffffff" : "#f3f4f6"}
              />
            </View>
            {dailyEnabled && (
              <Controller
                control={control}
                name="dailyRate"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Daily price"
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    onBlur={onBlur}
                    onChangeText={(text) =>
                      onChange(text ? parseFloat(text) : undefined)
                    }
                    value={value?.toString() || ""}
                    error={errors.dailyRate?.message}
                  />
                )}
              />
            )}
          </View>

          <View className="rounded-2xl border border-border bg-notion-warm-white p-5">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-base font-medium text-black/95">
                  Weekly Rate
                </Text>
                <Text className="text-sm text-notion-warm-gray-500">
                  Set a price per week for long-term rentals.
                </Text>
              </View>
              <Switch
                value={weeklyEnabled}
                onValueChange={(value) => togglePricing("weekly", value)}
                trackColor={{
                  false: COLORS.light.border,
                  true: COLORS.light.notion.purple,
                }}
                thumbColor={weeklyEnabled ? "#ffffff" : "#f3f4f6"}
              />
            </View>
            {weeklyEnabled && (
              <Controller
                control={control}
                name="weeklyRate"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Weekly price"
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    onBlur={onBlur}
                    onChangeText={(text) =>
                      onChange(text ? parseFloat(text) : undefined)
                    }
                    value={value?.toString() || ""}
                    error={errors.weeklyRate?.message}
                  />
                )}
              />
            )}
          </View>
          {errors.hourlyEnabled && (
            <Text className="text-sm text-red-500">
              {errors.hourlyEnabled.message}
            </Text>
          )}
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-border bg-white">
        <View className="flex-row space-x-3">
          <Button variant="outline" onPress={onPrev} className="flex-1">
            Back
          </Button>
          <Button
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid}
            className="flex-1"
          >
            Next: Photos
          </Button>
        </View>
      </View>
    </View>
  );
}
