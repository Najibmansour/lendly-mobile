import { getListing, updateListing } from '@/src/api/listings';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import * as z from 'zod';

const editListingSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  category: z.string().min(2),
  city: z.string().min(2),
  imageUrl: z.preprocess((value) => (value === '' ? undefined : value), z.string().url('Must be a valid URL').optional()),
  hourlyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Hourly rate must be at least 0.01').optional()),
  dailyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Daily rate must be at least 0.01').optional()),
  weeklyRate: z.preprocess((value) => (value === '' ? undefined : Number(value)), z.number().min(0.01, 'Weekly rate must be at least 0.01').optional()),
});

type EditListingFormData = z.infer<typeof editListingSchema>;

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => getListing(id!),
    enabled: !!id,
  });

  const { control, handleSubmit, formState: { errors }, reset } = useForm<EditListingFormData>({
    resolver: zodResolver(editListingSchema),
  });

  useEffect(() => {
    if (listing) {
      reset({
        title: listing.title,
        description: listing.description,
        category: listing.category,
        city: listing.city,
        imageUrl: listing.imageUrl ?? '',
        hourlyRate: listing.hourlyRate,
        dailyRate: listing.dailyRate,
        weeklyRate: listing.weeklyRate,
      });
    }
  }, [listing, reset]);

  const { mutate, isPending } = useMutation({
    mutationFn: (data: EditListingFormData) => updateListing(id!, {
        ...data,
        imageUrl: data.imageUrl || undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      Alert.alert('Success', 'Listing updated successfully!');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update listing');
    }
  });

  const onSubmit = (data: EditListingFormData) => {
    mutate(data);
  };

  if (isLoading) return <ActivityIndicator size="large" className="mt-10" />;

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Edit Listing' }} />
      <View className="space-y-4">
            <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value } }) => (
                <Input
                    label="Title"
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
                {isPending ? 'Updating...' : 'Update Listing'}
            </Button>
      </View>
    </ScrollView>
  );
}
