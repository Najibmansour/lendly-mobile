import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as z from 'zod';
import { createListing } from '../../api/listings';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

const createListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.string().min(2, 'Category is required'),
  city: z.string().min(2, 'City is required'),
  imageUrl: z.preprocess((value) => (value === '' ? undefined : value), z.string().url('Must be a valid URL').optional()),
  hourlyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Hourly rate must be at least 0.01').optional()),
  dailyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Daily rate must be at least 0.01').optional()),
  weeklyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Weekly rate must be at least 0.01').optional()),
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
      category: '',
      city: '',
      imageUrl: undefined,
      hourlyRate: undefined,
      dailyRate: undefined,
      weeklyRate: undefined,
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
        imageUrl: data.imageUrl || undefined,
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
                        name="hourlyRate"
                        render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Hourly Rate"
                            placeholder="10"
                            keyboardType="numeric"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value != null ? String(value) : ''}
                            error={errors.hourlyRate?.message}
                        />
                        )}
                    />
                </View>
                <View className="flex-1">
                    <Controller
                        control={control}
                        name="dailyRate"
                        render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Daily Rate"
                            placeholder="50"
                            keyboardType="numeric"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value != null ? String(value) : ''}
                            error={errors.dailyRate?.message}
                        />
                        )}
                    />
                </View>
            </View>
            <View className="flex-row space-x-2">
                <View className="flex-1">
                    <Controller
                        control={control}
                        name="weeklyRate"
                        render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Weekly Rate"
                            placeholder="280"
                            keyboardType="numeric"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value != null ? String(value) : ''}
                            error={errors.weeklyRate?.message}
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
                    value={value ?? ''}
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
