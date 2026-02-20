import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as z from 'zod';
import { createListing } from '../../src/api/listings';
import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';

const createListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  pricePerDay: z.coerce.number().min(1, 'Price must be at least 1'),
  category: z.string().min(2, 'Category is required'),
  city: z.string().min(2, 'City is required'),
  imageUrl: z.string().url('Must be a valid URL'), // For simplicity, single image URL
});

type CreateListingFormData = z.infer<typeof createListingSchema>;

export default function CreateListingScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { control, handleSubmit, formState: { errors }, reset } = useForm<CreateListingFormData>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      title: '',
      description: '',
      pricePerDay: 0,
      category: '',
      city: '',
      imageUrl: '',
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      Alert.alert('Success', 'Listing created successfully!');
      reset();
      router.push('/(tabs)/home');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create listing');
    }
  });

  const onSubmit = (data: CreateListingFormData) => {
    mutate({
        ...data,
        images: [data.imageUrl], // Map single url to array
        pricePerDay: Number(data.pricePerDay)
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="text-2xl font-bold mb-6 text-foreground">List a New Item</Text>
        
        <View className="space-y-4">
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
                />
                )}
            />

            <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                <Input
                    label="Description"
                    placeholder="Describe your item..."
                    multiline
                    numberOfLines={4}
                    className="h-24 py-2 text-top"
                    style={{ textAlignVertical: 'top' }}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.description?.message}
                />
                )}
            />

            <View className="flex-row space-x-2">
                <View className="flex-1">
                    <Controller
                        control={control}
                        name="pricePerDay"
                        render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Price / Day"
                            placeholder="50"
                            keyboardType="numeric"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={String(value || '')}
                            error={errors.pricePerDay?.message}
                        />
                        )}
                    />
                </View>
                <View className="flex-1">
                    <Controller
                        control={control}
                        name="category"
                        render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Category"
                            placeholder="Electronics"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            error={errors.category?.message}
                        />
                        )}
                    />
                </View>
            </View>

            <Controller
                control={control}
                name="city"
                render={({ field: { onChange, onBlur, value } }) => (
                <Input
                    label="City"
                    placeholder="New York"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.city?.message}
                />
                )}
            />

            <Controller
                control={control}
                name="imageUrl"
                render={({ field: { onChange, onBlur, value } }) => (
                <Input
                    label="Image URL"
                    placeholder="https://example.com/image.jpg"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.imageUrl?.message}
                />
                )}
            />

            <Button 
                className="mt-6" 
                size="lg" 
                onPress={handleSubmit(onSubmit)}
                disabled={isPending}
            >
                {isPending ? 'Publishing...' : 'Publish Listing'}
            </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
