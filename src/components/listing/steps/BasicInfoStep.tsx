import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import * as z from "zod";
import {
    CATEGORIES,
    CONDITIONS,
    ListingFormData,
    TAGS,
} from "../../../types/listing";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";

const basicInfoSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title too long"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(1000, "Description too long"),
  category: z.string().min(1, "Category is required"),
  condition: z.string().min(1, "Condition is required"),
});

type BasicInfoFormData = z.infer<typeof basicInfoSchema>;

interface BasicInfoStepProps {
  data: ListingFormData;
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
}

export function BasicInfoStep({ data, onUpdate, onNext }: BasicInfoStepProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>(data.tags);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
  } = useForm<BasicInfoFormData>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      title: data.title,
      description: data.description,
      category: data.category,
      condition: data.condition,
    },
    mode: "onChange",
  });

  const title = watch("title");
  const description = watch("description");
  const category = watch("category");
  const condition = watch("condition");

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const onSubmit = (formData: BasicInfoFormData) => {
    onUpdate({
      ...formData,
      tags: selectedTags,
    });
    onNext();
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6 space-y-6">
          <View>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Title"
                  placeholder="e.g. Professional Camera Kit"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.title?.message}
                  maxLength={100}
                />
              )}
            />
            <Text className="text-xs text-notion-warm-gray-300 mt-1 text-right">
              {title?.length || 0}/100
            </Text>
          </View>

          <View>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Description"
                  placeholder="Describe your item in detail..."
                  multiline
                  numberOfLines={6}
                  className="h-32 py-3"
                  style={{ textAlignVertical: "top" }}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.description?.message}
                  maxLength={1000}
                />
              )}
            />
            <Text className="text-xs text-notion-warm-gray-300 mt-1 text-right">
              {description?.length || 0}/1000
            </Text>
          </View>

          <View>
            <Text className="text-sm font-medium text-black/95 mb-2">
              Category
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setValue("category", cat)}
                  className={`px-3 py-2 rounded-md border ${
                    category === cat
                      ? "bg-notion-badge-bg border-notion-purple"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      category === cat ? "text-notion-purple" : "text-black/95"
                    }`}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.category && (
              <Text className="text-sm text-red-500 mt-1">
                {errors.category.message}
              </Text>
            )}
          </View>

          <View>
            <Text className="text-sm font-medium text-black/95 mb-2">
              Condition
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CONDITIONS.map((cond) => (
                <TouchableOpacity
                  key={cond}
                  onPress={() => setValue("condition", cond)}
                  className={`px-3 py-2 rounded-md border ${
                    condition === cond
                      ? "bg-notion-badge-bg border-notion-purple"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      condition === cond
                        ? "text-notion-purple"
                        : "text-black/95"
                    }`}
                  >
                    {cond}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.condition && (
              <Text className="text-sm text-red-500 mt-1">
                {errors.condition.message}
              </Text>
            )}
          </View>

          <View>
            <Text className="text-sm font-medium text-black/95 mb-2">
              Tags (Optional)
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  className={`px-3 py-2 rounded-full border ${
                    selectedTags.includes(tag)
                      ? "bg-notion-badge-bg border-notion-purple"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      selectedTags.includes(tag)
                        ? "text-notion-purple"
                        : "text-black/95"
                    }`}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {selectedTags.length > 0 && (
              <View className="flex-row flex-wrap gap-2 mt-3">
                {selectedTags.map((tag) => (
                  <Badge key={tag} variant="pill">
                    {tag}
                  </Badge>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-gray-200 bg-white">
        <Button
          onPress={handleSubmit(onSubmit)}
          disabled={!isValid}
          className="w-full"
        >
          Next: Pricing
        </Button>
      </View>
    </View>
  );
}
