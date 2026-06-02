import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import * as z from "zod";
import { CategoryDetail, TagDetail } from "../../../types/api";
import { CONDITIONS, ListingFormData } from "../../../types/listing";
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
  categoryId: z.string().min(1, "Category is required"),
  condition: z.string().min(1, "Condition is required"),
});

type BasicInfoFormData = z.infer<typeof basicInfoSchema>;

interface BasicInfoStepProps {
  data: ListingFormData;
  categories: CategoryDetail[];
  tags: TagDetail[];
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
}

export function BasicInfoStep({
  data,
  categories,
  tags,
  onUpdate,
  onNext,
}: BasicInfoStepProps) {
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(data.tagIds);

  useEffect(() => {
    setSelectedTagIds(data.tagIds);
  }, [data.tagIds]);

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
      categoryId: data.categoryId,
      condition: data.condition,
    },
    mode: "onChange",
  });

  const title = watch("title");
  const description = watch("description");
  const categoryId = watch("categoryId");
  const condition = watch("condition");

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) => {
      if (prev.includes(tagId)) {
        return prev.filter((t) => t !== tagId);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, tagId];
    });
  };

  const onSubmit = (formData: BasicInfoFormData) => {
    onUpdate({
      ...formData,
      tagIds: selectedTagIds,
    });
    onNext();
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6">
          <View className="rounded-[28px] border border-purple-100 bg-[#fbf8ff] p-5 space-y-6">
            <View>
              <Text className="text-lg font-semibold text-black/95">
                Tell guests what makes your item special
              </Text>
              <Text className="mt-2 text-sm text-notion-warm-gray-500 leading-6">
                A strong title, a clear description, and the right category help
                your listing stand out.
              </Text>
            </View>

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

            <View className="rounded-[24px] border border-purple-100 bg-white p-4">
              <Text className="text-sm font-medium text-black/95 mb-2">
                Category
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {categories.length === 0 ? (
                  <Text className="text-sm text-notion-warm-gray-400">
                    Loading categories...
                  </Text>
                ) : (
                  categories.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setValue("categoryId", cat.id)}
                      className={`px-3 py-2 rounded-md border ${
                        categoryId === cat.id
                          ? "bg-notion-badge-bg border-notion-purple"
                          : "bg-white border-gray-200"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          categoryId === cat.id
                            ? "text-notion-purple"
                            : "text-black/95"
                        }`}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
              {errors.categoryId && (
                <Text className="text-sm text-red-500 mt-1">
                  {errors.categoryId.message}
                </Text>
              )}
            </View>

            <View className="rounded-[24px] border border-purple-100 bg-white p-4">
              <Text className="text-sm font-medium text-black/95 mb-2">
                Condition
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CONDITIONS.map((cond) => (
                  <TouchableOpacity
                    key={cond}
                    onPress={() => setValue("condition", cond)}
                    className={`px-3 py-2 rounded-full border ${
                      condition === cond
                        ? "bg-notion-purple/10 border-notion-purple"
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

            <View className="rounded-[24px] border border-purple-100 bg-white p-4">
              <Text className="text-sm font-medium text-black/95 mb-2">
                Tags (Optional)
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {tags.length === 0 ? (
                  <Text className="text-sm text-notion-warm-gray-400">
                    Loading tags...
                  </Text>
                ) : (
                  tags.map((tag) => (
                    <TouchableOpacity
                      key={tag.id}
                      onPress={() => toggleTag(tag.id)}
                      className={`px-3 py-2 rounded-full border ${
                        selectedTagIds.includes(tag.id)
                          ? "bg-notion-badge-bg border-notion-purple"
                          : "bg-white border-gray-200"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          selectedTagIds.includes(tag.id)
                            ? "text-notion-purple"
                            : "text-black/95"
                        }`}
                      >
                        {tag.name}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
              {selectedTagIds.length > 0 && (
                <View className="flex-row flex-wrap gap-2 mt-3">
                  {selectedTagIds.map((tagId) => {
                    const tag = tags.find((item) => item.id === tagId);
                    return (
                      <Badge key={tagId} variant="pill">
                        {tag?.name ?? tagId}
                      </Badge>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-gray-100 bg-[#faf7ff]">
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
